import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  buildPostgresPoolConfig,
  createDatabasePool,
  createRedisAdapter,
  ControlledMigrationRunner,
  DomainPersistenceRepository,
} from './index.ts';

describe('PROMPT 41 - PROD-01 Persistencia, Migraciones, Redis y Pruebas de Fallos', () => {
  it('1. buildPostgresPoolConfig respeta DATABASE_POOL_MIN, MAX, SSL y CONNECT_TIMEOUT', () => {
    const cfg = buildPostgresPoolConfig({
      NODE_ENV: 'staging',
      DATABASE_URL: 'postgresql://user:pass@127.0.0.1:5432/staging_db',
      DATABASE_POOL_MIN: '3',
      DATABASE_POOL_MAX: '15',
      DATABASE_SSL: 'true',
      DATABASE_CONNECT_TIMEOUT: '7500',
    });

    assert.equal(cfg.environment, 'staging');
    assert.equal(cfg.minConnections, 3);
    assert.equal(cfg.maxConnections, 15);
    assert.equal(cfg.sslEnabled, true);
    assert.equal(cfg.connectionTimeoutMillis, 7500);
  });

  it('2. ControlledMigrationRunner ejecuta en orden, omite aplicadas y bloquea duplicados, alteraciones o SQL destructivo', async () => {
    const pool = createDatabasePool();
    const runner = new ControlledMigrationRunner();

    const m1 = { version: '001', name: 'init', sql: 'CREATE TABLE IF NOT EXISTS t1 (id INT);' };
    const m2 = { version: '002', name: 'idx', sql: 'CREATE INDEX IF NOT EXISTS idx1 ON t1(id);' };

    const first = await runner.runPending(pool, [m2, m1]);
    assert.deepEqual(first.applied, ['001', '002']);
    assert.deepEqual(first.skipped, []);

    const second = await runner.runPending(pool, [m1, m2]);
    assert.deepEqual(second.applied, []);
    assert.deepEqual(second.skipped, ['001', '002']);

    await assert.rejects(
      () => runner.runPending(pool, [m1, { ...m1, name: 'dup' }]),
      /MIGRATION_DUPLICATE_VERSION/,
    );

    await assert.rejects(
      () => runner.runPending(pool, [{ version: '001', name: 'init', sql: 'CREATE TABLE t1 (id BIGINT);' }, m2]),
      /MIGRATION_CHECKSUM_MISMATCH/,
    );

    await assert.rejects(
      () => runner.runPending(pool, [m1, m2, { version: '003', name: 'bad', sql: 'DROP TABLE users;' }]),
      /MIGRATION_DESTRUCTIVE_BLOCKED/,
    );
  });

  it('3. Persistencia de Usuarios, Roles, Wallet/Ledger, Soporte y Moderación tras reinicio simulado de proceso', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'liveluxury-prod01-'));
    const snapshotFile = join(dir, 'domain-state.json');

    try {
      const pool1 = createDatabasePool();
      const repo1 = new DomainPersistenceRepository(pool1, snapshotFile);

      await repo1.upsertUser({
        id: 'u-viewer-1',
        email: 'viewer1@synthetic.local',
        role: 'VIEWER',
        displayName: 'Viewer Uno',
        passwordHash: 'scrypt:salt:hash',
        kycVerified: false,
        suspended: false,
        updatedAt: new Date().toISOString(),
      });

      await repo1.upsertUser({
        id: 'u-model-1',
        email: 'model1@synthetic.local',
        role: 'MODEL',
        displayName: 'Model Uno',
        passwordHash: 'scrypt:salt:hash',
        kycVerified: true,
        suspended: false,
        updatedAt: new Date().toISOString(),
      });

      // Recarga sandbox + propina con idempotencia
      const topup = await repo1.recordSandboxLedgerMovement({
        id: 'tx-1',
        idempotencyKey: 'idem-topup-1',
        fromUserId: 'SYSTEM_SANDBOX',
        toUserId: 'u-viewer-1',
        amountCents: 5000,
        kind: 'SANDBOX_TOPUP',
      });
      assert.equal(topup.deduplicated, false);

      const dupTopup = await repo1.recordSandboxLedgerMovement({
        id: 'tx-1-dup',
        idempotencyKey: 'idem-topup-1',
        fromUserId: 'SYSTEM_SANDBOX',
        toUserId: 'u-viewer-1',
        amountCents: 5000,
        kind: 'SANDBOX_TOPUP',
      });
      assert.equal(dupTopup.deduplicated, true);

      await repo1.recordSandboxLedgerMovement({
        id: 'tx-2',
        idempotencyKey: 'idem-tip-1',
        fromUserId: 'u-viewer-1',
        toUserId: 'u-model-1',
        amountCents: 1200,
        kind: 'TIP',
      });

      // Rechaza saldo negativo
      await assert.rejects(
        () =>
          repo1.recordSandboxLedgerMovement({
            id: 'tx-3',
            idempotencyKey: 'idem-tip-overflow',
            fromUserId: 'u-viewer-1',
            toUserId: 'u-model-1',
            amountCents: 99999,
            kind: 'TIP',
          }),
        /INSUFFICIENT_SANDBOX_BALANCE/,
      );

      await repo1.saveSupportTicket({
        id: 'tk-1',
        userId: 'u-viewer-1',
        category: 'BILLING_SANDBOX',
        status: 'OPEN',
        subject: 'Consulta sandbox',
        history: [{ at: new Date().toISOString(), actor: 'u-viewer-1', note: 'Creado' }],
        updatedAt: new Date().toISOString(),
      });

      await repo1.saveModerationReport({
        id: 'rep-1',
        reporterId: 'u-viewer-1',
        targetUserId: 'u-model-1',
        reason: 'SPAM',
        decision: 'WARNING_ISSUED',
        auditorId: 'u-mod-1',
        createdAt: new Date().toISOString(),
      });

      // Simulación de reinicio de proceso: nueva instancia de repositorio leyendo del almacenamiento persistente
      const pool2 = createDatabasePool();
      const repo2 = new DomainPersistenceRepository(pool2, snapshotFile);

      const userReloaded = await repo2.getUser('u-viewer-1');
      assert.equal(userReloaded?.role, 'VIEWER');
      assert.equal(userReloaded?.displayName, 'Viewer Uno');

      assert.equal(await repo2.getWalletBalanceCents('u-viewer-1'), 3800);
      assert.equal(await repo2.getWalletBalanceCents('u-model-1'), 1200);

      const ticketReloaded = await repo2.getSupportTicket('tk-1');
      assert.equal(ticketReloaded?.status, 'OPEN');

      const reportReloaded = await repo2.getModerationReport('rep-1');
      assert.equal(reportReloaded?.decision, 'WARNING_ISSUED');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('4. Redis TTL, expiración, observabilidad y comportamiento fail-closed ante caída de Redis/DB', async () => {
    const redis = createRedisAdapter();
    await redis.setCacheJson('room:1', { viewers: 4 }, 1);
    assert.deepEqual(await redis.getCacheJson('room:1'), { viewers: 4 });

    await redis.revokeSessionToken('tok-hash-1', 60);
    assert.equal(await redis.isTokenRevoked('tok-hash-1'), true);
    assert.equal(await redis.isTokenRevoked('tok-hash-clean'), false);

    // Simular desconexión de Redis: auth debe fallar cerrado (revoked=true), caché degrada seguro (null)
    redis.setSimulatedUnavailable(true);
    assert.equal(await redis.isTokenRevoked('tok-hash-clean'), true);
    assert.equal(await redis.getCacheJson('room:1'), null);
    await assert.rejects(() => redis.revokeSessionToken('tok-2', 60), /REDIS_FAIL_CLOSED_AUTH/);

    const redisHealth = await redis.checkHealth();
    assert.equal(redisHealth.status, 'DEGRADED_UNAVAILABLE');
    assert.ok(redisHealth.commandErrors >= 3);

    // Simular indisponibilidad de DB: operación financiera no confirmada
    const pool = createDatabasePool();
    const pgHealth = await pool.checkHealth();
    assert.equal(pgHealth.ok, true);
    assert.equal(pool.getMetrics().status, 'CONNECTED_LOCAL_MEMORY');

    const repo = new DomainPersistenceRepository(pool);
    repo.setSimulatedUnavailable(true);
    await assert.rejects(
      () =>
        repo.recordSandboxLedgerMovement({
          id: 'tx-fail',
          idempotencyKey: 'idem-fail',
          fromUserId: 'SYSTEM_SANDBOX',
          toUserId: 'u-1',
          amountCents: 100,
          kind: 'SANDBOX_TOPUP',
        }),
      /DB_UNAVAILABLE/,
    );
    assert.equal(repo.getErrorCounters().persistenceErrors, 1);
  });
});
