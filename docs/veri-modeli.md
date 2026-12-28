# Veri Modeli

Veriler SQLite üzerinde, iki ilişkili tabloda tutulur.

```mermaid
erDiagram
    USERS ||--o{ TASKS : "atanır (assignee)"
    USERS ||--o{ TASKS : "oluşturur (createdBy)"
    USERS {
        integer id PK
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
| `username` | 3-30 karakter; küçük harf (a-z), rakam, `_`, `-`; benzersiz |
| `fullName` | 2-80 karakter |
| `password` | 8-128 karakter; yalnızca scrypt özeti saklanır, API yanıtlarında yer almaz |
| `role` | `manager` veya `developer`; yeni kayıtlar her zaman `developer` olur |
