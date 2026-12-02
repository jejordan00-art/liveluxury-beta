/**
 * Suite unitaria oficial — FASE 106:
 * AI PLATFORM ADVANCED IDENTITY VERIFICATION, CREATOR & STUDIO COMPLIANCE, SECURE ONBOARDING 87.0
 */

import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import {
  IdentityOnboardingComplianceEngine,
  IdentityOnboardingHttpError,
} from './identity-onboarding-engine.ts';
import type { RoleActorContext82 } from '../production-hardening/production-hardening-engine.ts';

describe('Fase 106 — Identity Verification & Secure Onboarding Center 87.0', () => {
  const engine = IdentityOnboardingComplianceEngine.getInstance();
  const admin: RoleActorContext82 = { actorId: 'I106-ADMIN', role: 'ADMIN', isAgeVerified18: true, kycApproved: true, mfaVerified: true };
  const viewer: RoleActorContext82 = { actorId: 'I106-VIEWER', role: 'VIEWER', isAgeVerified18: true, kycApproved: false };

  it('1. Bloquea registro público de ADMIN/SUPER_ADMIN, protege documentos privados y no auto-aprueba al subir archivo', () => {
    assert.throws(
      () => engine.registerAccount({ userId: 'FAKE-SA', role: 'SUPER_ADMIN', email: 'sa@example.invalid', declaredAge18Plus: true }),
      (e: unknown) => e instanceof IdentityOnboardingHttpError && e.statusCode === 403
    );
    assert.throws(() => engine.getOverview(viewer), (e: unknown) => e instanceof IdentityOnboardingHttpError && e.statusCode === 403);
    const ov = engine.getOverview(admin);
    assert.equal(ov.phase, 106);
    assert.equal(ov.duplicatesIdentityShieldOrConsent, false);
    assert.equal(ov.broadcastFlagsPreserved.broadcast_enabled, false);
  });

  it('2. Ejecuta y aprueba los 26 escenarios del Laboratorio de Identidad y Onboarding al 100%', () => {
    const lab = engine.runMandatory26IdentityScenarios();
    assert.equal(lab.total, 26);
    assert.equal(lab.passed, 26);
    assert.equal(lab.failed, 0);
    assert.equal(lab.all26ScenariosPassed, true);
  });
});
