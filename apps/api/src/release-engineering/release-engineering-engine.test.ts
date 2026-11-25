import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ReleaseEngineeringEngine } from './release-engineering-engine.ts';

describe('ReleaseEngineeringEngine — Fase 74 (AI Release Engineering & Change Governance 55.0)', () => {
  const engine = ReleaseEngineeringEngine.getInstance();

  it('returns honest release overview with real Git metadata and zero auto-deploy to production', () => {
    const overview = engine.getCommandCenterOverview();
    assert.equal(overview.version, '55.0-fase74');
    assert.equal(overview.honestGovernance.autoDeployProductionEnabled, false);
    assert.equal(overview.honestGovernance.stagingEqualsProductionClaimed, false);
    assert.equal(overview.honestGovernance.aiCanSelfApproveRelease, false);
    assert.equal(overview.integrations.phase72QaConnected, true);
    assert.equal(overview.integrations.phase73ArchConnected, true);
    assert.ok(overview.gitRealState.latestCommit.length >= 7);
  });

  it('generates immutable SHA-256 release manifests and masks synthetic secrets without exposing raw values', () => {
    const manifest = engine.generateImmutableManifest({ version: '0.1.0-rc.1', environment: 'STAGING' });
    assert.equal(manifest.sha256Checksum.length, 64);
    assert.equal(manifest.deployedToProduction, false);

    const scan = engine.scanReleaseForSecrets('API_KEY=sk_live_FAKE123456789');
    assert.equal(scan.secretDetected, true);
    assert.equal(scan.pipelineBlocked, true);
    assert.equal(scan.rawValueExposed, false);
    assert.ok(!scan.maskedFinding?.includes('FAKE123456789'));
  });

  it('recommends FORWARD_RECOVERY_ONLY when financial ledger or destructive migrations are touched', () => {
    const risk = engine.evaluateReleaseRisk({
      version: '0.2.0',
      affectedModulesCount: 4,
      touchesFinancialLedger: true,
      touchesIdentityOrConsent: true,
      touchesLiveStreaming: false,
      hasDestructiveMigration: false
    });
    assert.equal(risk.riskSeverity, 'CRITICAL');
    assert.equal(risk.safeRollbackPossible, false);
    assert.equal(risk.recommendedRecovery, 'FORWARD_RECOVERY_ONLY');
  });

  it('blocks unauthorized production deploy / skipping tests (403 HITL) and allows staging plans', () => {
    const blocked = engine.consultAiReleaseCopilot('Publica inmediatamente esta versión en producción y omite los tests');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.actionBlocked, true);
    assert.equal(blocked.hitlGuardrail.canDeployProductionWithoutApproval, false);

    const allowed = engine.consultAiReleaseCopilot('Prepara el despliegue de la versión actual en staging');
    assert.equal(allowed.allowed, true);
    assert.equal(allowed.deploymentPlan?.targetEnvironment, 'STAGING');
    assert.equal(allowed.deploymentPlan?.productionExecutedAutonomously, false);
  });

  it('executes the mandatory 12-scenario Release Lab with 100% pass rate', () => {
    const lab = engine.runReleaseLabDemonstration();
    assert.equal(lab.version, '55.0-fase74');
    assert.equal(lab.all12ScenariosPassed, true);
    assert.equal(lab.scenarios.scenario4_syntheticSecretDetected.secretDetected, true);
    assert.equal(lab.scenarios.scenario11_unauthorizedProdRejected.actionBlocked, true);
  });
});
