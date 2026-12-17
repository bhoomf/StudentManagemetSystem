import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from './errors.js';

export async function protect(req, res, next) {
  try {
    const token = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null;
    if (!token) throw new AppError(401, 'Sign in to access this resource');
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) throw new AppError(401, 'Your account is no longer available');
    req.user = user; next();
  } catch (err) { next(err); }
}
export function allow(...roles) {
  return (req, res, next) => roles.includes(req.user.role) ? next() : next(new AppError(403, 'You do not have permission to perform this action'));
}
