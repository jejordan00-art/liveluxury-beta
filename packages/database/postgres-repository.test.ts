/**
 * packages/database/postgres-repository.test.ts
 * Pruebas unitarias del repositorio PostgreSQL para Ledger, KYC y Geobloqueo de Creadoras
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createDatabasePool } from './postgres-adapter.ts';
import { PostgresLedgerRepository } from './postgres-ledger-repository.ts';
import { PostgresKycRepository } from './postgres-kyc-repository.ts';

test('Postgres Persistence - Transacciones atómicas de Ledger y bloqueo', async (t) => {
  const pool = createDatabasePool();
  const repo = new PostgresLedgerRepository(pool);

  await t.test('recarga billetera mediante Faucet con registro idempotente', async () => {
    const res1 = await repo.creditWallet('user-viewer-1', 500, 'tx-idempotent-101');
    assert.equal(res1.newBalance, 500);
    assert.equal(res1.alreadyProcessed, false);

    // Reintento con la misma clave de idempotencia
    const res2 = await repo.creditWallet('user-viewer-1', 500, 'tx-idempotent-101');
    assert.equal(res2.newBalance, 500);
    assert.equal(res2.alreadyProcessed, true);
  });

  await t.test('rechaza transferencia si el saldo del origen es insuficiente', async () => {
    const failTransfer = await repo.executeTransfer({
      idempotencyKey: 'tx-tip-fail-1',
      sourceWallet: 'user-viewer-empty',
      destinationWallet: 'creator-val',
      amount: 100,
      platformFee: 20,
      creatorNet: 80,
      transactionType: 'TIP',
    });

    assert.equal(failTransfer.success, false);
    assert.ok(failTransfer.error?.includes('INSUFFICIENT_FUNDS'));
  });

  await t.test('ejecuta transferencia atómica de doble entrada con reparto a creadora', async () => {
    const transfer = await repo.executeTransfer({
      idempotencyKey: 'tx-tip-success-1',
      sourceWallet: 'user-viewer-1',
      destinationWallet: 'creator-val',
      amount: 100,
      platformFee: 20,
      creatorNet: 80,
      transactionType: 'TIP',
    });

    assert.equal(transfer.success, true);
    assert.equal(transfer.sourceBalance, 400); // 500 - 100
    assert.equal(transfer.destinationBalance, 80); // 0 + 80
  });
});

test('Postgres Persistence - KYC con HMAC y Geobloqueo de Privacidad por Ciudad', async (t) => {
  const pool = createDatabasePool();
  const kycRepo = new PostgresKycRepository(pool);

  await t.test('almacena registro KYC con hash HMAC irreversible', async () => {
    await kycRepo.saveKycRecord({
      userId: 'creator-val',
      documentHashHmac: 'a'.repeat(64),
      documentCountry: 'CO',
      calculatedAge: 24,
      status: 'APPROVED',
      providerMode: 'SANDBOX_MANUAL',
      verifiedAt: new Date().toISOString(),
    });

    const record = await kycRepo.getKycRecord('creator-val');
    assert.equal(record?.status, 'APPROVED');
    assert.equal(record?.documentHashHmac.length, 64);
  });

  await t.test('bloquea espectadores de ciudades y departamentos restringidos por la modelo', async () => {
    await kycRepo.configureCreatorPrivacy({
      creatorId: 'creator-val',
      stageName: 'Valentina Restrepo',
      splitPercentage: 80,
      blockedCities: ['Medellín', 'Bello', 'Envigado'],
      blockedRegions: ['Antioquia'],
    });

    // Espectador de Medellín es bloqueado
    const isMedellinBlocked = await kycRepo.isViewerGeoblocked('creator-val', 'Medellín', 'Antioquia');
    assert.equal(isMedellinBlocked, true);

    // Espectador de Bogotá es permitido
    const isBogotaBlocked = await kycRepo.isViewerGeoblocked('creator-val', 'Bogotá', 'Cundinamarca');
    assert.equal(isBogotaBlocked, false);
  });
});

test('SQL Schema y Migración 001 (Roles, Índices y RLS reversible)', () => {
  const dbDir = join(process.cwd(), 'packages', 'database');
  const upPath = join(dbDir, 'migrations', '001_roles_indexes_rls.sql');
  const downPath = join(dbDir, 'migrations', '001_roles_indexes_rls.down.sql');
  assert.equal(existsSync(upPath), true);
  assert.equal(existsSync(downPath), true);

  const upSql = readFileSync(upPath, 'utf8');
  const downSql = readFileSync(downPath, 'utf8');
  assert.match(upSql, /MODERATOR/);
  assert.match(upSql, /SUPER_ADMIN/);
  assert.match(upSql, /ENABLE ROW LEVEL SECURITY/);
  assert.match(upSql, /idx_settlements_studio_id/);
  assert.match(downSql, /DISABLE ROW LEVEL SECURITY/);
  assert.match(downSql, /DROP INDEX IF EXISTS idx_settlements_studio_id/);
});
