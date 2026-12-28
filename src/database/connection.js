import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { SCHEMA } from './schema.js';

const IN_MEMORY = ':memory:';
const LOCK_TIMEOUT_MS = 5000;

/** Veritabanını açar, tablolar yoksa oluşturur. */
export function openDatabase(path) {
  if (path !== IN_MEMORY) mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path, {
    enableForeignKeyConstraints: true,
    timeout: LOCK_TIMEOUT_MS,
  });
  db.exec(SCHEMA);
  return db;
}
