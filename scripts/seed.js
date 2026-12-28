// Demo hesaplarını ve örnek görevleri ekler. Parolalar herkese açıktır; yalnızca yerel deneme içindir.
import { loadConfig } from '../src/config/env.js';
import { createJsonStore } from '../src/database/json-store.js';
import { ROLES } from '../src/domain.js';
import { createServices } from '../src/services/index.js';
import { taskSchema } from '../src/validation/task.schema.js';
import { validate } from '../src/validation/validate.js';

const DEMO_PASSWORD = 'taskflow-demo';
const USERS = [
  { username: 'yonetici', fullName: 'Demo Yönetici', role: ROLES.MANAGER },
  { username: 'musa', fullName: 'Musa Demo', role: ROLES.DEVELOPER },
  { username: 'elif', fullName: 'Elif Demo', role: ROLES.DEVELOPER },
];
const TASKS = [
  {
    title: 'Giriş ekranındaki çökmeyi düzelt',
    description: 'Boş parola ile giriş denendiğinde uygulama kapanıyor.',
    project: 'Fitness App', type: 'bug', platform: 'ios',
    priority: 'high', status: 'pending', assignee: 'musa',
  },
  {
    title: "Antrenman geçmişi endpoint'i",
    description: 'Backend tarafında geçmiş antrenmanları tarih aralığına göre listele.',
    project: 'Fitness App', type: 'feature', platform: 'backend',
    priority: 'medium', status: 'in_progress', assignee: 'elif',
  },
  {
    title: 'Sipariş takip ekranı tasarımı',
    description: 'Kurye konumunu gösteren harita ekranının arayüz tasarımı.',
    project: 'Kurye App', type: 'design', platform: 'android',
    priority: 'low', status: 'completed', assignee: 'elif',
  },
  {
    title: 'App Store 2.1 yayını',
    description: 'Sürüm notlarını hazırla ve incelemeye gönder.',
    project: 'Fitness App', type: 'release', platform: 'ios',
    priority: 'high', status: 'pending', assignee: null,
  },
  {
    title: 'Bildirim izni akışı',
    description: 'İzin reddedildiğinde kullanıcıyı ayarlara yönlendir.',
    project: 'Kurye App', type: 'feature', platform: 'android',
    priority: 'medium', status: 'completed', assignee: 'musa',
  },
  {
    title: 'Backend yanıt sürelerini iyileştir',
    description: 'Sipariş listesi yoğun saatlerde iki saniyeden uzun sürüyor.',
    project: 'Kurye App', type: 'bug', platform: 'backend',
    priority: 'high', status: 'in_progress', assignee: 'musa',
  },
  {
    title: 'Karanlık tema renkleri',
    description: 'Metin ve arka plan kontrastını erişilebilirlik ölçütlerine göre düzenle.',
    project: 'Fitness App', type: 'design', platform: 'ios',
    priority: 'low', status: 'pending', assignee: 'elif',
  },
  {
    title: 'Ödeme ekranı doğrulaması',
    description: 'Kart numarası eksik girildiğinde açıklayıcı bir uyarı göster.',
    project: 'Kurye App', type: 'feature', platform: 'ios',
    priority: 'high', status: 'completed', assignee: 'elif',
  },
  {
    title: 'Google Play 1.4 yayını',
    description: 'Mağaza görsellerini güncelle ve kademeli yayını başlat.',
    project: 'Kurye App', type: 'release', platform: 'android',
    priority: 'medium', status: 'pending', assignee: 'musa',
  },
  {
    title: 'Adım sayacı hatası',
    description: 'Gece yarısından sonra günlük adım sayısı sıfırlanmıyor.',
    project: 'Fitness App', type: 'bug', platform: 'android',
    priority: 'high', status: 'completed', assignee: 'musa',
  },
  {
    title: 'Profil fotoğrafı yükleme',
    description: 'Büyük görselleri yüklemeden önce küçült.',
    project: 'Fitness App', type: 'feature', platform: 'android',
    priority: 'low', status: 'in_progress', assignee: 'elif',
  },
  {
    title: 'Backend günlük yedekleme',
    description: 'Veri dosyasının günlük yedeğini al ve geri yüklemeyi dene.',
    project: 'Kurye App', type: 'feature', platform: 'backend',
    priority: 'medium', status: 'pending', assignee: null,
  },
];

if (process.env.NODE_ENV === 'production') {
  throw new Error('Demo verisi production ortamına eklenmez.');
}

const { dataFile, jwtSecret } = loadConfig(process.env);
const store = createJsonStore(dataFile);
if (store.read().users.length > 0) {
  console.log('Veri dosyasında kullanıcı var, demo verisi eklenmedi.');
} else {
  const { authService, taskService } = createServices({ store, jwtSecret });
  const [manager] = await Promise.all(
    USERS.map(({ role, ...user }) =>
      authService.register({ ...user, password: DEMO_PASSWORD }, role),
    ),
  );
  for (const task of TASKS) taskService.create(manager, validate(taskSchema, task));
  console.log(`Demo hesapları: ${USERS.map(user => user.username).join(', ')}`);
  console.log(`Parola (hepsi için): ${DEMO_PASSWORD}`);
}
