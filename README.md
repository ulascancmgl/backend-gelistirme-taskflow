![TaskFlow](docs/images/banner.svg)

[![CI](https://github.com/ulascancmgl/backend-gelistirme-taskflow/actions/workflows/ci.yml/badge.svg)](https://github.com/ulascancmgl/backend-gelistirme-taskflow/actions/workflows/ci.yml)
[![Security](https://github.com/ulascancmgl/backend-gelistirme-taskflow/actions/workflows/security.yml/badge.svg)](https://github.com/ulascancmgl/backend-gelistirme-taskflow/actions/workflows/security.yml)
![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A5%2022.13-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue)](LICENSE)

**Türkçe** · [English](README.en.md)

TaskFlow, mobil uygulama geliştiren bir yazılım ekibinin görev dağılımını yöneten REST API'dir. Yönetici görevi
oluşturur ve atar, geliştirici kendi görevinin durumunu günceller, raporlar genel durumu gösterir.

Backend Geliştirme eğitiminin bitirme projesidir: [Proje Tanıtım Dokümanı (PDF)](<docs/Backend Geliştirme - Proje Tanıtım Dokümanı.pdf>)

## Özellikler

- **Görev yönetimi:** ekleme, listeleme, detay, güncelleme, silme
- **Logger middleware:** her isteğin zaman damgası, metodu, yolu, durum kodu ve süresi
- **JWT ile giriş:** yönetici ve geliştirici rolleri, scrypt ile saklanan parolalar, giriş deneme sınırı
- **Doğrulama:** hatalı alanların tümünü bildiren 400 yanıtları
- **Sorgular:** filtreleme, Türkçe karaktere duyarsız arama, sıralama, sayfalama
- **Raporlar:** tamamlanan ve bekleyen görev sayıları, genel özet
- **JSON veri dosyası:** veritabanı sunucusu gerekmez

## Kurulum

[Node.js](https://nodejs.org) 22.13 veya üzeri gerekir.

```bash
git clone https://github.com/ulascancmgl/backend-gelistirme-taskflow.git
cd backend-gelistirme-taskflow
npm install
npm run setup   # rastgele anahtarlı .env dosyasını oluşturur
npm run seed    # demo hesaplarını ve örnek görevleri ekler
npm start
```

Sunucu `http://localhost:3000`, Swagger arayüzü `http://localhost:3000/api-docs` adresinde açılır.

| Demo hesabı | Rol | Parola |
|---|---|---|
| `yonetici` | Yönetici | `taskflow-demo` |
| `musa`, `elif` | Geliştirici | `taskflow-demo` |

Demo parolası herkese açıktır, yalnızca yerel deneme içindir. Gerçek kullanımda `npm run seed` yerine, sunucu
kapalıyken `npm run create-manager -- <kullanici-adi> "<Ad Soyad>"` ile yönetici hesabı açın.

## Swagger

`POST /auth/login` ile giriş yapıp dönen `token` değerini **Authorize** düğmesine yapıştırın.

![Swagger arayüzü](docs/images/swagger.png)

## Endpoint'ler

| Metot | Yol | Açıklama | Yetki |
|---|---|---|---|
| POST | `/tasks` | Görev ekleme | Yönetici |
| GET | `/tasks` | Görev listeleme | Giriş |
| GET | `/tasks/:id` | Görev detayı | Giriş |
| PUT | `/tasks/:id` | Görev güncelleme | Yönetici |
| PATCH | `/tasks/:id` | Kısmi güncelleme | Yönetici; geliştirici yalnızca kendi görevinin durumu |
| DELETE | `/tasks/:id` | Görev silme | Yönetici |
| GET | `/tasks/search?keyword=` | Arama | Giriş |
| GET | `/tasks/assignee/:username` | Kişinin görevleri | Giriş |
| GET | `/reports/completed`, `/pending`, `/summary` | Raporlar | Giriş |
| POST | `/auth/register`, `/auth/login` | Kayıt ve giriş | Açık |
| GET | `/auth/me` | Giriş yapan kullanıcı | Giriş |

Liste parametreleri: `status`, `priority`, `sort`, `order`, `page`, `limit`. Örnek:
`GET /tasks?status=pending&priority=high&page=1&limit=10`

## Mimari

```mermaid
flowchart LR
    I[İstemci] --> L[Logger] --> R[Routes] --> M[Kimlik ve doğrulama] --> C[Controllers] --> S[Services] --> P[Repositories] --> D[(JSON dosyası)]
```

```text
src/
├── routes/         URL ve metot eşlemesi
├── middleware/     logger, kimlik doğrulama, girdi doğrulama, hata yanıtı
├── controllers/    HTTP isteği ve yanıtı
├── services/       iş kuralları ve yetkiler
├── repositories/   veri okuma ve yazma
├── database/       JSON dosyası
├── validation/     alan kuralları
├── security/       parola özeti ve token
└── docs/           OpenAPI belgesi
```

Ayrıntılar: [API tasarımı ve tehdit modeli](docs/api-tasarimi.md) · [Veri modeli](docs/veri-modeli.md)

## Test

```bash
npm test
npm run lint
```

**Postman:** [koleksiyonu](<postman/Backend Geliştirme - TaskFlow.postman_collection.json>) içe aktarın, sunucuyu
başlatın ve istekleri sırayla gönderin. İlk istek giriş yapar, token diğer isteklere otomatik eklenir.

### Postman ekran görüntüleri

Temel CRUD testleri aşağıdadır. 26 isteğin tamamı: [Postman test galerisi](docs/ekran-goruntuleri/README.md)

**1. Görev ekleme:** `POST /tasks` → `201 Created`

![Görev ekleme](docs/ekran-goruntuleri/01-gorev-ekleme.png)

**2. Görev listeleme:** `GET /tasks` → `200 OK`

![Görev listeleme](docs/ekran-goruntuleri/02-gorev-listeleme.png)

**3. Görev detayı:** `GET /tasks/:id` → `200 OK`

![Görev detayı](docs/ekran-goruntuleri/03-gorev-detayi.png)

**4. Görev güncelleme:** `PUT /tasks/:id` → `200 OK`

![Görev güncelleme](docs/ekran-goruntuleri/04-gorev-guncelleme.png)

**5. Görev silme:** `DELETE /tasks/:id` → `204 No Content`

![Görev silme](docs/ekran-goruntuleri/05-gorev-silme.png)

## Docker

```bash
docker build -t taskflow .
docker run -p 3000:3000 --env-file .env -v taskflow-data:/app/data taskflow
```

## Sınırlar

- JSON dosyası tek sunucu süreci ve küçük ekipler için uygundur.
- Kayıt herkese açıktır; kayıt olan herkes görevleri görebilir.
- Token'lar 1 saat geçerlidir, süresi dolmadan iptal edilemez.

## Lisans

[MIT](LICENSE)
