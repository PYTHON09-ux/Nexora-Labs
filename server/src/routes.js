import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { v2 as cloudinary } from 'cloudinary';
import { User, Project, Request, Testimonial, Faq } from './models.js';
import { auth, admin, validate, upload, store, remove, fail } from './middleware.js';

const r = Router();
const text = z.string().trim().min(1).max(5000);
const list = z.array(text).max(30);
const optional = z.string().trim().max(5000);

// Auth
const limit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 });
const creds = z.object({ email: z.string().email(), password: z.string().min(8).max(72) });
const session = (u) => ({
  token: jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  user: { id: u.id, name: u.name, email: u.email, role: u.role },
});
r.post('/auth/register', limit, validate(creds.extend({ name: text })), async (req, res) => {
  const password = await bcrypt.hash(req.body.password, 12);
  res.status(201).json(session(await User.create({ ...req.body, password })));
});
r.post('/auth/login', limit, validate(creds), async (req, res) => {
  const u = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
  if (!u || !(await bcrypt.compare(req.body.password, u.password))) throw fail(401, 'Incorrect email or password');
  res.json(session(u));
});
r.get('/auth/me', auth, (req, res) => res.json(req.user));

// Projects
const projectSchema = z.object({
  title: text, summary: optional, overview: optional, problem: optional, architecture: optional, category: optional,
  languages: list, technologies: list, difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  projectType: optional, price: z.number().nonnegative().nullable(), originalPrice: z.number().nonnegative(), features: list, outcomes: list,
  deliverables: list, hasDocs: z.boolean(), demoVideos: z.array(z.string().url()),
  featured: z.boolean(), published: z.boolean(),
}).partial();
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

r.get('/projects', async (req, res) => {
  const { q, category, language, technology, difficulty, featured, sort } = req.query;
  const filter = { published: true };
  if (q) filter.$or = ['title', 'summary'].map((k) => ({ [k]: new RegExp(escape(String(q)), 'i') }));
  for (const [key, v] of Object.entries({ category, languages: language, technologies: technology, difficulty }))
    if (v) filter[key] = String(v);
  if (featured === 'true') filter.featured = true;
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const size = 12;
  const order = { popular: { views: -1 }, price: { price: 1 } }[sort] ?? { createdAt: -1 };
  const [items, total] = await Promise.all([
    Project.find(filter).sort({ ...order, _id: 1 }).skip((page - 1) * size).limit(size),
    Project.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / size) });
});
r.get('/projects/:slug', async (req, res) => {
  const p = await Project.findOneAndUpdate({ slug: req.params.slug, published: true }, { $inc: { views: 1 } }, { new: true });
  if (!p) throw fail(404, 'Project not found');
  const related = await Project.find({ category: p.category, published: true, _id: { $ne: p._id } }).limit(3);
  res.json({ project: p, related });
});
r.get('/admin/projects', admin, async (req, res) => res.json(await Project.find().sort({ createdAt: -1 })));
r.post('/admin/projects', admin, validate(projectSchema.required({ title: true })), async (req, res) => {
  const slug = `${req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
  res.status(201).json(await Project.create({ ...req.body, slug }));
});
r.patch('/admin/projects/:id', admin, validate(projectSchema), async (req, res) => {
  const p = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!p) throw fail(404, 'Project not found');
  res.json(p);
});
r.delete('/admin/projects/:id', admin, async (req, res) => {
  const p = await Project.findByIdAndDelete(req.params.id);
  if (!p) throw fail(404, 'Project not found');
  await Promise.all([p.thumbnail, ...p.screenshots].map(remove));
  res.status(204).end();
});
r.post('/admin/projects/:id/images', admin, upload.array('files'), async (req, res) => {
  const p = await Project.findById(req.params.id);
  if (!p) throw fail(404, 'Project not found');
  if (!req.files?.length || req.files.some((f) => !f.mimetype.startsWith('image/'))) throw fail(400, 'Choose image files');
  const files = await Promise.all(req.files.map((f) => store(f)));
  if (req.query.as === 'thumbnail') { await remove(p.thumbnail); p.thumbnail = files[0]; }
  else p.screenshots.push(...files);
  res.json(await p.save());
});

// Requests
const requestSchema = z.object({
  service: text, title: text, description: text, budget: text.optional(),
  deadline: z.coerce.date().optional(), project: z.string().regex(/^[a-f\d]{24}$/i).optional(),
});
r.post('/requests', auth, upload.array('files'), validate(requestSchema), async (req, res) => {
  const attachments = await Promise.all((req.files ?? []).map((f) => store(f, 'authenticated')));
  const doc = await Request.create({ ...req.body, attachments, user: req.user.id });
  req.app.get('io')?.to('admins').emit('notice', `New request: ${doc.title}`);
  res.status(201).json(doc);
});
r.get('/requests', auth, async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { user: req.user.id };
  res.json(await Request.find(filter).populate('user', 'name email').sort({ createdAt: -1 }));
});
r.get('/requests/:id/files/:index', auth, async (req, res) => {
  const doc = await Request.findById(req.params.id);
  const f = doc?.attachments[Number(req.params.index)];
  if (!f || (req.user.role !== 'admin' && !doc.user.equals(req.user._id))) throw fail(404, 'File not found');
  res.json({ url: cloudinary.utils.private_download_url(f.publicId, f.format ?? '', {
    resource_type: f.resourceType, type: f.deliveryType, expires_at: Math.floor(Date.now() / 1000) + 300 }) });
});
r.patch('/admin/requests/:id', admin, validate(z.object({
  status: z.enum(Request.schema.path('status').enumValues), adminNote: optional,
}).partial()), async (req, res) => {
  const doc = await Request.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!doc) throw fail(404, 'Request not found');
  req.app.get('io')?.to(`user:${doc.user}`).emit('notice', `"${doc.title}" was updated`);
  res.json(doc);
});

// Testimonials and FAQs share one CRUD shape
function content(path, Model, schema) {
  r.get(`/${path}`, async (req, res) => res.json(await Model.find({ published: true }).sort({ order: 1, createdAt: -1 })));
  r.get(`/admin/${path}`, admin, async (req, res) => res.json(await Model.find()));
  r.post(`/admin/${path}`, admin, validate(schema), async (req, res) => res.status(201).json(await Model.create(req.body)));
  r.patch(`/admin/${path}/:id`, admin, validate(schema.partial()), async (req, res) =>
    res.json(await Model.findByIdAndUpdate(req.params.id, req.body, { new: true })));
  r.delete(`/admin/${path}/:id`, admin, async (req, res) => { await Model.findByIdAndDelete(req.params.id); res.status(204).end(); });
}
content('testimonials', Testimonial, z.object({ name: text, role: text, quote: text, published: z.boolean() }));
content('faqs', Faq, z.object({ question: text, answer: text, order: z.number(), published: z.boolean() }));

export default r;
