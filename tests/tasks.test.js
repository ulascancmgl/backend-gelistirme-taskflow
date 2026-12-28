import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApi, TASK } from './helpers/api.js';

const fieldsOf = res => res.body.error.details.map(detail => detail.field);

test('görev ekleme varsayılanları doldurur ve oluşturanı kaydeder', async () => {
  const api = createApi();
  const manager = await api.signInManager();
  const res = await manager.post('/tasks').send(TASK);
  assert.equal(res.status, 201);
  assert.equal(res.get('Location'), `/tasks/${res.body.data.id}`);
  const { id, createdAt, updatedAt, ...rest } = res.body.data;
  assert.ok(Number.isInteger(id));
  assert.equal(createdAt, updatedAt);
  assert.deepEqual(rest, {
    ...TASK,
    project: null,
    type: 'feature',
    platform: null,
    status: 'pending',
    assignee: null,
    createdBy: 'yonetici',
  });
});

test('görev listelenir, detayı görülür, güncellenir ve silinir', async () => {
  const api = createApi();
  const manager = await api.signInManager();
  await api.signIn('musa');
  const { id } = (await manager.post('/tasks').send(TASK)).body.data;

  const list = await manager.get('/tasks');
  assert.equal(list.status, 200);
  assert.deepEqual(list.body.data.map(task => task.id), [id]);

  const detail = await manager.get(`/tasks/${id}`);
  assert.equal(detail.status, 200);
  assert.equal(detail.body.data.title, TASK.title);

  const updated = await manager
    .put(`/tasks/${id}`)
    .send({ ...TASK, title: 'Yeni başlık', assignee: 'musa', status: 'completed' });
  assert.equal(updated.status, 200);
  assert.deepEqual((await manager.get(`/tasks/${id}`)).body, updated.body);
  assert.equal(updated.body.data.title, 'Yeni başlık');
  assert.equal(updated.body.data.assignee, 'musa');

  const removed = await manager.delete(`/tasks/${id}`);
  assert.equal(removed.status, 204);
  assert.equal(removed.text, '');
  assert.equal((await manager.get(`/tasks/${id}`)).status, 404);
});

test('PUT gönderilmeyen isteğe bağlı alanları sıfırlar, PATCH korur', async () => {
  const api = createApi();
  const manager = await api.signInManager();
  const { id } = (await manager.post('/tasks').send({ ...TASK, project: 'Fitness App' })).body.data;

  const patched = await manager.patch(`/tasks/${id}`).send({ priority: 'low' });
  assert.equal(patched.body.data.priority, 'low');
  assert.equal(patched.body.data.project, 'Fitness App');

  const replaced = await manager.put(`/tasks/${id}`).send(TASK);
  assert.equal(replaced.body.data.project, null);
});

test('olmayan görev 404, geçersiz kimlik 400 döndürür', async () => {
  const api = createApi();
  const manager = await api.signInManager();
  const missing = await Promise.all([
    manager.get('/tasks/999'),
    manager.put('/tasks/999').send({ ...TASK, assignee: 'kimse' }),
    manager.patch('/tasks/999').send({ status: 'completed' }),
    manager.delete('/tasks/999'),
  ]);
  for (const res of missing) assert.equal(res.status, 404);
  for (const id of ['abc', '0', '-1', '1.5']) {
    assert.equal((await manager.get(`/tasks/${id}`)).status, 400, id);
  }
});

test('geçersiz görevde tüm hatalı alanlar birlikte bildirilir', async () => {
  const api = createApi();
  const manager = await api.signInManager();

  const empty = await manager.post('/tasks');
  assert.equal(empty.status, 400);
  assert.equal(empty.body.error.code, 'VALIDATION_ERROR');
  assert.deepEqual(fieldsOf(empty), ['title', 'description', 'priority']);

  const invalid = await manager.post('/tasks').send({
    title: '  a ',
    description: 5,
    priority: 'acil',
    assignee: 'Büyük Harf',
    status: 'bitti',
    createdBy: 'baskasi',
  });
  assert.equal(invalid.status, 400);
  assert.deepEqual(fieldsOf(invalid).sort(), [
    'assignee', 'createdBy', 'description', 'priority', 'status', 'title',
  ]);

  assert.equal((await manager.post('/tasks').send([])).status, 400);
  assert.equal((await manager.post('/tasks').send({ ...TASK, assignee: 'kimse' })).status, 400);
});

test('kontrol karakterleri reddedilir, satır sonu kabul edilir', async () => {
  const api = createApi();
  const manager = await api.signInManager();
  assert.equal((await manager.post('/tasks').send({ ...TASK, title: 'ab\0def' })).status, 400);
  assert.equal((await manager.post('/tasks').send({ ...TASK, description: 'a\nb' })).status, 201);
});

test('çok sayıda bilinmeyen alan yanıtı büyütmez', async () => {
  const api = createApi();
  const manager = await api.signInManager();
  const junk = Object.fromEntries(Array.from({ length: 5000 }, (_, i) => [`alan${i}`, 1]));
  const res = await manager.post('/tasks').send(junk);
  assert.equal(res.status, 400);
  assert.ok(res.text.length < 2000);
});

test('boş PATCH 400 döndürür', async () => {
  const api = createApi();
  const manager = await api.signInManager();
  const { id } = (await manager.post('/tasks').send(TASK)).body.data;
  assert.equal((await manager.patch(`/tasks/${id}`).send({})).status, 400);
});

test('geliştirici görevleri görür ama ekleyemez, değiştiremez, silemez', async () => {
  const api = createApi();
  const [manager, musa] = [await api.signInManager(), await api.signIn('musa')];
  const { id } = (await manager.post('/tasks').send({ ...TASK, assignee: 'musa' })).body.data;

  assert.equal((await musa.get('/tasks')).status, 200);
  assert.equal((await musa.post('/tasks').send(TASK)).status, 403);
  assert.equal((await musa.put(`/tasks/${id}`).send(TASK)).status, 403);
  assert.equal((await musa.delete(`/tasks/${id}`)).status, 403);
  assert.equal((await musa.get(`/tasks/${id}`)).status, 200);
});

test('geliştirici yalnızca kendi görevinin durumunu değiştirir', async () => {
  const api = createApi();
  const manager = await api.signInManager();
  const musa = await api.signIn('musa');
  const elif = await api.signIn('elif');
  const { id } = (await manager.post('/tasks').send({ ...TASK, assignee: 'musa' })).body.data;

  const own = await musa.patch(`/tasks/${id}`).send({ status: 'completed' });
  assert.equal(own.status, 200);
  assert.equal(own.body.data.status, 'completed');

  assert.equal((await elif.patch(`/tasks/${id}`).send({ status: 'pending' })).status, 403);
  const sneaky = await musa.patch(`/tasks/${id}`).send({ status: 'pending', priority: 'low' });
  assert.equal(sneaky.status, 403);
  assert.equal((await musa.get(`/tasks/${id}`)).body.data.status, 'completed');
});
