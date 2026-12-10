import { AppError } from './error.middleware.js';

/** Usage : requireRole('admin') — à placer après authenticate. */
export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) throw new AppError(401, 'Non authentifié');
  if (!roles.includes(req.user.role)) throw new AppError(403, 'Accès refusé');
  next();
};
