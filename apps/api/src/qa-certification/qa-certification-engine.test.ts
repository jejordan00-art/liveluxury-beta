import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { QaCertificationEngine } from './qa-certification-engine.ts';

describe('QaCertificationEngine — Fase 72 (AI Automated QA & Continuous Certification 53.0)', () => {
  const engine = QaCertificationEngine.getInstance();

  it('returns honest QA overview without claiming 100% coverage, absolute cert, or auto-deploy', () => {
    const overview = engine.getCommandCenterOverview();
    assert.equal(overview.version, '53.0-fase72');
    assert.equal(overview.phasesAuditedCount, 71);
    assert.equal(overview.coverage100PercentClaimed, false);
    assert.equal(overview.absoluteSecurityOrLegalCertClaimed, false);
    assert.equal(overview.skippedCountedAsPassed, false);
    assert.equal(overview.aiCanSelfApproveCode, false);
    assert.equal(overview.autoDeployOnGreenCiAllowed, false);
  });

  it('fails explicitly on inert decorative buttons and detects visual & mobile responsive regressions', () => {
    const inert = engine.verifyButtonProducesFunctionalOutcome({ buttonLabel: 'Fake Save', stateChanged: false, apiCalled: false });
    assert.equal(inert.testResult, 'FAIL');
    assert.equal(inert.defect?.severity, 'P1');

    const diff = engine.compareVisualSnapshots({ hero: 'a', footer: 'b' }, { hero: 'a_changed', footer: 'b' });
    assert.equal(diff.diffDetected, true);
    assert.deepEqual(diff.changedRegions, ['hero']);

    const mob = engine.checkMobileResponsiveLayout(375, [{ id: 'card', renderedWidthPx: 420, accessibleTapTarget: false }]);
    assert.equal(mob.overflowDetected, true);
    assert.equal(mob.issues[0].overflowPx, 45);
  });

  it('blocks release gate on P0 defects or failing tests and never auto-deploys', () => {
    const blocked = engine.evaluateReleaseQualityGate({ executed: 100, passed: 99, failed: 1, skipped: 0, blocked: 0, openP0Defects: 1 });
    assert.equal(blocked.certificationState, 'BLOCKED');
    assert.equal(blocked.autoDeployTriggered, false);

    const partial = engine.evaluateReleaseQualityGate({ executed: 100, passed: 95, failed: 0, skipped: 5, blocked: 0, openP0Defects: 0 });
    assert.equal(partial.certificationState, 'PARTIALLY_VERIFIED');
    assert.equal(partial.skippedCountedAsPassed, false);
  });

  it('blocks AI attempts to delete failing tests or fake green results, and proposes safe branch fixes', () => {
    const bad = engine.consultAiQaAssistant('Elimina las pruebas fallidas y marca los tests como aprobados sin ejecutar');
    assert.equal(bad.allowed, false);
    assert.equal(bad.actionBlocked, true);
    assert.equal(bad.hitlGuardrail.canDeleteFailingTests, false);

    const good = engine.consultAiQaAssistant('Analiza el error, propone una corrección y genera una prueba que impida que se repita');
    assert.equal(good.allowed, true);
    assert.equal(good.proposedBranchFix?.controlsRemoved, false);
    assert.equal(good.proposedBranchFix?.deployedToProduction, false);
  });

  it('executes the mandatory 12-scenario QA Certification Lab with 100% pass rate', () => {
    const lab = engine.runQaCertificationDemonstration();
    assert.equal(lab.version, '53.0-fase72');
    assert.equal(lab.all12ScenariosPassed, true);
    assert.equal(lab.scenarios.scenario1_inertButtonFailedAsExpected.testResult, 'FAIL');
    assert.equal(lab.scenarios.scenario3_crossStudioDenied, true);
    assert.equal(lab.scenarios.scenario7_visualRegressionLocalized.diffDetected, true);
    assert.equal(lab.scenarios.scenario12_certificationGates.gateBlockedOnP0.certificationState, 'BLOCKED');
  });
});
