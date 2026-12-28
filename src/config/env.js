const DEFAULT_PORT = 3000;
const MAX_PORT = 65535;

function readPort(value) {
  if (value === undefined || value === '') return DEFAULT_PORT;
  const port = Number(value);
  if (!Number.isInteger(port) || port < 0 || port > MAX_PORT) {
    throw new Error(`PORT 0 ile ${MAX_PORT} arasında bir tam sayı olmalıdır.`);
  }
  return port;
}

/**
 * Ortam değişkenlerini okur ve doğrular. Geçersiz ayarda sunucu hiç başlamaz.
 * @param {NodeJS.ProcessEnv} env
 */
export function loadConfig(env) {
  return Object.freeze({ port: readPort(env.PORT) });
}
