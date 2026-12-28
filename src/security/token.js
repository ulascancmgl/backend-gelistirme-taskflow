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
        subject: String(userId),
        expiresIn: TOKEN_TTL_SECONDS,
      }),
    /** @returns {number | null} Token geçerliyse kullanıcı kimliği */
    verify(token) {
      try {
        const { sub } = jwt.verify(token, secret, { algorithms: [ALGORITHM], issuer: ISSUER });
        return Number(sub);
      } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) return null;
        throw error;
      }
    },
  };
}
