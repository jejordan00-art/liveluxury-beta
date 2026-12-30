/**
 * packages/database/db-config.ts
 * Configuración aislada por entorno (development, staging, production)
 * para PostgreSQL 16 (Cloud SQL) y Redis 7 (Memorystore).
 * Nunca incluye secretos ni contraseñas en texto plano.
 */

export type RuntimeEnvironment = 'development' | 'test' | 'staging' | 'production';

export interface PostgresPoolConfig {
  environment: RuntimeEnvironment;
  connectionString?: string;
  sslEnabled: boolean;
  sslRejectUnauthorized: boolean;
  maxConnections: number;
  minConnections: number;
  idleTimeoutMillis: number;
  connectionTimeoutMillis: number;
  statementTimeoutMillis: number;
  failClosedOnMissingDriver: boolean;
}

export interface RedisClientConfig {
  environment: RuntimeEnvironment;
  url?: string;
  tlsEnabled: boolean;
  connectTimeoutMillis: number;
  commandTimeoutMillis: number;
  maxRetriesPerRequest: number;
  keyPrefix: string;
  failClosedAuth: boolean;
}

export function resolveRuntimeEnvironment(
  env: Record<string, string | undefined> = process.env,
): RuntimeEnvironment {
  const raw = (env.NODE_ENV || 'development').toLowerCase();
  if (raw === 'production' || raw === 'staging' || raw === 'test') {
    return raw;
  }
  return 'development';
}

export function buildPostgresPoolConfig(
  env: Record<string, string | undefined> = process.env,
  overrideUrl?: string,
): PostgresPoolConfig {
  const environment = resolveRuntimeEnvironment(env);
  const connectionString = overrideUrl ?? env.DATABASE_URL;
  const isCloud = environment === 'staging' || environment === 'production';

  return {
    environment,
    connectionString,
    sslEnabled: isCloud || env.PGSSLMODE === 'require',
    sslRejectUnauthorized: environment === 'production',
    maxConnections: environment === 'production' ? 20 : environment === 'staging' ? 10 : 5,
    minConnections: environment === 'production' ? 2 : 0,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    statementTimeoutMillis: environment === 'production' ? 10_000 : 15_000,
    failClosedOnMissingDriver: environment === 'production',
  };
}

export function buildRedisClientConfig(
  env: Record<string, string | undefined> = process.env,
  overrideUrl?: string,
): RedisClientConfig {
  const environment = resolveRuntimeEnvironment(env);
  const url = overrideUrl ?? env.REDIS_URL;
  const isCloud = environment === 'staging' || environment === 'production';

  return {
    environment,
    url,
    tlsEnabled: isCloud || Boolean(url?.startsWith('rediss://')),
    connectTimeoutMillis: 3_000,
    commandTimeoutMillis: 1_500,
    maxRetriesPerRequest: 2,
    keyPrefix: `liveluxury:${environment}:`,
    failClosedAuth: true,
  };
}
