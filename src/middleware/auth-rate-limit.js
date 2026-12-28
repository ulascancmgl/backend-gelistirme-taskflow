import { rateLimit } from 'express-rate-limit';
import { tooManyRequests } from '../errors/app-error.js';

const WINDOW_MS = 15 * 60 * 1000;

/** IP başına deneme sınırı. Sayaçlar bellektedir; sunucu yeniden başlayınca sıfırlanır. */
export function createAuthRateLimit({ limit, onlyWrongCredentials = false }) {
  return rateLimit({
    windowMs: WINDOW_MS,
    limit,
    skipSuccessfulRequests: onlyWrongCredentials,
    // 429 yanıtları da sayılsaydı, sınır doğru parolalı kullanıcıyı kilitli tutardı.
    requestWasSuccessful: (req, res) => res.statusCode !== 401,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res, next) =>
      next(tooManyRequests('Çok fazla deneme yapıldı. Lütfen daha sonra yeniden deneyin.')),
  });
}
