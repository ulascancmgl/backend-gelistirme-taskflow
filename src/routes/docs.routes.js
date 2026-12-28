import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { openApiDocument } from '../docs/openapi.js';

export function createDocsRouter() {
  const router = Router();
  router.get('/openapi.json', (req, res) => res.json(openApiDocument));
  router.use(
    '/',
    swaggerUi.serve,
    swaggerUi.setup(openApiDocument, {
      customSiteTitle: 'TaskFlow API',
      customCss: '.swagger-ui .topbar { display: none }',
    }),
  );
  return router;
}
