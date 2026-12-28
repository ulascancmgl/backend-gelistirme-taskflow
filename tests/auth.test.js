import assert from 'node:assert/strict';
import { readFileSync, rmSync } from 'node:fs';
import { test } from 'node:test';
import jwt from 'jsonwebtoken';
import { createApi, JWT_SECRET, PASSWORD, TASK } from './helpers/api.js';

const ACCOUNT = { username: 'musa', fullName: 'Musa Test', password: PASSWORD };
const bearer = token => ({ Authorization: `Bearer ${token}` });

test('kayıt, giriş ve /auth/me birlikte çalışır; parola özeti hiç dönmez', async () => {
  const { anonymous } = createApi();
  const registered = await anonymous.post('/auth/register').send(ACCOUNT);
  assert.equal(registered.status, 201);
  assert.equal(registered.body.data.role, 'developer');

  const login = await anonymous
    .post('/auth/login')
    .send({ username: ACCOUNT.username, password: PASSWORD });
  assert.equal(login.status, 200);

  const me = await anonymous.get('/auth/me').set(bearer(login.body.data.token));
  assert.equal(me.status, 200);
  assert.deepEqual(me.body.data, registered.body.data);
  for (const res of [registered, login, me]) assert.doesNotMatch(res.text, /password/i);
});

test('kayıtta rol gönderilemez', async () => {
  const { anonymous } = createApi();
  const res = await anonymous.post('/auth/register').send({ ...ACCOUNT, role: 'manager' });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.details[0].field, 'role');
});

test('aynı kullanıcı adı aynı anda kaydedilse de yalnızca biri kabul edilir', async () => {
  const { anonymous } = createApi();
  const results = await Promise.all(
    [1, 2].map(() => anonymous.post('/auth/register').send(ACCOUNT)),
  );
  assert.deepEqual(results.map(res => res.status).sort(), [201, 409]);
});

test('yanlış parola ve bilinmeyen kullanıcı aynı yanıtı alır', async () => {
  const api = createApi();
  await api.signIn('musa');
  const wrong = await api.anonymous
    .post('/auth/login')
    .send({ username: 'musa', password: 'yanlis-parola' });
  const unknown = await api.anonymous
    .post('/auth/login')
    .send({ username: 'kimse', password: 'yanlis-parola' });
  assert.equal(wrong.status, 401);
  assert.equal(unknown.status, 401);
  assert.deepEqual(wrong.body, unknown.body);
});

test('parolalar veri dosyasında tuzlu özet olarak saklanır', async () => {
  const api = createApi();
  await api.signIn('musa');
  await api.signIn('elif');
  const [musa, elif] = api.store.read().users;
  assert.notEqual(musa.passwordHash, elif.passwordHash);
  assert.ok(!readFileSync(api.dataFile, 'utf8').includes(PASSWORD));
});

test('token olmadan her korumalı uç 401 döndürür', async () => {
  const { anonymous } = createApi();
  const requests = [
    anonymous.get('/auth/me'),
    anonymous.get('/tasks'),
    anonymous.post('/tasks').send(TASK),
    anonymous.get('/tasks/1'),
    anonymous.put('/tasks/1').send(TASK),
    anonymous.patch('/tasks/1').send({ status: 'completed' }),
    anonymous.delete('/tasks/1'),
  ];
  for (const res of await Promise.all(requests)) {
    assert.equal(res.status, 401);
    assert.equal(res.get('WWW-Authenticate'), 'Bearer');
  }
});

test('sahte, süresi dolmuş ve imzasız tokenlar reddedilir', async () => {
  const api = createApi();
  const { user } = await api.signIn('musa');
  const claims = { sub: user.id, iss: 'taskflow' };
  const now = Math.floor(Date.now() / 1000);
  const tokens = {
    'yanlış anahtar': jwt.sign(claims, 'baska-bir-gizli-anahtar-0123456789abcdef'),
    'süresi dolmuş': jwt.sign({ ...claims, exp: now - 1 }, JWT_SECRET),
    'başka algoritma': jwt.sign(claims, JWT_SECRET, { algorithm: 'HS512' }),
    'imzasız': jwt.sign(claims, null, { algorithm: 'none' }),
    'başka yayıncı': jwt.sign({ ...claims, iss: 'baska' }, JWT_SECRET),
    'bozuk': 'abc',
    'JSON olmayan yük': [Buffer.from('{"typ":"JWT","alg":"HS256"}').toString('base64url'), 'YWJj', 'YWJj'].join('.'),
  };
  for (const [name, token] of Object.entries(tokens)) {
    const res = await api.anonymous.get('/auth/me').set(bearer(token));
    assert.equal(res.status, 401, name);
  }
});

test('silinen kullanıcının tokenı geçersiz olur, rol değişikliği hemen uygulanır', async () => {
  const api = createApi();
  const musa = await api.signIn('musa');
  api.store.update(data => (data.users[0].role = 'manager'));
  assert.equal((await musa.get('/auth/me')).body.data.role, 'manager');
  api.store.update(data => (data.users = []));
  assert.equal((await musa.get('/auth/me')).status, 401);
});

test('veri dosyası sıfırlanınca eski token yeni bir kullanıcıya denk gelmez', async () => {
  const api = createApi();
  const musa = await api.signIn('musa');
  rmSync(api.dataFile);
  await api.signInManager();
  assert.equal((await musa.get('/auth/me')).status, 401);
});

test('başarısız girişler sınırlanır, başarılı girişler sayılmaz', async () => {
  const api = createApi({ authAttemptLimit: 2 });
  await api.signIn('musa');
  const login = password => api.anonymous.post('/auth/login').send({ username: 'musa', password });

  for (let i = 0; i < 3; i++) assert.equal((await login(PASSWORD)).status, 200);
  assert.equal((await login('yanlis')).status, 401);
  assert.equal((await login('yanlis')).status, 401);
  const blocked = await login(PASSWORD);
  assert.equal(blocked.status, 429);
  assert.equal(blocked.body.error.code, 'TOO_MANY_REQUESTS');
});

test('proxy arkasındaki istemciler ayrı ayrı sınırlanır', async () => {
  const api = createApi({ authAttemptLimit: 1, proxyHops: 1 });
  const login = ip =>
    api.anonymous
      .post('/auth/login')
      .set('X-Forwarded-For', ip)
      .send({ username: 'kimse', password: 'yanlis' });
  assert.equal((await login('203.0.113.1')).status, 401);
  assert.equal((await login('203.0.113.1')).status, 429);
  assert.equal((await login('203.0.113.2')).status, 401);
});

test('eşzamanlı doğru girişler kullanıcıyı kilitlemez', async () => {
  const api = createApi({ authAttemptLimit: 2 });
  await api.signIn('musa');
  const login = () =>
    api.anonymous.post('/auth/login').send({ username: 'musa', password: PASSWORD });
  await Promise.all(Array.from({ length: 6 }, login));
  assert.equal((await login()).status, 200);
});
