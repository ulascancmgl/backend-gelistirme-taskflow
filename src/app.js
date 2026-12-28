import express from 'express';
import helmet from 'helmet';
import { createAuthController } from './controllers/auth.controller.js';
import { createReportController } from './controllers/report.controller.js';
import { createTaskController } from './controllers/task.controller.js';
import { createAuthenticate } from './middleware/authenticate.js';
import { createErrorHandler } from './middleware/error-handler.js';
import { createLogger } from './middleware/logger.js';
import { notFoundHandler } from './middleware/not-found.js';
import { createRouter } from './routes/index.js';

const DEFAULT_AUTH_ATTEMPT_LIMIT = 10;

/** Express uygulamasını kurar; port dinlemez, bu yüzden testlerde doğrudan kullanılabilir. */
export function createApp({
  services,
  output = console,
  proxyHops = 0,
  authAttemptLimit = DEFAULT_AUTH_ATTEMPT_LIMIT,
}) {
  const app = express();
  app.set('trust proxy', proxyHops);
  app.use(createLogger(output));
  app.use(
    // API düz HTTP ile de çalışır; bu yönerge tarayıcıyı Swagger dosyaları için HTTPS'e zorlardı.
    helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }),
  );
  app.use(express.json({ limit: '100kb' }));
  app.use(
    createRouter({
      authController: createAuthController(services.authService),
      reportController: createReportController(services.reportService),
      taskController: createTaskController(services.taskService),
      authenticate: createAuthenticate(services.authService),
      authAttemptLimit,
    }),
  );
  app.use(notFoundHandler);
  app.use(createErrorHandler(output));
  return app;
}
