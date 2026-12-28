// Demo hesaplarını ve örnek görevleri ekler. Parolalar herkese açıktır; yalnızca yerel deneme içindir.
import { loadConfig } from '../src/config/env.js';
import { openDatabase } from '../src/database/connection.js';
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
    description: 'iOS 18 üzerinde boş parola ile giriş denendiğinde uygulama kapanıyor.',
    project: 'Fitness App', type: 'bug', platform: 'ios',
    priority: 'high', status: 'in_progress', assignee: 'musa',
  },
  {
    title: 'Antrenman geçmişi endpoint\'i',
    description: 'Backend tarafında geçmiş antrenmanları tarih aralığına göre listele.',
    project: 'Fitness App', type: 'feature', platform: 'backend',
    priority: 'medium', status: 'pending', assignee: 'elif',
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
];

if (process.env.NODE_ENV === 'production') {
  throw new Error('Demo verisi production ortamına eklenmez.');
}

const { databasePath, jwtSecret } = loadConfig(process.env);
const db = openDatabase(databasePath);
try {
  if (db.prepare('SELECT 1 FROM users LIMIT 1').get()) {
    console.log('Veritabanında kullanıcı var, demo verisi eklenmedi.');
  } else {
    const { authService, taskService } = createServices({ db, jwtSecret });
    const [manager] = await Promise.all(
      USERS.map(({ role, ...user }) =>
        authService.register({ ...user, password: DEMO_PASSWORD }, role),
      ),
    );
    for (const task of TASKS) taskService.create(manager, validate(taskSchema, task));
    console.log(`Demo hesapları: ${USERS.map(user => user.username).join(', ')}`);
    console.log(`Parola (hepsi için): ${DEMO_PASSWORD}`);
  }
} finally {
  db.close();
}
