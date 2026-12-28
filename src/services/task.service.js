import { ROLES } from '../domain.js';
import { forbidden, notFound, validationError } from '../errors/app-error.js';

const isManager = user => user.role === ROLES.MANAGER;

function requireManager(user) {
  if (!isManager(user)) throw forbidden('Bu işlem için yönetici yetkisi gerekir.');
}

/** Geliştirici yalnızca kendisine atanan görevin durumunu değiştirebilir. */
function requirePatchAccess(user, task, changes) {
  if (isManager(user)) return;
  if (task.assignee !== user.username) {
    throw forbidden('Yalnızca size atanan görevleri güncelleyebilirsiniz.');
  }
  if (Object.keys(changes).some(field => field !== 'status')) {
    throw forbidden('Yalnızca görevin durumunu değiştirebilirsiniz.');
  }
}

export function createTaskService({ tasks, users, now = () => new Date() }) {
  function requireTask(task) {
    if (!task) throw notFound('Görev bulunamadı.');
    return task;
  }

  function requireKnownAssignee({ assignee }) {
    if (assignee && !users.exists(assignee)) {
      throw validationError([{ field: 'assignee', message: 'Böyle bir kullanıcı yok.' }]);
    }
  }

  function save(id, changes) {
    requireKnownAssignee(changes);
    return requireTask(tasks.update(id, { ...changes, updatedAt: now().toISOString() }));
  }

  return {
    create(user, input) {
      requireManager(user);
      requireKnownAssignee(input);
      const timestamp = now().toISOString();
      return tasks.create({
        ...input,
        createdBy: user.username,
        createdAt: timestamp,
        updatedAt: timestamp,
      });
    },

    list(query) {
      const { tasks: page, total } = tasks.findPage(query);
      const { page: number, limit } = query;
      return {
        tasks: page,
        pagination: { page: number, limit, total, totalPages: Math.ceil(total / limit) },
      };
    },

    getById: id => requireTask(tasks.findById(id)),

    replace(user, id, input) {
      requireManager(user);
      requireTask(tasks.findById(id));
      return save(id, input);
    },

    patch(user, id, changes) {
      requirePatchAccess(user, requireTask(tasks.findById(id)), changes);
      return save(id, changes);
    },

    remove(user, id) {
      requireManager(user);
      if (!tasks.remove(id)) throw notFound('Görev bulunamadı.');
    },
  };
}
