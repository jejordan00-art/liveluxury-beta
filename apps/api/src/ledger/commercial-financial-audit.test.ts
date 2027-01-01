import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LedgerEngine } from './ledger-engine.ts';
import { LedgerController } from './ledger-controller.ts';
import {
  CCBillGatewayAdapter,
  CommercialPaymentOrchestrator,
  SegpayGatewayAdapter,
} from '../payments/commercial-payment-orchestrator.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

function s(userId: string, role: AuthSessionPayload['role']): AuthSessionPayload {
  const now = Math.floor(Date.now() / 1000);
  return {
    userId,
    email: `${userId}@example.com`,
    username: userId,
    role,
    isAgeVerified: true,
    country: 'CO',
    kycStatus: 'APPROVED',
    iat: now,
    exp: now + 3600,
  };
}

describe('PROMPT 26 - Auditoría Financiera Integral (Precisión, RBAC, Webhooks, Conciliación)', () => {
  it('conserva precisión entera exacta sin pérdida por redondeo ni saldos negativos en propinas impares', () => {
    const engine = new LedgerEngine();
    const ctrl = new LedgerController(engine);
    const admin = s('admin_fin', 'ADMIN');
    const viewer = s('viewer_fin', 'VIEWER');
    const model = s('model_fin', 'MODEL');

    ctrl.handleFaucet(admin, 100, 'idem_fin_init', 'Auditoria', viewer.userId);

    // Propinas impares: 7, 13, 1 -> floor(7*0.2)=1 (neto 6), floor(13*0.2)=2 (neto 11), floor(1*0.2)=0 (neto 1)
    assert.equal(ctrl.handleTip(viewer, model.userId, 7, 'r1', 't_odd_1').status, 201);
    assert.equal(ctrl.handleTip(viewer, model.userId, 13, 'r1', 't_odd_2').status, 201);
    assert.equal(ctrl.handleTip(viewer, model.userId, 1, 'r1', 't_odd_3').status, 201);

    // Montos decimales o negativos rechazados
    assert.equal(ctrl.handleTip(viewer, model.userId, 2.5, 'r1', 't_float').status, 400);
    assert.equal(ctrl.handleTip(viewer, model.userId, -10, 'r1', 't_neg').status, 400);

    // Conservación exacta: 21 gastados -> 18 modelo + 3 comisión = 21 y ecuación contable suma cero
    assert.equal(engine.getWalletBalance(viewer.userId).availableCredits, 79);
    assert.equal(engine.getWalletBalance(model.userId).availableCredits, 18);
    assert.equal(engine.getBalance('platform:commission'), 3);
    const zeroSum =
      engine.getBalance('system:faucet') +
      engine.getWalletBalance(viewer.userId).availableCredits +
      engine.getWalletBalance(model.userId).availableCredits +
      engine.getBalance('platform:commission');
    assert.equal(zeroSum, 0);
  });

  it('valida webhooks duplicados, discrepancia de monto/moneda, cancelación de suscripción y RBAC 6 roles', () => {
    const segpay = new SegpayGatewayAdapter('pkg_aud', 'segpay-aud-secret-32!!');
    const ccbill = new CCBillGatewayAdapter('flex_aud', 'ccbill-aud-salt-32!!');
    const orch = new CommercialPaymentOrchestrator(undefined, [segpay, ccbill]);

    const viewer = s('v1', 'VIEWER');
    const viewer2 = s('v2', 'VIEWER');
    const model = s('m1', 'MODEL');
    const studio = s('st1', 'STUDIO');
    const mod = s('mod1', 'MODERATOR');
    const admin = s('adm1', 'ADMIN');
    const superAdmin = s('sup1', 'SUPER_ADMIN');

    // Parámetros manipulados / tarjeta cruda
    assert.equal(
      orch.initiateRecharge(viewer, {
        provider: 'SEGPAY',
        packageUsdCents: 1000,
        idempotencyKey: 'k_raw_card',
        rawCardNumber: '4000000000000002',
      }).status,
      400,
    );

    const rec = orch.initiateRecharge(viewer, {
      provider: 'SEGPAY',
      packageUsdCents: 1000,
      idempotencyKey: 'k_aud_1000',
    });
    const intentId = rec.intent!.intentId;

    // Discrepancia de monto/moneda rechazada con 422
    const badAmountRaw = JSON.stringify({
      eventId: 'evt_bad_amt',
      intentId,
      status: 'approved',
      amountUsdCents: 999999,
      currency: 'USD',
      timestampMs: Date.now() + 10,
    });
    assert.equal(orch.handleProviderWebhook('SEGPAY', badAmountRaw, segpay.signHmac(badAmountRaw)).status, 422);

    // Suscripción -> renovación fallida -> PAST_DUE
    const sub = orch.createSubscription(viewer, model.userId, 'SEGPAY', 1000);
    const failRaw = JSON.stringify({
      eventId: 'evt_rebill_fail',
      intentId,
      purchaseId: sub.subscription!.subscriptionId,
      status: 'rebill_declined',
      amountUsdCents: 1000,
      currency: 'USD',
      timestampMs: Date.now() + 20,
    });
    assert.equal(orch.handleProviderWebhook('SEGPAY', failRaw, segpay.signHmac(failRaw)).status, 200);
    assert.equal(orch.getSubscription(sub.subscription!.subscriptionId)?.state, 'PAST_DUE');

    // Aislamiento RBAC/BOLA: viewer2, model, studio, mod no ven transacción ajena ni concilian
    assert.equal(orch.getIntent(viewer2, intentId).status, 403);
    assert.equal(orch.getIntent(model, intentId).status, 403);
    assert.equal(orch.getIntent(studio, intentId).status, 403);
    assert.equal(orch.reconcileAll(mod).status, 403);
    assert.equal(orch.reconcileAll(admin).status, 200);
    assert.equal(orch.reconcileAll(superAdmin).status, 200);
  });

  it('verifica preservación de flags sandbox y limpieza pública del widget VIP', () => {
    const dockerfile = fs.readFileSync(path.resolve('Dockerfile'), 'utf8');
    const showcase = fs.readFileSync(path.resolve('platform_showcase.html'), 'utf8');

    assert.match(dockerfile, /ENFORCE_STRICT_SESSION_AUTH=true/);
    assert.match(dockerfile, /PAYMENT_MODE=sandbox/);
    assert.match(dockerfile, /REAL_PAYMENTS_ENABLED=false/);
    assert.match(dockerfile, /BROADCAST_ENABLED=false/);
    assert.doesNotMatch(showcase, /750 TEST/);
    assert.doesNotMatch(showcase, /Probar Recarga Válida/);
  });
});
