/**
 * apps/api/src/compliance/compliance-service.test.ts
 * Pruebas unitarias para ComplianceService: autorización de emisión, co-participantes y bitácora de auditoría - Fase 10.C
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { ComplianceService } from './compliance-service.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

test('Fase 10.C - Integración de servicio de cumplimiento, guardia de emisión y bitácora de auditoría', async (t) => {
  const service = new ComplianceService('SANDBOX_MANUAL', ['CO']);
  const engine = service.getEngine();

  const modelSession: AuthSessionPayload = {
    userId: 'model-user-1',
    email: 'model1@platform.com',
    role: 'MODEL',
    isAgeVerified: true,
    kycStatus: 'APPROVED',
    country: 'CO',
    issuedAt: Date.now(),
    expiresAt: Date.now() + 3600000,
  };

  const viewerSession: AuthSessionPayload = {
    userId: 'viewer-user-1',
    email: 'viewer1@platform.com',
    role: 'VIEWER',
    isAgeVerified: true,
    kycStatus: 'NOT_SUBMITTED',
    country: 'CO',
    issuedAt: Date.now(),
    expiresAt: Date.now() + 3600000,
  };

  await t.test('debe denegar emisión a un usuario con rol distinto a MODEL y registrar en auditoría', () => {
    const res = service.authorizeBroadcast(viewerSession);
    assert.equal(res.allowed, false);
    assert.equal(res.statusCode, 403);
    assert.equal(res.errorResponse?.error.code, 'FORBIDDEN_ROLE');

    const logs = service.getAuditLogs();
    assert.ok(logs.some((l) => l.eventType === 'BROADCAST_BLOCKED' && l.userId === 'viewer-user-1'));
  });

  await t.test('debe denegar emisión a un MODEL si su KYC no está aprobado o falta consentimiento', () => {
    // Aún no tiene KYC en el engine
    const resNoKyc = service.authorizeBroadcast(modelSession);
    assert.equal(resNoKyc.allowed, false);
    assert.equal(resNoKyc.statusCode, 403);
    assert.equal(resNoKyc.errorResponse?.error.code, 'CREATOR_KYC_NOT_APPROVED');

    // Registrar KYC y aprobarlo
    engine.submitKyc({
      userId: 'model-user-1',
      fullName: 'Valentina Gómez',
      documentNumber: 'CC-12345',
      documentCountry: 'CO',
      birthDateIso: '1998-05-10',
    });
    engine.reviewKycByAdmin('model-user-1', 'admin-super', true);

    // Con KYC aprobado pero sin consentimiento firmado: denegado
    const resNoConsent = service.authorizeBroadcast(modelSession);
    assert.equal(resNoConsent.allowed, false);
    assert.equal(resNoConsent.errorResponse?.error.code, 'CREATOR_CONSENT_MISSING_OR_REVOKED');

    // Firmar consentimiento: autorizado
    engine.signConsent('model-user-1', 'v1.0-co');
    const resOk = service.authorizeBroadcast(modelSession);
    assert.equal(resOk.allowed, true);
    assert.equal(resOk.statusCode, 200);

    const logs = service.getAuditLogs();
    assert.ok(logs.some((l) => l.eventType === 'BROADCAST_PERMITTED' && l.userId === 'model-user-1'));
  });

  await t.test('debe validar que todos los co-participantes en cámara cumplan KYC y consentimiento', () => {
    // Con co-participante 'co-model-9' no verificado: bloqueado
    const resBlockedCo = service.authorizeBroadcast(modelSession, ['co-model-9']);
    assert.equal(resBlockedCo.allowed, false);
    assert.equal(resBlockedCo.errorResponse?.error.code, 'COPARTICIPANT_NON_COMPLIANT');

    // Verificar al co-participante
    engine.submitKyc({
      userId: 'co-model-9',
      fullName: 'Mariana Ríos',
      documentNumber: 'CC-67890',
      documentCountry: 'CO',
      birthDateIso: '1999-07-20',
    });
    engine.reviewKycByAdmin('co-model-9', 'admin-super', true);
    engine.signConsent('co-model-9', 'v1.0-co');

    // Ahora ambos cumplen: autorizado
    const resCoOk = service.authorizeBroadcast(modelSession, ['co-model-9']);
    assert.equal(resCoOk.allowed, true);
    assert.equal(resCoOk.statusCode, 200);
  });

  await t.test('la bitácora de auditoría no debe exponer números de documento ni datos sensibles en texto claro', () => {
    const logs = service.getAuditLogs();
    assert.ok(logs.length >= 3);
    for (const log of logs) {
      assert.equal(log.details.includes('CC-12345'), false);
      assert.equal(log.details.includes('CC-67890'), false);
    }
  });
});
