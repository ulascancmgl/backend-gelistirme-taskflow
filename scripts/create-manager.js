// Sunucu kapalıyken çalıştırın: veri dosyasını aynı anda yalnızca bir süreç değiştirmelidir.
// Yönetici hesabı açar; parolayı ekrana yazmadan sorar: npm run create-manager -- <kullanici-adi> "<Ad Soyad>"
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { loadConfig } from '../src/config/env.js';
import { createJsonStore } from '../src/database/json-store.js';
import { ROLES } from '../src/domain.js';
import { createServices } from '../src/services/index.js';
import { registerSchema } from '../src/validation/auth.schema.js';
import { validate } from '../src/validation/validate.js';

/** Parola komut satırına yazılmaz; böylece kabuk geçmişinde kalmaz. */
async function askPassword() {
  process.stderr.write('Parola: ');
  const muted = new Writable({ write: (chunk, encoding, done) => done() });
  const prompt = createInterface({ input: process.stdin, output: muted, terminal: process.stdin.isTTY });
  try {
    return await prompt.question('');
  } finally {
    prompt.close();
    process.stderr.write('\n');
  }
}

const [username, fullName] = process.argv.slice(2);
const { dataFile, jwtSecret } = loadConfig(process.env);
try {
  const input = validate(registerSchema, {
    username,
    fullName,
    password: await askPassword(),
  });
  const { authService } = createServices({ store: createJsonStore(dataFile), jwtSecret });
  const user = await authService.register(input, ROLES.MANAGER);
  console.log(`Yönetici oluşturuldu: ${user.username}`);
} catch (error) {
  const reasons = error.details?.map(detail => detail.message) ?? [error.message];
  console.error(reasons.join('\n'));
  process.exitCode = 1;
}
