import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import User from './models/User.js';
import Student from './models/Student.js';
import authRoutes from './routes/auth.js';
import studentRoutes from './routes/students.js';
import { protect } from './middleware/auth.js';
import { notFound, errorHandler } from './middleware/errors.js';
import { asyncHandler } from './utils/asyncHandler.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL?.split(',') || '*', credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: true, legacyHeaders: false }));
app.get('/api/health', (req, res) => res.json({ success: true, data: { status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' } }));
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.get('/api/dashboard', protect, asyncHandler(async (req, res) => {
  const [total, active, courses] = await Promise.all([Student.countDocuments(), Student.countDocuments({ status: 'Active' }), Student.distinct('course')]);
  res.json({ success: true, data: { total, active, inactive: total - active, courses: courses.length } });
}));
app.use(notFound);
app.use(errorHandler);

const seed = async () => {
  const email = (process.env.ADMIN_EMAIL || 'admin@campusflow.demo').toLowerCase();
  if (!await User.exists({ email })) await User.create({ name: 'Campus Admin', email, password: process.env.ADMIN_PASSWORD || 'Campus123!', role: 'admin' });
  if (!await Student.exists()) await Student.insertMany([
    { name: 'Aarav Sharma', email: 'aarav.sharma@campus.edu', dateOfBirth: '2004-02-14', course: 'Computer Science', enrollmentDate: '2023-08-21' },
    { name: 'Maya Patel', email: 'maya.patel@campus.edu', dateOfBirth: '2003-11-08', course: 'Business Administration', enrollmentDate: '2022-08-22' },
    { name: 'Noah Williams', email: 'noah.williams@campus.edu', dateOfBirth: '2004-06-19', course: 'Data Science', enrollmentDate: '2023-08-21' },
    { name: 'Zara Khan', email: 'zara.khan@campus.edu', dateOfBirth: '2005-01-27', course: 'Computer Science', enrollmentDate: '2024-08-19' },
    { name: 'Ethan Chen', email: 'ethan.chen@campus.edu', dateOfBirth: '2003-09-03', course: 'Design & Media', enrollmentDate: '2022-08-22' }
  ]);
};
const start = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/student_management', { serverSelectionTimeoutMS: 10000 });
  await seed();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`CampusFlow API listening on ${port}`));
};
start().catch(err => { console.error('Unable to start API:', err.message); process.exit(1); });
