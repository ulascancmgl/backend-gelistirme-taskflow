// Rastgele imza anahtarı içeren bir .env dosyası oluşturur. Var olan dosyaya dokunmaz.
import { randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const content = `PORT=3000
JWT_SECRET=${randomBytes(48).toString('base64url')}
DATABASE_PATH=data/taskflow.db
`;

try {
  writeFileSync('.env', content, { flag: 'wx', mode: 0o600 });
  console.log('.env oluşturuldu.');
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  console.log('.env zaten var, değiştirilmedi.');
}
