/**
 * apps/api/src/compliance/sumsub-adapter.test.ts
 * Pruebas unitarias para Sumsub KYC/KYB y Veriff Fallback
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SumsubVeriffAdapter } from './sumsub-adapter.ts';

describe('Fase 3 - Adaptador Sumsub KYC/KYB y Veriff con firma HMAC-SHA256', () => {
  it('crea sesión de solicitante y aprueba modelo cuando el webhook tiene firma válida, GREEN, 18+ y liveness >= 0.85', () => {
    const adapter = new SumsubVeriffAdapter('secret_key_test_123');
    const session = adapter.createApplicantSession({
      externalUserId: 'usr_model_nueva',
      subjectType: 'MODEL_KYC',
      provider: 'SUMSUB',
      countryCode: 'CO'
    });

    assert.ok(session.sdkAccessToken.startsWith('act_sumsub_'));

    const payloadObj = {
      applicantId: session.applicantId,
      externalUserId: 'usr_model_nueva',
      type: 'applicantReviewed',
      reviewResult: {
        reviewAnswer: 'GREEN',
        livenessScore: 0.96,
        ageVerified18Plus: true
      }
    };
    const rawBody = JSON.stringify(payloadObj);
    const sig = adapter.signPayload(rawBody);

    const record = adapter.handleWebhook(rawBody, sig);
    assert.equal(record.status, 'APPROVED');
    assert.equal(record.livenessScore, 0.96);
    assert.equal(record.ageVerified18Plus, true);
  });

  it('rechaza webhook con firma adulterada y rechaza estudio KYB sin beneficiarios finales (UBO) verificados', () => {
    const adapter = new SumsubVeriffAdapter('secret_key_test_123');

    assert.throws(() => {
      adapter.handleWebhook('{"applicantId":"1"}', 'firma_falsa');
    }, /INVALID_SUMSUB_WEBHOOK_SIGNATURE/);

    const kybPayload = JSON.stringify({
      applicantId: 'ap_kyb_01',
      externalUserId: 'studio_medellin_01',
      type: 'applicantReviewed',
      reviewResult: {
        reviewAnswer: 'GREEN',
        livenessScore: 0.92,
        ageVerified18Plus: true
      },
      kybCompanyData: {
        nitRut: '901.445.882-1',
        companyName: 'Medellin Luxury Studios SAS',
        uboVerified: false
      }
    });

    const sig = adapter.signPayload(kybPayload);
    const record = adapter.handleWebhook(kybPayload, sig);
    assert.equal(record.status, 'REJECTED');
    assert.ok(record.rejectReasons.includes('KYB_UBO_NOT_VERIFIED'));
  });
});
