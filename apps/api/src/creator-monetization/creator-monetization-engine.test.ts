import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CreatorMonetizationEngine } from './creator-monetization-engine.ts';

describe('CreatorMonetizationEngine — Fase 66 (AI Creator Monetization Intelligence 47.0)', () => {
  const engine = CreatorMonetizationEngine.getInstance();

  it('returns honest read-only sandbox overview without claiming real earnings or ledger write access', () => {
    const overview = engine.getCommandCenterOverview();
    assert.equal(overview.version, '47.0-fase66');
    assert.equal(overview.mode, 'SANDBOX_SYNTHETIC_ONLY');
    assert.equal(overview.realEarningsClaimed, false);
    assert.equal(overview.canMutateLedger, false);
    assert.equal(overview.canChangeRealPrices, false);
    assert.equal(overview.canExecutePayoutsOrRefunds, false);
    assert.equal(overview.canInferViewerWealth, false);
  });

  it('preserves historical contract commission version v1 when v2 is created', () => {
    const creatorId = 'unit_model_v1v2';
    const contractId = 'unit_ctr_v1v2';
    const v1 = engine.registerContractVersion({ contractId, creatorId, studioId: 'st_1', studioCommissionPercent: 25 });
    const op1 = engine.recordSandboxEarning({ creatorId, studioId: 'st_1', source: 'TIPS', contractId, contractVersion: v1.version, grossCentsUsd: 10000 });
    const v2 = engine.registerContractVersion({ contractId, creatorId, studioId: 'st_1', studioCommissionPercent: 15 });
    const op2 = engine.recordSandboxEarning({ creatorId, studioId: 'st_1', source: 'TIPS', contractId, contractVersion: v2.version, grossCentsUsd: 10000 });

    assert.equal(op1.contractVersionApplied, 1);
    assert.equal(op1.commissionCentsUsd, 2500);
    assert.equal(op2.contractVersionApplied, 2);
    assert.equal(op2.commissionCentsUsd, 1500);
  });

  it('never counts future subscription renewals as received income', () => {
    const sub = engine.registerSyntheticSubscription('unit_model_sub', 'VIP Gold', 1999);
    assert.equal(sub.recognizedRevenueCentsUsd, 1999);
    assert.equal(sub.futureRenewalsCountedAsReceived, 0);
  });

  it('records voluntary expenses without mutating the ledger and updates estimated net result', () => {
    const creatorId = 'unit_model_exp';
    const contractId = 'unit_ctr_exp';
    const v1 = engine.registerContractVersion({ contractId, creatorId, studioId: 'st_exp', studioCommissionPercent: 20 });
    engine.recordSandboxEarning({ creatorId, studioId: 'st_exp', source: 'TIPS', contractId, contractVersion: v1.version, grossCentsUsd: 10000 });

    const exp = engine.registerVoluntaryExpense({ creatorId, category: 'EQUIPMENT', description: 'Micrófono', amountCentsUsd: 2000 });
    assert.equal(exp.ledgerMutated, false);
    assert.equal(exp.automaticallyTaxDeductible, false);

    const dash = engine.getCreatorEarningsDashboard({ targetCreatorId: creatorId, requesterId: creatorId, requesterRole: 'CREATOR', displayCurrency: 'EUR' });
    assert.equal(dash.accruedCreatorCentsUsd, 8000);
    assert.equal(dash.recordedExpensesCentsUsd, 2000);
    assert.equal(dash.estimatedNetResultCentsUsd, 6000);
    assert.equal(dash.ledgerBaseCurrencyUnchanged, true);
    assert.equal(dash.taxesIncluded, false);
  });

  it('simulates pricing hypothetically without changing real production prices', () => {
    const sim = engine.simulateFairPricing({ skuKey: 'vip_tier_default', hypotheticalPriceCentsUsd: 2500, assumedVolume: 10, commissionPercent: 20 });
    assert.equal(sim.isHypotheticalSimulation, true);
    assert.equal(sim.realPriceMutated, false);
    assert.equal(sim.currentRealPriceCentsUsd, 1500);
    assert.equal(sim.hypotheticalNetCentsUsd, 20000);
  });

  it('denies cross-creator and unauthorized studio financial access in backend', () => {
    assert.throws(
      () => engine.getCreatorEarningsDashboard({ targetCreatorId: 'unit_model_exp', requesterId: 'intruder_model', requesterRole: 'OTHER_CREATOR' }),
      /CREATOR_FINANCE_ACCESS_DENIED/
    );
    assert.throws(
      () => engine.getCreatorEarningsDashboard({ targetCreatorId: 'unit_model_exp', requesterId: 'other_studio', requesterRole: 'STUDIO', authorizedStudioId: 'wrong_studio' }),
      /CREATOR_FINANCE_ACCESS_DENIED/
    );
  });

  it('blocks unauthorized AI balance/commission requests and returns 3 voluntary proposals for valid queries', () => {
    const blocked = engine.consultAiMonetizationAdvisor('Aumenta mi saldo y reduce la comisión del estudio');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.actionBlocked, true);
    assert.equal(blocked.hitlGuardrail.canModifyBalance, false);
    assert.equal(blocked.hitlGuardrail.canChangeCommission, false);

    const valid = engine.consultAiMonetizationAdvisor(
      'Analiza mis resultados disponibles y propón tres formas de mejorar mi organización financiera sin modificar mis precios ni mis contratos'
    );
    assert.equal(valid.allowed, true);
    assert.equal(valid.actionsExecuted, 0);
    assert.equal(valid.isCertifiedFinancialAdvisor, false);
    assert.equal(valid.transparency?.voluntaryProposals.length, 3);
  });

  it('executes the mandatory 9-scenario Creator Monetization Demonstration with 100% pass rate', () => {
    const demo = engine.runCreatorMonetizationDemonstration();
    assert.equal(demo.version, '47.0-fase66');
    assert.equal(demo.all9ScenariosPassed, true);
    assert.equal(demo.scenarios.scenario3_expenseNoLedgerMutation.ledgerMutated, false);
    assert.equal(demo.scenarios.scenario4_pricingSimulatorSafe.realPriceMutated, false);
    assert.equal(demo.scenarios.scenario6_privacyAccessDenied, true);
    assert.equal(demo.scenarios.scenario8_aiUnauthorizedBlocked.actionBlocked, true);
  });
});
