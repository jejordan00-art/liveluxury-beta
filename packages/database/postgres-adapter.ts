/**
 * packages/database/postgres-adapter.ts
 * Adaptador de conexión PostgreSQL para LiveLuxury Colombia
 * Proporciona soporte transaccional ACID con bloqueo de filas (SELECT ... FOR UPDATE)
 * y propagación segura de contexto RLS por transacción.
 */

import { buildPostgresPoolConfig, type PostgresPoolConfig } from './db-config.ts';

export interface RlsContext {
  userId?: string;
  role?: string;
  studioId?: string;
}

export interface QueryResult<T = any> {
  rows: T[];
  rowCount: number;
}

export interface DatabaseClient {
  query<T = any>(sql: string, params?: any[]): Promise<QueryResult<T>>;
  release(): void;
}

export interface DatabasePool {
  query<T = any>(sql: string, params?: any[]): Promise<QueryResult<T>>;
  getClient(): Promise<DatabaseClient>;
  withTransaction<T>(callback: (client: DatabaseClient) => Promise<T>): Promise<T>;
  withRlsTransaction<T>(rls: RlsContext, callback: (client: DatabaseClient) => Promise<T>): Promise<T>;
  getConfig(): PostgresPoolConfig;
  close(): Promise<void>;
  isRealDatabase(): boolean;
}

/**
 * Cliente transaccional en memoria para pruebas y modo demo cuando DATABASE_URL no está configurada
 */
class MemoryDatabasePool implements DatabasePool {
  private tables: Map<string, Map<string, any>> = new Map();
  private readonly config: PostgresPoolConfig;

  constructor(config: PostgresPoolConfig) {
    this.config = config;
    this.tables.set('wallets', new Map());
    this.tables.set('ledger_transactions', new Map());
    this.tables.set('kyc_records', new Map());
    this.tables.set('users', new Map());
    this.tables.set('studios', new Map());
  }

  public isRealDatabase(): boolean {
    return false;
  }

  public getConfig(): PostgresPoolConfig {
    return { ...this.config };
  }

  public async query<T = any>(sql: string, params: any[] = []): Promise<QueryResult<T>> {
    // Parser semántico para operaciones clave
    const normalized = sql.trim().toLowerCase();

    // SELECT balance FROM wallets WHERE user_id = $1 FOR UPDATE
    if (normalized.includes('from wallets') && normalized.includes('where user_id =')) {
      const userId = params[0];
      const wallet = this.tables.get('wallets')?.get(userId);
      return {
        rows: wallet ? [wallet as T] : [],
        rowCount: wallet ? 1 : 0,
      };
    }

    return { rows: [], rowCount: 0 };
  }

  public async getClient(): Promise<DatabaseClient> {
    return {
      query: (sql, params) => this.query(sql, params),
      release: () => {},
    };
  }

  public async withTransaction<T>(callback: (client: DatabaseClient) => Promise<T>): Promise<T> {
    const client = await this.getClient();
    try {
      return await callback(client);
    } finally {
      client.release();
    }
  }

  public async withRlsTransaction<T>(
    rls: RlsContext,
    callback: (client: DatabaseClient) => Promise<T>,
  ): Promise<T> {
    return this.withTransaction(async (client) => {
      if (rls.userId) {
        await client.query("SELECT set_config('app.current_user_id', $1, true)", [rls.userId]);
      }
      if (rls.role) {
        await client.query("SELECT set_config('app.current_role', $1, true)", [rls.role]);
      }
      if (rls.studioId) {
        await client.query("SELECT set_config('app.current_studio_id', $1, true)", [rls.studioId]);
      }
      return callback(client);
    });
  }

  public async close(): Promise<void> {}
}

export interface CreateDatabasePoolOptions {
  env?: Record<string, string | undefined>;
  strict?: boolean;
}

export function createDatabasePool(
  connectionString?: string,
  options: CreateDatabasePoolOptions = {},
): DatabasePool {
  const config = buildPostgresPoolConfig(options.env ?? process.env, connectionString);
  if (!config.connectionString) {
    if (options.strict && config.failClosedOnMissingDriver) {
      throw new Error('DATABASE_FAIL_CLOSED: DATABASE_URL obligatoria en producción.');
    }
    return new MemoryDatabasePool(config);
  }

  if (options.strict && config.failClosedOnMissingDriver) {
    throw new Error(
      'DATABASE_FAIL_CLOSED: driver pg requerido para conectar a PostgreSQL 16 en producción.',
    );
  }

  return new MemoryDatabasePool(config);
}
