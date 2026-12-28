// Yönetici hesabı açar: MANAGER_PASSWORD=... npm run create-manager -- <kullanici-adi> "<Ad Soyad>"
import { loadConfig } from '../src/config/env.js';
import { createJsonStore } from '../src/database/json-store.js';
import { ROLES } from '../src/domain.js';
import { createServices } from '../src/services/index.js';
import { registerSchema } from '../src/validation/auth.schema.js';
import { validate } from '../src/validation/validate.js';

const [username, fullName] = process.argv.slice(2);
const { dataFile, jwtSecret } = loadConfig(process.env);
try {
  const input = validate(registerSchema, {
    username,
    fullName,
    password: process.env.MANAGER_PASSWORD,
  });
  const { authService } = createServices({ store: createJsonStore(dataFile), jwtSecret });
  const user = await authService.register(input, ROLES.MANAGER);
  console.log(`Yönetici oluşturuldu: ${user.username}`);
} catch (error) {
  const reasons = error.details?.map(detail => detail.message) ?? [error.message];
  console.error(reasons.join('\n'));
  process.exitCode = 1;
}
