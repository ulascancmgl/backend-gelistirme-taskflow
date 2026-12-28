import { Router } from 'express';
import { validateRequest } from '../middleware/validate-request.js';
import {
  assigneeSchema,
  taskIdSchema,
  taskListSchema,
  taskSchema,
  taskSearchSchema,
} from '../validation/task.schema.js';

export function createTaskRouter({ taskController, authenticate }) {
  const router = Router();
  const validId = validateRequest('params', taskIdSchema);

  router.use(authenticate);
  router
    .route('/')
    .get(validateRequest('query', taskListSchema), taskController.list)
    .post(validateRequest('body', taskSchema), taskController.create);

  // Sabit yollar "/:id" yolundan önce tanımlanmalıdır; yoksa "search" bir kimlik sanılır.
  router.get('/search', validateRequest('query', taskSearchSchema), taskController.list);
  router.get(
    '/assignee/:assignee',
    validateRequest('params', assigneeSchema),
    validateRequest('query', taskListSchema),
    taskController.list,
  );

  router
    .route('/:id')
    .all(validId)
    .get(taskController.getById)
    .put(validateRequest('body', taskSchema), taskController.replace)
    .patch(validateRequest('body', taskSchema, { partial: true }), taskController.patch)
    .delete(taskController.remove);
  return router;
}
