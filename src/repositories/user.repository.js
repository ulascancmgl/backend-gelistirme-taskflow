import { randomUUID } from 'node:crypto';

function withoutPassword(user) {
  if (!user) return undefined;
  const { passwordHash: _hidden, ...rest } = user;
  return rest;
}

/** @param {ReturnType<import('../database/json-store.js').createJsonStore>} store */
export function createUserRepository(store) {
  const findByUsername = username => store.read().users.find(user => user.username === username);

  return {
    /** Kullanıcı adı alınmışsa undefined döner. */
    create: input =>
      store.update(data => {
        if (data.users.some(user => user.username === input.username)) return undefined;
        // Rastgele kimlik: veri dosyası sıfırlansa bile eski bir token başka bir kullanıcıya denk gelmez.
        const user = { id: randomUUID(), ...input };
        data.users.push(user);
        return withoutPassword(user);
      }),
    findById: id => withoutPassword(store.read().users.find(user => user.id === id)),
    /** Parola özetini içerir; yalnızca giriş kontrolünde kullanılmalıdır. */
    findCredentials(username) {
      const user = findByUsername(username);
      return user && { id: user.id, passwordHash: user.passwordHash };
    },
    exists: username => findByUsername(username) !== undefined,
  };
}
