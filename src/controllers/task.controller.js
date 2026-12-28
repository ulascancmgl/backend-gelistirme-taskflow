export function createTaskController(taskService) {
  return {
    create(req, res) {
      const task = taskService.create(req.user, req.valid.body);
      res.status(201).location(`/tasks/${task.id}`).json({ data: task });
    },
    list(req, res) {
      const { tasks, pagination } = taskService.list({ ...req.valid.query, ...req.valid.params });
      res.json({ data: tasks, pagination });
    },
    getById(req, res) {
      res.json({ data: taskService.getById(req.valid.params.id) });
    },
    replace(req, res) {
      res.json({ data: taskService.replace(req.user, req.valid.params.id, req.valid.body) });
    },
    patch(req, res) {
      res.json({ data: taskService.patch(req.user, req.valid.params.id, req.valid.body) });
    },
    remove(req, res) {
      taskService.remove(req.user, req.valid.params.id);
      res.status(204).end();
    },
  };
}
