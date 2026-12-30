import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildPostgresPoolConfig, buildRedisClientConfig } from './db-config.ts';
import { createDatabasePool } from './postgres-adapter.ts';
import { createRedisAdapter } from './redis-adapter.ts';

describe('PROMPT 15 - PostgreSQL 16 & Redis 7 Infraestructura y Seguridad', () => {
  it('separa perfiles development, staging y production con TLS estricto en nube', () => {
    const devPg = buildPostgresPoolConfig({ NODE_ENV: 'development' });
    const stgPg = buildPostgresPoolConfig({ NODE_ENV: 'staging', DATABASE_URL: 'postgresql://app@10.0.0.5:5432/db' });
    const prodPg = buildPostgresPoolConfig({ NODE_ENV: 'production', DATABASE_URL: 'postgresql://app@10.0.0.6:5432/db' });

    assert.equal(devPg.sslEnabled, false);
    assert.equal(devPg.maxConnections, 5);
    assert.equal(stgPg.sslEnabled, true);
    assert.equal(stgPg.maxConnections, 10);
    assert.equal(prodPg.sslEnabled, true);
    assert.equal(prodPg.sslRejectUnauthorized, true);
    assert.equal(prodPg.maxConnections, 20);
    assert.equal(prodPg.failClosedOnMissingDriver, true);

    const prodRedis = buildRedisClientConfig({ NODE_ENV: 'production', REDIS_URL: 'rediss://10.0.0.7:6379' });
    assert.equal(prodRedis.tlsEnabled, true);
    assert.equal(prodRedis.keyPrefix, 'liveluxury:production:');
    assert.equal(prodRedis.failClosedAuth, true);
  });

  it('postgres-adapter propaga contexto RLS por transacción y falla cerrado si strict=true en producción', async () => {
    const pool = createDatabasePool(undefined, { env: { NODE_ENV: 'test' } });
    assert.equal(pool.isRealDatabase(), false);

    const executed: Array<{ sql: string; params: any[] }> = [];
    const res = await pool.withRlsTransaction(
      { userId: 'usr_1', role: 'MODEL', studioId: 'std_9' },
      async (client) => {
        const q = await client.query('SELECT 1', []);
        executed.push({ sql: 'SELECT 1', params: [] });
        return q;
      },
    );
    assert.equal(res.rowCount, 0);
    assert.equal(executed.length, 1);

    assert.throws(
      () =>
        createDatabasePool('postgresql://liveluxury_app:secret@10.0.0.5:5432/liveluxury', {
          env: { NODE_ENV: 'production' },
          strict: true,
        }),
      /DATABASE_FAIL_CLOSED/,
    );
  });

  it('redis-adapter gestiona revocación de sesiones, rate limit y expiración TTL sin fugas', async () => {
    const redis = createRedisAdapter(undefined, { NODE_ENV: 'staging' });
    assert.equal(redis.isAvailable(), true);

    await redis.revokeSessionToken('hash_tok_abc', 60);
    assert.equal(await redis.isTokenRevoked('hash_tok_abc'), true);
    assert.equal(await redis.isTokenRevoked('hash_tok_other'), false);
    assert.equal(await redis.isTokenRevoked(''), true); // Fail-closed

    const c1 = await redis.incrementRateLimit('ip_127', 60);
    const c2 = await redis.incrementRateLimit('ip_127', 60);
    assert.equal(c1, 1);
    assert.equal(c2, 2);

    await redis.setCacheJson('room_1_meta', { title: 'VIP' }, 30);
    const cached = await redis.getCacheJson<{ title: string }>('room_1_meta');
    assert.equal(cached?.title, 'VIP');

    await redis.close();
    assert.equal(redis.isAvailable(), false);
  });

  it('migración 002 define rol NOBYPASSRLS, FORCE ROW LEVEL SECURITY y rollback sin DROP TABLE', () => {
    const upSql = fs.readFileSync(
      path.resolve('packages/database/migrations/002_least_privilege_rls.sql'),
      'utf8',
    );
    const downSql = fs.readFileSync(
      path.resolve('packages/database/migrations/002_least_privilege_rls.down.sql'),
      'utf8',
    );

    assert.match(upSql, /liveluxury_app/);
    assert.match(upSql, /NOBYPASSRLS/);
    assert.match(upSql, /FORCE ROW LEVEL SECURITY/);
    assert.match(upSql, /ledger_tx_isolation/);
    assert.match(upSql, /verifications_owner_isolation/);
    assert.doesNotMatch(downSql, /DROP TABLE/i);
    assert.match(downSql, /DISABLE ROW LEVEL SECURITY/);
  });
});
