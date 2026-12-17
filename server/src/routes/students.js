import { Router } from 'express';
import Student from '../models/Student.js';
import { protect, allow } from '../middleware/auth.js';
import { AppError } from '../middleware/errors.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
router.use(protect);
router.get('/', asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
  const q = String(req.query.q || '').trim();
  const filter = q ? { $or: ['name', 'email', 'course'].map(key => ({ [key]: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } })) } : {};
  const [students, total] = await Promise.all([Student.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit), Student.countDocuments(filter)]);
  res.json({ success: true, data: { students, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
}));
router.get('/:id', asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) throw new AppError(404, 'Student not found');
  res.json({ success: true, data: { student } });
}));
router.post('/', allow('admin'), asyncHandler(async (req, res) => {
  const student = await Student.create(req.body);
  res.status(201).json({ success: true, data: { student } });
}));
router.put('/:id', allow('admin'), asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!student) throw new AppError(404, 'Student not found');
  res.json({ success: true, data: { student } });
}));
router.delete('/:id', allow('admin'), asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) throw new AppError(404, 'Student not found');
  res.json({ success: true, data: { message: 'Student deleted successfully' } });
}));
export default router;
