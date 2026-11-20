/**
 * apps/api/src/payments/conditional-payments-engine.test.ts
 * Pruebas unitarias para el motor de pagos reales condicionales - Fase 22.A
 */

import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { ConditionalPaymentsEngine } from './conditional-payments-engine.ts';
import type { CreatePaymentIntentInput, WebhookEventPayload } from './types.ts';

describe('Fase 22.A - Motor de Pagos Reales Condicionales y Verificación Criptográfica', () => {
  let engine: ConditionalPaymentsEngine;

  beforeEach(() => {
    engine = new ConditionalPaymentsEngine();
    engine.clearAll();
  });

  it('createPaymentIntent exige mayoría de edad obligatoria', () => {
    const input: CreatePaymentIntentInput = {
      userId: 'usr_viewer_1',
      userCountry: 'CO',
      isAgeVerified: false,
      providerId: 'MOCK_SANDBOX',
      amountFiat: 10000,
      currency: 'COP',
      idempotencyKey: 'idem_age_fail',
    };

    const res = engine.createPaymentIntent(input);
    assert.equal(res.success, false);
    assert.equal(res.error?.code, 'AGE_VERIFICATION_REQUIRED');
  });

  it('createPaymentIntent bloquea países no aprobados y proveedores no autorizados', () => {
    // 1. País no aprobado (US)
    const resUnapprovedCountry = engine.createPaymentIntent({
      userId: 'usr_viewer_2',
      userCountry: 'US',
      isAgeVerified: true,
      providerId: 'MOCK_SANDBOX',
      amountFiat: 50,
      currency: 'USD',
      idempotencyKey: 'idem_us_fail',
    });
    assert.equal(resUnapprovedCountry.success, false);
    assert.equal(resUnapprovedCountry.error?.code, 'MARKET_NOT_APPROVED');

    // 2. Proveedor pendiente de aprobación (WOMPI_SANDBOX)
    const resPendingProvider = engine.createPaymentIntent({
      userId: 'usr_viewer_3',
      userCountry: 'CO',
      isAgeVerified: true,
      providerId: 'WOMPI_SANDBOX',
      amountFiat: 10000,
      currency: 'COP',
      idempotencyKey: 'idem_wompi_fail',
    });
    assert.equal(resPendingProvider.success, false);
    assert.equal(resPendingProvider.error?.code, 'PROVIDER_NOT_APPROVED');

    // 3. Proveedor explícitamente rechazado (CUSTOM_GATEWAY)
    const resRejectedProvider = engine.createPaymentIntent({
      userId: 'usr_viewer_4',
      userCountry: 'CO',
      isAgeVerified: true,
      providerId: 'CUSTOM_GATEWAY',
      amountFiat: 10000,
      currency: 'COP',
      idempotencyKey: 'idem_custom_fail',
    });
    assert.equal(resRejectedProvider.success, false);
    assert.equal(resRejectedProvider.error?.code, 'PROVIDER_NOT_APPROVED');
  });

  it('createPaymentIntent valida límites de montos y respeta la idempotencia', () => {
    // 1. Menor al mínimo (40 créditos < 50 créditos)
    const resLow = engine.createPaymentIntent({
      userId: 'usr_viewer_5',
      userCountry: 'CO',
      isAgeVerified: true,
      providerId: 'MOCK_SANDBOX',
      amountFiat: 4000, // 40 créditos
      currency: 'COP',
      idempotencyKey: 'idem_low',
    });
    assert.equal(resLow.success, false);
    assert.equal(resLow.error?.code, 'INVALID_AMOUNT_LIMITS');

    // 2. Mayor al máximo (6000 créditos > 5000 créditos)
    const resHigh = engine.createPaymentIntent({
      userId: 'usr_viewer_6',
      userCountry: 'CO',
      isAgeVerified: true,
      providerId: 'MOCK_SANDBOX',
      amountFiat: 600000, // 6000 créditos
      currency: 'COP',
      idempotencyKey: 'idem_high',
    });
    assert.equal(resHigh.success, false);
    assert.equal(resHigh.error?.code, 'INVALID_AMOUNT_LIMITS');

    // 3. Monto válido (10.000 COP = 100 créditos)
    const resValid = engine.createPaymentIntent({
      userId: 'usr_viewer_7',
      userCountry: 'CO',
      isAgeVerified: true,
      providerId: 'MOCK_SANDBOX',
      amountFiat: 10000,
      currency: 'COP',
      idempotencyKey: 'idem_valid_123',
    });
    assert.equal(resValid.success, true);
    assert.equal(resValid.intent.creditsToMint, 100);
    assert.equal(resValid.intent.status, 'PENDING');

    // 4. Idempotencia: misma clave devuelve la misma orden sin duplicar
    const resIdem = engine.createPaymentIntent({
      userId: 'usr_viewer_7',
      userCountry: 'CO',
      isAgeVerified: true,
      providerId: 'MOCK_SANDBOX',
      amountFiat: 10000,
      currency: 'COP',
      idempotencyKey: 'idem_valid_123',
    });
    assert.equal(resIdem.success, true);
    assert.equal(resIdem.intent.id, resValid.intent.id);
  });

  it('toggleKillSwitch pausa de inmediato la emisión de intenciones de pago', () => {
    engine.toggleKillSwitch(true);

    const res = engine.createPaymentIntent({
      userId: 'usr_viewer_8',
      userCountry: 'CO',
      isAgeVerified: true,
      providerId: 'MOCK_SANDBOX',
      amountFiat: 10000,
      currency: 'COP',
      idempotencyKey: 'idem_kill_switch',
    });

    assert.equal(res.success, false);
    assert.equal(res.error?.code, 'CIRCUIT_BREAKER_ACTIVE');
  });

  it('verifica firmas HMAC-SHA256, descarta webhooks vencidos y previene ataques de repetición', () => {
    // Crear intención previa
    const created = engine.createPaymentIntent({
      userId: 'usr_webhook_test',
      userCountry: 'CO',
      isAgeVerified: true,
      providerId: 'MOCK_SANDBOX',
      amountFiat: 15000, // 150 créditos
      currency: 'COP',
      idempotencyKey: 'idem_webhook_test',
    });
    assert.equal(created.success, true);
    const intentId = created.intent.id;

    const provider = engine.getProvider('MOCK_SANDBOX')!;
    const nowSec = Math.floor(Date.now() / 1000);

    const basePayload: Omit<WebhookEventPayload, 'signature'> = {
      eventId: 'evt_test_001',
      providerId: 'MOCK_SANDBOX',
      intentId,
      providerTransactionId: 'tx_provider_999',
      status: 'APPROVED',
      amountFiat: 15000,
      currency: 'COP',
      timestamp: nowSec,
    };

    // 1. Firma inválida
    const invalidSigPayload: WebhookEventPayload = {
      ...basePayload,
      signature: 'signature_falsificada_invalida_hex',
    };
    const resBadSig = engine.processWebhook(invalidSigPayload);
    assert.equal(resBadSig.success, false);
    assert.equal(resBadSig.error?.code, 'WEBHOOK_VERIFICATION_FAILED');

    // 2. Timestamp vencido (> 300 segundos en el pasado)
    const oldTimestamp = nowSec - 400;
    const expiredPayloadWithoutSig = { ...basePayload, timestamp: oldTimestamp };
    const expiredSig = engine.generateWebhookSignature(expiredPayloadWithoutSig, provider.webhookSecret);
    const expiredPayload: WebhookEventPayload = {
      ...expiredPayloadWithoutSig,
      signature: expiredSig,
    };
    const resExpired = engine.processWebhook(expiredPayload);
    assert.equal(resExpired.success, false);
    assert.ok(resExpired.error?.message.includes('EXPIRED_WEBHOOK_TIMESTAMP'));

    // 3. Webhook legítimo con firma correcta -> SUCCEEDED
    const validSig = engine.generateWebhookSignature(basePayload, provider.webhookSecret);
    const legitimatePayload: WebhookEventPayload = {
      ...basePayload,
      signature: validSig,
    };
    const resLegit = engine.processWebhook(legitimatePayload);
    assert.equal(resLegit.success, true);
    assert.equal(resLegit.intent.status, 'SUCCEEDED');
    assert.equal(resLegit.intent.providerTransactionId, 'tx_provider_999');

    // 4. Ataque de repetición (Replay Attack): mismo eventId es rechazado
    const resReplay = engine.processWebhook(legitimatePayload);
    assert.equal(resReplay.success, false);
    assert.ok(resReplay.error?.message.includes('DUPLICATE_EVENT_ID'));
  });
});
