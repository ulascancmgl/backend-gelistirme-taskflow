import assert from 'node:assert/strict';
import { test } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config/env.js';

test('GET /health sunucunun çalıştığını bildirir', async () => {
  const res = await request(createApp()).get('/health');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { data: { status: 'ok' } });
});

test('bilinmeyen yol 404 ve JSON hata döndürür', async () => {
  const res = await request(createApp()).get('/yok');
  assert.equal(res.status, 404);
  assert.equal(res.body.error.code, 'NOT_FOUND');
});

test('bozuk JSON 400 döndürür', async () => {
  const res = await request(createApp())
    .post('/health')
    .set('Content-Type', 'application/json')
    .send('{"title":');
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'INVALID_JSON');
});

test('100 KB üstündeki gövde 413 döndürür', async () => {
  const res = await request(createApp())
    .post('/health')
    .send({ text: 'a'.repeat(101 * 1024) });
  assert.equal(res.status, 413);
});

test('geçersiz PORT ile yapılandırma reddedilir', () => {
  assert.throws(() => loadConfig({ PORT: 'abc' }), /PORT/);
  assert.equal(loadConfig({}).port, 3000);
});
