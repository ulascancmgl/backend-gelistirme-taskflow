import { createTaskRepository } from '../repositories/task.repository.js';
import { createUserRepository } from '../repositories/user.repository.js';
import { hashPassword, verifyPassword } from '../security/password.js';
import { createTokenService } from '../security/token.js';
import { createAuthService } from './auth.service.js';
import { createTaskService } from './task.service.js';

/** Servisleri veritabanı bağlantısı ve gizli anahtarla kurar. */
export function createServices({ db, jwtSecret }) {
  const users = createUserRepository(db);
  const tasks = createTaskRepository(db);
  return {
    authService: createAuthService({
      users,
      passwords: { hash: hashPassword, verify: verifyPassword },
      tokens: createTokenService(jwtSecret),
    }),
    taskService: createTaskService({ tasks, users }),
  };
}
