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

export const notFound = message => new AppError(404, 'NOT_FOUND', message);
