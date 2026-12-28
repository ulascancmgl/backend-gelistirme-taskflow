/**
 * Her kural bir değeri kontrol eder ve { value } ya da { error } döndürür.
 * @typedef {(value: unknown) => { value?: unknown, error?: string }} Rule
 */

/** Satır sonu ve sekme dışındaki kontrol karakterleri */
const CONTROL_CHARACTERS = /(?![\n\r\t])\p{Cc}/u;

/** @returns {Rule} Baştaki ve sondaki boşlukları atılmış metin */
export const text = (min, max) => value => {
  if (typeof value !== 'string') return { error: 'metin olmalıdır' };
  if (CONTROL_CHARACTERS.test(value)) return { error: 'geçersiz karakter içeriyor' };
  const trimmed = value.trim();
  if (trimmed.length < min || trimmed.length > max) {
    return { error: `${min} ile ${max} karakter arasında olmalıdır` };
  }
  return { value: trimmed };
};

/** @returns {Rule} Olduğu gibi korunan metin; parolalar kırpılmaz */
export const exactText = (min, max) => value =>
  typeof value === 'string' && value.length >= min && value.length <= max
    ? { value }
    : { error: `${min} ile ${max} karakter arasında bir metin olmalıdır` };

/** @returns {Rule} */
export const oneOf = options => value =>
  options.includes(value) ? { value } : { error: `şunlardan biri olmalıdır: ${options.join(', ')}` };

/** @returns {Rule} */
export const pattern = (regex, description) => value =>
  typeof value === 'string' && regex.test(value) ? { value } : { error: description };

/** @returns {Rule} URL'den gelen, yalnızca rakamlardan oluşan metin */
export const integer = (min, max) => value => {
  const number = typeof value === 'string' && /^\d{1,15}$/.test(value) ? Number(value) : NaN;
  return number >= min && number <= max
    ? { value: number }
    : { error: `${min} ile ${max} arasında bir tam sayı olmalıdır` };
};

/** @returns {Rule} */
export const nullable = rule => value => (value === null ? { value } : rule(value));
