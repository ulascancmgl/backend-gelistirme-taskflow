const PUBLIC_COLUMNS = 'id, username, full_name AS fullName, role, created_at AS createdAt';

export function createUserRepository(db) {
  const insert = db.prepare(`
    INSERT INTO users (username, full_name, password_hash, role, created_at)
    VALUES (:username, :fullName, :passwordHash, :role, :createdAt)
    ON CONFLICT (username) DO NOTHING
    RETURNING ${PUBLIC_COLUMNS}
  `);
  const selectById = db.prepare(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = ?`);
  const selectCredentials = db.prepare(
    'SELECT id, password_hash AS passwordHash FROM users WHERE username = ?',
  );
  const selectExists = db.prepare('SELECT 1 FROM users WHERE username = ?');

  return {
    /** Kullanıcı adı alınmışsa undefined döner. */
    create: user => insert.get(user),
    findById: id => selectById.get(id),
    /** Parola özetini içerir; yalnızca giriş kontrolünde kullanılmalıdır. */
    findCredentials: username => selectCredentials.get(username),
    exists: username => selectExists.get(username) !== undefined,
  };
}
