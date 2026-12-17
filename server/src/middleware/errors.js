export class AppError extends Error {
  constructor(status, message, details) { super(message); this.status = status; this.details = details; }
}
export const notFound = (req, res, next) => next(new AppError(404, `Route ${req.method} ${req.originalUrl} not found`));
export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message || 'Internal server error';
  let details = err.details;
  if (err.name === 'ValidationError') { status = 400; message = 'Please check the submitted fields'; details = Object.values(err.errors).map(e => e.message); }
  if (err.code === 11000) { status = 409; message = 'A record with this email already exists'; }
  if (err.name === 'CastError') { status = 400; message = 'Invalid record identifier'; }
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') { status = 401; message = 'Your session is invalid or has expired'; }
  if (status >= 500) console.error(err);
  res.status(status).json({ success: false, error: { status, message, ...(details ? { details } : {}) } });
}
