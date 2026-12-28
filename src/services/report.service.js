import { TASK_PRIORITIES, TASK_STATUSES } from '../domain.js';

/** Hiç görevi olmayan değerler de 0 olarak yer alır. */
const countBy = (tasks, field, values) =>
  Object.fromEntries(
    values.map(value => [value, tasks.filter(task => task[field] === value).length]),
  );

function countByAssignee(tasks) {
  const groups = Map.groupBy(tasks, task => task.assignee);
  return [...groups]
    .map(([assignee, assigned]) => ({
      assignee,
      total: assigned.length,
      byStatus: countBy(assigned, 'status', TASK_STATUSES),
    }))
    .sort((a, b) => b.total - a.total);
}

export function createReportService({ tasks }) {
  return {
    countByStatus: status => ({
      status,
      count: tasks.findAll().filter(task => task.status === status).length,
    }),
    summary() {
      const all = tasks.findAll();
      return {
        total: all.length,
        byStatus: countBy(all, 'status', TASK_STATUSES),
        byPriority: countBy(all, 'priority', TASK_PRIORITIES),
        byAssignee: countByAssignee(all),
      };
    },
  };
}
