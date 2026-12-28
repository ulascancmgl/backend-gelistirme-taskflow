const DEFAULT_PORT = 3000;
const MAX_PORT = 65535;
const DEFAULT_DATA_FILE = 'data/taskflow.json';
const MAX_PROXY_HOPS = 10;
const MIN_SECRET_LENGTH = 32;

function readInteger(name, value, { max, fallback }) {
  if (!value) return fallback;
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0 || number > max) {
    throw new Error(`${name} 0 ile ${max} arasında bir tam sayı olmalıdır.`);
  }
  return number;
}

function readSecret(value) {
  if (!value || value.length < MIN_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET en az ${MIN_SECRET_LENGTH} karakter olmalıdır. Rastgele anahtarlı bir .env için "npm run setup" çalıştırın.`,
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
    port: readInteger('PORT', env.PORT, { max: MAX_PORT, fallback: DEFAULT_PORT }),
    proxyHops: readInteger('PROXY_HOPS', env.PROXY_HOPS, { max: MAX_PROXY_HOPS, fallback: 0 }),
    jwtSecret: readSecret(env.JWT_SECRET),
    dataFile: env.DATA_FILE || DEFAULT_DATA_FILE,
  });
}
