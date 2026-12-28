import { validate } from '../validation/validate.js';

/**
 * req[source] içeriğini doğrular; temizlenmiş sonucu req.valid[source] altına yazar.
 * @param {'body' | 'params' | 'query'} source
 */
export function validateRequest(source, schema, options) {
  return (req, res, next) => {
    // Gövdesiz istekte Express req.body'yi undefined bırakır; eksik alanlar tek tek bildirilsin.
    req.valid = { ...req.valid, [source]: validate(schema, req[source] ?? {}, options) };
    next();
  };
}
