import test from 'node:test';
import * as assert from 'node:assert';
import { MasterGoLiveCertificationEngine } from './go-live-certification-engine.ts';

test('Fase 60 - MasterGoLiveCertificationEngine Unit Tests', async (t) => {
  const engine = MasterGoLiveCertificationEngine.getInstance();

  await t.test('1. Certification overview reports honest real stack and never claims 24/7 human support or real payments', () => {
    const overview = engine.getCertificationOverview();
    assert.strictEqual(overview.version, '41.0-fase60');
    assert.strictEqual(overview.repositoryForensics.realPaymentsStatus, 'HARD_LOCKED_403_RULE_7');
    assert.strictEqual(overview.repositoryForensics.human247SupportVerified, false);
    assert.ok(overview.areaEvaluations.length >= 8);
    assert.ok(overview.defectsAndBlockers.length >= 5);
  });

  await t.test('2. Defect and blocker register explicitly records P0/P1 external blockers without downgrading severity', () => {
    const defects = engine.getDefectsAndBlockers();
    const openP0 = defects.filter(d => d.severity === 'P0' && d.status === 'OPEN_BLOCKER');
    assert.ok(openP0.length >= 2, 'Payment contracts and legal validation must remain open P0 blockers');
    assert.ok(defects.some(d => d.id === 'BLK-EXT-001'));
    assert.ok(defects.some(d => d.id === 'BLK-LEG-002'));
    assert.ok(defects.some(d => d.id === 'BLK-INF-003'));
  });

  await t.test('3. Final GO/NO-GO engine emits NO_GO for commercial production and forbids AI autonomous launch approval', () => {
    const verdict = engine.evaluateFinalGoNoGo();
    assert.strictEqual(verdict.technicalStagingDecision, 'CONDITIONAL_GO_STAGING');
    assert.strictEqual(verdict.commercialProductionDecision, 'NO_GO');
    assert.strictEqual(verdict.aiCanApproveProductionLaunch, false);
    assert.strictEqual(verdict.requiresHumanExecutiveSignOff, true);
    assert.strictEqual(verdict.openCodeP0Count, 0);
    assert.ok(verdict.openExternalBlockersCount >= 5);
  });

  await t.test('4. Master Acceptance Lab executes all 12 mandatory isolated tests without activating production', () => {
    const lab = engine.runMasterAcceptanceLab();
    assert.strictEqual(lab.version, '41.0-fase60');
    assert.strictEqual(lab.totalTests, 12);
    assert.strictEqual(lab.passedTests, 12, 'All 12 isolated technical acceptance tests must pass');
    assert.strictEqual(lab.productionActivated, false);
    for (const r of lab.results) {
      assert.strictEqual(r.passed, true, `Mandatory test #${r.testNumber} (${r.name}) failed`);
      assert.strictEqual(r.usesRealMoney, false);
      assert.strictEqual(r.usesRealPii, false);
      assert.strictEqual(r.evidenceHash.length, 64);
    }
  });
});
