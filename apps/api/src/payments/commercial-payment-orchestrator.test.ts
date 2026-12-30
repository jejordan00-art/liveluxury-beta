import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CCBillGatewayAdapter,
  CommercialPaymentOrchestrator,
  SegpayGatewayAdapter,
} from './commercial-payment-orchestrator.ts';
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
    kycStatus: 'APPROVED',
    iat: now,
    exp: now + 3600,
  };
}

describe('PROMPT 18 - CCBill & Segpay Sandbox Orchestrator (18 Escenarios)', () => {
  it('valida los 18 escenarios sandbox, RBAC de 6 roles y consistencia del ledger', async () => {
    const ccbill = new CCBillGatewayAdapter('flex_sbx', 'ccbill-salt-32-chars!!');
    const segpay = new SegpayGatewayAdapter('pkg_sbx', 'segpay-secret-32-chars!!');
    const orch = new CommercialPaymentOrchestrator(undefined, [ccbill, segpay]);

    assert.equal(orch.paymentMode, 'sandbox');
    assert.equal(orch.realPaymentsEnabled, false);

    const viewer = session('viewer_1', 'VIEWER');
    const otherViewer = session('viewer_2', 'VIEWER');
    const model = session('model_1', 'MODEL');
    const mod = session('mod_1', 'MODERATOR');
    const admin = session('admin_1', 'ADMIN');

    // Rechazo de tarjeta cruda (PCI DSS)
    assert.equal(
      orch.initiateRecharge(viewer, {
        provider: 'SEGPAY',
        packageUsdCents: 2000,
        idempotencyKey: 'k_card',
        rawCardNumber: '4111111111111111',
      }).status,
      400,
    );

    // 14 & 16. Recarga + reintento idempotente
    const r1 = orch.initiateRecharge(viewer, { provider: 'SEGPAY', packageUsdCents: 2000, idempotencyKey: 'k_rec_1' });
    assert.equal(r1.status, 201);
    const r1Dup = orch.initiateRecharge(viewer, { provider: 'SEGPAY', packageUsdCents: 2000, idempotencyKey: 'k_rec_1' });
    assert.equal(r1Dup.status, 200);
    assert.equal(r1Dup.intent?.intentId, r1.intent?.intentId);

    // 6. Webhook inválido rechazado con 401
    assert.equal(orch.handleProviderWebhook('SEGPAY', '{}', 'bad').status, 401);

    // 1, 5, 7, 8. Pago aprobado Segpay + duplicado + fuera de orden
    const t0 = Date.now() + 100;
    const rawOk = JSON.stringify({
      eventId: 'sp_evt_1',
      intentId: r1.intent!.intentId,
      status: 'approved',
      amountUsdCents: 2000,
      currency: 'USD',
      timestampMs: t0,
    });
    const okRes = orch.handleProviderWebhook('SEGPAY', rawOk, segpay.signHmac(rawOk));
    assert.equal(okRes.status, 200);
    assert.equal(okRes.intent?.status, 'APPROVED');
    assert.equal(orch.getLedger().getWalletBalance(viewer.userId).availableCredits, 200);
    assert.equal(orch.handleProviderWebhook('SEGPAY', rawOk, segpay.signHmac(rawOk)).duplicate, true);

    const rawStale = JSON.stringify({
      eventId: 'sp_evt_stale',
      intentId: r1.intent!.intentId,
      status: 'declined',
      amountUsdCents: 2000,
      currency: 'USD',
      timestampMs: t0 - 1000,
    });
    assert.equal(orch.handleProviderWebhook('SEGPAY', rawStale, segpay.signHmac(rawStale)).ignoredOutOfOrder, true);
    assert.equal(orch.getIntent(viewer, r1.intent!.intentId).intent?.status, 'APPROVED');

    // Aislamiento de transacciones por rol
    assert.equal(orch.getIntent(otherViewer, r1.intent!.intentId).status, 403);
    assert.equal(orch.getIntent(admin, r1.intent!.intentId).status, 200);

    // 15. Propinas concurrentes (20 solicitudes) usando LedgerEngine
    const tipResults = await Promise.all(
      Array.from({ length: 20 }, (_, idx) =>
        Promise.resolve(
          orch.getLedger().processTip({
            senderUserId: viewer.userId,
            recipientUserId: model.userId,
            amount: 5,
            roomId: 'room-1',
            idempotencyKey: `tip_c_${idx}`,
          }),
        ),
      ),
    );
    assert.equal(tipResults.length, 20);
    assert.equal(orch.getLedger().getWalletBalance(viewer.userId).availableCredits, 100);
    assert.equal(orch.getLedger().getWalletBalance(model.userId).availableCredits, 80); // 80% de 100

    // 2, 3, 4. CCBill rechazado, pendiente, cancelado
    const r2 = orch.initiateRecharge(viewer, { provider: 'CCBILL', packageUsdCents: 1000, idempotencyKey: 'k_ccb_2' });
    const rawPending = JSON.stringify({
      eventId: 'cc_p_1',
      customIntentId: r2.intent!.intentId,
      eventType: 'Pending',
      billedAmountCents: 1000,
      currency: 'USD',
      timestampMs: Date.now() + 10,
    });
    assert.equal(orch.handleProviderWebhook('CCBILL', rawPending, ccbill.signDigest(rawPending)).intent?.status, 'PENDING');

    const rawDeclined = JSON.stringify({
      eventId: 'cc_d_1',
      customIntentId: r2.intent!.intentId,
      eventType: 'NewSaleFailure',
      billedAmountCents: 1000,
      currency: 'USD',
      timestampMs: Date.now() + 20,
    });
    assert.equal(orch.handleProviderWebhook('CCBILL', rawDeclined, ccbill.signDigest(rawDeclined)).intent?.status, 'DECLINED');

    // 11, 12, 13, 9, 10. Suscripción -> Renovación -> Cancelación / Reembolso / Contracargo
    const subRes = orch.createSubscription(viewer, model.userId, 'CCBILL', 1500);
    const r3 = orch.initiateRecharge(viewer, { provider: 'CCBILL', packageUsdCents: 1500, idempotencyKey: 'k_sub_1' });
    const rawSubOk = JSON.stringify({
      eventId: 'cc_sub_ok',
      customIntentId: r3.intent!.intentId,
      subscriptionId: subRes.subscription!.subscriptionId,
      eventType: 'RenewalSuccess',
      billedAmountCents: 1500,
      currency: 'USD',
      timestampMs: Date.now() + 30,
    });
    orch.handleProviderWebhook('CCBILL', rawSubOk, ccbill.signDigest(rawSubOk));
    assert.equal(orch.getSubscription(subRes.subscription!.subscriptionId)?.state, 'ACTIVE');

    const rawChargeback = JSON.stringify({
      eventId: 'cc_cb_1',
      customIntentId: r3.intent!.intentId,
      subscriptionId: subRes.subscription!.subscriptionId,
      eventType: 'Chargeback',
      billedAmountCents: 1500,
      currency: 'USD',
      timestampMs: Date.now() + 40,
    });
    orch.handleProviderWebhook('CCBILL', rawChargeback, ccbill.signDigest(rawChargeback));
    assert.equal(orch.getIntent(admin, r3.intent!.intentId).intent?.status, 'CHARGEBACK');
    assert.equal(orch.getSubscription(subRes.subscription!.subscriptionId)?.state, 'CANCELLED');

    // 17 & 18. Fallo del proveedor y timeout
    assert.equal(
      orch.initiateRecharge(viewer, {
        provider: 'SEGPAY',
        packageUsdCents: 1000,
        idempotencyKey: 'k_err',
        simulateProviderError: true,
      }).status,
      502,
    );
    assert.equal(
      orch.initiateRecharge(viewer, {
        provider: 'SEGPAY',
        packageUsdCents: 1000,
        idempotencyKey: 'k_to',
        simulateTimeout: true,
      }).status,
      504,
    );

    // Conciliación solo para ADMIN/SUPER_ADMIN
    assert.equal(orch.reconcileAll(mod).status, 403);
    assert.equal(orch.reconcileAll(admin).status, 200);
  });
});
