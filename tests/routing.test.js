import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { test } from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';
import { loadConfig } from '../src/config/env.js';
import { createApi, JWT_SECRET } from './helpers/api.js';

test('GET /health sunucunun çalıştığını bildirir', async () => {
  const res = await createApi().anonymous.get('/health');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { data: { status: 'ok' } });
});

test('bilinmeyen yol 404 ve JSON hata döndürür', async () => {
  const res = await createApi().anonymous.get('/yok');
  assert.equal(res.status, 404);
  assert.equal(res.body.error.code, 'NOT_FOUND');
});

test('bozuk JSON 400, 100 KB üstündeki gövde 413 döndürür', async () => {
  const { anonymous } = createApi();
  const broken = await anonymous
    .post('/auth/login')
    .set('Content-Type', 'application/json')
    .send('{"title":');
  assert.equal(broken.status, 400);
  assert.equal(broken.body.error.code, 'INVALID_JSON');

  const large = await anonymous.post('/auth/login').send({ text: 'a'.repeat(101 * 1024) });
  assert.equal(large.status, 413);
});

test('beklenmeyen hata 500 döner, ayrıntı istemciye sızmaz ama kaydedilir', async () => {
  const api = createApi();
  const manager = await api.signInManager();
  writeFileSync(api.dataFile, '{bozuk');
  const res = await manager.get('/tasks');
  assert.equal(res.status, 500);
  assert.deepEqual(res.body, {
    error: { code: 'INTERNAL_ERROR', message: 'Beklenmeyen bir hata oluştu.' },
  });
  assert.equal(api.errors.length, 1);
});

test('logger zaman damgası, metot ve yol yazar; sorgu dizesini yazmaz', async () => {
  const { anonymous, lines } = createApi();
  await anonymous.get('/health?token=gizli');
  await wait(20);
  assert.equal(lines.length, 1);
  assert.match(lines[0], /^\[\d{4}-\d\d-\d\dT[\d:.]+Z\] GET \/health 200 \d+ms$/);
});

test('logger hatalı istekleri de kaydeder', async () => {
  const { anonymous, lines } = createApi();
  await anonymous.delete('/tasks/1');
  await wait(20);
  assert.match(lines[0], /DELETE \/tasks\/1 401/);
});

test('geçersiz yapılandırma reddedilir', () => {
  assert.throws(() => loadConfig({ JWT_SECRET, PORT: 'abc' }), /PORT/);
  assert.throws(() => loadConfig({}), /JWT_SECRET/);
  assert.throws(() => loadConfig({ JWT_SECRET: 'kisa' }), /JWT_SECRET/);
  assert.equal(loadConfig({ JWT_SECRET }).port, 3000);
});
