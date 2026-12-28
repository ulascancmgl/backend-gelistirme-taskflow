import { Router } from 'express';
import { createAuthRateLimit } from '../middleware/auth-rate-limit.js';
import { validateRequest } from '../middleware/validate-request.js';
import { loginSchema, registerSchema } from '../validation/auth.schema.js';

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
    createAuthRateLimit({ limit: authAttemptLimit, onlyFailures: true }),
    validateRequest('body', loginSchema),
    authController.login,
  );
  router.get('/me', authenticate, authController.me);
  return router;
}
