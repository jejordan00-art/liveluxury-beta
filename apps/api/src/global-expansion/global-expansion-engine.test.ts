import test from 'node:test';
import * as assert from 'node:assert';
import { GlobalExpansionCenterEngine } from './global-expansion-engine.ts';

test('Fase 58 - GlobalExpansionCenterEngine Unit Tests', async (t) => {
  const engine = GlobalExpansionCenterEngine.getInstance();

  await t.test('1. Overview & Global Region Registry initializes without auto-enabling production', () => {
    const overview = engine.getCommandCenterOverview();
    assert.strictEqual(overview.version, '39.0-fase58');
    assert.strictEqual(overview.architectureMode, 'SINGLE_UNIFIED_PLATFORM_SSOT');
    assert.strictEqual(overview.realPaymentsStatus, 'HARD_LOCKED_403_RULE_7');
    assert.strictEqual(overview.summary.productionApprovedCount, 0, 'No country may be auto-approved for production');
    assert.ok(overview.summary.totalConfiguredRegions >= 7);
  });

  await t.test('2. Region Configuration Engine versions feature flags and keeps realPaymentsEnabled locked', () => {
    const updated = engine.updateRegionalFeatureFlags(
      'CO',
      'admin_expansion_01',
      { aiRecommendationsEnabled: true },
      'Ajuste de flags en staging Colombia'
    );
    assert.ok(updated.version >= 2);
    assert.strictEqual(updated.featureFlags.realPaymentsEnabled, false, 'Real payments must stay locked (Rule 7)');
    assert.ok(updated.snapshotHash.length === 64);
    assert.ok(engine.getRegionConfigHistory('CO').length >= 2);
  });

  await t.test('3. Country Eligibility Gate blocks restricted territory even if user changes browser country', () => {
    const decision = engine.evaluateEligibility(
      {
        userId: 'viewer_bypass_01',
        role: 'VIEWER',
        declaredCountry: 'CO', // Browser spoof
        inferredTechRegion: 'XX-RESTRICTED',
        preferredLanguage: 'es-CO',
        displayCurrency: 'COP',
        ageVerified: true,
        verifiedAge: 25
      },
      'LIVE_STREAM'
    );
    assert.strictEqual(decision.allowed, false);
    assert.strictEqual(decision.httpStatus, 403);
    assert.strictEqual(decision.code, 'FRONTEND_BYPASS_BLOCKED');
    assert.ok(decision.auditId.startsWith('aud58_'));
  });

  await t.test('4. Country Eligibility Gate blocks real payments (403 HARD_LOCKED) and unverified minors', () => {
    const realPay = engine.evaluateEligibility(
      {
        userId: 'viewer_co_01',
        role: 'VIEWER',
        declaredCountry: 'CO',
        preferredLanguage: 'es-CO',
        displayCurrency: 'COP',
        ageVerified: true,
        verifiedAge: 22
      },
      'REAL_PAYMENT'
    );
    assert.strictEqual(realPay.allowed, false);
    assert.strictEqual(realPay.code, 'REAL_PAYMENTS_HARD_LOCKED');

    const minor = engine.evaluateEligibility(
      {
        userId: 'minor_test_01',
        role: 'VIEWER',
        declaredCountry: 'CO',
        preferredLanguage: 'es-CO',
        displayCurrency: 'COP',
        ageVerified: false,
        verifiedAge: 17
      },
      'BROWSE'
    );
    assert.strictEqual(minor.allowed, false);
    assert.strictEqual(minor.code, 'AGE_VERIFICATION_REQUIRED');
  });

  await t.test('5. Creator role requires approved KYC in eligibility gate', () => {
    const creatorNoKyc = engine.evaluateEligibility(
      {
        userId: 'creator_nokyc_01',
        role: 'CREATOR',
        declaredCountry: 'CO',
        preferredLanguage: 'es-CO',
        displayCurrency: 'COP',
        ageVerified: true,
        verifiedAge: 24,
        kycApproved: false
      },
      'LIVE_STREAM'
    );
    assert.strictEqual(creatorNoKyc.allowed, false);
    assert.strictEqual(creatorNoKyc.code, 'CREATOR_KYC_REQUIRED');
  });

  await t.test('6. Locale Format Engine formats COP, USD, BRL, EUR and keeps UTC timestamp immutable', () => {
    const utc = '2026-11-24T04:00:00.000Z';
    const co = engine.formatRegionalPresentation({ isoCode: 'CO', amountUsd: 10, timestampUtc: utc });
    const br = engine.formatRegionalPresentation({ isoCode: 'BR', amountUsd: 10, timestampUtc: utc });
    const de = engine.formatRegionalPresentation({ isoCode: 'DE', amountUsd: 10, timestampUtc: utc });

    assert.strictEqual(co.displayCurrency, 'COP');
    assert.strictEqual(br.displayCurrency, 'BRL');
    assert.strictEqual(de.displayCurrency, 'EUR');
    assert.strictEqual(co.originalTimestampUtc, utc);
    assert.strictEqual(br.originalTimestampUtc, utc);
    assert.strictEqual(de.originalTimestampUtc, utc);
    assert.strictEqual(co.isGuaranteedSettlementRate, false);
  });

  await t.test('7. Translation Content Governance: machine-translated contracts are NOT legally binding', () => {
    const machineCheck = engine.evaluateContractLocalization('ctr_01', 'CO', 'es-CO', 'en-US');
    assert.strictEqual(machineCheck.isMachineTranslated, true);
    assert.strictEqual(machineCheck.legallyBinding, false);

    const officialCheck = engine.evaluateContractLocalization('ctr_01', 'CO', 'es-CO', 'es-CO');
    assert.strictEqual(officialCheck.isMachineTranslated, false);
    assert.strictEqual(officialCheck.legallyBinding, true);
  });

  await t.test('8. Global Payment Provider Registry rejects incompatible adult providers (Stripe/PayPal)', () => {
    const providers = engine.getPaymentProviders();
    const stripe = providers.find(p => p.id === 'stripe_blocked');
    const ccbill = providers.find(p => p.id === 'ccbill_sandbox');
    assert.strictEqual(stripe?.adultIndustryCompatible, false);
    assert.strictEqual(ccbill?.adultIndustryCompatible, true);

    assert.throws(() => {
      engine.executeSandboxTokenPurchase({
        userId: 'viewer_co_01',
        regionIso: 'CO',
        tokens: 100,
        displayCurrency: 'COP',
        providerId: 'stripe_blocked'
      });
    }, /INCOMPATIBLE_PAYMENT_PROVIDER/);
  });

  await t.test('9. Sandbox Ledger immutability: switching display currency never alters prior balance or commission', () => {
    const tx = engine.executeSandboxTokenPurchase({
      userId: 'viewer_co_ledger',
      regionIso: 'CO',
      tokens: 200,
      displayCurrency: 'COP',
      providerId: 'ccbill_sandbox',
      contractCommissionRate: 0.2
    });
    assert.strictEqual(tx.baseAmountUsd, 10);
    assert.strictEqual(tx.tokenUnitPriceUsd, 0.05);
    assert.strictEqual(tx.mode, 'SANDBOX');

    const check = engine.verifyLedgerImmutabilityUnderCurrencyChange(tx.txId, 'EUR');
    assert.strictEqual(check.ledgerHashIntact, true);
    assert.strictEqual(check.ledgerMutated, false);
    assert.strictEqual(check.historicalBaseAmountUsdUnchanged, 10);
    assert.strictEqual(check.historicalCommissionRateUnchanged, 0.2);
    assert.strictEqual(check.requestedPreviewCurrency, 'EUR');
  });

  await t.test('10. Restricted territory blocks sandbox payments', () => {
    assert.throws(() => {
      engine.executeSandboxTokenPurchase({
        userId: 'viewer_xx',
        regionIso: 'XX-RESTRICTED',
        tokens: 100,
        displayCurrency: 'USD',
        providerId: 'ccbill_sandbox'
      });
    }, /TERRITORIAL_PAYMENT_BLOCKED/);
  });

  await t.test('11. Participant consent by region prevents unauthorized worldwide distribution', () => {
    const ok = engine.checkParticipantConsentForRegion({
      creatorId: 'creator_val_01',
      authorizedTerritories: ['CO', 'ES'],
      targetRegionIso: 'CO'
    });
    assert.strictEqual(ok.authorizedForDistribution, true);

    const blocked = engine.checkParticipantConsentForRegion({
      creatorId: 'creator_val_01',
      authorizedTerritories: ['CO'],
      targetRegionIso: 'DE'
    });
    assert.strictEqual(blocked.authorizedForDistribution, false);
  });

  await t.test('12. Regional privacy rights workflow applies legal hold when mandatory records exist', () => {
    const req = engine.submitPrivacyRightRequest({
      userId: 'creator_val_01',
      regionIso: 'CO',
      type: 'ERASURE',
      hasMandatoryLegalRecords: true
    });
    assert.strictEqual(req.legalHoldApplied, true);
    assert.strictEqual(req.status, 'RECEIVED_LEGAL_RETENTION_CHECK');
  });

  await t.test('13. Country Launch Readiness Checklist evaluates 17 criteria and blocks auto-production', () => {
    const readiness = engine.evaluateCountryLaunchReadiness('CO');
    assert.strictEqual(readiness.totalChecks, 17);
    assert.strictEqual(readiness.canEnableProduction, false);
    assert.ok(readiness.blockersCount > 0);
  });

  await t.test('14. Market Scenario Planner models costs with uncertainty and never authorizes market entry', () => {
    const scenario = engine.simulateMarketScenario('BR', 5000);
    assert.strictEqual(scenario.isoCode, 'BR');
    assert.ok(scenario.totalEstimatedMonthlyCostUsd > 0);
    assert.strictEqual(scenario.authorizesMarketEntry, false);
  });

  await t.test('15. AI Global Expansion Advisor 39.0 enforces strict HITL guardrails', () => {
    const advisor = engine.consultAiExpansionAdvisor('DE');
    assert.strictEqual(advisor.hitlGuardrail.canExecuteAutonomously, false);
    assert.strictEqual(advisor.hitlGuardrail.requiresHumanApproval, true);
    assert.ok(advisor.hitlGuardrail.prohibitedActions.includes('DECLARAR_CUMPLIMIENTO_LEGAL_DEFINITIVO'));
    assert.ok(advisor.pendingRequirements.length > 0);
  });

  await t.test('16. Complete 5-Flow International Expansion Demonstration (CO, US/TX, BR, ES/DE, XX-RESTRICTED)', () => {
    const demo = engine.runInternationalExpansionDemonstration();
    assert.strictEqual(demo.version, '39.0-fase58');
    assert.strictEqual(demo.flows.flowA_colombia.eligibilityAllowed, true);
    assert.strictEqual(demo.flows.flowD_europeDifferentiated.treatedAsSingleJurisdiction, false);
    assert.strictEqual(demo.flows.flowE_restrictedTerritory.blockedInBackend, true);
    assert.strictEqual(demo.invariantsVerified.restrictedTerritoryBypassBlocked, true);
    assert.strictEqual(demo.invariantsVerified.ledgerImmutableOnCurrencyChange, true);
    assert.strictEqual(demo.invariantsVerified.machineTranslationNotLegallyBinding, true);
    assert.strictEqual(demo.invariantsVerified.territorialConsentEnforced, true);
    assert.strictEqual(demo.invariantsVerified.incompatibleAdultProviderRejected, true);
    assert.strictEqual(demo.invariantsVerified.realPaymentsHardLocked, true);
    assert.strictEqual(demo.invariantsVerified.aiAdvisorHitlEnforced, true);
    assert.strictEqual(demo.invariantsVerified.noCountryAutoEnabledForProduction, true);
  });
});
