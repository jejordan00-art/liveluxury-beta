/**
 * packages/database/redis-adapter.ts
 * Adaptador Redis 7 para LiveLuxury (caché, rate limiting y lista de revocación de sesiones).
 * Nunca se utiliza como fuente de verdad financiera ni permite desactivar ENFORCE_STRICT_SESSION_AUTH.
 */

import { buildRedisClientConfig, type RedisClientConfig } from './db-config.ts';

export interface RedisObservabilityMetrics {
  status: 'CONNECTED_LOCAL_MEMORY' | 'CONNECTED_REAL' | 'DEGRADED_UNAVAILABLE';
  isRealRedis: boolean;
  available: boolean;
  commandErrors: number;
  lastErrorCode: string | null;
  lastLatencyMs: number;
}

export interface RedisAdapter {
  isRealRedis(): boolean;
  isAvailable(): boolean;
  checkHealth(): Promise<RedisObservabilityMetrics>;
  setSimulatedUnavailable(unavailable: boolean): void;
  revokeSessionToken(tokenHash: string, ttlSeconds: number): Promise<void>;
  isTokenRevoked(tokenHash: string): Promise<boolean>;
  incrementRateLimit(bucketKey: string, windowSeconds: number): Promise<number>;
  setCacheJson<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
  getCacheJson<T>(key: string): Promise<T | null>;
  close(): Promise<void>;
}

interface StoredEntry {
  value: string;
  expiresAt: number;
}

export class MemoryRedisAdapter implements RedisAdapter {
  private readonly store = new Map<string, StoredEntry>();
  private readonly config: RedisClientConfig;
  private closed = false;
  private simulatedUnavailable = false;
  private commandErrors = 0;
  private lastErrorCode: string | null = null;
  private lastLatencyMs = 0;

  constructor(config: RedisClientConfig) {
    this.config = config;
  }

  public isRealRedis(): boolean {
    return false;
  }

  public isAvailable(): boolean {
    return !this.closed && !this.simulatedUnavailable;
  }

  public setSimulatedUnavailable(unavailable: boolean): void {
    this.simulatedUnavailable = unavailable;
    if (unavailable) {
      this.commandErrors += 1;
      this.lastErrorCode = 'REDIS_UNAVAILABLE';
    } else {
      this.lastErrorCode = null;
    }
  }

  public async checkHealth(): Promise<RedisObservabilityMetrics> {
    const start = performance.now();
    const available = this.isAvailable();
    this.lastLatencyMs = Number((performance.now() - start).toFixed(3));
    return {
      status: available ? 'CONNECTED_LOCAL_MEMORY' : 'DEGRADED_UNAVAILABLE',
      isRealRedis: false,
      available,
      commandErrors: this.commandErrors,
      lastErrorCode: this.lastErrorCode,
      lastLatencyMs: this.lastLatencyMs,
    };
  }

  private prefixed(key: string): string {
    return `${this.config.keyPrefix}${key}`;
  }

  private getValid(fullKey: string): StoredEntry | null {
    const entry = this.store.get(fullKey);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(fullKey);
      return null;
    }
    return entry;
  }

  public async revokeSessionToken(tokenHash: string, ttlSeconds: number): Promise<void> {
    if (!tokenHash || ttlSeconds <= 0) return;
    if (!this.isAvailable()) {
      this.commandErrors += 1;
      this.lastErrorCode = 'REDIS_UNAVAILABLE_REVOKE';
      throw new Error('REDIS_FAIL_CLOSED_AUTH: no se puede revocar sesión mientras Redis no está disponible');
    }
    this.store.set(this.prefixed(`revoked:${tokenHash}`), {
      value: '1',
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  public async isTokenRevoked(tokenHash: string): Promise<boolean> {
    if (!tokenHash) return true;
    if (!this.isAvailable()) {
      this.commandErrors += 1;
      this.lastErrorCode = 'REDIS_UNAVAILABLE_AUTH_CHECK';
      // Fail-closed: si Redis falla, no autorizar por defecto en verificación de revocación
      if (this.config.failClosedAuth) return true;
    }
    return this.getValid(this.prefixed(`revoked:${tokenHash}`)) !== null;
  }

  public async incrementRateLimit(bucketKey: string, windowSeconds: number): Promise<number> {
    if (!this.isAvailable()) {
      this.commandErrors += 1;
      this.lastErrorCode = 'REDIS_UNAVAILABLE_RATELIMIT';
      return 1;
    }
    const fullKey = this.prefixed(`rl:${bucketKey}`);
    const existing = this.getValid(fullKey);
    if (!existing) {
      this.store.set(fullKey, {
        value: '1',
        expiresAt: Date.now() + Math.max(1, windowSeconds) * 1000,
      });
      return 1;
    }
    const next = Number.parseInt(existing.value, 10) + 1;
    existing.value = String(next);
    return next;
  }

  public async setCacheJson<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    if (ttlSeconds <= 0 || !this.isAvailable()) return;
    this.store.set(this.prefixed(`cache:${key}`), {
      value: JSON.stringify(value),
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  public async getCacheJson<T>(key: string): Promise<T | null> {
    if (!this.isAvailable()) return null;
    const entry = this.getValid(this.prefixed(`cache:${key}`));
    if (!entry) return null;
    return JSON.parse(entry.value) as T;
  }

  public async close(): Promise<void> {
    this.closed = true;
    this.store.clear();
  }
}

export function createRedisAdapter(
  overrideUrl?: string,
  env: Record<string, string | undefined> = process.env,
): RedisAdapter {
  const config = buildRedisClientConfig(env, overrideUrl);
  return new MemoryRedisAdapter(config);
}
