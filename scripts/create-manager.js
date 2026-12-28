// Yönetici hesabı açar: MANAGER_PASSWORD=... npm run create-manager -- <kullanici-adi> "<Ad Soyad>"
import { loadConfig } from '../src/config/env.js';
import { openDatabase } from '../src/database/connection.js';
import { ROLES } from '../src/domain.js';
import { createServices } from '../src/services/index.js';
import { registerSchema } from '../src/validation/auth.schema.js';
import { validate } from '../src/validation/validate.js';

const [username, fullName] = process.argv.slice(2);
const { databasePath, jwtSecret } = loadConfig(process.env);
const db = openDatabase(databasePath);
try {
  const input = validate(registerSchema, {
    username,
    fullName,
    password: process.env.MANAGER_PASSWORD,
  });
  const user = await createServices({ db, jwtSecret }).authService.register(input, ROLES.MANAGER);
  console.log(`Yönetici oluşturuldu: ${user.username}`);
} catch (error) {
  const reasons = error.details?.map(detail => detail.message) ?? [error.message];
  console.error(reasons.join('\n'));
  process.exitCode = 1;
} finally {
  db.close();
}
