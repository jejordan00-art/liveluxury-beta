/**
 * @file apps/api/src/global-payments/global-payments-engine.test.ts
 * @description Pruebas unitarias de Global Payments & Creator Payout Infrastructure 26.0 (Fase 45)
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { GlobalPaymentsEngine } from './global-payments-engine.ts';

describe('Fase 45: Global Payments & Creator Payout Infrastructure 26.0', () => {
  let engine: GlobalPaymentsEngine;

  beforeEach(() => {
    engine = new GlobalPaymentsEngine();
  });

  it('1. Debe listar proveedores especializados y clasificar correctamente a Stripe como NO_COMPATIBLE', () => {
    const providers = engine.listPaymentProviders();
    assert.ok(providers.length >= 6);

    const stripe = providers.find(p => p.id === 'prov_stripe_standard');
    assert.ok(stripe);
    assert.equal(stripe?.status, 'NO_COMPATIBLE');
    assert.equal(stripe?.adultFriendly, false);

    const ccbill = providers.find(p => p.id === 'prov_ccbill');
    assert.ok(ccbill);
    assert.equal(ccbill?.adultFriendly, true);
    assert.equal(ccbill?.status, 'SANDBOX_DISPONIBLE');
  });

  it('2. Debe crear una intención de pago con clientSecret seguro, clave de idempotencia y tokens calculados', () => {
    const intent = engine.createPaymentIntent({
      userId: 'usr_viewer_test_01',
      amount: 49.99,
      currency: 'USD',
      tokensToCredit: 500,
      providerId: 'prov_ccbill',
      idempotencyKey: 'idem_checkout_991'
    });

    assert.ok(intent.intentId.startsWith('pi_'));
    assert.ok(intent.clientSecret.startsWith('pi_sec_'));
    assert.equal(intent.status, 'CREADO');
    assert.equal(intent.amount, 49.99);
    assert.equal(intent.tokensToCredit, 500);
  });

  it('3. Debe rechazar la creación de intención de pago sin clave de idempotencia', () => {
    assert.throws(
      () => {
        engine.createPaymentIntent({
          userId: 'usr_viewer_test_02',
          amount: 25,
          currency: 'USD',
          tokensToCredit: 250,
          idempotencyKey: '   '
        });
      },
      /IDEMPOTENCY_KEY_REQUIRED/
    );
  });

  it('4. Debe rechazar claves de idempotencia duplicadas para evitar cobros dobles', () => {
    engine.createPaymentIntent({
      userId: 'usr_viewer_test_03',
      amount: 100,
      currency: 'USD',
      tokensToCredit: 1000,
      idempotencyKey: 'idem_unique_key_100'
    });

    assert.throws(
      () => {
        engine.createPaymentIntent({
          userId: 'usr_viewer_test_03',
          amount: 100,
          currency: 'USD',
          tokensToCredit: 1000,
          idempotencyKey: 'idem_unique_key_100'
        });
      },
      /DUPLICATE_IDEMPOTENCY_KEY/
    );
  });

  it('5. Debe rechazar pasarelas no compatibles o prohibidas para la actividad de la plataforma', () => {
    assert.throws(
      () => {
        engine.createPaymentIntent({
          userId: 'usr_viewer_test_04',
          amount: 30,
          currency: 'USD',
          tokensToCredit: 300,
          providerId: 'prov_stripe_standard',
          idempotencyKey: 'idem_stripe_attempt'
        });
      },
      /INCOMPATIBLE_PROVIDER/
    );
  });

  it('6. Debe confirmar la intención de pago y acreditar tokens en el balance del usuario', () => {
    const intent = engine.createPaymentIntent({
      userId: 'usr_viewer_credit_test',
      amount: 20,
      currency: 'USD',
      tokensToCredit: 200,
      idempotencyKey: 'idem_credit_valid_01'
    });

    const result = engine.confirmPaymentIntent({
      intentId: intent.intentId,
      providerRef: 'ccbill_trans_88291',
      verifiedAmount: 20
    });

    assert.equal(result.intent.status, 'CONFIRMADO');
    assert.equal(result.tokensCredited, 200);
    assert.equal(result.newBalance, 200);

    // Confirmación repetida debe ser idempotente
    const repeated = engine.confirmPaymentIntent({
      intentId: intent.intentId,
      providerRef: 'ccbill_trans_88291',
      verifiedAmount: 20
    });
    assert.equal(repeated.tokensCredited, 0);
  });

  it('7. Debe rechazar confirmación si el monto acreditado no coincide exactamente con la orden (Amount Mismatch)', () => {
    const intent = engine.createPaymentIntent({
      userId: 'usr_viewer_mismatch_test',
      amount: 50,
      currency: 'USD',
      tokensToCredit: 500,
      idempotencyKey: 'idem_mismatch_order_01'
    });

    assert.throws(
      () => {
        engine.confirmPaymentIntent({
          intentId: intent.intentId,
          providerRef: 'prov_trans_tampered',
          verifiedAmount: 10 // Monto menor adulterado
        });
      },
      /AMOUNT_MISMATCH/
    );
  });

  it('8. Debe procesar webhooks autenticados con HMAC-SHA256 dentro de la ventana de tiempo (< 300s)', () => {
    const intent = engine.createPaymentIntent({
      userId: 'usr_viewer_webhook_01',
      amount: 35,
      currency: 'USD',
      tokensToCredit: 350,
      idempotencyKey: 'idem_webhook_pay_35'
    });

    const secret = 'whsec_ccbill_sandbox_token_secret';
    const nowSec = Math.floor(Date.now() / 1000);
    const payload = JSON.stringify({
      event: 'payment.succeeded',
      intentId: intent.intentId,
      amount: 35,
      providerRef: 'ccbill_tx_7718'
    });
    const signature = createHmac('sha256', secret)
      .update(`${nowSec}.${payload}`)
      .digest('hex');

    const result = engine.processWebhook({
      providerId: 'prov_ccbill',
      rawPayload: payload,
      signatureHeader: signature,
      timestampHeader: String(nowSec),
      webhookSecret: secret,
      eventIdHeader: 'evt_wh_success_01'
    });

    assert.equal(result.success, true);
    assert.equal(result.event, 'payment.succeeded');
    assert.equal(result.intentId, intent.intentId);
  });

  it('9. Debe detectar ataque de repetición y rechazar webhook expirado (> 300s)', () => {
    const secret = 'whsec_segpay_sandbox_token_secret';
    const oldSec = Math.floor(Date.now() / 1000) - 360; // 360s en el pasado
    const payload = JSON.stringify({ event: 'payment.succeeded', amount: 50 });
    const signature = createHmac('sha256', secret)
      .update(`${oldSec}.${payload}`)
      .digest('hex');

    const result = engine.processWebhook({
      providerId: 'prov_segpay',
      rawPayload: payload,
      signatureHeader: signature,
      timestampHeader: String(oldSec),
      webhookSecret: secret
    });

    assert.equal(result.success, false);
    assert.equal(result.reason, 'WEBHOOK_TIMESTAMP_EXPIRED');
  });

  it('10. Debe calcular ganancias brutas, comisión de plataforma (20%) y saldo neto disponible en la billetera de creadora', () => {
    const summary = engine.getCreatorWalletSummary('usr_model_valentina');

    assert.equal(summary.grossEarningsAllTime, 4500);
    assert.equal(summary.platformFeesAllTime, 900); // 20% de 4500
    assert.equal(summary.netEarningsAllTime, 3600); // 4500 - 900
    assert.equal(summary.withdrawnAllTime, 1200);
    assert.equal(summary.availableBalance, 2100); // 3600 - 1200 - 300(hold)
    assert.equal(summary.eligibleForPayout, true);
  });

  it('11. Debe rechazar solicitudes de retiro si el saldo disponible es inferior al mínimo permitido ($50 USD)', () => {
    assert.throws(
      () => {
        engine.requestCreatorPayout({
          modelId: 'usr_model_new_broke',
          requestedAmount: 40,
          destinationMethod: 'BANCOLOMBIA_ACH',
          destinationAccountMasked: 'Bancolombia Ahorros ****1234'
        });
      },
      /PAYOUT_INELIGIBLE/
    );
  });

  it('12. Debe exigir regla de 4 Ojos (requires4Eyes: true) en retiros de alto valor (>= $1,000 USD)', () => {
    const payout = engine.requestCreatorPayout({
      modelId: 'usr_model_valentina',
      requestedAmount: 1500,
      destinationMethod: 'PAXUM_WALLET',
      destinationAccountMasked: 'paxum_valentina@liveluxury.co'
    });

    assert.equal(payout.requires4Eyes, true);
    assert.equal(payout.status, 'PENDIENTE_APROBACION_HUMANA');
  });

  it('13. Debe bloquear la aprobación si el mismo operador intenta otorgar los dos vistos buenos de la regla de 4 ojos', () => {
    const payout = engine.requestCreatorPayout({
      modelId: 'usr_model_valentina',
      requestedAmount: 1200,
      destinationMethod: 'DAVIVIENDA_ACH',
      destinationAccountMasked: 'Davivienda ****9876'
    });

    // Primer visto bueno (Operador 1)
    const firstApproval = engine.approvePayout({
      payoutId: payout.payoutId,
      operatorRole: 'FINANCIAL_OPERATOR',
      operatorId: 'usr_fin_operator_carlos'
    });
    assert.equal(firstApproval.status, 'APROBADO_OPERADOR');

    // Segundo visto bueno intentado por el MISMO operador (debe fallar)
    assert.throws(
      () => {
        engine.approvePayout({
          payoutId: payout.payoutId,
          operatorRole: 'ADMIN',
          operatorId: 'usr_fin_operator_carlos' // Mismo ID
        });
      },
      /FOUR_EYES_VIOLATION/
    );

    // Segundo visto bueno por operador independiente (debe tener éxito)
    const secondApproval = engine.approvePayout({
      payoutId: payout.payoutId,
      operatorRole: 'ADMIN',
      operatorId: 'usr_admin_supervisor_diana' // ID distinto
    });
    assert.equal(secondApproval.status, 'APROBADO_4EYES');
  });

  it('14. Debe bloquear a agentes de IA de aprobar retiros de dinero (Gobernanza HITL innegociable)', () => {
    const payout = engine.requestCreatorPayout({
      modelId: 'usr_model_valentina',
      requestedAmount: 200,
      destinationMethod: 'BANCOLOMBIA_ACH',
      destinationAccountMasked: 'Bancolombia ****5566'
    });

    assert.throws(
      () => {
        engine.approvePayout({
          payoutId: payout.payoutId,
          operatorRole: 'AI_AGENT',
          operatorId: 'ai_copilot_autonomous'
        });
      },
      /HITL_VIOLATION/
    );
  });

  it('15. Debe realizar conversiones multimoneda con alta precisión y conciliar el ledger sin discrepancias', () => {
    const copAmount = engine.convertCurrency(100, 'USD', 'COP');
    assert.equal(copAmount, 410000); // 100 * 4100

    const eurAmount = engine.convertCurrency(108, 'USD', 'EUR');
    assert.equal(eurAmount, 100);

    const report = engine.runAutomatedReconciliation('2026-11-22');
    assert.equal(report.status, 'RECONCILED');
    assert.equal(report.variance, 0);
    assert.equal(report.discrepancies.length, 0);
  });
});
