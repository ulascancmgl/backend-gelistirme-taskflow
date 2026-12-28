import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openApiDocument } from '../src/docs/openapi.js';
import { taskSchema } from '../src/validation/task.schema.js';
import { createApi } from './helpers/api.js';

test('Swagger arayüzü ve OpenAPI belgesi açılır', async () => {
  const { anonymous } = createApi();
  const page = await anonymous.get('/api-docs/');
  assert.equal(page.status, 200);
  assert.match(page.text, /swagger-ui/);
  const document = await anonymous.get('/api-docs/openapi.json');
  assert.equal(document.body.openapi, '3.1.0');
});

test('belgedeki her uç gerçekten vardır ve giriş kuralı belgeyle aynıdır', async () => {
  const { anonymous } = createApi();
  for (const [path, item] of Object.entries(openApiDocument.paths)) {
    for (const method of ['get', 'post', 'put', 'patch', 'delete'].filter(name => item[name])) {
      const res = await anonymous[method](path.replace('{id}', '1').replace('{assignee}', 'musa'));
      const isPublic = item[method].security?.length === 0;
      assert.notEqual(res.status, 404, `${method} ${path}`);
      assert.equal(res.status === 401, !isPublic, `${method} ${path}`);
    }
  }
});

test('belgedeki görev alanları doğrulama kurallarıyla aynıdır', () => {
  const { properties, required } = openApiDocument.components.schemas.TaskInput;
  assert.deepEqual(Object.keys(properties).sort(), Object.keys(taskSchema).sort());
  assert.deepEqual(required, Object.keys(taskSchema).filter(name => taskSchema[name].required));
});
