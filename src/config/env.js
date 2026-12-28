const DEFAULT_PORT = 3000;
const MAX_PORT = 65535;
const DEFAULT_DATABASE_PATH = 'data/taskflow.db';
const MIN_SECRET_LENGTH = 32;

function readPort(value) {
  if (!value) return DEFAULT_PORT;
  const port = Number(value);
  if (!Number.isInteger(port) || port < 0 || port > MAX_PORT) {
    throw new Error(`PORT 0 ile ${MAX_PORT} arasında bir tam sayı olmalıdır.`);
  }
  return port;
}

function readSecret(value) {
  if (!value || value.length < MIN_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET en az ${MIN_SECRET_LENGTH} karakter olmalıdır. Hazır ayar için "npm run setup" çalıştırın.`,
    );
  }
  return value;
}

/**
 * Ortam değişkenlerini okur ve doğrular. Geçersiz ayarda sunucu hiç başlamaz.
 * @param {NodeJS.ProcessEnv} env
 */
export function loadConfig(env) {
  return Object.freeze({
    port: readPort(env.PORT),
    jwtSecret: readSecret(env.JWT_SECRET),
    databasePath: env.DATABASE_PATH || DEFAULT_DATABASE_PATH,
  });
}
