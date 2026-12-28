import { Router } from 'express';
import { createAuthRouter } from './auth.routes.js';
import { createDocsRouter } from './docs.routes.js';
import { createHealthRouter } from './health.routes.js';
import { createReportRouter } from './report.routes.js';
import { createTaskRouter } from './task.routes.js';

export function createRouter(dependencies) {
  const router = Router();
  router.use('/api-docs', createDocsRouter());
  router.use('/health', createHealthRouter());
  router.use('/auth', createAuthRouter(dependencies));
  router.use('/tasks', createTaskRouter(dependencies));
  router.use('/reports', createReportRouter(dependencies));
  return router;
}
