import { Router } from 'express';
import { createAuthRateLimit } from '../middleware/auth-rate-limit.js';
import { validateRequest } from '../middleware/validate-request.js';
import { loginSchema, registerSchema } from '../validation/auth.schema.js';

/** Her giriş denemesi pahalı bir özet hesaplar; başarılı girişlerin de bir üst sınırı vardır. */
const TOTAL_LOGINS_PER_WRONG_ATTEMPT = 10;

export function createAuthRouter({ authController, authenticate, authAttemptLimit }) {
  const router = Router();
  router.post(
    '/register',
    createAuthRateLimit({ limit: authAttemptLimit }),
    validateRequest('body', registerSchema),
    authController.register,
  );
  router.post(
    '/login',
    createAuthRateLimit({ limit: authAttemptLimit * TOTAL_LOGINS_PER_WRONG_ATTEMPT }),
    createAuthRateLimit({ limit: authAttemptLimit, onlyWrongCredentials: true }),
    validateRequest('body', loginSchema),
    authController.login,
  );
  router.get('/me', authenticate, authController.me);
  return router;
}
