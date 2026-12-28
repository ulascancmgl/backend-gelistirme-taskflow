import { validationError } from '../errors/app-error.js';

/** Çok sayıda bilinmeyen alan içeren istek, kendisinden büyük bir yanıt üretmesin. */
const MAX_UNKNOWN_FIELDS = 10;
const MAX_FIELD_NAME_LENGTH = 50;

/**
 * @typedef {{ rule: import('./rules.js').Rule, required?: boolean, default?: unknown }} Field
 * @typedef {Record<string, Field>} Schema
 */

/**
 * Girdiyi şemaya göre kontrol eder ve yalnızca bilinen alanlardan oluşan yeni bir nesne döndürür.
 * partial seçeneği zorunluluğu ve varsayılanları kapatır, en az bir alan ister.
 * @param {Schema} schema
 * @throws {import('../errors/app-error.js').AppError} Tüm hatalı alanları birlikte bildirir
 */
export function validate(schema, input, { partial = false } = {}) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw validationError([{ field: 'body', message: 'İstek gövdesi bir JSON nesnesi olmalıdır.' }]);
  }

  const details = Object.keys(input)
    .filter(name => !Object.hasOwn(schema, name))
    .slice(0, MAX_UNKNOWN_FIELDS)
    .map(name => name.slice(0, MAX_FIELD_NAME_LENGTH))
    .map(name => ({ field: name, message: `${name} alanı desteklenmiyor.` }));
  const output = {};

  for (const [name, field] of Object.entries(schema)) {
    if (input[name] === undefined) {
      if (partial) continue;
      if (field.required) details.push({ field: name, message: `${name} alanı zorunludur.` });
      else if (field.default !== undefined) output[name] = field.default;
      continue;
    }
    const { value, error } = field.rule(input[name]);
    if (error) details.push({ field: name, message: `${name} ${error}.` });
    else output[name] = value;
  }

  if (partial && details.length === 0 && Object.keys(output).length === 0) {
    details.push({ field: 'body', message: 'Güncellenecek en az bir alan gönderin.' });
  }
  if (details.length > 0) throw validationError(details);
  return output;
}
