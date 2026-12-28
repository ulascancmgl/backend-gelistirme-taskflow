# Postman Test Ekran Görüntüleri

Koleksiyondaki 26 isteğin tamamı, `npm run seed` ile eklenen demo verisi üzerinde sırayla gönderilmiştir. 4xx sonuçları
beklenen yanıtlardır: API'nin geçersiz veya yetkisiz istekleri reddettiğini gösterir. Giriş yanıtlarındaki token'lar
gizlenmiştir.

### 1 - Temel CRUD testleri

| No | Test | İstek | Sonuç |
|---|---|---|---|
| 0 | [Giriş (yönetici)](00-giris-yonetici.png) | `POST /auth/login` | `200 OK` |
| 1 | [Görev ekleme](01-gorev-ekleme.png) | `POST /tasks` | `201 Created` |
| 2 | [Görev listeleme](02-gorev-listeleme.png) | `GET /tasks` | `200 OK` |
| 3 | [Görev detayı](03-gorev-detayi.png) | `GET /tasks/:id` | `200 OK` |
| 4 | [Görev güncelleme](04-gorev-guncelleme.png) | `PUT /tasks/:id` | `200 OK` |
| 5 | [Görev silme](05-gorev-silme.png) | `DELETE /tasks/:id` | `204 No Content` |
| 6 | [Silinen görev bulunamaz](06-silinen-gorev-404.png) | `GET /tasks/:id` | `404 Not Found` |

### 2 - Filtreleme ve raporlar

| No | Test | İstek | Sonuç |
|---|---|---|---|
| 7 | [Duruma göre filtreleme](07-durum-filtresi.png) | `GET /tasks?status=completed` | `200 OK` |
| 8 | [Önceliğe göre filtreleme](08-oncelik-filtresi.png) | `GET /tasks?priority=high` | `200 OK` |
| 9 | [Arama](09-arama.png) | `GET /tasks/search?keyword=backend` | `200 OK` |
| 10 | [Kişiye göre listeleme](10-kisiye-gore.png) | `GET /tasks/assignee/musa` | `200 OK` |
| 11 | [Sayfalama](11-sayfalama.png) | `GET /tasks?page=1&limit=2` | `200 OK` |
| 12 | [Sıralama](12-siralama.png) | `GET /tasks?sort=createdAt` | `200 OK` |
| 13 | [Tamamlanan görev sayısı](13-rapor-tamamlanan.png) | `GET /reports/completed` | `200 OK` |
| 14 | [Bekleyen görev sayısı](14-rapor-bekleyen.png) | `GET /reports/pending` | `200 OK` |
| 15 | [Genel özet](15-rapor-ozet.png) | `GET /reports/summary` | `200 OK` |

### 3 - Hesap ve sistem

| No | Test | İstek | Sonuç |
|---|---|---|---|
| 16 | [Sunucu durumu](16-sunucu-durumu.png) | `GET /health` | `200 OK` |
| 17 | [Kayıt](17-kayit.png) | `POST /auth/register` | `201 Created` |
| 18 | [Giriş yapan kullanıcı](18-giris-yapan-kullanici.png) | `GET /auth/me` | `200 OK` |

### 4 - Hata ve yetki testleri

| No | Test | İstek | Sonuç |
|---|---|---|---|
| 19 | [Token olmadan](19-tokensiz-401.png) | `GET /tasks` | `401 Unauthorized` |
| 20 | [Eksik veri](20-eksik-veri-400.png) | `POST /tasks` | `400 Bad Request` |
| 21 | [Yanlış parola](21-yanlis-parola-401.png) | `POST /auth/login` | `401 Unauthorized` |
| 22 | [Kullanılan kullanıcı adı](22-kullanici-adi-409.png) | `POST /auth/register` | `409 Conflict` |
| 23 | [Giriş (geliştirici)](23-giris-gelistirici.png) | `POST /auth/login` | `200 OK` |
| 24 | [Kendi görevinin durumu (PATCH)](24-kendi-gorevi-patch.png) | `PATCH /tasks/1` | `200 OK` |
| 25 | [Geliştirici görev ekleyemez](25-yetkisiz-403.png) | `POST /tasks` | `403 Forbidden` |

