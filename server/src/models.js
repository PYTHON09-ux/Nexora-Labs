import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const opts = { timestamps: true };
const file = new Schema({ url: String, publicId: String, resourceType: String, deliveryType: String,
  format: String, bytes: Number, name: String }, { _id: false });

export const User = model('User', new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}, opts));

export const Project = model('Project', new Schema({
  title: { type: String, required: true }, slug: { type: String, unique: true },
  summary: String, overview: String, problem: String, architecture: String,
  category: { type: String, index: true }, languages: [String], technologies: [String],
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'] },
  projectType: String, price: { type: Number, default: null }, originalPrice: Number, // null = request quote
  features: [String], modules: [{ _id: false, name: String, detail: String }], outcomes: [String], deliverables: [String], hasDocs: Boolean,
  thumbnail: file, screenshots: [file], demoVideos: [String],
  featured: Boolean, published: { type: Boolean, default: false }, views: { type: Number, default: 0 },
}, opts));

export const Request = model('Request', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  project: { type: Schema.Types.ObjectId, ref: 'Project' },
  service: String, title: String, description: String, technologies: [String],
  budget: String, deadline: Date, attachments: [file],
  status: { type: String, enum: ['new', 'reviewing', 'quoted', 'in_progress', 'completed', 'declined'], default: 'new' },
  adminNote: String,
}, opts));

export const Testimonial = model('Testimonial', new Schema(
  { name: String, role: String, quote: String, published: Boolean }, opts));
export const Faq = model('Faq', new Schema(
  { question: String, answer: String, order: Number, published: Boolean }, opts));
