import { unauthorized } from '../errors/app-error.js';

const BEARER = /^Bearer ([^\s]+)$/i;

/** Geçerli bir token ister ve kullanıcıyı req.user alanına koyar. */
export function createAuthenticate(authService) {
  return (req, res, next) => {
    res.set('WWW-Authenticate', 'Bearer');
    const token = BEARER.exec(req.get('Authorization') ?? '')?.[1];
    if (!token) throw unauthorized('Bu işlem için giriş yapmalısınız.');
    req.user = authService.authenticate(token);
    res.removeHeader('WWW-Authenticate');
    next();
  };
}
