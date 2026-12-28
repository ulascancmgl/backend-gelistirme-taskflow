# TaskFlow

Mobil uygulama stüdyosu için görev dağılımı REST API'si. Node.js ve Express ile geliştirilmektedir.

> Proje aşama aşama geliştiriliyor. Şu an: **Aşama 5, Swagger, otomatik kontroller ve Docker**.

- [Proje Tanıtım Dokümanı](<docs/Backend Geliştirme - Proje Tanıtım Dokümanı.pdf>)
- [Veri Modeli](docs/veri-modeli.md)
- [API Tasarımı](docs/api-tasarimi.md)

## Çalıştırma

Node.js 22.13 veya üzeri gerekir.

```bash
npm install
npm run setup   # rastgele anahtarlı .env dosyasını oluşturur
npm run seed    # demo hesaplarını ve görevlerini ekler
npm start
```

Sunucu `http://localhost:3000` adresinde açılır; Swagger arayüzü: `http://localhost:3000/api-docs`.

Demo hesapları `yonetici`, `musa` ve `elif`; hepsinin parolası `taskflow-demo`. Yalnızca yerel deneme içindir.
