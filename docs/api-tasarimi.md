# API Tasarımı

## Mimari

```mermaid
flowchart LR
    I[İstemci] --> L[Logger]
    L --> R[Routes]
    R --> M[Kimlik ve doğrulama<br/>middleware]
    M --> C[Controllers]
    C --> S[Services]
    S --> P[Repositories]
    P --> D[(JSON dosyası)]
```

| Katman | Sorumluluk |
|---|---|
| Routes | URL ve HTTP metodunu doğru işleve bağlar |
| Middleware | Loglama, kimlik doğrulama, girdi doğrulama, hata yanıtı |
| Controllers | HTTP isteğini okur, HTTP yanıtını yazar |
| Services | İş kuralları ve yetki kararları |
| Repositories | Veri okuma ve yazma |

## Endpoint listesi

### Görevler (tümü giriş gerektirir)

| Metot | Yol | Açıklama | Yetki | Başarı |
|---|---|---|---|---|
| POST | `/tasks` | Görev ekleme | manager | 201 |
| GET | `/tasks` | Listeleme, filtreleme, sıralama, sayfalama | herkes | 200 |
| GET | `/tasks/search?keyword=` | Başlık ve açıklamada arama | herkes | 200 |
| GET | `/tasks/assignee/:username` | Kişiye atanan görevler | herkes | 200 |
| GET | `/tasks/:id` | Görev detayı | herkes | 200 |
| PUT | `/tasks/:id` | Görevin tamamını güncelleme | manager | 200 |
| PATCH | `/tasks/:id` | Kısmi güncelleme | manager; developer yalnızca kendi görevinin `status` alanı | 200 |
| DELETE | `/tasks/:id` | Görev silme | manager | 204 |

Liste parametreleri: `status`, `priority`, `sort` (`createdAt`, `updatedAt`), `order` (`desc` varsayılan, `asc`),
`page` (varsayılan 1), `limit` (varsayılan 20, en fazla 100).

### Kimlik

| Metot | Yol | Açıklama | Yetki | Başarı |
|---|---|---|---|---|
| POST | `/auth/register` | Kayıt (`developer` rolüyle) | açık | 201 |
| POST | `/auth/login` | Giriş, JWT üretir | açık | 200 |
| GET | `/auth/me` | Giriş yapan kullanıcı | giriş | 200 |

### Raporlar ve sistem

| Metot | Yol | Açıklama | Yetki | Başarı |
|---|---|---|---|---|
| GET | `/reports/completed` | Tamamlanan görev sayısı | giriş | 200 |
| GET | `/reports/pending` | Bekleyen görev sayısı | giriş | 200 |
| GET | `/reports/summary` | Durum, öncelik ve kişi bazında özet | giriş | 200 |
| GET | `/health` | Sunucu durumu | açık | 200 |
| GET | `/api-docs` | Swagger arayüzü | açık | 200 |

## Yanıt biçimi

Tek kayıt `{ "data": { ... } }`, liste `{ "data": [ ... ], "pagination": { "page", "limit", "total", "totalPages" } }`
biçimindedir. Hatalar tek bir yapıyı izler:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Gönderilen veri geçersiz.",
    "details": [{ "field": "title", "message": "title alanı zorunludur." }]
  }
}
```

| Kod | Anlamı |
|---|---|
| 400 | Eksik veya geçersiz veri |
| 401 | Token yok, geçersiz ya da süresi dolmuş |
| 403 | Yetki yok |
| 404 | Kayıt veya yol bulunamadı |
| 409 | Kullanıcı adı kullanılıyor |
| 429 | Çok fazla giriş veya kayıt denemesi |
| 500 | Beklenmeyen hata; ayrıntı istemciye gönderilmez |

## Tehdit modeli

| Tehdit | Önlem |
|---|---|
| Kayıtta kendini yönetici yapma | `role` alanı kabul edilmez, istek 400 ile reddedilir |
| Parola tahmini | IP başına 15 dakikada 10 hatalı deneme; kullanıcı adı ve parola hatasında aynı mesaj. Çok sayıda IP'den yapılan tahmin ayrıca engellenmez |
| Giriş ucunu aşırı yükleme | IP başına 15 dakikada en fazla 100 giriş |
| Kullanıcı adı keşfi | Kullanıcı yoksa da aynı maliyette parola kontrolü yapılır. Kayıt ucundaki 409 yanıtı adın kullanıldığını yine de gösterir; bu, bilinçli kabul edilen bir sınırdır |
| Veri dosyası sızıntısı | Parolalar kullanıcıya özel tuz ile scrypt özeti olarak saklanır |
| Sahte token | Yalnızca HS256, en az 32 karakterlik gizli anahtar, 1 saatlik süre |
| Eski yetkiyle erişim | Rol token'dan değil, her istekte veri dosyasından okunur |
| İstenmeyen alan yazma | Şemada olmayan her alan 400 ile reddedilir |
| Loglardan sızıntı | Logger yalnızca yol yazar; sorgu dizesi, gövde ve token loglanmaz |
| Aşırı büyük istek | JSON gövdesi 100 KB ile sınırlıdır |
