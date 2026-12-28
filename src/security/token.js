import jwt from 'jsonwebtoken';

const ALGORITHM = 'HS256';
const ISSUER = 'taskflow';
const TOKEN_TTL_SECONDS = 60 * 60;

export function createTokenService(secret) {
  return {
    issue: userId =>
      jwt.sign({}, secret, {
        algorithm: ALGORITHM,
        issuer: ISSUER,
        subject: userId,
        expiresIn: TOKEN_TTL_SECONDS,
      }),
    /** @returns {string | null} Token geçerliyse kullanıcı kimliği */
    verify(token) {
      try {
        const { sub } = jwt.verify(token, secret, { algorithms: [ALGORITHM], issuer: ISSUER });
        return sub ?? null;
      } catch (error) {
        // Yükü JSON olmayan token'larda kütüphane kendi hatası yerine SyntaxError fırlatır.
        if (error instanceof jwt.JsonWebTokenError || error instanceof SyntaxError) return null;
        throw error;
      }
    },
  };
}
