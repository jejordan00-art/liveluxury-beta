/**
 * apps/api/src/compliance/compliance-engine.test.ts
 * Pruebas unitarias para ComplianceEngine: edad, región, bloqueo sin proveedor KYC, hash SHA-256 y consentimiento.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { ComplianceEngine } from './compliance-engine.ts';

test('Fase 10.A - Motor de cumplimiento: edad, región, KYC y consentimiento', async (t) => {
  await t.test('debe rechazar menores de 18 años y aprobar adultos en Colombia', () => {
    const engine = new ComplianceEngine();
    const refDate = '2026-11-13T12:00:00Z';

    const underage = engine.verifyAgeAndRegion({
      birthDateIso: '2010-05-01',
      countryCode: 'CO',
      referenceDateIso: refDate,
    });
    assert.equal(underage.allowed, false);
    assert.equal(underage.reasonCode, 'UNDERAGE');

    const adult = engine.verifyAgeAndRegion({
      birthDateIso: '2000-01-15',
      countryCode: 'CO',
      referenceDateIso: refDate,
    });
    assert.equal(adult.allowed, true);
    assert.equal(adult.age, 26);
  });

  await t.test('debe bloquear por defecto países distintos de Colombia (CO)', () => {
    const engine = new ComplianceEngine();
    const refDate = '2026-11-13T12:00:00Z';

    const blockedUs = engine.verifyAgeAndRegion({
      birthDateIso: '1995-03-20',
      countryCode: 'US',
      referenceDateIso: refDate,
    });
    assert.equal(blockedUs.allowed, false);
    assert.equal(blockedUs.reasonCode, 'COUNTRY_BLOCKED');

    const blockedEs = engine.verifyAgeAndRegion({
      birthDateIso: '1995-03-20',
      countryCode: 'ES',
      referenceDateIso: refDate,
    });
    assert.equal(blockedEs.allowed, false);
    assert.equal(blockedEs.reasonCode, 'COUNTRY_BLOCKED');
  });

  await t.test('debe bloquear explícitamente KYC cuando providerMode es UNCONFIGURED', () => {
    const engine = new ComplianceEngine({ providerMode: 'UNCONFIGURED' });
    const res = engine.submitKyc({
      userId: 'mod-unconf',
      fullName: 'Sofía Mendoza',
      documentNumber: '1020304050',
      documentCountry: 'CO',
      birthDateIso: '1998-06-10',
    });

    assert.equal(res.accepted, false);
    assert.equal(res.record.status, 'BLOCKED_NO_PROVIDER');
    assert.match(res.error ?? '', /PROVIDER_NOT_CONFIGURED/);
  });

  await t.test('debe guardar solo hash SHA-256 en SANDBOX_MANUAL y permitir revisión administrativa', () => {
    const engine = new ComplianceEngine({ providerMode: 'SANDBOX_MANUAL' });
    const rawDocument = 'CC-1098765432';

    const submission = engine.submitKyc({
      userId: 'mod-1',
      fullName: 'Valentina Gómez',
      documentNumber: rawDocument,
      documentCountry: 'CO',
      birthDateIso: '1997-04-22',
    });

    assert.equal(submission.accepted, true);
    assert.equal(submission.record.status, 'UNDER_REVIEW');
    assert.equal(submission.record.documentHashSha256.length, 64);
    assert.equal(JSON.stringify(submission.record).includes(rawDocument), false);

    const approved = engine.reviewKycByAdmin('mod-1', 'admin-99', true);
    assert.equal(approved.status, 'APPROVED');
    assert.equal(approved.reviewedByAdminId, 'admin-99');
  });

  await t.test('debe exigir KYC aprobado y consentimiento activo al creador y co-participantes', () => {
    const engine = new ComplianceEngine({ providerMode: 'SANDBOX_MANUAL' });

    engine.submitKyc({
      userId: 'mod-main',
      fullName: 'Laura Pérez',
      documentNumber: '1001',
      documentCountry: 'CO',
      birthDateIso: '1996-02-10',
    });
    engine.reviewKycByAdmin('mod-main', 'admin-1', true);
    engine.signConsent('mod-main', 'v1.0-co');

    // Solo creador: permitido
    assert.equal(engine.evaluateBroadcastCompliance('mod-main').allowed, true);

    // Con co-participante sin verificar: bloqueado
    const missingCo = engine.evaluateBroadcastCompliance('mod-main', ['co-guest-1']);
    assert.equal(missingCo.allowed, false);
    assert.equal(missingCo.reasonCode, 'COPARTICIPANT_NON_COMPLIANT');

    // Verificando al co-participante: permitido
    engine.submitKyc({
      userId: 'co-guest-1',
      fullName: 'Camila Ruiz',
      documentNumber: '1002',
      documentCountry: 'CO',
      birthDateIso: '1999-08-15',
    });
    engine.reviewKycByAdmin('co-guest-1', 'admin-1', true);
    engine.signConsent('co-guest-1', 'v1.0-co');

    assert.equal(engine.evaluateBroadcastCompliance('mod-main', ['co-guest-1']).allowed, true);
  });

  await t.test('debe bloquear de inmediato la emisión al revocar el consentimiento', () => {
    const engine = new ComplianceEngine({ providerMode: 'SANDBOX_MANUAL' });

    engine.submitKyc({
      userId: 'mod-rev',
      fullName: 'Daniela Ortiz',
      documentNumber: '2002',
      documentCountry: 'CO',
      birthDateIso: '1995-11-30',
    });
    engine.reviewKycByAdmin('mod-rev', 'admin-1', true);
    engine.signConsent('mod-rev', 'v1.0-co');

    assert.equal(engine.evaluateBroadcastCompliance('mod-rev').allowed, true);

    const revoked = engine.revokeConsent('mod-rev');
    assert.equal(revoked.status, 'REVOKED');

    const afterRevoke = engine.evaluateBroadcastCompliance('mod-rev');
    assert.equal(afterRevoke.allowed, false);
    assert.equal(afterRevoke.reasonCode, 'CREATOR_CONSENT_MISSING_OR_REVOKED');
  });
});
