import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Database } from './database.js';

export const defaultMigrationsDir = fileURLToPath(
  new URL('../../../db/migrations/', import.meta.url),
);
export const defaultSeedsDir = fileURLToPath(new URL('../../../db/seeds/', import.meta.url));

export interface SqlRunResult {
  applied: string[];
  skipped: string[];
}

export type DatabaseCommand = 'migrate' | 'seed';

export function parseDatabaseCommand(value: string | undefined): DatabaseCommand {
  if (value === 'migrate' || value === 'seed') return value;
  throw new Error('Uso: db:migrate o db:seed');
}

async function listSqlFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.sql'))
    .map((entry) => entry.name)
    .sort();
}

async function runDirectory(
  database: Database,
  directory: string,
  historyTable: 'schema_migrations' | 'schema_seeds',
): Promise<SqlRunResult> {
  const existingTable = await database.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = $1",
    [historyTable],
  );
  if (existingTable.rows.length === 0) {
    await database.query(`CREATE TABLE ${historyTable} (nombre TEXT PRIMARY KEY)`);
  }

  const result: SqlRunResult = { applied: [], skipped: [] };
  for (const file of await listSqlFiles(directory)) {
    const existing = await database.query<{ nombre: string }>(
      `SELECT nombre FROM ${historyTable} WHERE nombre = $1`,
      [file],
    );
    if (existing.rows.length > 0) {
      result.skipped.push(file);
      continue;
    }

    const sql = await readFile(path.join(directory, file), 'utf8');
    await database.transaction(async (transaction) => {
      await transaction.query(sql);
      await transaction.query(`INSERT INTO ${historyTable} (nombre) VALUES ($1)`, [file]);
    });
    result.applied.push(file);
  }
  return result;
}

export function runMigrations(
  database: Database,
  directory = defaultMigrationsDir,
): Promise<SqlRunResult> {
  return runDirectory(database, directory, 'schema_migrations');
}

export function runSeeds(database: Database, directory = defaultSeedsDir): Promise<SqlRunResult> {
  return runDirectory(database, directory, 'schema_seeds');
}

export function runDatabaseCommand(
  command: DatabaseCommand,
  database: Database,
): Promise<SqlRunResult> {
  return command === 'migrate' ? runMigrations(database) : runSeeds(database);
}
