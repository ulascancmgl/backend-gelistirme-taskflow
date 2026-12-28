import { Router } from 'express';

export function createReportRouter({ reportController, authenticate }) {
  const router = Router();
  router.use(authenticate);
  router.get('/completed', reportController.completed);
  router.get('/pending', reportController.pending);
  router.get('/summary', reportController.summary);
  return router;
}
