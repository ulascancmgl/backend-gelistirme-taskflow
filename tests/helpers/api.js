import { after } from 'node:test';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { openDatabase } from '../../src/database/connection.js';
import { ROLES } from '../../src/domain.js';
import { createServices } from '../../src/services/index.js';

export const JWT_SECRET = 'yalnizca-testlerde-kullanilan-gizli-anahtar';
export const PASSWORD = 'test-parolasi';

export const TASK = Object.freeze({
  title: 'Giriş hatasını düzelt',
  description: 'Boş parola ile uygulama çöküyor.',
  priority: 'high',
});

/** Bellekte çalışan, dosyalar ve testler arasında paylaşılmayan bir API kurar. */
export function createApi(options = {}) {
  const db = openDatabase(':memory:');
  after(() => db.close());
  const services = createServices({ db, jwtSecret: JWT_SECRET });
  const lines = [];
  const errors = [];
  const output = { log: line => lines.push(line), error: error => errors.push(error) };
  const app = createApp({ services, output, authAttemptLimit: 1000, ...options });

  async function signIn(username, role = ROLES.DEVELOPER) {
    await services.authService.register({ username, fullName: 'Test Kişisi', password: PASSWORD }, role);
    const { token, user } = await services.authService.login({ username, password: PASSWORD });
    const send = method => path =>
      request(app)[method](path).set('Authorization', `Bearer ${token}`);
    return {
      token,
      user,
      get: send('get'),
      post: send('post'),
      put: send('put'),
      patch: send('patch'),
      delete: send('delete'),
    };
  }

  return {
    db,
    lines,
    errors,
    anonymous: request(app),
    signIn,
    signInManager: () => signIn('yonetici', ROLES.MANAGER),
  };
}
