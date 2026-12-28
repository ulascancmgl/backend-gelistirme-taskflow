import { rateLimit } from 'express-rate-limit';
import { tooManyRequests } from '../errors/app-error.js';

const WINDOW_MS = 15 * 60 * 1000;

/** IP başına deneme sınırı. Sayaçlar bellektedir; sunucu yeniden başlayınca sıfırlanır. */
export function createAuthRateLimit({ limit, onlyFailures = false }) {
  return rateLimit({
    windowMs: WINDOW_MS,
    limit,
    skipSuccessfulRequests: onlyFailures,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res, next) =>
      next(tooManyRequests('Çok fazla deneme yapıldı. Lütfen daha sonra yeniden deneyin.')),
  });
}
