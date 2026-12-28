import { createTaskRepository } from '../repositories/task.repository.js';
import { createUserRepository } from '../repositories/user.repository.js';
import { hashPassword, verifyPassword } from '../security/password.js';
import { createTokenService } from '../security/token.js';
import { createAuthService } from './auth.service.js';
import { createReportService } from './report.service.js';
import { createTaskService } from './task.service.js';

/** Servisleri veri deposu ve gizli anahtarla kurar. */
export function createServices({ store, jwtSecret }) {
  const users = createUserRepository(store);
  const tasks = createTaskRepository(store);
  return {
    authService: createAuthService({
      users,
      passwords: { hash: hashPassword, verify: verifyPassword },
      tokens: createTokenService(jwtSecret),
    }),
    reportService: createReportService({ tasks }),
    taskService: createTaskService({ tasks, users }),
  };
}
