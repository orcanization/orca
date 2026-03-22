import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';

let dbInstance: BetterSQLite3Database | null = null;
const appRoot = fileURLToPath(new URL('../..', import.meta.url));

function ensureSeedData(sqlite: Database.Database): void {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS test_server_data (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const result = sqlite.prepare('SELECT COUNT(*) AS count FROM test_server_data').get() as { count: number };
  if (result.count > 0) {
    return;
  }

  const insert = sqlite.prepare(
    'INSERT INTO test_server_data (id, name, email, created_at) VALUES (@id, @name, @email, @createdAt)',
  );

  insert.run({
    id: 'u-1',
    name: 'Ada Lovelace',
    email: 'ada@example.local',
    createdAt: '1843-10-01T12:00:00.000Z',
  });
  insert.run({
    id: 'u-2',
    name: 'Grace Hopper',
    email: 'grace@example.local',
    createdAt: '1952-05-01T09:30:00.000Z',
  });
}

export function getDb(): BetterSQLite3Database {
  if (dbInstance) {
    return dbInstance;
  }

  const dbPath = resolve(appRoot, '.data', 'orca.sqlite');
  mkdirSync(dirname(dbPath), { recursive: true });

  const sqlite = new Database(dbPath);
  sqlite.pragma('journal_mode = WAL');
  ensureSeedData(sqlite);

  dbInstance = drizzle(sqlite);
  return dbInstance;
}


