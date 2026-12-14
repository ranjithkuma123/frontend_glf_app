import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Database } from './connection.ts';
import { createModuleLogger } from '../config/logger.ts';

const log = createModuleLogger('migrator');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.resolve(__dirname, 'migrations');

export interface MigrationRecord {
  version: string;
  applied_at: string;
}

async function ensureMigrationsTable(db: Database): Promise<void> {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

async function listMigrationVersions(): Promise<string[]> {
  const files = await fs.readdir(MIGRATIONS_DIR);
  return files
    .filter((file) => file.endsWith('.up.sql'))
    .map((file) => file.replace(/\.up\.sql$/, ''))
    .sort();
}

export async function migrateUp(db: Database): Promise<string[]> {
  await db.waitReady();
  await ensureMigrationsTable(db);

  const versions = await listMigrationVersions();
  const existing = await db.query<MigrationRecord>('SELECT version FROM schema_migrations');
  const appliedSet = new Set(existing.rows.map((r) => r.version));
  const newlyApplied: string[] = [];

  for (const version of versions) {
    if (appliedSet.has(version)) continue;

    const sqlPath = path.resolve(MIGRATIONS_DIR, `${version}.up.sql`);
    const sql = await fs.readFile(sqlPath, 'utf8');

    await db.withSystemTransaction(async (tx) => {
      await tx.exec(sql);
      await tx.query('INSERT INTO schema_migrations (version) VALUES ($1)', [version]);
    });

    newlyApplied.push(version);
    log.info({ version }, 'Applied PostgreSQL migration');
  }

  return newlyApplied;
}

export async function migrateDown(db: Database, steps = 1): Promise<string[]> {
  await db.waitReady();
  await ensureMigrationsTable(db);

  const applied = await db.query<MigrationRecord>(
    'SELECT version FROM schema_migrations ORDER BY version DESC LIMIT $1',
    [steps],
  );
  const rolledBack: string[] = [];

  for (const row of applied.rows) {
    const downPath = path.resolve(MIGRATIONS_DIR, `${row.version}.down.sql`);
    const sql = await fs.readFile(downPath, 'utf8');

    await db.withSystemTransaction(async (tx) => {
      await tx.exec(sql);
      await tx.query('DELETE FROM schema_migrations WHERE version = $1', [row.version]);
    });

    rolledBack.push(row.version);
    log.info({ version: row.version }, 'Rolled back PostgreSQL migration');
  }

  return rolledBack;
}

export async function getAppliedMigrations(db: Database): Promise<MigrationRecord[]> {
  await ensureMigrationsTable(db);
  const res = await db.query<MigrationRecord>(
    'SELECT version, applied_at::text AS applied_at FROM schema_migrations ORDER BY version ASC',
  );
  return res.rows;
}
