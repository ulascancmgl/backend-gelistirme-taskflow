/** Büyük-küçük harf ve Türkçe I/İ/ı farkını yok sayar: "GİRİŞ", "giriş" ile eşleşir. */
const normalize = text => text.replace(/[Iİı]/g, 'i').toLowerCase();

function createFilter({ status, priority, assignee, keyword }) {
  const needle = keyword && normalize(keyword);
  return task =>
    (!status || task.status === status) &&
    (!priority || task.priority === priority) &&
    (!assignee || task.assignee === assignee) &&
    (!needle || [task.title, task.description].some(text => normalize(text).includes(needle)));
}

/** ISO 8601 tarihler metin olarak da doğru sıralanır; eşitlikte kimlik belirleyicidir. */
function createComparator(sort, order) {
  const direction = order === 'asc' ? 1 : -1;
  return (a, b) => {
    if (a[sort] === b[sort]) return (a.id - b.id) * direction;
    return a[sort] < b[sort] ? -direction : direction;
  };
}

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
    findPage({ page, limit, sort, order, ...filters }) {
      const matches = store.read().tasks.filter(createFilter(filters));
      const start = (page - 1) * limit;
      return {
        tasks: matches.sort(createComparator(sort, order)).slice(start, start + limit),
        total: matches.length,
      };
    },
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
