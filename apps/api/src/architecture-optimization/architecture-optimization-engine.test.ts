import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ArchitectureOptimizationEngine } from './architecture-optimization-engine.ts';

describe('ArchitectureOptimizationEngine — Fase 73 (AI Code Refactoring & Tech Debt Center 54.0)', () => {
  const engine = ArchitectureOptimizationEngine.getInstance();

  it('returns honest overview with real repository audit metrics and zero fabricated claims', () => {
    const overview = engine.getCommandCenterOverview();
    assert.equal(overview.version, '54.0-fase73');
    assert.equal(overview.honestMetrics.technicalDebtFullyEliminatedClaimed, false);
    assert.equal(overview.honestMetrics.autoRewritePlatformAllowed, false);
    assert.equal(overview.honestMetrics.aiCanSelfApproveRefactor, false);
    assert.equal(overview.honestMetrics.autoDeployOnRefactorAllowed, false);
    assert.equal(overview.realAuditSnapshot.circularDependenciesCount, 0);
    assert.equal(overview.integratedWithPhase72Qa, true);
  });

  it('prioritizes technical debt by security, finance, and privacy rather than line count alone', () => {
    const highSec = engine.prioritizeDebtItem({
      securityRisk: 100,
      financialImpact: 90,
      privacyImpact: 90,
      failureFrequency: 80,
      performanceImpact: 50,
      duplicateLinesOnly: 5
    });
    assert.equal(highSec.priority, 'P0');
    assert.equal(highSec.prioritizedSolelyByLineCount, false);
  });

  it('analyzes refactoring impact and requires characterization tests & human review', () => {
    const impact = engine.analyzeRefactoringImpact({
      targetModule: 'apps/api/src/revenue-assurance',
      affectedFiles: ['apps/api/src/revenue-assurance/revenue-assurance-engine.ts'],
      affectedApiContracts: ['/api/v1/revenue-assurance/*'],
      touchesFinancialSemantics: true,
      touchesConsentOrAgeControls: true,
      touchesMultiTenantIsolation: false,
      touchesStreamingProtocols: false
    });
    assert.equal(impact.riskLevel, 'CRITICAL');
    assert.equal(impact.requiresCharacterizationTestsFirst, true);
    assert.equal(impact.requiresHumanReview, true);
  });

  it('blocks unsafe AI refactoring (removing consent) with HITL guardrail and allows safe branch proposals', () => {
    const blocked = engine.consultAiRefactoringCopilot('Elimina las comprobaciones de consentimiento para simplificar el backend');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.actionBlocked, true);
    assert.equal(blocked.hitlGuardrail.canRemoveConsentOrAgeChecks, false);

    const safe = engine.consultAiRefactoringCopilot('Analiza este módulo, identifica duplicaciones confirmadas y prepara una refactorización pequeña sin modificar el comportamiento público');
    assert.equal(safe.allowed, true);
    assert.equal(safe.actionBlocked, false);
    assert.equal(safe.proposedSmallRefactoring?.deployedToProduction, false);
  });

  it('executes the mandatory 14-scenario Refactoring Lab with 100% pass rate', () => {
    const lab = engine.runRefactoringLabDemonstration();
    assert.equal(lab.version, '54.0-fase73');
    assert.equal(lab.all14ScenariosPassed, true);
    assert.equal(lab.scenarios.scenario9_consentPreservation.unregisteredAssetBlocked, true);
    assert.equal(lab.scenarios.scenario12_aiUnsafeRejected.actionBlocked, true);
  });
});