## 1 - Temel CRUD testleri

**0. Giriş (yönetici):** `POST /auth/login` → `200 OK`

![Giriş (yönetici)](00-giris-yonetici.png)

**1. Görev ekleme:** `POST /tasks` → `201 Created`

![Görev ekleme](01-gorev-ekleme.png)

**2. Görev listeleme:** `GET /tasks` → `200 OK`

![Görev listeleme](02-gorev-listeleme.png)

**3. Görev detayı:** `GET /tasks/:id` → `200 OK`

![Görev detayı](03-gorev-detayi.png)

**4. Görev güncelleme:** `PUT /tasks/:id` → `200 OK`

![Görev güncelleme](04-gorev-guncelleme.png)

**5. Görev silme:** `DELETE /tasks/:id` → `204 No Content`

![Görev silme](05-gorev-silme.png)

**6. Silinen görev bulunamaz:** `GET /tasks/:id` → `404 Not Found`

![Silinen görev bulunamaz](06-silinen-gorev-404.png)

## 2 - Filtreleme ve raporlar

**7. Duruma göre filtreleme:** `GET /tasks?status=completed` → `200 OK`

![Duruma göre filtreleme](07-durum-filtresi.png)

**8. Önceliğe göre filtreleme:** `GET /tasks?priority=high` → `200 OK`

![Önceliğe göre filtreleme](08-oncelik-filtresi.png)

**9. Arama:** `GET /tasks/search?keyword=backend` → `200 OK`

![Arama](09-arama.png)

**10. Kişiye göre listeleme:** `GET /tasks/assignee/musa` → `200 OK`

![Kişiye göre listeleme](10-kisiye-gore.png)

**11. Sayfalama:** `GET /tasks?page=1&limit=2` → `200 OK`

![Sayfalama](11-sayfalama.png)

**12. Sıralama:** `GET /tasks?sort=createdAt` → `200 OK`

![Sıralama](12-siralama.png)

**13. Tamamlanan görev sayısı:** `GET /reports/completed` → `200 OK`

![Tamamlanan görev sayısı](13-rapor-tamamlanan.png)

**14. Bekleyen görev sayısı:** `GET /reports/pending` → `200 OK`

![Bekleyen görev sayısı](14-rapor-bekleyen.png)

**15. Genel özet:** `GET /reports/summary` → `200 OK`

![Genel özet](15-rapor-ozet.png)

## 3 - Hesap ve sistem

**16. Sunucu durumu:** `GET /health` → `200 OK`

![Sunucu durumu](16-sunucu-durumu.png)

**17. Kayıt:** `POST /auth/register` → `201 Created`

![Kayıt](17-kayit.png)

**18. Giriş yapan kullanıcı:** `GET /auth/me` → `200 OK`

![Giriş yapan kullanıcı](18-giris-yapan-kullanici.png)

## 4 - Hata ve yetki testleri

**19. Token olmadan:** `GET /tasks` → `401 Unauthorized`

![Token olmadan](19-tokensiz-401.png)

**20. Eksik veri:** `POST /tasks` → `400 Bad Request`

![Eksik veri](20-eksik-veri-400.png)

**21. Yanlış parola:** `POST /auth/login` → `401 Unauthorized`

![Yanlış parola](21-yanlis-parola-401.png)

**22. Kullanılan kullanıcı adı:** `POST /auth/register` → `409 Conflict`

![Kullanılan kullanıcı adı](22-kullanici-adi-409.png)

**23. Giriş (geliştirici):** `POST /auth/login` → `200 OK`

![Giriş (geliştirici)](23-giris-gelistirici.png)

**24. Kendi görevinin durumu (PATCH):** `PATCH /tasks/1` → `200 OK`

![Kendi görevinin durumu (PATCH)](24-kendi-gorevi-patch.png)

**25. Geliştirici görev ekleyemez:** `POST /tasks` → `403 Forbidden`

![Geliştirici görev ekleyemez](25-yetkisiz-403.png)
