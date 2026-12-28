import { notFound } from '../errors/app-error.js';

export function notFoundHandler(req, res, next) {
  next(notFound(`Yol bulunamadı: ${req.method} ${req.path}`));
}
