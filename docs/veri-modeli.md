# Veri Modeli

Veriler sunucu gerektirmeyen tek bir JSON dosyasında (`data/taskflow.json`), iki ilişkili listede tutulur.

```mermaid
erDiagram
    USERS ||--o{ TASKS : "atanır (assignee)"
    USERS ||--o{ TASKS : "oluşturur (createdBy)"
    USERS {
        uuid id PK
        text username UK
        text fullName
        text passwordHash
        text role
        text createdAt
    }
    TASKS {
        integer id PK
        text title
        text description
        text project
        text type
        text platform
        text priority
        text status
        text assignee FK
        text createdBy FK
        text createdAt
        text updatedAt
    }
```

## Görev (Task)

| Alan | Zorunlu | Kural | Varsayılan |
|---|---|---|---|
| `id` | Otomatik | Pozitif tam sayı | - |
| `title` | Evet | 3-120 karakter | - |
| `description` | Evet | 1-2000 karakter | - |
| `priority` | Evet | `low`, `medium`, `high` | - |
| `assignee` | Hayır | Kayıtlı bir kullanıcı adı veya `null` | `null` (atanmamış) |
| `project` | Hayır | Geliştirilen uygulamanın adı, 1-80 karakter veya `null` | `null` |
| `type` | Hayır | `feature`, `bug`, `design`, `release` | `feature` |
| `platform` | Hayır | `ios`, `android`, `backend` veya `null` | `null` |
| `status` | Hayır | `pending`, `in_progress`, `completed` | `pending` |
| `createdBy` | Otomatik | Görevi oluşturan kullanıcı adı | - |
| `createdAt`, `updatedAt` | Otomatik | ISO 8601, UTC | - |

## Kullanıcı (User)

| Alan | Kural |
|---|---|
| `id` | Rastgele UUID; hiçbir zaman yeniden kullanılmaz |
| `username` | 3-30 karakter; küçük harf (a-z), rakam, `_`, `-`; benzersiz |
| `fullName` | 2-80 karakter |
| `password` | 8-128 karakter; yalnızca scrypt özeti saklanır, API yanıtlarında yer almaz |
| `role` | `manager` veya `developer`; yeni kayıtlar her zaman `developer` olur |

## Dosya yapısı

```json
{
  "users": [{ "id": "0b9f...", "username": "yonetici", "fullName": "Demo Yönetici", "passwordHash": "...", "role": "manager", "createdAt": "..." }],
  "tasks": [{ "id": 1, "title": "Giriş ekranındaki çökmeyi düzelt", "priority": "high", "assignee": "musa", "createdBy": "yonetici" }],
  "nextTaskId": 2
}
```

- Örnekte görevin bazı alanları kısaltılmıştır.
- `nextTaskId`, silinen bir görevin kimliğinin yeniden kullanılmasını önler.
- Her değişiklik önce geçici bir dosyaya yazılır, ardından asıl dosyanın yerine geçer; yarıda kesilen yazma veriyi bozmaz.
- Dosya tek bir sunucu süreci için tasarlanmıştır; `create-manager` komutu sunucu kapalıyken çalıştırılmalıdır. Çok sayıda kayıt veya birden fazla sunucu gerekirse yalnızca
  repository katmanı değiştirilerek bir veritabanına geçilebilir.
