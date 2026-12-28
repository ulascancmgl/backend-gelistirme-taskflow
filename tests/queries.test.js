import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApi, TASK } from './helpers/api.js';

async function createSeededApi() {
  const api = createApi();
  const manager = await api.signInManager();
  await api.signIn('musa');
  const tasks = [
    { title: 'GİRİŞ ekranı', priority: 'high', status: 'completed', assignee: 'musa' },
    { title: 'Backend raporu', priority: 'low', status: 'pending', assignee: 'musa' },
    { title: 'Mağaza yayını', priority: 'high', status: 'pending', description: '%100 hazır' },
  ];
  for (const task of tasks) await manager.post('/tasks').send({ ...TASK, ...task });
  return { ...api, manager, ids: async path => (await manager.get(path)).body.data.map(t => t.id) };
}

test('durum, öncelik ve kişiye göre filtreler birlikte de çalışır', async () => {
  const { ids } = await createSeededApi();
  assert.deepEqual(await ids('/tasks?status=pending'), [3, 2]);
  assert.deepEqual(await ids('/tasks?priority=high'), [3, 1]);
  assert.deepEqual(await ids('/tasks?priority=high&status=pending'), [3]);
  assert.deepEqual(await ids('/tasks/assignee/musa'), [2, 1]);
  assert.deepEqual(await ids('/tasks/assignee/musa?status=completed'), [1]);
  assert.deepEqual(await ids('/tasks/assignee/kimse'), []);
});

test('arama başlık ve açıklamada, Türkçe harflere duyarsız yapılır', async () => {
  const { ids } = await createSeededApi();
  assert.deepEqual(await ids('/tasks/search?keyword=backend'), [2]);
  assert.deepEqual(await ids(`/tasks/search?keyword=${encodeURIComponent('giriş')}`), [1]);
  assert.deepEqual(await ids('/tasks/search?keyword=%25100'), [3]);
  assert.deepEqual(await ids('/tasks/search?keyword=yok'), []);
});

test('sıralama ve sayfalama', async () => {
  const { ids, manager } = await createSeededApi();
  assert.deepEqual(await ids('/tasks?sort=createdAt'), [3, 2, 1]);
  assert.deepEqual(await ids('/tasks?sort=createdAt&order=asc'), [1, 2, 3]);
  const res = await manager.get('/tasks?page=2&limit=2&order=asc');
  assert.deepEqual(res.body.data.map(task => task.id), [3]);
  assert.deepEqual(res.body.pagination, { page: 2, limit: 2, total: 3, totalPages: 2 });
  assert.deepEqual(await ids('/tasks?page=9'), []);
});

test('geçersiz sorgu parametreleri 400 döndürür', async () => {
  const { manager } = await createSeededApi();
  for (const query of [
    '?status=bitti', '?priority=acil', '?sort=passwordHash', '?page=0', '?limit=101',
    '?limit=abc', '?status=pending&status=completed', '?bilinmeyen=1', '/search', '/search?keyword=',
  ]) {
    assert.equal((await manager.get(`/tasks${query}`)).status, 400, query);
  }
});

test('raporlar doğru sayıları verir', async () => {
  const { manager } = await createSeededApi();
  const data = async path => (await manager.get(path)).body.data;
  assert.deepEqual(await data('/reports/completed'), { status: 'completed', count: 1 });
  assert.deepEqual(await data('/reports/pending'), { status: 'pending', count: 2 });
  assert.deepEqual(await data('/reports/summary'), {
    total: 3,
    byStatus: { pending: 2, in_progress: 0, completed: 1 },
    byPriority: { low: 1, medium: 0, high: 2 },
    byAssignee: [
      { assignee: 'musa', total: 2, byStatus: { pending: 1, in_progress: 0, completed: 1 } },
      { assignee: null, total: 1, byStatus: { pending: 1, in_progress: 0, completed: 0 } },
    ],
  });
});

test('raporlar giriş gerektirir ve boş sistemde sıfır döner', async () => {
  const api = createApi();
  assert.equal((await api.anonymous.get('/reports/summary')).status, 401);
  const musa = await api.signIn('musa');
  const { data } = (await musa.get('/reports/summary')).body;
  assert.equal(data.total, 0);
  assert.deepEqual(data.byAssignee, []);
});
