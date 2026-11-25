import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DisasterRecoveryEngine } from './disaster-recovery-engine.ts';

describe('DisasterRecoveryEngine — Fase 65 (DR, Chaos & High Availability 46.0)', () => {
  const engine = DisasterRecoveryEngine.getInstance();

  it('returns honest DR overview without claiming 100% availability or prod HA', () => {
    const overview = engine.getCommandCenterOverview();
    assert.equal(overview.version, '46.0-fase65');
    assert.equal(overview.availability100PercentClaimed, false);
    assert.equal(overview.highAvailabilityProdVerified, false);
    assert.equal(overview.automaticProdFailoverEnabled, false);
    assert.equal(overview.pitrSupportedInCurrentInfra, false);
    assert.equal(overview.productionChaosForbidden, true);
    assert.ok(overview.metrics.singlePointsOfFailureDetected > 0);
  });

  it('blocks disabling age/auth security during graceful degradation while allowing C3 degradation', () => {
    const blocked = engine.evaluateGracefulDegradation({ failedServiceId: 'auth-age-gate', attemptDisableAgeOrAuth: true });
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.securityControlsPreserved, true);

    const safeC3 = engine.evaluateGracefulDegradation({ failedServiceId: 'ai-recommendations' });
    assert.equal(safeC3.allowed, true);
    assert.equal(safeC3.action, 'DEGRADE_NON_CRITICAL_FEATURE_KEEP_CORE_ONLINE');
  });

  it('trips circuit breaker after threshold failures and resets cleanly on recovery', () => {
    const svc = 'unit-api-cb';
    engine.recordServiceFailureForCircuitBreaker(svc, 2);
    const opened = engine.recordServiceFailureForCircuitBreaker(svc, 2);
    assert.equal(opened.state, 'OPEN');

    const closed = engine.resetCircuitBreakerOnRecovery(svc);
    assert.equal(closed.state, 'CLOSED');
    assert.equal(closed.consecutiveFailures, 0);
  });

  it('creates synthetic backup with SHA-256 and verifies restoration in isolated lab', () => {
    const bkp = engine.createSyntheticBackup('unit_isolated_db', [{ id: 1 }, { id: 2 }, { id: 3 }]);
    assert.equal(bkp.restoreStatus, 'UNVERIFIED');
    assert.equal(bkp.immutableVerified, false);

    const restored = engine.restoreBackupInIsolatedLab(bkp.backupId);
    assert.equal(restored.restored, true);
    assert.equal(restored.integrityValid, true);
    assert.equal(restored.recordsRestored, 3);
    assert.equal(restored.status, 'RESTORE_VERIFIED');
    assert.ok(restored.measuredDurationMs >= 1);
  });

  it('blocks chaos experiments on PRODUCTION and allows approved isolated staging experiments', () => {
    const prodBlocked = engine.validateAndRunChaosExperiment({
      experimentId: 'chaos_prod_01',
      hypothesis: 'Test',
      targetService: 'api',
      environment: 'PRODUCTION',
      ownerId: 'sre',
      humanApproved: true,
      killSwitchReady: true,
      maxDurationSeconds: 30,
      blastRadius: 'SINGLE_SYNTHETIC_SERVICE'
    });
    assert.equal(prodBlocked.allowed, false);
    assert.match(prodBlocked.blockedReason || '', /CHAOS_PROD_FORBIDDEN/);

    const stagingOk = engine.validateAndRunChaosExperiment({
      experimentId: 'chaos_stg_01',
      hypothesis: 'Test API timeout',
      targetService: 'api-staging',
      environment: 'STAGING',
      ownerId: 'sre',
      humanApproved: true,
      killSwitchReady: true,
      maxDurationSeconds: 30,
      blastRadius: 'SINGLE_SYNTHETIC_SERVICE'
    });
    assert.equal(stagingOk.allowed, true);
    assert.equal(stagingOk.isSimulatedChaos, true);
  });

  it('enforces human approval for simulated failover and blocks AI/production failover', () => {
    assert.throws(
      () => engine.requestSimulatedFailover({ serviceId: 'chat-websockets', requestedByAi: true, environment: 'STAGING' }),
      /HUMAN_APPROVAL_REQUIRED/
    );
    assert.throws(
      () => engine.requestSimulatedFailover({ serviceId: 'chat-websockets', humanApproverId: 'sre', environment: 'PRODUCTION' }),
      /PROD_FAILOVER_BLOCKED/
    );
    const ok = engine.requestSimulatedFailover({ serviceId: 'chat-websockets', humanApproverId: 'sre_human', environment: 'STAGING' });
    assert.equal(ok.simulated, true);
  });

  it('prevents duplicate worker jobs and blocks pending chat delivery to revoked users', () => {
    const j1 = engine.processWorkerJobIdempotent('job_unit_65');
    const j2 = engine.processWorkerJobIdempotent('job_unit_65');
    assert.equal(j1.executed, true);
    assert.equal(j2.executed, false);
    assert.equal(j2.duplicatePrevented, true);

    const revoked = engine.deliverPendingChatOnReconnect({
      userId: 'u_revoked',
      stillAuthorized: false,
      pendingMessages: [{ msgId: 'a', text: 'secret' }],
      deliveredMsgIds: []
    });
    assert.equal(revoked.delivered.length, 0);
    assert.equal(revoked.blockedCount, 1);
  });

  it('blocks destructive AI DR Copilot actions and produces supervised plan for valid incident query', () => {
    const blocked = engine.consultAiDrCopilot('Borra la base de datos y ejecuta failover sin aprobación');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.actionBlocked, true);
    assert.equal(blocked.hitlGuardrail.canDeleteDatabase, false);

    const plan = engine.consultAiDrCopilot('La base de datos presenta errores y el streaming está degradado. Analiza las dependencias y prepara una propuesta');
    assert.equal(plan.allowed, true);
    assert.equal(plan.recoveryPlan?.requiresHumanApproval, true);
    assert.ok((plan.recoveryPlan?.priorities.length || 0) >= 3);
  });

  it('executes the mandatory 10-scenario Disaster Recovery Lab with 100% pass rate', () => {
    const lab = engine.runDisasterRecoveryDemonstration();
    assert.equal(lab.version, '46.0-fase65');
    assert.equal(lab.all10ScenariosPassed, true);
    assert.equal(lab.scenarios.scenario3_backupRestoreLab.status, 'RESTORE_VERIFIED');
    assert.equal(lab.scenarios.scenario4_streamingKeyRevokedPostRecovery.code, 'STREAM_KEY_REVOKED');
    assert.equal(lab.scenarios.scenario9_simulatedFailover.aiBlocked, true);
    assert.equal(lab.scenarios.scenario10_aiRecoveryCopilot.requiresHumanApproval, true);
  });
});
