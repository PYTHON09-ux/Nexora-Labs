import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import routes from './routes.js';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { User } from './models.js';

const { MONGODB_URI, JWT_SECRET, CLIENT_URL, PORT = 5000 } = process.env;
if (!MONGODB_URI || !JWT_SECRET) throw new Error('Set MONGODB_URI and JWT_SECRET in .env');
cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });

const app = express();
app.set('trust proxy', 1);
app.use(helmet(), cors({ origin: CLIENT_URL }), express.json({ limit: '200kb' }));
app.use('/api', routes);
app.use((req, res) => res.status(404).json({ message: 'Not found' }));
app.use((err, req, res, next) => {
  if (err.name === 'ZodError') return res.status(400).json({ message: 'Check your input', errors: err.issues });
  if (err.code === 11000) return res.status(409).json({ message: 'That record already exists' });
  const status = err.status ?? (['CastError', 'ValidationError', 'MulterError'].includes(err.name) ? 400 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Something went wrong' : err.message });
});

await mongoose.connect(MONGODB_URI);
// Vercel runs the exported app. Live alerts need one long-running server, so they start only elsewhere.
if (!process.env.VERCEL) {
  const http = app.listen(PORT, () => console.log(`API on port ${PORT}`));
  const io = new Server(http, { cors: { origin: CLIENT_URL } });
  io.use(async (socket, next) => {
    try {
      const user = await User.findById(jwt.verify(socket.handshake.auth.token, JWT_SECRET).id);
      socket.join(user.role === 'admin' ? 'admins' : `user:${user.id}`);
      next();
    } catch { next(new Error('Unauthorized')); }
  });
  app.set('io', io);
}

export default app;
