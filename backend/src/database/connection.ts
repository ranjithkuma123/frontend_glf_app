import { PGlite } from '@electric-sql/pglite';
import { createModuleLogger } from '../config/logger.ts';

const log = createModuleLogger('database');

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface QueryResult<T = Record<string, unknown>> {
  rows: T[];
  rowCount: number;
}

export interface SqlExecutor {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<QueryResult<T>>;
  exec(sql: string): Promise<void>;
}

export class Database {
  private readonly pglite: PGlite;
  private closed = false;
  private simulatedFailure = false;

  constructor(dataDir = 'memory://') {
    this.pglite = new PGlite(dataDir);
  }

  async waitReady(): Promise<void> {
    await this.pglite.waitReady;
  }

  setSimulatedFailure(fail: boolean): void {
    this.simulatedFailure = fail;
  }

  private assertAvailable(): void {
    if (this.closed) {
      throw new Error('Database connection is closed');
    }
    if (this.simulatedFailure) {
      throw new Error('Simulated database connection failover outage');
    }
  }

  async query<T = Record<string, unknown>>(
    sql: string,
    params: unknown[] = [],
  ): Promise<QueryResult<T>> {
    this.assertAvailable();
    const res = await this.pglite.query<T>(sql, params);
    return {
      rows: res.rows,
      rowCount: res.affectedRows ?? res.rows.length,
    };
  }

  async exec(sql: string): Promise<void> {
    this.assertAvailable();
    await this.pglite.exec(sql);
  }

  /**
   * Executes a callback inside a PostgreSQL transaction as the system/owner role.
   * Reserved strictly for migrations, super-admin operations, and webhook tenant resolution.
   */
  async withSystemTransaction<T>(fn: (tx: SqlExecutor) => Promise<T>): Promise<T> {
    this.assertAvailable();
    return this.pglite.transaction(async (pgTx) => {
      const executor: SqlExecutor = {
        query: async <R = Record<string, unknown>>(sql: string, params: unknown[] = []) => {
          this.assertAvailable();
          const res = await pgTx.query<R>(sql, params);
          return {
            rows: res.rows,
            rowCount: res.affectedRows ?? res.rows.length,
          };
        },
        exec: async (sql: string) => {
          this.assertAvailable();
          await pgTx.exec(sql);
        },
      };
      return fn(executor);
    });
  }

  /**
   * Executes a callback inside a PostgreSQL transaction strictly isolated by Row Level Security.
   * Switches transaction role to non-superuser `app_tenant_user` (NOBYPASSRLS) and binds
   * `app.current_tenant_id` locally for the lifetime of the transaction.
   */
  async withTenantTransaction<T>(
    tenantId: string,
    fn: (tx: SqlExecutor) => Promise<T>,
  ): Promise<T> {
    if (!UUID_REGEX.test(tenantId)) {
      throw new Error('Invalid tenant UUID format');
    }
    this.assertAvailable();
    return this.pglite.transaction(async (pgTx) => {
      await pgTx.query('SET LOCAL ROLE app_tenant_user');
      await pgTx.query("SELECT set_config('app.current_tenant_id', $1, true)", [tenantId]);

      const executor: SqlExecutor = {
        query: async <R = Record<string, unknown>>(sql: string, params: unknown[] = []) => {
          this.assertAvailable();
          const res = await pgTx.query<R>(sql, params);
          return {
            rows: res.rows,
            rowCount: res.affectedRows ?? res.rows.length,
          };
        },
        exec: async (sql: string) => {
          this.assertAvailable();
          await pgTx.exec(sql);
        },
      };
      return fn(executor);
    });
  }

  /**
   * Executes a callback as `app_tenant_user` WITHOUT setting `app.current_tenant_id`.
   * Used in security tests to prove fail-closed RLS behavior.
   */
  async withUnscopedTenantRole<T>(fn: (tx: SqlExecutor) => Promise<T>): Promise<T> {
    this.assertAvailable();
    return this.pglite.transaction(async (pgTx) => {
      await pgTx.query('SET LOCAL ROLE app_tenant_user');
      const executor: SqlExecutor = {
        query: async <R = Record<string, unknown>>(sql: string, params: unknown[] = []) => {
          const res = await pgTx.query<R>(sql, params);
          return {
            rows: res.rows,
            rowCount: res.affectedRows ?? res.rows.length,
          };
        },
        exec: async (sql: string) => {
          await pgTx.exec(sql);
        },
      };
      return fn(executor);
    });
  }

  async checkHealth(): Promise<{ ok: boolean; latencyMs: number; engine: string }> {
    const start = performance.now();
    try {
      const res = await this.query<{ version: string }>('SELECT version() AS version');
      return {
        ok: true,
        latencyMs: Math.round((performance.now() - start) * 100) / 100,
        engine: res.rows[0]?.version?.split(' ').slice(0, 2).join(' ') ?? 'PostgreSQL',
      };
    } catch (error) {
      log.error({ err: error }, 'Database health check failed');
      return {
        ok: false,
        latencyMs: Math.round((performance.now() - start) * 100) / 100,
        engine: 'PostgreSQL (unavailable)',
      };
    }
  }

  async close(): Promise<void> {
    if (!this.closed) {
      this.closed = true;
      await this.pglite.close();
    }
  }
}

let sharedDb: Database | null = null;

export function getSharedDatabase(): Database {
  if (!sharedDb) {
    sharedDb = new Database('memory://');
  }
  return sharedDb;
}
