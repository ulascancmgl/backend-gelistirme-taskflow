/** @param {ReturnType<import('../database/json-store.js').createJsonStore>} store */
export function createTaskRepository(store) {
  return {
    create: input =>
      store.update(data => {
        const task = { id: data.nextIds.tasks++, ...input };
        data.tasks.push(task);
        return task;
      }),
    findAll: () => store.read().tasks,
    findById: id => store.read().tasks.find(task => task.id === id),
    /** Yalnızca verilen alanları değiştirir. Görev yoksa undefined döner. */
    update: (id, changes) =>
      store.update(data => {
        const task = data.tasks.find(candidate => candidate.id === id);
        return task && Object.assign(task, changes);
      }),
    /** @returns {boolean} Silinecek görev var mıydı? */
    remove: id =>
      store.update(data => {
        const index = data.tasks.findIndex(task => task.id === id);
        if (index === -1) return false;
        data.tasks.splice(index, 1);
        return true;
      }),
  };
}
