import { ROLES, TASK_PLATFORMS, TASK_PRIORITIES, TASK_STATUSES, TASK_TYPES } from '../domain.js';

const oneOf = values => values.map(value => `'${value}'`).join(', ');

export const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT NOT NULL UNIQUE,
    full_name     TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL CHECK (role IN (${oneOf(Object.values(ROLES))})),
    created_at    TEXT NOT NULL
  ) STRICT;

  CREATE TABLE IF NOT EXISTS tasks (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT NOT NULL,
    description TEXT NOT NULL,
    project     TEXT,
    type        TEXT NOT NULL CHECK (type IN (${oneOf(TASK_TYPES)})),
    platform    TEXT CHECK (platform IN (${oneOf(TASK_PLATFORMS)})),
    priority    TEXT NOT NULL CHECK (priority IN (${oneOf(TASK_PRIORITIES)})),
    status      TEXT NOT NULL CHECK (status IN (${oneOf(TASK_STATUSES)})),
    assignee    TEXT REFERENCES users (username),
    created_by  TEXT NOT NULL REFERENCES users (username),
    created_at  TEXT NOT NULL,
    updated_at  TEXT NOT NULL
  ) STRICT;

  CREATE INDEX IF NOT EXISTS idx_tasks_assignee ON tasks (assignee);
  CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks (status);
`;
