import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';
import { User } from './models.js';

export const fail = (status, message) => Object.assign(new Error(message), { status });

export async function auth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  let id;
  try { id = jwt.verify(token, process.env.JWT_SECRET).id; } catch { throw fail(401, 'Please sign in'); }
  req.user = await User.findById(id);
  if (!req.user) throw fail(401, 'Please sign in');
  next();
}
export const admin = [auth, (req, res, next) => {
  if (req.user.role !== 'admin') throw fail(403, 'Admin access required');
  next();
}];
export const validate = (schema) => (req, res, next) => { req.body = schema.parse(req.body); next(); };

const allowed = {
  '.jpg': ['image/jpeg'], '.jpeg': ['image/jpeg'], '.png': ['image/png'], '.webp': ['image/webp'],
  '.pdf': ['application/pdf'], '.zip': ['application/zip', 'application/x-zip-compressed'],
};
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 5 },
  fileFilter: (req, f, cb) => {
    const ok = allowed[path.extname(f.originalname).toLowerCase()]?.includes(f.mimetype);
    cb(ok ? null : fail(400, 'Only JPG, PNG, WebP, PDF or ZIP files are allowed'), ok);
  },
});

export function store(f, deliveryType = 'upload') {
  const ext = path.extname(f.originalname).toLowerCase();
  const public_id = randomUUID() + (ext === '.zip' ? ext : '');
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { folder: 'nexora', public_id, resource_type: ext === '.zip' ? 'raw' : 'image', type: deliveryType },
      (err, r) => err ? reject(err) : resolve({ url: r.secure_url, publicId: r.public_id,
        resourceType: r.resource_type, deliveryType, format: r.format, bytes: r.bytes, name: f.originalname }),
    ).end(f.buffer);
  });
}
export const remove = (f) => f?.publicId &&
  cloudinary.uploader.destroy(f.publicId, { resource_type: f.resourceType, type: f.deliveryType });
