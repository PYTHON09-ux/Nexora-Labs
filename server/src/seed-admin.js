import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { User } from './models.js';

const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || (ADMIN_PASSWORD?.length ?? 0) < 8) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters)');
await mongoose.connect(MONGODB_URI);
await User.findOneAndUpdate({ email: ADMIN_EMAIL.toLowerCase() },
  { name: 'Admin', role: 'admin', password: await bcrypt.hash(ADMIN_PASSWORD, 12) }, { upsert: true });
console.log('Admin ready');
await mongoose.disconnect();
