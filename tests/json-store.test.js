import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { createJsonStore } from '../src/database/json-store.js';

let directory;
let file;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'taskflow-store-'));
  file = join(directory, 'taskflow.json');
});
afterEach(() => rmSync(directory, { recursive: true, force: true }));

test('veri yeniden açıldığında korunur ve geçici dosya kalmaz', () => {
  createJsonStore(file).update(data => data.tasks.push({ id: 1 }));
  assert.deepEqual(createJsonStore(file).read().tasks, [{ id: 1 }]);
  assert.deepEqual(readdirSync(directory), ['taskflow.json']);
});

test('değişiklik sırasında hata olursa dosya aynı kalır', () => {
  const store = createJsonStore(file);
  store.update(data => data.tasks.push({ id: 1 }));
  const before = readFileSync(file, 'utf8');
  assert.throws(() =>
    store.update(data => {
      data.tasks = [];
      throw new Error('yarıda kaldı');
    }),
  );
  assert.equal(readFileSync(file, 'utf8'), before);
});

test('bozuk veya beklenmeyen dosyanın üzerine yazılmaz', () => {
  for (const content of ['{bozuk', '[]', 'null', '{"users":[]}']) {
    writeFileSync(file, content);
    assert.throws(() => createJsonStore(file).update(() => {}), /Veri dosyası/);
    assert.equal(readFileSync(file, 'utf8'), content);
  }
});
