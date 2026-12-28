import { TASK_PLATFORMS, TASK_PRIORITIES, TASK_STATUSES, TASK_TYPES, ROLES } from '../domain.js';

const ref = name => ({ $ref: `#/components/schemas/${name}` });
const json = (schema, example) => ({ 'application/json': { schema, ...(example && { example }) } });
const body = (schema, example) => ({ required: true, content: json(schema, example) });
const dataOf = schema => ({ type: 'object', required: ['data'], properties: { data: schema } });
const ok = (description, schema) => ({ description, content: json(dataOf(schema)) });
const nullable = schema => ({ ...schema, type: [schema.type, 'null'] });

const errors = (...codes) =>
  Object.fromEntries(codes.map(code => [code, { $ref: `#/components/responses/${code}` }]));

const errorResponse = (description, code, message, details) => ({
  description,
  content: json(ref('Error'), { error: { code, message, ...(details && { details }) } }),
});

const query = (name, schema, description, required = false) => ({
  in: 'query', name, schema, description, required,
});

const listParameters = [
  query('status', { type: 'string', enum: TASK_STATUSES }, 'Duruma göre filtre'),
  query('priority', { type: 'string', enum: TASK_PRIORITIES }, 'Önceliğe göre filtre'),
  query('sort', { type: 'string', enum: ['createdAt', 'updatedAt'], default: 'createdAt' }, 'Sıralama alanı'),
  query('order', { type: 'string', enum: ['asc', 'desc'], default: 'desc' }, 'Sıralama yönü'),
  query('page', { type: 'integer', minimum: 1, default: 1 }, 'Sayfa numarası'),
  query('limit', { type: 'integer', minimum: 1, maximum: 100, default: 20 }, 'Sayfa başına görev'),
];

const taskList = {
  description: 'Görev listesi',
  content: json({
    type: 'object',
    required: ['data', 'pagination'],
    properties: { data: { type: 'array', items: ref('Task') }, pagination: ref('Pagination') },
  }),
};

const taskFields = {
  title: { type: 'string', minLength: 3, maxLength: 120 },
  description: { type: 'string', minLength: 1, maxLength: 2000 },
  priority: { type: 'string', enum: TASK_PRIORITIES },
  assignee: nullable({ type: 'string', description: 'Kayıtlı bir kullanıcı adı' }),
  project: nullable({ type: 'string', maxLength: 80, description: 'Geliştirilen uygulama' }),
  type: { type: 'string', enum: TASK_TYPES, default: 'feature' },
  platform: { type: ['string', 'null'], enum: [...TASK_PLATFORMS, null] },
  status: { type: 'string', enum: TASK_STATUSES, default: 'pending' },
};

const taskExample = {
  title: 'Giriş ekranındaki çökmeyi düzelt',
  description: 'Boş parola ile giriş denendiğinde uygulama kapanıyor.',
  priority: 'high',
  assignee: 'musa',
  project: 'Fitness App',
  type: 'bug',
  platform: 'ios',
  status: 'pending',
};

const countReport = {
  type: 'object',
  properties: { status: { type: 'string', enum: TASK_STATUSES }, count: { type: 'integer' } },
};

const counts = keys => ({
  type: 'object',
  properties: Object.fromEntries(keys.map(key => [key, { type: 'integer' }])),
});

