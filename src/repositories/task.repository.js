const COLUMNS = `
  id, title, description, project, type, platform, priority, status, assignee,
  created_by AS createdBy, created_at AS createdAt, updated_at AS updatedAt
`;

/** Güncellenebilen alanlar ve sütunları. SQL'e yalnızca bu listedeki sütun adları yazılır. */
const UPDATABLE = {
  title: 'title',
  description: 'description',
  project: 'project',
  type: 'type',
  platform: 'platform',
  priority: 'priority',
  status: 'status',
  assignee: 'assignee',
  updatedAt: 'updated_at',
};

export function createTaskRepository(db) {
  const insert = db.prepare(`
    INSERT INTO tasks (title, description, project, type, platform, priority, status,
                       assignee, created_by, created_at, updated_at)
    VALUES (:title, :description, :project, :type, :platform, :priority, :status,
            :assignee, :createdBy, :createdAt, :updatedAt)
    RETURNING ${COLUMNS}
  `);
  const selectAll = db.prepare(`SELECT ${COLUMNS} FROM tasks ORDER BY id`);
  const selectById = db.prepare(`SELECT ${COLUMNS} FROM tasks WHERE id = ?`);
  const deleteById = db.prepare('DELETE FROM tasks WHERE id = ?');

  return {
    create: task => insert.get(task),
    findAll: () => selectAll.all(),
    findById: id => selectById.get(id),
    /** Yalnızca verilen alanları değiştirir. Görev yoksa undefined döner. */
    update(id, changes) {
      const fields = Object.keys(UPDATABLE).filter(field => field in changes);
      const assignments = fields.map(field => `${UPDATABLE[field]} = ?`).join(', ');
      return db
        .prepare(`UPDATE tasks SET ${assignments} WHERE id = ? RETURNING ${COLUMNS}`)
        .get(...fields.map(field => changes[field]), id);
    },
    /** @returns {boolean} Silinecek görev var mıydı? */
    remove: id => deleteById.run(id).changes > 0,
  };
}
