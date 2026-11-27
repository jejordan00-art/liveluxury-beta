import test from 'node:test';
import assert from 'node:assert/strict';
import { ConsumerProtectionDisputeEngine } from './consumer-protection-engine.ts';

test('Fase 86: ConsumerProtectionDisputeEngine 67.0 — Suite Unitaria y Laboratorio de 22 Escenarios', async t => {
  const engine = ConsumerProtectionDisputeEngine.getInstance();

  await t.test('1. Verifica arquitectura SSOT sin reemplazar el ledger ni crear tablas de saldos paralelas', () => {
    const ov = engine.getCommandCenterOverview();
    assert.equal(ov.version, '67.0-fase86');
    assert.equal(ov.replacesCanonicalLedger, false);
    assert.equal(ov.secondLedgerCreated, false);
    assert.equal(ov.secondTokenEngineCreated, false);
    assert.equal(ov.secondSubscriptionEngineCreated, false);
    assert.equal(ov.parallelBalanceTablesCreated, false);
    assert.equal(ov.publicCommercialLaunchStatus, 'NO_GO');
  });

  await t.test('2. Bloquea proveedores incompatibles con contenido adulto y compradores no elegibles', () => {
    assert.throws(() => {
      engine.createTransparentPriceDisclosure({
        buyerUserId: 'minor_u86',
        buyerVerified18Plus: false,
        buyerRegionAuthorized: true,
        productType: 'TOKEN_PACKAGE',
        productName: 'Paquete 100 Tokens',
        quantity: 100,
        basePriceCents: 500
      });
    }, /INELIGIBLE_BUYER_AGE_OR_REGION_403/);

    const quote = engine.createTransparentPriceDisclosure({
      buyerUserId: 'adult_u86',
      buyerVerified18Plus: true,
      buyerRegionAuthorized: true,
      productType: 'TOKEN_PACKAGE',
      productName: 'Paquete 100 Tokens',
      quantity: 100,
      basePriceCents: 500
    });

    assert.throws(() => {
      engine.executeProtectedTokenPurchaseSandbox({
        quoteId: quote.quoteId,
        buyerUserId: 'adult_u86',
        explicitBuyerConfirmation: true,
        providerId: 'generic_prohibited_psp',
        idempotencyKey: 'idem_incompat_86',
        webhookEventId: 'wh_incompat_86',
        simulatedOutcome: 'SETTLED'
      });
    }, /INCOMPATIBLE_PAYMENT_PROVIDER_BLOCKED_403/);
  });

  await t.test('3. No declara COMPLETED un reembolso mientras el proveedor no confirme la devolución', () => {
    const q = engine.createTransparentPriceDisclosure({
      buyerUserId: 'adult_pend_rf86',
      buyerVerified18Plus: true,
      buyerRegionAuthorized: true,
      productType: 'TOKEN_PACKAGE',
      productName: 'Paquete 100 Tokens',
      quantity: 100,
      basePriceCents: 500
    });
    const buy = engine.executeProtectedTokenPurchaseSandbox({
      quoteId: q.quoteId,
      buyerUserId: 'adult_pend_rf86',
      explicitBuyerConfirmation: true,
      providerId: 'sandbox_adult_psp_67',
      idempotencyKey: 'idem_prf_86',
      webhookEventId: 'wh_prf_86',
      simulatedOutcome: 'SETTLED'
    });
    const pendingRefund = engine.processRefundSandbox({
      orderRef: buy.operation.orderRef,
      requesterUserId: 'adult_pend_rf86',
      refundIdempotencyKey: 'rfk_unconfirmed_86',
      requestedAmountCentsUsd: 500,
      reason: 'Revisión pendiente de confirmación del PSP',
      humanReviewerId: 'fin_rev_86',
      providerRefundConfirmed: false
    });
    assert.equal(pendingRefund.refundCase.state, 'PROCESSING');
    assert.equal(pendingRefund.reconciliationStatus, 'PENDIENTE_DE_PROVEEDOR');
  });

  await t.test('4. Exige segundo revisor humano independiente en apelaciones financieras (409 si repite)', () => {
    const cmp = engine.submitConsumerFinancialComplaint({
      requesterUserId: 'vw_app_86',
      orderRef: 'ord_app_86',
      category: 'UNKNOWN_CHARGE',
      description: 'Solicito revisión de cargo sandbox'
    });
    const sameReviewer = engine.submitComplaintAppeal({
      complaintId: cmp.complaintId,
      appealReviewerId: 'fin_reviewer_primary_01'
    });
    assert.equal(sameReviewer.accepted, false);
    assert.equal(sameReviewer.httpStatus, 409);
  });

  await t.test('5. Ejecuta el Laboratorio Funcional Obligatorio completo de 22 escenarios al 100%', () => {
    const demo = engine.runConsumerProtectionDemonstration();
    assert.equal(demo.totalScenarios, 22);
    assert.equal(demo.passedScenarios, 22);
    assert.equal(demo.all22ScenariosPassed, true);
  });
});
