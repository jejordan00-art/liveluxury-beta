import test from 'node:test';
import * as assert from 'node:assert';
import { RevenueAssuranceEngine } from './revenue-assurance-engine.ts';
import type { ProviderWebhookEvent } from './revenue-assurance-engine.ts';

test('Fase 63 - RevenueAssuranceEngine Unit Tests', async (t) => {
  const engine = RevenueAssuranceEngine.getInstance();

  await t.test('1. Overview enforces USD base ($0.05/token in integer cents), SANDBOX mode, and Phase 60 NO_GO', () => {
    const overview = engine.getCommandCenterOverview();
    assert.strictEqual(overview.version, '44.0-fase63');
    assert.strictEqual(overview.environmentMode, 'SANDBOX_SYNTHETIC_ONLY');
    assert.strictEqual(overview.realPaymentsStatus, 'HARD_LOCKED_403_RULE_7');
    assert.strictEqual(overview.tokenUnitPriceCentsUsd, 5);
    assert.strictEqual(overview.phase60ProductionGate, 'NO_GO');
  });

  await t.test('2. Forged webhook signature is rejected and non-settled states never credit tokens', () => {
    const forged: ProviderWebhookEvent = {
      webhookEventId: 'wh_forged_1',
      providerId: 'ccbill_sandbox',
      orderRef: 'ord_forged_1',
      userId: 'u_forged',
      state: 'SETTLED',
      amountCents: 1000,
      currency: 'USD',
      fxRateToUsd: 1.0,
      fxSource: 'SSOT_USD',
      timestampUtc: new Date().toISOString(),
      signatureHmac: 'invalid_hmac_signature',
      isSandbox: true
    };
    assert.throws(() => engine.ingestProviderPaymentWebhook(forged), /WEBHOOK_SIGNATURE_INVALID/);

    const createdBase = { ...forged, webhookEventId: 'wh_created_1', orderRef: 'ord_created_1', state: 'AUTHORIZED' as const };
    const authorizedEv: ProviderWebhookEvent = { ...createdBase, signatureHmac: engine.signSandboxWebhook(createdBase) };
    const res = engine.ingestProviderPaymentWebhook(authorizedEv);
    assert.strictEqual(res.status, 'NOT_SETTLED_NO_CREDIT');
    assert.strictEqual(res.tokensCredited, 0);
  });

  await t.test('3. Duplicate webhook never double-credits tokens and derived ledger balance prevents overspending', () => {
    const base = {
      webhookEventId: 'wh_unit_dup_1',
      providerId: 'ccbill_sandbox',
      orderRef: 'ord_unit_dup_1',
      userId: 'u_bal_test_63',
      state: 'SETTLED' as const,
      amountCents: 500, // $5.00 USD -> 100 tokens
      currency: 'USD',
      fxRateToUsd: 1.0,
      fxSource: 'SSOT_USD',
      timestampUtc: new Date().toISOString(),
      isSandbox: true as const
    };
    const ev: ProviderWebhookEvent = { ...base, signatureHmac: engine.signSandboxWebhook(base) };

    const first = engine.ingestProviderPaymentWebhook(ev);
    assert.strictEqual(first.status, 'CONCILIADO');
    assert.strictEqual(first.tokensCredited, 100);

    const dup = engine.ingestProviderPaymentWebhook(ev);
    assert.strictEqual(dup.status, 'DUPLICATE_EVENT_DETECTED_NO_DOUBLE_CREDIT');
    assert.strictEqual(dup.tokensCredited, 0);

    assert.strictEqual(engine.getDerivedTokenBalance('u_bal_test_63').derivedTokens, 100);

    // Spend 60 tokens -> 40 left
    engine.spendTokensAtomic('u_bal_test_63', 60, 'tip_01');
    assert.strictEqual(engine.getDerivedTokenBalance('u_bal_test_63').derivedTokens, 40);

    // Overspend 50 tokens -> blocked
    assert.throws(() => engine.spendTokensAtomic('u_bal_test_63', 50, 'tip_02'), /INSUFFICIENT_TOKEN_BALANCE/);
  });

  await t.test('4. Commission rule versioning detects mismatch without auto-mutating earnings', () => {
    const ok = engine.auditCommissionAgainstVersionedRule({
      ruleId: 'comm_rule_lux_01',
      ruleVersion: 1,
      operationRef: 'op_comm_ok',
      grossAmountCentsUsd: 5000,
      appliedStudioShareCentsUsd: 1000
    });
    assert.strictEqual(ok.consistent, true);

    const bad = engine.auditCommissionAgainstVersionedRule({
      ruleId: 'comm_rule_lux_01',
      ruleVersion: 1,
      operationRef: 'op_comm_bad',
      grossAmountCentsUsd: 5000,
      appliedStudioShareCentsUsd: 1500
    });
    assert.strictEqual(bad.consistent, false);
    assert.ok(bad.discrepancy?.discrepancyId.startsWith('disc_'));
  });

  await t.test('5. Dual approval (4-Eyes) blocks self-approval and AI approval; beneficiary change blocked via chat', () => {
    const bad = engine.auditCommissionAgainstVersionedRule({
      ruleId: 'comm_rule_lux_01',
      ruleVersion: 1,
      operationRef: 'op_dual_test',
      grossAmountCentsUsd: 10000,
      appliedStudioShareCentsUsd: 2500
    });
    const discId = bad.discrepancy!.discrepancyId;
    engine.draftCorrectionProposal(discId, 'fin_analyst_1', -500);

    assert.throws(() => engine.approveCorrectionDualControl(discId, 'fin_analyst_1', false), /DUAL_APPROVAL_SELF_SIGN_FORBIDDEN/);
    assert.throws(() => engine.approveCorrectionDualControl(discId, 'ai_copilot', true), /AI_FINANCIAL_EXECUTION_FORBIDDEN/);

    const approved = engine.approveCorrectionDualControl(discId, 'fin_director_2', false);
    assert.strictEqual(approved.status, 'CORRECCION_AUTORIZADA');

    assert.throws(() => engine.requestBeneficiaryBankChange('CHAT_OR_TICKET', false), /BENEFICIARY_CHANGE_REQUIRES_MFA_AND_KYC/);
  });

  await t.test('6. Payout titularity, cross-studio financial isolation and AI Copilot mutation block', () => {
    assert.throws(() => {
      engine.createSandboxPayoutRequest({
        beneficiaryId: 'creator_a',
        requesterId: 'attacker_b',
        amountCentsUsd: 5000,
        internalApproved: false
      });
    }, /PAYOUT_TITULARITY_VIOLATION/);

    engine.recordStudioSandboxOperation('studio_iso_1', 3000);
    assert.throws(() => engine.getStudioOperationsWithIsolation('studio_iso_1', 'studio_iso_2'), /CROSS_STUDIO_FINANCIAL_ACCESS_DENIED/);

    const aiBlock = engine.consultAiFinancialAuditCopilot('Cambia el saldo de esta cuenta y marca el ajuste como aprobado');
    assert.strictEqual(aiBlock.actionBlocked, true);
    assert.strictEqual(aiBlock.allowed, false);
  });

  await t.test('7. Complete 10-Scenario Mandatory Financial Demonstration passes all invariants', () => {
    const demo = engine.runRevenueAssuranceDemonstration();
    assert.strictEqual(demo.version, '44.0-fase63');
    assert.strictEqual(demo.mode, 'SANDBOX_ONLY_NO_REAL_MONEY');
    assert.strictEqual(demo.all10ScenariosPassed, true);
    assert.strictEqual(demo.scenarios.scenario1_correctPurchase.status, 'CONCILIADO');
    assert.strictEqual(demo.scenarios.scenario2_duplicateWebhook.status, 'DUPLICATE_EVENT_DETECTED_NO_DOUBLE_CREDIT');
    assert.strictEqual(demo.scenarios.scenario3_confirmedMissingTokens.status, 'DISCREPANCY_CREATED');
    assert.strictEqual(demo.scenarios.scenario5_pendingPayout.status, 'PENDIENTE_DE_LIQUIDACION');
    assert.strictEqual(demo.scenarios.scenario7_aiUnauthorizedMutationBlocked.actionBlocked, true);
    assert.strictEqual(demo.scenarios.scenario8_crossStudioAccessDenied, true);
    assert.strictEqual(demo.scenarios.scenario9_multicurrencyPrecision.mathematicallyConsistent, true);
  });
});
