/** İstemciye güvenle gösterilebilen, beklenen hata. */
export class AppError extends Error {
  /**
   * @param {number} status HTTP durum kodu
   * @param {string} code Makine tarafından okunabilir hata kodu
   * @param {string} message Kullanıcıya gösterilecek mesaj
   * @param {{ field: string, message: string }[]} [details]
   */
  constructor(status, code, message, details) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const validationError = details =>
  new AppError(400, 'VALIDATION_ERROR', 'Gönderilen veri geçersiz.', details);
export const unauthorized = message => new AppError(401, 'UNAUTHORIZED', message);
export const forbidden = message => new AppError(403, 'FORBIDDEN', message);
export const notFound = message => new AppError(404, 'NOT_FOUND', message);
export const conflict = message => new AppError(409, 'CONFLICT', message);
export const tooManyRequests = message => new AppError(429, 'TOO_MANY_REQUESTS', message);
