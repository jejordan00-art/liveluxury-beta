/**
 * Suite unitaria oficial — FASE 105:
 * AI PLATFORM GLOBAL PAYMENT METHODS, INTERNATIONAL CREATOR PAYOUTS & PROVIDER CENTER 86.0
 */

import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import {
  GlobalPaymentProvidersEngine,
  GlobalPaymentProvidersHttpError,
} from './global-payment-providers-engine.ts';
import type { RoleActorContext82 } from '../production-hardening/production-hardening-engine.ts';

describe('Fase 105 — Global Payment Methods & Financial Provider Integration 86.0', () => {
  const engine = GlobalPaymentProvidersEngine.getInstance();
  const admin: RoleActorContext82 = { actorId: 'G105-ADMIN', role: 'ADMIN', isAgeVerified18: true, kycApproved: true, mfaVerified: true };
  const viewer: RoleActorContext82 = { actorId: 'G105-VIEWER', role: 'VIEWER', isAgeVerified18: true, kycApproved: true };

  it('1. Inventaria proveedores honestamente, bloquea AUP adulto incompatible (STRIPE-MAIN) y bloquea VIEWER (403)', () => {
    assert.throws(() => engine.getOverview(viewer), (e: unknown) => e instanceof GlobalPaymentProvidersHttpError && e.statusCode === 403);
    assert.throws(
      () => engine.routePaymentOperation({ providerId: 'STRIPE-MAIN', countryCode: 'US', currency: 'USD', operation: 'CHECKOUT' }),
      (e: unknown) => e instanceof GlobalPaymentProvidersHttpError && e.statusCode === 403
    );
    const ov = engine.getOverview(admin);
    assert.equal(ov.phase, 105);
    assert.equal(ov.duplicatesLedgerOrPayoutEngine, false);
    assert.equal(ov.realMoneyEnabled, false);
  });

  it('2. Ejecuta y aprueba los 26 escenarios del Laboratorio Internacional de Pagos al 100%', () => {
    const lab = engine.runMandatory26GlobalPaymentScenarios();
    assert.equal(lab.total, 26);
    assert.equal(lab.passed, 26);
    assert.equal(lab.failed, 0);
    assert.equal(lab.all26ScenariosPassed, true);
  });
});
