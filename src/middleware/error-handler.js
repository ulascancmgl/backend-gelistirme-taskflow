import { AppError } from '../errors/app-error.js';

/** express.json() ve yönlendiricinin ürettiği hataları AppError'a çevirir. */
function fromFramework(error) {
  if (error.type === 'entity.parse.failed') {
    return new AppError(400, 'INVALID_JSON', 'İstek gövdesi geçerli bir JSON değil.');
  }
  if (error.type === 'entity.too.large') {
    return new AppError(413, 'PAYLOAD_TOO_LARGE', 'İstek gövdesi çok büyük.');
  }
  if (Number.isInteger(error.status) && error.status >= 400 && error.status < 500) {
    return new AppError(error.status, 'BAD_REQUEST', 'İstek işlenemedi.');
  }
  return null;
}

/** @param {{ error: (message: unknown) => void }} output */
export function createErrorHandler(output) {
  // Express hata middleware'ini dört parametreli imzasından tanır.
  return (error, req, res, next) => {
    if (res.headersSent) return next(error);

    const known = error instanceof AppError ? error : fromFramework(error);
    if (!known) output.error(error);

    const { status, code, message, details } =
      known ?? new AppError(500, 'INTERNAL_ERROR', 'Beklenmeyen bir hata oluştu.');
    res.status(status).json({ error: { code, message, ...(details && { details }) } });
  };
}
