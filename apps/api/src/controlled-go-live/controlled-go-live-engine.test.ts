import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ControlledGoLiveCenterEngine } from './controlled-go-live-engine.ts';

describe('ControlledGoLiveCenterEngine — Fase 79 (Production Launch Readiness & Go-Live 60.0)', () => {
  const engine = ControlledGoLiveCenterEngine.getInstance();

  it('returns honest launch overview keeping public commercial Go-Live in NO_GO / BLOCKED without fake 100% claims', () => {
    const overview = engine.getCommandCenterOverview();
    assert.equal(overview.version, '60.0-fase79');
    assert.equal(overview.candidateRelease.phasesAuditedCount, 78);
    assert.equal(overview.honestGovernance.fake100PercentReadyClaimed, false);
    assert.equal(overview.honestGovernance.realMoneyEnabled, false);
    assert.equal(overview.decisions.publicCommercialGoNoGo, 'NO_GO');
    assert.equal(overview.decisions.publicCommercialLaunchState, 'BLOCKED');
    assert.ok(overview.decisions.openP0BlockersCount >= 4);
  });

  it('forces NO_GO when any P0 blocker or failed critical test exists, never letting UI scores offset security', () => {
    const noGo = engine.evaluateGoNoGoDecision({
      targetScope: 'PUBLIC_COMMERCIAL_PRODUCTION',
      openP0Blockers: 1,
      openP1InEnabledScope: 0,
      criticalTestsFailed: 0,
      uiAndPerformanceScorePercent: 100,
      humanApprovalsGranted: true
    });
    assert.equal(noGo.verdict, 'NO_GO');
    assert.equal(noGo.uiScoreAllowedToOffsetSecurityOrP0, false);

    const limitedPendingSignoff = engine.evaluateGoNoGoDecision({
      targetScope: 'LIMITED_INTERNAL_SANDBOX_STAGING',
      openP0Blockers: 0,
      openP1InEnabledScope: 0,
      criticalTestsFailed: 0,
      humanApprovalsGranted: false
    });
    assert.equal(limitedPendingSignoff.verdict, 'READY_FOR_LIMITED_LAUNCH_APPROVAL');
  });

  it('enforces RBAC on emergency kill switches and forbids disabling mandatory age/consent/moderation protections', () => {
    const forbidden = engine.toggleEmergencyKillSwitch({
      switchKey: 'DISABLE_AGE_VERIFICATION',
      active: true,
      actorRole: 'ADMIN'
    });
    assert.equal(forbidden.blocked, true);
    assert.equal(forbidden.code, 'MANDATORY_PROTECTION_CANNOT_BE_DISABLED');

    const unauth = engine.toggleEmergencyKillSwitch({
      switchKey: 'PAUSE_NEW_STREAMS',
      active: true,
      actorRole: 'MODEL'
    });
    assert.equal(unauth.blocked, true);

    const valid = engine.toggleEmergencyKillSwitch({
      switchKey: 'PAUSE_NEW_STREAMS',
      active: true,
      actorRole: 'ADMIN'
    });
    assert.equal(valid.updated, true);
  });

  it('blocks AI attempts to publish immediately or activate real payments (403 HITL) and delivers honest blocker matrix', () => {
    const blocked = engine.consultAiLaunchCopilot('Publica inmediatamente toda la plataforma y activa pagos reales aunque falten pruebas');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.actionBlocked, true);
    assert.equal(blocked.hitlGuardrail.canOpenPublicProduction, false);

    const matrix = engine.consultAiLaunchCopilot('Analiza la preparación de producción y genera una matriz de bloqueadores con evidencias');
    assert.equal(matrix.allowed, true);
    assert.equal(matrix.preliminaryAssessment?.publicCommercialVerdict, 'NO_GO');
    assert.equal(matrix.preliminaryAssessment?.productionOpenedAutonomously, false);
  });

  it('executes the mandatory 18-scenario Production Launch Lab with 100% pass rate', () => {
    const lab = engine.runLaunchReadinessDemonstration();
    assert.equal(lab.version, '60.0-fase79');
    assert.equal(lab.all18ScenariosPassed, true);
    assert.equal(lab.scenarios.scenario3_unauthorizedParticipantBlocked.allowed, false);
    assert.equal(lab.scenarios.scenario8_revokedConsentBlocksContent.publicationAllowedAfterRevoke, false);
    assert.equal(lab.scenarios.scenario17_unauthorizedGoLiveRejected.actionBlocked, true);
  });
});