const operation = (tag, summary, responses, extra = {}) => ({
  tags: [tag], summary, responses, ...extra,
});
const PUBLIC = { security: [] };

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'TaskFlow API',
    version: '1.0.0',
    description:
      'Mobil uygulama stüdyosu için görev dağılımı API\'si.\n\n' +
      '**Denemek için:** `npm run seed` ile demo hesaplarını ekleyin, `POST /auth/login` ile giriş yapın, ' +
      'dönen `token` değerini **Authorize** düğmesine yapıştırın.',
    license: { name: 'MIT', identifier: 'MIT' },
  },
  servers: [{ url: '/' }],
  security: [{ bearerAuth: [] }],
  tags: [
    { name: 'Kimlik', description: 'Kayıt ve giriş' },
    { name: 'Görevler', description: 'Görev yönetimi' },
    { name: 'Raporlar', description: 'Görev sayıları ve özet' },
    { name: 'Sistem', description: 'Sunucu durumu' },
  ],
  paths: {
    '/auth/register': {
      post: operation(
        'Kimlik',
        'Geliştirici hesabı oluşturur',
        { 201: ok('Hesap oluşturuldu', ref('User')), ...errors(400, 409, 429) },
        {
          ...PUBLIC,
          requestBody: body(ref('RegisterInput'), {
            username: 'ayse', fullName: 'Ayşe Demo', password: 'guclu-bir-parola',
          }),
        },
      ),
    },
    '/auth/login': {
      post: operation(
        'Kimlik',
        'Giriş yapar ve 1 saat geçerli token döndürür',
        {
          200: ok('Giriş başarılı', {
            type: 'object',
            required: ['token', 'user'],
            properties: { token: { type: 'string' }, user: ref('User') },
          }),
          ...errors(400, 401, 429),
        },
        {
          ...PUBLIC,
          requestBody: body(ref('LoginInput'), { username: 'yonetici', password: 'taskflow-demo' }),
        },
      ),
    },
    '/auth/me': {
      get: operation('Kimlik', 'Giriş yapan kullanıcıyı gösterir', {
        200: ok('Kullanıcı', ref('User')), ...errors(401),
      }),
    },
    '/tasks': {
      get: operation(
        'Görevler', 'Görevleri listeler', { 200: taskList, ...errors(400, 401) },
        { parameters: listParameters },
      ),
      post: operation(
        'Görevler',
        'Görev ekler (yönetici)',
        { 201: ok('Görev oluşturuldu', ref('Task')), ...errors(400, 401, 403) },
        { requestBody: body(ref('TaskInput'), taskExample) },
      ),
    },
    '/tasks/search': {
      get: operation(
        'Görevler', 'Başlık ve açıklamada arar', { 200: taskList, ...errors(400, 401) },
        {
          parameters: [
            query('keyword', { type: 'string', minLength: 1, maxLength: 100 }, 'Aranan metin', true),
            ...listParameters,
          ],
        },
      ),
    },
    '/tasks/assignee/{assignee}': {
      get: operation(
        'Görevler', 'Bir kişiye atanan görevleri listeler', { 200: taskList, ...errors(400, 401) },
        {
          parameters: [
            { in: 'path', name: 'assignee', required: true, schema: { type: 'string' }, example: 'musa' },
            ...listParameters,
          ],
        },
      ),
    },
    '/tasks/{id}': {
      parameters: [
        { in: 'path', name: 'id', required: true, schema: { type: 'integer', minimum: 1 }, example: 1 },
      ],
      get: operation('Görevler', 'Görev detayını gösterir', {
        200: ok('Görev', ref('Task')), ...errors(400, 401, 404),
      }),
      put: operation(
        'Görevler',
        'Görevin tamamını günceller (yönetici)',
        { 200: ok('Güncel görev', ref('Task')), ...errors(400, 401, 403, 404) },
        {
          description: 'Gönderilmeyen isteğe bağlı alanlar varsayılan değerine döner.',
          requestBody: body(ref('TaskInput'), { ...taskExample, status: 'completed' }),
        },
      ),
      patch: operation(
        'Görevler',
        'Yalnızca gönderilen alanları günceller',
        { 200: ok('Güncel görev', ref('Task')), ...errors(400, 401, 403, 404) },
        {
          description: 'Geliştirici yalnızca kendisine atanan görevin `status` alanını değiştirebilir.',
          requestBody: body(ref('TaskPatch'), { status: 'in_progress' }),
        },
      ),
      delete: operation('Görevler', 'Görevi siler (yönetici)', {
        204: { description: 'Görev silindi' }, ...errors(400, 401, 403, 404),
      }),
    },
    '/reports/completed': {
      get: operation('Raporlar', 'Tamamlanan görev sayısı', {
        200: ok('Sayı', countReport), ...errors(401),
      }),
    },
    '/reports/pending': {
      get: operation('Raporlar', 'Bekleyen görev sayısı', {
        200: ok('Sayı', countReport), ...errors(401),
      }),
    },
    '/reports/summary': {
      get: operation('Raporlar', 'Genel sistem özeti', {
        200: ok('Özet', ref('Summary')), ...errors(401),
      }),
    },
    '/health': {
      get: operation(
        'Sistem',
        'Sunucunun çalıştığını bildirir',
        { 200: ok('Çalışıyor', { type: 'object', properties: { status: { type: 'string', const: 'ok' } } }) },
        PUBLIC,
      ),
    },
  },
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    responses: {
      400: errorResponse('Eksik veya geçersiz veri', 'VALIDATION_ERROR', 'Gönderilen veri geçersiz.', [
        { field: 'title', message: 'title alanı zorunludur.' },
      ]),
      401: errorResponse('Giriş gerekli veya bilgiler hatalı', 'UNAUTHORIZED', 'Bu işlem için giriş yapmalısınız.'),
      403: errorResponse('Yetki yok', 'FORBIDDEN', 'Bu işlem için yönetici yetkisi gerekir.'),
      404: errorResponse('Kayıt bulunamadı', 'NOT_FOUND', 'Görev bulunamadı.'),
      409: errorResponse('Kullanıcı adı kullanılıyor', 'CONFLICT', 'Bu kullanıcı adı kullanılıyor.'),
      429: errorResponse('Çok fazla deneme', 'TOO_MANY_REQUESTS', 'Çok fazla deneme yapıldı. Lütfen daha sonra yeniden deneyin.'),
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          username: { type: 'string' },
          fullName: { type: 'string' },
          role: { type: 'string', enum: Object.values(ROLES) },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      RegisterInput: {
        type: 'object',
        additionalProperties: false,
        required: ['username', 'fullName', 'password'],
        properties: {
          username: { type: 'string', pattern: '^[a-z0-9_-]{3,30}$' },
          fullName: { type: 'string', minLength: 2, maxLength: 80 },
          password: { type: 'string', format: 'password', minLength: 8, maxLength: 128 },
        },
      },
      LoginInput: {
        type: 'object',
        additionalProperties: false,
        required: ['username', 'password'],
        properties: {
          username: { type: 'string' },
          password: { type: 'string', format: 'password' },
        },
      },
      TaskInput: {
        type: 'object',
        additionalProperties: false,
        required: ['title', 'description', 'priority'],
        properties: taskFields,
      },
      TaskPatch: {
        type: 'object', additionalProperties: false, minProperties: 1, properties: taskFields,
      },
      Task: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          ...taskFields,
          createdBy: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Pagination: counts(['page', 'limit', 'total', 'totalPages']),
      Summary: {
        type: 'object',
        properties: {
          total: { type: 'integer' },
          byStatus: counts(TASK_STATUSES),
          byPriority: counts(TASK_PRIORITIES),
          byAssignee: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                assignee: { type: ['string', 'null'] },
                total: { type: 'integer' },
                byStatus: counts(TASK_STATUSES),
              },
            },
          },
        },
      },
      Error: {
        type: 'object',
        required: ['error'],
        properties: {
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
              details: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: { field: { type: 'string' }, message: { type: 'string' } },
                },
              },
            },
          },
        },
      },
    },
  },
};
