import { Router } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../middleware/errors.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
const tokenFor = user => jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '12h' });
router.post('/login', asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.checkPassword(String(req.body.password || '')))) throw new AppError(401, 'Email or password is incorrect');
  res.json({ success: true, data: { token: tokenFor(user), user: { id: user.id, name: user.name, email: user.email, role: user.role } } });
}));
router.post('/guest', asyncHandler(async (req, res) => {
  const email = 'guest@campusflow.demo';
  let user = await User.findOne({ email });
  if (!user) user = await User.create({ name: 'Guest', email, password: `Guest${process.env.JWT_SECRET}9!`, role: 'viewer' });
  res.json({ success: true, data: { token: tokenFor(user), user: { id: user.id, name: user.name, email: user.email, role: user.role } } });
}));
router.get('/me', asyncHandler(async (req, res) => res.json({ success: true, data: { user: { id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role } } })));
export default router;
