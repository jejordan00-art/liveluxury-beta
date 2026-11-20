/**
 * apps/api/src/compliance/compliance-controller.test.ts
 * Pruebas unitarias para ComplianceController: verificación edad/región, KYC, revisión admin y consentimiento.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { ComplianceEngine } from './compliance-engine.ts';
import { ComplianceController } from './compliance-controller.ts';

test('Fase 10.B - Controlador HTTP de cumplimiento: edad, región, KYC y consentimiento', async (t) => {
  await t.test('handleAgeAndRegionCheck aprueba adulto en CO (200) y bloquea menor o país ajeno (403)', () => {
    const controller = new ComplianceController(new ComplianceEngine());

    const ok = controller.handleAgeAndRegionCheck({
      birthDateIso: '1998-05-10',
      countryCode: 'CO',
      referenceDateIso: '2026-11-13T12:00:00Z',
    });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.success, true);

    const underage = controller.handleAgeAndRegionCheck({
      birthDateIso: '2012-01-01',
      countryCode: 'CO',
      referenceDateIso: '2026-11-13T12:00:00Z',
    });
    assert.equal(underage.status, 403);
    assert.equal(underage.body.success, false);
    if (!underage.body.success) {
      assert.equal(underage.body.error.code, 'UNDERAGE');
    }

    const blockedCountry = controller.handleAgeAndRegionCheck({
      birthDateIso: '1995-01-01',
      countryCode: 'MX',
      referenceDateIso: '2026-11-13T12:00:00Z',
    });
    assert.equal(blockedCountry.status, 403);
    assert.equal(blockedCountry.body.success, false);
    if (!blockedCountry.body.success) {
      assert.equal(blockedCountry.body.error.code, 'COUNTRY_BLOCKED');
    }
  });

  await t.test('handleSubmitKyc responde 503 PROVIDER_NOT_CONFIGURED en modo UNCONFIGURED', () => {
    const controller = new ComplianceController(
      new ComplianceEngine({ providerMode: 'UNCONFIGURED' })
    );

    const res = controller.handleSubmitKyc({
      userId: 'mod-10',
      fullName: 'Ana María',
      documentNumber: '123456789',
      documentCountry: 'CO',
      birthDateIso: '1996-03-14',
    });

    assert.equal(res.status, 503);
    assert.equal(res.body.success, false);
    if (!res.body.success) {
      assert.equal(res.body.error.code, 'PROVIDER_NOT_CONFIGURED');
    }
  });

  await t.test('handleSubmitKyc responde 201 en SANDBOX_MANUAL y rechaza menores con 422 KYC_REJECTED', () => {
    const controller = new ComplianceController(
      new ComplianceEngine({ providerMode: 'SANDBOX_MANUAL' })
    );

    const underage = controller.handleSubmitKyc({
      userId: 'mod-minor',
      fullName: 'Menor Prueba',
      documentNumber: '9999',
      documentCountry: 'CO',
      birthDateIso: '2012-07-01',
    });
    assert.equal(underage.status, 422);
    assert.equal(underage.body.success, false);
    if (!underage.body.success) {
      assert.equal(underage.body.error.code, 'KYC_REJECTED');
    }

    const created = controller.handleSubmitKyc({
      userId: 'mod-ok',
      fullName: 'Carolina Díaz',
      documentNumber: '10101010',
      documentCountry: 'CO',
      birthDateIso: '1997-08-20',
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.success, true);
    if (created.body.success) {
      assert.equal(created.body.data.status, 'UNDER_REVIEW');
    }
  });

  await t.test('handleAdminReviewKyc bloquea no-administradores (403) y permite a ADMIN aprobar (200)', () => {
    const controller = new ComplianceController(
      new ComplianceEngine({ providerMode: 'SANDBOX_MANUAL' })
    );

    controller.handleSubmitKyc({
      userId: 'mod-rev-1',
      fullName: 'Lucía Fernández',
      documentNumber: '20202020',
      documentCountry: 'CO',
      birthDateIso: '1998-01-12',
    });

    const forbidden = controller.handleAdminReviewKyc({
      userId: 'mod-rev-1',
      adminId: 'viewer-1',
      adminRole: 'VIEWER',
      approve: true,
    });
    assert.equal(forbidden.status, 403);
    assert.equal(forbidden.body.success, false);
    if (!forbidden.body.success) {
      assert.equal(forbidden.body.error.code, 'FORBIDDEN_ROLE');
    }

    const approved = controller.handleAdminReviewKyc({
      userId: 'mod-rev-1',
      adminId: 'admin-1',
      adminRole: 'ADMIN',
      approve: true,
    });
    assert.equal(approved.status, 200);
    assert.equal(approved.body.success, true);
    if (approved.body.success) {
      assert.equal(approved.body.data.status, 'APPROVED');
    }
  });

  await t.test('handleConsentAction firma (SIGN) y revoca (REVOKE) el consentimiento con 200', () => {
    const controller = new ComplianceController(new ComplianceEngine());

    const signed = controller.handleConsentAction({
      userId: 'mod-cons-1',
      action: 'SIGN',
      version: 'v1.0-co',
    });
    assert.equal(signed.status, 200);
    assert.equal(signed.body.success, true);
    if (signed.body.success) {
      assert.equal(signed.body.data.status, 'ACTIVE');
    }

    const revoked = controller.handleConsentAction({
      userId: 'mod-cons-1',
      action: 'REVOKE',
    });
    assert.equal(revoked.status, 200);
    assert.equal(revoked.body.success, true);
    if (revoked.body.success) {
      assert.equal(revoked.body.data.status, 'REVOKED');
    }
  });
});
