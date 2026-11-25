import test from 'node:test';
import * as assert from 'node:assert';
import { PlatformGrowthScalingEngine } from './platform-growth-engine.ts';

test('Fase 62 - PlatformGrowthScalingEngine Unit Tests', async (t) => {
  const engine = PlatformGrowthScalingEngine.getInstance();

  await t.test('1. Command Center overview integrates Phases 60/61 and never claims real commercial growth in staging', () => {
    const overview = engine.getCommandCenterOverview();
    assert.strictEqual(overview.version, '43.0-fase62');
    assert.strictEqual(overview.commercialGrowthClaimed, false);
    assert.strictEqual(overview.dependencyGate.phase60CommercialProduction, 'NO_GO');
    assert.strictEqual(overview.dependencyGate.realProductionBetaActive, false);
  });

  await t.test('2. Event ingestion deduplicates idempotencyKey, excludes bots/reconnects, and blocks sensitive fields', () => {
    const first = engine.ingestGrowthEvent({
      idempotencyKey: 'unit62_ev_1',
      name: 'PAGE_VIEW_PUBLIC',
      pseudonymousActorId: 'u_dedup_1',
      sessionId: 'sess_1'
    });
    assert.strictEqual(first.accepted, true);

    const dup = engine.ingestGrowthEvent({
      idempotencyKey: 'unit62_ev_1',
      name: 'PAGE_VIEW_PUBLIC',
      pseudonymousActorId: 'u_dedup_1',
      sessionId: 'sess_1'
    });
    assert.strictEqual(dup.accepted, false);
    assert.strictEqual(dup.reason, 'DUPLICATE_EVENT_DEDUPLICATED');

    const bot = engine.ingestGrowthEvent({
      idempotencyKey: 'unit62_bot_1',
      name: 'ROOM_OPENED',
      pseudonymousActorId: 'load_bot_1',
      sessionId: 'sess_bot',
      isLoadTestBot: true
    });
    assert.strictEqual(bot.reason, 'RECORDED_EXCLUDED_FROM_AUDIENCE_COUNTS');

    assert.throws(() => {
      engine.ingestGrowthEvent({
        idempotencyKey: 'unit62_priv_bad',
        name: 'PROFILE_VISITED',
        pseudonymousActorId: 'u_bad',
        sessionId: 'sess_bad',
        metadata: { estimated_wealth: 'high' }
      });
    }, /SENSITIVE_DATA_EXCLUDED_FROM_ANALYTICS/);
  });

  await t.test('3. A/B Experiment rejects unsafe age-verification bypass and requires human approval', () => {
    assert.throws(() => {
      engine.createExperiment({
        name: 'Skip age check',
        hypothesis: 'Omitir edad 18+ para subir registro',
        targetSurface: 'age_gate',
        primaryMetric: 'REGISTRATION_COMPLETED',
        affectsAgeVerificationOrConsent: true,
        approvedByHuman: true
      });
    }, /UNSAFE_EXPERIMENT_REJECTED/);

    assert.throws(() => {
      engine.createExperiment({
        name: 'Safe UI button color',
        hypothesis: 'Mejor contraste',
        targetSurface: 'home_cta',
        primaryMetric: 'PAGE_VIEW_PUBLIC',
        approvedByHuman: false
      });
    }, /HUMAN_APPROVAL_REQUIRED/);
  });

  await t.test('4. A/B Experiment uses deterministic assignment, reports INCONCLUSIVE on small sample, and halts on guardrail breach', () => {
    const exp = engine.createExperiment({
      name: 'Test Guardrail & Stats',
      hypothesis: 'Verificar estadísticas honestas y freno por errores',
      targetSurface: 'search_bar',
      primaryMetric: 'SEARCH_EXECUTED',
      guardrailMaxErrorRate: 0.1,
      approvedByHuman: true
    });

    const v1 = engine.assignVariant(exp.experimentId, 'actor_det_01');
    const v2 = engine.assignVariant(exp.experimentId, 'actor_det_01');
    assert.strictEqual(v1, v2, 'Assignment must be deterministic');

    const smallStats = engine.evaluateExperimentStatistics(exp.experimentId);
    assert.strictEqual(smallStats.verdict, 'INCONCLUSIVE_INSUFFICIENT_SAMPLE');

    // Trigger guardrail breach on variant B
    for (let i = 0; i < 20 && exp.status === 'ACTIVE_STAGING'; i++) {
      const candidate = `actor_b_${i}`;
      if (engine.assignVariant(exp.experimentId, candidate) === 'B') {
        engine.recordExperimentOutcome(exp.experimentId, candidate, false, true);
      }
    }
    const haltedStats = engine.evaluateExperimentStatistics(exp.experimentId);
    assert.strictEqual(haltedStats.verdict, 'HALTED_GUARDRAIL_BREACH');
  });

  await t.test('5. Personalization opt-out disables tracking signals and returns neutral default policy', () => {
    engine.setPersonalizationPreference('user_optout_62', false);
    const policy = engine.getPersonalizedFeedPolicy('user_optout_62');
    assert.strictEqual(policy.personalizationApplied, false);
    assert.strictEqual(policy.mode, 'NEUTRAL_NON_PERSONALIZED_DEFAULT');
    assert.strictEqual(policy.allowedSignals.length, 0);
  });

  await t.test('6. Scaling Simulation Lab labels scenarios honestly and blocks auto-provisioning', () => {
    const sim = engine.simulateScalingScenario({ concurrentModels: 80, concurrentViewers: 2000, avgBitrateMbps: 4.0 });
    assert.strictEqual(sim.dataClassification, 'SCENARIO_ESTIMATE_NOT_PROVEN_PRODUCTION_CAPACITY');
    assert.strictEqual(sim.canAutoProvisionInfra, false);
    assert.ok(sim.estimatedEgressBandwidthMbps === 8000);
    assert.ok(sim.recommendedSfuNodes >= 2);
  });

  await t.test('7. AI Growth Copilot distinguishes facts, hypotheses, missing data and enforces HITL', () => {
    const advice = engine.consultAiGrowthCopilot('Propón 3 mejoras UX y 1 experimento');
    assert.ok(advice.verifiedFacts.length >= 2);
    assert.ok(advice.hypotheses.length >= 2);
    assert.ok(advice.missingData.length >= 1);
    assert.strictEqual(advice.proposedUxImprovements.length, 3);
    assert.strictEqual(advice.hitlGuardrail.canExecuteAutonomously, false);
    assert.strictEqual(advice.hitlGuardrail.canBuyTraffic, false);
    assert.strictEqual(advice.hitlGuardrail.canCreateFakeUsers, false);
  });

  await t.test('8. Complete 8-Scenario Mandatory Demonstration passes all invariants', () => {
    const demo = engine.runPlatformGrowthDemonstration();
    assert.strictEqual(demo.version, '43.0-fase62');
    assert.strictEqual(demo.productionOpened, false);
    assert.strictEqual(demo.all8ScenariosPassed, true);
    assert.strictEqual(demo.scenarios.scenario7_unsafeAgeExperimentRejected, true);
    assert.strictEqual(demo.scenarios.scenario8_privacyOptOutRespected.personalizationApplied, false);
  });
});
