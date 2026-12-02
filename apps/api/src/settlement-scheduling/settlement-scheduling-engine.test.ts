/**
 * Suite unitaria oficial — FASE 104:
 * AI PLATFORM ADVANCED CREATOR EARNINGS, AUTOMATED SETTLEMENT SCHEDULING & SECURE PAYOUT CENTER 85.0
 */

import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import { SettlementSchedulingPayoutEngine, SettlementSchedulingHttpError } from './settlement-scheduling-engine.ts';
import type { RoleActorContext82 } from '../production-hardening/production-hardening-engine.ts';

describe('Fase 104 — Automated Settlement Scheduling & Payout Experience 85.0', () => {
  const engine = SettlementSchedulingPayoutEngine.getInstance();
  const admin: RoleActorContext82 = { actorId: 'S104-ADMIN', role: 'ADMIN', isAgeVerified18: true, kycApproved: true, mfaVerified: true };
  const viewer: RoleActorContext82 = { actorId: 'S104-VIEWER', role: 'VIEWER', isAgeVerified18: true, kycApproved: true };

  it('1. Reutiliza motores previos sin duplicar ledger y bloquea VIEWER en panel de liquidaciones (403)', () => {
    assert.throws(() => engine.getOverview(viewer), (e: unknown) => e instanceof SettlementSchedulingHttpError && e.statusCode === 403);
    const ov = engine.getOverview(admin);
    assert.equal(ov.phase, 104);
    assert.equal(ov.duplicatesFinancialCenterOrLedger, false);
    assert.equal(ov.realMoneyTransfersExecuted, false);
    assert.equal(ov.broadcastFlagsPreserved.broadcast_enabled, false);
  });

  it('2. Ejecuta y aprueba las 27 pruebas del Laboratorio de Liquidaciones Programadas al 100%', () => {
    const lab = engine.runMandatory27SettlementTests();
    assert.equal(lab.total, 27);
    assert.equal(lab.passed, 27);
    assert.equal(lab.failed, 0);
    assert.equal(lab.all27TestsPassed, true);
  });
});
