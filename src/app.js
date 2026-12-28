import express from 'express';
import { createErrorHandler } from './middleware/error-handler.js';
import { notFoundHandler } from './middleware/not-found.js';
import { createRouter } from './routes/index.js';

/** Express uygulamasını kurar; port dinlemez, bu yüzden testlerde doğrudan kullanılabilir. */
export function createApp({ output = console } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));
  app.use(createRouter());
  app.use(notFoundHandler);
  app.use(createErrorHandler(output));
  return app;
}
