import { TASK_PLATFORMS, TASK_PRIORITIES, TASK_STATUSES, TASK_TYPES } from '../domain.js';
import { username } from './auth.schema.js';
import { integer, nullable, oneOf, text } from './rules.js';

export const taskSchema = {
  title: { rule: text(3, 120), required: true },
  description: { rule: text(1, 2000), required: true },
  priority: { rule: oneOf(TASK_PRIORITIES), required: true },
  assignee: { rule: nullable(username), default: null },
  project: { rule: nullable(text(1, 80)), default: null },
  type: { rule: oneOf(TASK_TYPES), default: 'feature' },
  platform: { rule: nullable(oneOf(TASK_PLATFORMS)), default: null },
  status: { rule: oneOf(TASK_STATUSES), default: 'pending' },
};

export const taskIdSchema = {
  id: { rule: integer(1, Number.MAX_SAFE_INTEGER), required: true },
};
