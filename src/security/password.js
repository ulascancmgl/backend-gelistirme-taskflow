import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 32;
const SALT_LENGTH = 16;
/** OWASP'ın scrypt için önerdiği ayarlardan biri; özet başına yaklaşık 32 MB bellek kullanır. */
const PARAMS = Object.freeze({ N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 });

/** @returns {Promise<string>} "tuz:özet" biçiminde, base64url kodlu değer */
export async function hashPassword(password) {
  const salt = randomBytes(SALT_LENGTH);
  const key = await scryptAsync(password, salt, KEY_LENGTH, PARAMS);
  return `${salt.toString('base64url')}:${key.toString('base64url')}`;
}

export async function verifyPassword(password, stored) {
  const [salt, expected] = stored.split(':').map(part => Buffer.from(part, 'base64url'));
  const actual = await scryptAsync(password, salt, KEY_LENGTH, PARAMS);
  return timingSafeEqual(actual, expected);
}
