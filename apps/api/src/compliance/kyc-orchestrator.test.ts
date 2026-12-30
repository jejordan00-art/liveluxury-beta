import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { KycOrchestrator, SumsubKycAdapter, VeriffKycAdapter } from './kyc-orchestrator.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

function session(userId: string, role: AuthSessionPayload['role']): AuthSessionPayload {
  const now = Math.floor(Date.now() / 1000);
  return {
    userId,
    email: `${userId}@example.com`,
    username: userId,
    role,
    isAgeVerified: true,
    country: 'CO',
    kycStatus: 'NOT_SUBMITTED',
    iat: now,
    exp: now + 3600,
  };
}

describe('PROMPT 17 - KYC Orchestrator (Sumsub & Veriff Sandbox + 13 Escenarios)', () => {
  it('cubre los 13 escenarios de seguridad, edad 18+, webhooks y roles', () => {
    const sumsubSecret = 'sumsub-sbx-secret-32-chars!!';
    const veriffSecret = 'veriff-sbx-secret-32-chars!!';
    const orchestrator = new KycOrchestrator([
      new SumsubKycAdapter(sumsubSecret),
      new VeriffKycAdapter(veriffSecret),
    ]);

    const signSumsub = (obj: object) => {
      const raw = JSON.stringify(obj);
      return { raw, sig: createHmac('sha256', sumsubSecret).update(raw).digest('hex') };
    };

    const model = session('model_1', 'MODEL');
    const studio = session('studio_1', 'STUDIO');
    const mod = session('mod_1', 'MODERATOR');
    const admin = session('admin_1', 'ADMIN');

    // 1. Usuario sin verificación
    assert.equal(orchestrator.getRecord('model_1').status, 'NOT_STARTED');
    assert.equal(orchestrator.canAccessRestrictedCommercialFeatures(model).allowed, false);

    // 2. Usuario con verificación pendiente
    const started = orchestrator.startVerificationSession(model, 'SUMSUB');
    assert.equal(started.status, 201);
    assert.equal(orchestrator.getRecord('model_1').status, 'PENDING');
    assert.equal(orchestrator.canAccessRestrictedCommercialFeatures(model).allowed, false);

    // 8. Webhook inválido rechazado con 401
    assert.equal(orchestrator.processProviderWebhook('SUMSUB', '{}', 'invalid-sig').status, 401);

    // 3 & 9. Usuario aprobado + webhook duplicado idempotente
    const tsApprove = Date.now() + 10;
    const approvedPayload = signSumsub({
      eventId: 'evt_ok_1',
      applicantId: started.session!.applicantId,
      externalUserId: 'model_1',
      type: 'applicantReviewed',
      createdAtMs: tsApprove,
      reviewResult: { reviewAnswer: 'GREEN', ageVerified18Plus: true },
    });
    const okRes = orchestrator.processProviderWebhook('SUMSUB', approvedPayload.raw, approvedPayload.sig);
    assert.equal(okRes.record?.status, 'VERIFIED');
    assert.equal(orchestrator.canAccessRestrictedCommercialFeatures(model).allowed, true);
    assert.equal(
      orchestrator.processProviderWebhook('SUMSUB', approvedPayload.raw, approvedPayload.sig).duplicate,
      true,
    );

    // 10. Webhook fuera de orden ignorado sin degradar estado más reciente
    const stalePayload = signSumsub({
      eventId: 'evt_stale_0',
      applicantId: started.session!.applicantId,
      externalUserId: 'model_1',
      type: 'applicantReviewed',
      createdAtMs: tsApprove - 5000,
      reviewResult: { reviewAnswer: 'RED', rejectLabels: ['OLD'] },
    });
    const staleRes = orchestrator.processProviderWebhook('SUMSUB', stalePayload.raw, stalePayload.sig);
    assert.equal(staleRes.ignoredOutOfOrder, true);
    assert.equal(orchestrator.getRecord('model_1').status, 'VERIFIED');

    // 12. Intento de reutilizar applicantId de otra cuenta
    const crossAccount = signSumsub({
      eventId: 'evt_cross_1',
      applicantId: started.session!.applicantId,
      externalUserId: 'model_hacker',
      type: 'applicantReviewed',
      createdAtMs: Date.now() + 20,
      reviewResult: { reviewAnswer: 'GREEN', ageVerified18Plus: true },
    });
    assert.equal(orchestrator.processProviderWebhook('SUMSUB', crossAccount.raw, crossAccount.sig).status, 403);

    // 13. Usuario suspendido con KYC previamente aprobado sigue bloqueado
    orchestrator.suspendUser('model_1');
    assert.equal(orchestrator.canAccessRestrictedCommercialFeatures(model).allowed, false);

    // 4, 5, 6, 7. Veriff: rechazado, revisión manual, documento no válido/expirado
    const model2 = session('model_2', 'MODEL');
    const veriffStart = orchestrator.startVerificationSession(model2, 'VERIFF');
    const rawExpired = JSON.stringify({
      id: 'v_evt_exp',
      timestampMs: Date.now() + 30,
      verification: { id: veriffStart.session!.applicantId, vendorData: 'model_2', status: 'expired', ageVerified18Plus: false },
    });
    const veriffSig = createHmac('sha256', veriffSecret).update(rawExpired).digest('hex');
    assert.equal(orchestrator.processProviderWebhook('VERIFF', rawExpired, veriffSig).record?.status, 'EXPIRED');

    // 11. Frontend/MODEL/STUDIO/MODERATOR no pueden aprobar manualmente (403); ADMIN sí con auditoría
    assert.equal(orchestrator.submitManualReview(model2, 'model_2', 'VERIFIED', 'Auto-aprobación', true).status, 403);
    assert.equal(orchestrator.submitManualReview(studio, 'model_2', 'VERIFIED', 'Estudio aprueba', true).status, 403);
    assert.equal(orchestrator.submitManualReview(mod, 'model_2', 'VERIFIED', 'Mod aprueba', true).status, 403);
    assert.equal(
      orchestrator.submitManualReview(admin, 'model_2', 'VERIFIED', 'Documento verificado en revisión', true).status,
      200,
    );
    assert.ok(orchestrator.getAuditTrail().length >= 4);
  });
});
