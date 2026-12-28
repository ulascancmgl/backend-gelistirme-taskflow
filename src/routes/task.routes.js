import { Router } from 'express';
import { validateRequest } from '../middleware/validate-request.js';
import { taskIdSchema, taskSchema } from '../validation/task.schema.js';

export function createTaskRouter({ taskController, authenticate }) {
  const router = Router();
  const validId = validateRequest('params', taskIdSchema);

  router.use(authenticate);
  router
    .route('/')
    .get(taskController.list)
    .post(validateRequest('body', taskSchema), taskController.create);
  router
    .route('/:id')
    .all(validId)
    .get(taskController.getById)
    .put(validateRequest('body', taskSchema), taskController.replace)
    .patch(validateRequest('body', taskSchema, { partial: true }), taskController.patch)
    .delete(taskController.remove);
  return router;
}
