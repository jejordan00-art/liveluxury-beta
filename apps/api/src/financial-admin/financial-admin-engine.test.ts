/**
 * Suite unitaria oficial — FASE 103:
 * AI PLATFORM ADVANCED FINANCIAL ADMINISTRATION, CREATOR PAYOUT OPERATIONS
 * & MULTI-ROLE REVENUE CONTROL CENTER 84.0
 */

import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import { FinancialAdminPayoutEngine, FinancialAdminHttpError } from './financial-admin-engine.ts';
import type { RoleActorContext82 } from '../production-hardening/production-hardening-engine.ts';

describe('Fase 103 — Financial Admin & Creator Payout Operations 84.0', () => {
  const engine = FinancialAdminPayoutEngine.getInstance();
  const admin: RoleActorContext82 = { actorId: 'F103-ADMIN', role: 'ADMIN', isAgeVerified18: true, kycApproved: true, mfaVerified: true };
  const model: RoleActorContext82 = { actorId: 'USR-MOD-101', role: 'MODEL', tenantId: 'STUDIO-LUX-01', isAgeVerified18: true, kycApproved: true };
  const viewer: RoleActorContext82 = { actorId: 'F103-VIEWER', role: 'VIEWER', isAgeVerified18: true, kycApproved: true };

  it('1. Reutiliza ledger/token engine sin duplicación y bloquea VIEWER en panel financiero (403)', () => {
    assert.throws(() => engine.getFinancialOverview(viewer), (e: unknown) => e instanceof FinancialAdminHttpError && e.statusCode === 403);
    const ov = engine.getFinancialOverview(admin);
    assert.equal(ov.phase, 103);
    assert.equal(ov.duplicatesLedgerOrTokenEngine, false);
    assert.equal(ov.realMoneyTransfersExecuted, false);
    assert.equal(ov.broadcastFlagsPreserved.broadcast_enabled, false);
  });

  it('2. Calcula distribución exacta en centavos (sin errores flotantes) y protege CVV/datos bancarios', () => {
    const dist = engine.calculateRevenueDistribution(10000, 'RULE-AGENCY-55-20-15-10');
    assert.equal(dist.balanced, true);
    assert.equal(dist.creatorCentsUsd, 5500);
    assert.equal(dist.studioCentsUsd, 1500);
    assert.equal(dist.agencyCentsUsd, 1000);
    assert.equal(dist.platformCentsUsd, 2000);

    assert.throws(
      () => engine.setBeneficiaryProfile({ actor: model, beneficiaryId: 'USR-MOD-101', role: 'MODEL', country: 'CO', currency: 'USD', rawAccountLast4: '9988', cvvProvided: '123' }),
      (e: unknown) => e instanceof FinancialAdminHttpError && e.statusCode === 422
    );
  });

  it('3. Ejecuta y aprueba los 32 escenarios del Laboratorio Financiero Obligatorio al 100%', () => {
    const lab = engine.runMandatory32FinancialScenarios();
    assert.equal(lab.total, 32);
    assert.equal(lab.passed, 32);
    assert.equal(lab.failed, 0);
    assert.equal(lab.all32ScenariosPassed, true);
  });
});
