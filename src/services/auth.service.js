import { ROLES } from '../domain.js';
import { conflict, unauthorized } from '../errors/app-error.js';

export function createAuthService({ users, passwords, tokens, now = () => new Date() }) {
  // Kullanıcı yokken de aynı maliyette kontrol yapmak için kullanılan, kimseye ait olmayan özet.
  const decoyHash = passwords.hash('kullanici-yok');

  return {
    async register({ username, fullName, password }, role = ROLES.DEVELOPER) {
      const user = users.create({
        username,
        fullName,
        passwordHash: await passwords.hash(password),
        role,
        createdAt: now().toISOString(),
      });
      if (!user) throw conflict('Bu kullanıcı adı kullanılıyor.');
      return user;
    },

    async login({ username, password }) {
      const credentials = users.findCredentials(username);
      const matches = await passwords.verify(password, credentials?.passwordHash ?? (await decoyHash));
      if (!credentials || !matches) throw unauthorized('Kullanıcı adı veya parola hatalı.');
      return { token: tokens.issue(credentials.id), user: users.findById(credentials.id) };
    },

    /** Kullanıcı ve rolü her istekte veri dosyasından okunur; token'daki eski yetkiye güvenilmez. */
    authenticate(token) {
      const userId = tokens.verify(token);
      const user = userId === null ? undefined : users.findById(userId);
      if (!user) throw unauthorized('Oturum geçersiz veya süresi dolmuş. Yeniden giriş yapın.');
      return user;
    },
  };
}
