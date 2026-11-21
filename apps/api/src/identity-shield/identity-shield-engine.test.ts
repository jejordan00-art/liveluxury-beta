/**
 * apps/api/src/identity-shield/identity-shield-engine.test.ts
 * Suite de Pruebas Unitarias para IDENTITY SHIELD 7.0
 * Fase 26: Verificación de Identidad, Biometría 1:1, Antifraude y Prevención de Suplantaciones
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { IdentityShieldEngine } from './identity-shield-engine.ts';

describe('Fase 26: Identity Shield 7.0 & Advanced Trust Security', () => {
  const engine = new IdentityShieldEngine('test_identity_shield_secret_v7');
  const testModel = 'usr_valeria_model_kyc';
  const newApplicantId = 'usr_applicant_carolina_2026';

  it('1. getIdentityOverview debe retornar métricas de verificación y estado de riesgo', () => {
    const overview = engine.getIdentityOverview();

    assert.ok(overview.totalVerifiedModels >= 1);
    assert.strictEqual(overview.totalVerifiedStudios, 3);
    assert.ok(typeof overview.pendingKycCount === 'number');
    assert.ok(overview.activeImpersonationAlerts >= 1);
    assert.ok(overview.emergencyTakedownsQueue >= 1);
    assert.ok(overview.biometricLivenessPassRate > 90);
  });

  it('2. submitVerificationRequest debe aprobar KYC válido con mayoría de edad y biometría 1:1 (>= 0.85)', () => {
    const req = engine.submitVerificationRequest({
      userId: newApplicantId,
      type: 'MODEL_KYC',
      countryCode: 'CO',
      documentType: 'CC_COLOMBIA',
      rawDocumentNumber: '1098765432',
      fullName: 'Carolina Gómez Herrera',
      birthDate: '2001-08-20', // Adulta (25 años)
      documentExpirationDate: '2034-08-20',
      hasBiometricConsent: true
    });

    assert.ok(req.id.startsWith('kyc_'));
    assert.strictEqual(req.status, 'APPROVED');
    assert.ok((req.biometricMatchScore || 0) >= 0.85);
    assert.strictEqual(req.livenessResult, 'PASSED');

    // Verificar que la modelo ahora tiene distintivo verificado
    const badge = engine.verifyModelBadge(newApplicantId);
    assert.strictEqual(badge.isVerified, true);
    assert.strictEqual(badge.badgeStatus, 'APPROVED');
  });

  it('3. submitVerificationRequest debe rechazar menores de edad con AGE_GATE_REJECTED (Regla 5 & Módulo 6)', () => {
    assert.throws(() => {
      engine.submitVerificationRequest({
        userId: 'usr_minor_blocked',
        type: 'MODEL_KYC',
        countryCode: 'CO',
        documentType: 'CC_COLOMBIA',
        rawDocumentNumber: '1199887766',
        fullName: 'Menor de Edad Simulado',
        birthDate: '2012-05-10', // 14 años (Menor)
        documentExpirationDate: '2030-05-10',
        hasBiometricConsent: true
      });
    }, /AGE_GATE_REJECTED/);
  });

  it('4. submitVerificationRequest debe rechazar documentos vencidos con DOCUMENT_EXPIRED', () => {
    assert.throws(() => {
      engine.submitVerificationRequest({
        userId: 'usr_expired_doc',
        type: 'MODEL_KYC',
        countryCode: 'CO',
        documentType: 'CC_COLOMBIA',
        rawDocumentNumber: '1033221100',
        fullName: 'Usuario Documento Vencido',
        birthDate: '1995-02-14',
        documentExpirationDate: '2020-01-01', // Vencido
        hasBiometricConsent: true
      });
    }, /DOCUMENT_EXPIRED/);
  });

  it('5. submitVerificationRequest debe exigir consentimiento biométrico con CONSENT_REQUIRED (Módulo 4)', () => {
    assert.throws(() => {
      engine.submitVerificationRequest({
        userId: 'usr_no_consent',
        type: 'MODEL_KYC',
        countryCode: 'CO',
        documentType: 'CC_COLOMBIA',
        rawDocumentNumber: '1077665544',
        fullName: 'Usuario Sin Consentimiento',
        birthDate: '1999-11-23',
        documentExpirationDate: '2032-11-23',
        hasBiometricConsent: false // Sin consentimiento
      });
    }, /CONSENT_REQUIRED/);
  });

  it('6. submitVerificationRequest debe detectar ataque de presentación (spoofing) y retener en IN_REVIEW', () => {
    const req = engine.submitVerificationRequest({
      userId: 'usr_spoof_suspect',
      type: 'MODEL_KYC',
      countryCode: 'CO',
      documentType: 'CC_COLOMBIA',
      rawDocumentNumber: '1055443322',
      fullName: 'Sospechoso de Spoofing',
      birthDate: '1997-04-12',
      documentExpirationDate: '2031-04-12',
      hasBiometricConsent: true,
      selfieImageSample: 'spoof_presentation_attack_screen'
    });

    assert.strictEqual(req.status, 'IN_REVIEW');
    assert.strictEqual(req.livenessResult, 'SPOOF_DETECTED');
    assert.ok(req.riskScore >= 90, 'El puntaje de riesgo debe ser elevado ante spoofing');
  });

  it('7. submitVerificationRequest debe bloquear suplantación por re-utilización de documento (DUPLICATE_IDENTITY)', () => {
    assert.throws(() => {
      engine.submitVerificationRequest({
        userId: 'usr_imposter_duplicate_id',
        type: 'MODEL_KYC',
        countryCode: 'CO',
        documentType: 'CC_COLOMBIA',
        rawDocumentNumber: '1020304050', // Mismo documento de Valeria Restrepo
        fullName: 'Impostor Intentando Usar Cédula Ajena',
        birthDate: '1998-05-14',
        documentExpirationDate: '2030-05-14',
        hasBiometricConsent: true
      });
    }, /DUPLICATE_IDENTITY_DETECTED/);
  });

  it('8. requestBankAccountChange debe aplicar 72 horas de enfriamiento obligatorio (Módulo 13)', () => {
    const res = engine.requestBankAccountChange(testModel, 'Davivienda S.A.', '004455667788');

    assert.strictEqual(res.cooldownHours, 72);
    assert.strictEqual(res.guard.isLocked, true);
    assert.strictEqual(res.guard.requiresDualAdminApproval, true);
  });

  it('9. verifyPayoutAccountUnlocked debe bloquear retiros durante el período de enfriamiento de 72h', () => {
    const status = engine.verifyPayoutAccountUnlocked(testModel);

    assert.strictEqual(status.canWithdraw, false);
    assert.ok(status.remainingHours > 0 && status.remainingHours <= 72);
    assert.ok(status.reason?.includes('pausados temporalmente'));
  });

  it('10. scanForImpersonation debe detectar imitadores de palabras reservadas oficiales', () => {
    const alert = engine.scanForImpersonation('soporte_liveluxury_colombia', 'usr_phishing_01');

    assert.ok(alert);
    assert.strictEqual(alert.matchType, 'OFFICIAL_KEYWORD_MIMIC');
    assert.strictEqual(alert.status, 'QUARANTINED');
    assert.strictEqual(alert.similarityPercentage, 99);
  });

  it('11. scanForImpersonation debe detectar similitud de nombre (Levenshtein) frente a modelos verificadas', () => {
    const alert = engine.scanForImpersonation('valeria_evi_oficial', 'usr_fake_model');

    assert.ok(alert);
    assert.strictEqual(alert.matchType, 'LEVENSHTEIN_SIMILAR');
    assert.strictEqual(alert.targetVerifiedUserId, testModel);
    assert.ok(alert.similarityPercentage >= 80);
  });

  it('12. verifyModelBadge debe validar distintivo criptográfico con firma HMAC inmutable', () => {
    const badge = engine.verifyModelBadge(testModel);
    assert.strictEqual(badge.isVerified, true);
    assert.strictEqual(badge.badgeStatus, 'APPROVED');

    // Usuario sin verificar debe dar isVerified: false
    const unverified = engine.verifyModelBadge('usr_anonimo_sin_verificar');
    assert.strictEqual(unverified.isVerified, false);
  });

  it('13. fileContentTakedownReport debe congelar preventivamente contenido íntimo no consentido (NCII SLA < 2h)', () => {
    const report = engine.fileContentTakedownReport(
      testModel,
      'hash_video_filtrado_001',
      'NON_CONSENSUAL_INTIMATE_IMAGE'
    );

    assert.ok(report.id.startsWith('takedown_'));
    assert.strictEqual(report.status, 'EMERGENCY_QUARANTINED');
    assert.strictEqual(report.reason, 'NON_CONSENSUAL_INTIMATE_IMAGE');
  });

  it('14. getPendingReviewsQueue y resolveVerificationReview deben registrar decisiones humanas (HITL)', () => {
    const queue = engine.getPendingReviewsQueue();
    assert.ok(queue.length >= 1, 'Debe haber solicitudes pendientes o en revisión');

    const suspect = queue.find(q => q.userId === 'usr_spoof_suspect');
    assert.ok(suspect);

    // Dictamen humano de rechazo justificado
    const resolved = engine.resolveVerificationReview(
      suspect.id,
      'REJECTED',
      'compliance_officer_lead',
      'Ataque de presentación detectado. Selfie no corresponde a persona en vivo.'
    );

    assert.strictEqual(resolved.status, 'REJECTED');
    assert.strictEqual(resolved.reviewedBy, 'compliance_officer_lead');
  });

  it('15. getAuditTrail debe registrar la cadena inmutable de auditoría con hashes SHA-256 encadenados', () => {
    const trail = engine.getAuditTrail();
    assert.ok(trail.length >= 4);

    // Verificar que cada entrada enlaza criptográficamente con el hash anterior
    for (let i = 1; i < trail.length; i++) {
      assert.strictEqual(trail[i].previousHash, trail[i - 1].entryHash);
      assert.strictEqual(trail[i].entryHash.length, 64);
    }
  });
});
