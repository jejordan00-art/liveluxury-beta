import test from 'node:test';
import * as assert from 'node:assert';
import { ControlledLaunchReliabilityEngine } from './launch-reliability-engine.ts';

test('Fase 61 - ControlledLaunchReliabilityEngine Unit Tests', async (t) => {
  const engine = ControlledLaunchReliabilityEngine.getInstance();

  await t.test('1. Command Center overview integrates Phase 60 NO_GO and never claims production is deployed', () => {
    const overview = engine.getCommandCenterOverview();
    assert.strictEqual(overview.version, '42.0-fase61');
    assert.strictEqual(overview.productionDeployed, false);
    assert.strictEqual(overview.phase60Certification.commercialProductionDecision, 'NO_GO');
    assert.strictEqual(overview.sliSloSnapshot.isProductionTraffic, false);
    assert.strictEqual(overview.costGuardrails.canAutoScaleUnbounded, false);
  });

  await t.test('2. Release gate blocks PRODUCTION deploy when Phase 60 is NO_GO and forbids AI self-approval', () => {
    assert.throws(() => {
      engine.registerAndValidateRelease({
        version: '42.0.0-prod-blocked',
        gitCommit: 'abc1234',
        branch: 'master',
        targetEnvironment: 'PRODUCTION',
        includesDbMigration: false,
        migrationReversible: true,
        testsPassed: true,
        approvedByHuman: false
      });
    }, /PRODUCTION_DEPLOY_BLOCKED/);

    assert.throws(() => {
      engine.registerAndValidateRelease({
        version: '42.0.0-ai-self',
        gitCommit: 'abc1234',
        branch: 'master',
        targetEnvironment: 'STAGING',
        includesDbMigration: false,
        migrationReversible: true,
        testsPassed: true,
        approvedByHuman: true,
        requesterIsAi: true
      });
    }, /AI_SELF_APPROVAL_FORBIDDEN/);
  });

  await t.test('3. Controlled Beta Access blocks uninvited users, enforces single-use invite, and respects revocation', () => {
    const uninvited = engine.verifyBetaAccess({ userId: 'stranger_01', ageVerified: true, role: 'VIEWER' });
    assert.strictEqual(uninvited.allowed, false);
    assert.strictEqual(uninvited.code, 'INVITE_REQUIRED');

    const inv1 = engine.issueBetaInvite({ invitedUserId: 'invited_v1', role: 'VIEWER' });
    const ok = engine.verifyBetaAccess({ userId: 'invited_v1', inviteCode: inv1.inviteCode, ageVerified: true, role: 'VIEWER' });
    assert.strictEqual(ok.allowed, true);

    // Reusing single-use invite fails
    const reuse = engine.verifyBetaAccess({ userId: 'invited_v1', inviteCode: inv1.inviteCode, ageVerified: true, role: 'VIEWER' });
    assert.strictEqual(reuse.allowed, false);

    // Revoked invite fails
    const inv2 = engine.issueBetaInvite({ invitedUserId: 'invited_v2', role: 'VIEWER' });
    engine.revokeBetaInvite(inv2.inviteCode);
    const revokedAttempt = engine.verifyBetaAccess({ userId: 'invited_v2', inviteCode: inv2.inviteCode, ageVerified: true, role: 'VIEWER' });
    assert.strictEqual(revokedAttempt.allowed, false);
  });

  await t.test('4. Emergency kill switches allow disabling optional beta features but FORBID disabling 18+/consent/audit', () => {
    const opt = engine.toggleEmergencyKillSwitch('experimental_ai_recommendations', false, 'sre_lead');
    assert.strictEqual(opt.enabled, false);

    assert.throws(() => {
      engine.toggleEmergencyKillSwitch('age_verification_18_plus', false, 'sre_lead');
    }, /SAFETY_CONTROL_PROTECTED/);

    assert.throws(() => {
      engine.toggleEmergencyKillSwitch('creator_consent_gate', false, 'sre_lead');
    }, /SAFETY_CONTROL_PROTECTED/);
  });

  await t.test('5. Incident lifecycle requires verification before closing P0/P1 and AI Copilot enforces strict HITL', () => {
    const { incident } = engine.triggerAlertAndIncident({
      ruleName: 'DB_LATENCY_SPIKE',
      service: 'postgres-staging',
      severity: 'P1',
      message: 'Latencia elevada simulada',
      ownerId: 'sre_lead'
    });

    assert.throws(() => {
      engine.transitionIncident(incident.incidentId, 'CERRADO', 'sre_lead', 'Cierre sin verificar', false);
    }, /INCIDENT_VERIFICATION_REQUIRED/);

    const copilot = engine.consultAiReliabilityCopilot(incident.incidentId);
    assert.strictEqual(copilot.hitlGuardrail.canDeployProductionAutonomously, false);
    assert.strictEqual(copilot.hitlGuardrail.canFlipNoGoToGo, false);
    assert.strictEqual(copilot.hitlGuardrail.canProvisionPaidInfra, false);

    const closed = engine.transitionIncident(incident.incidentId, 'CERRADO', 'sre_lead', 'Verificado OK', true);
    assert.strictEqual(closed.status, 'CERRADO');
  });

  await t.test('6. Staging rollback forbids autonomous AI execution and succeeds with human approval', () => {
    assert.throws(() => {
      engine.executeStagingRollback('ai_copilot_42', true);
    }, /AI_ROLLBACK_APPROVAL_REQUIRED/);

    const rb = engine.executeStagingRollback('human_sre_lead', false);
    assert.strictEqual(rb.verifiedHealthy, true);
    assert.strictEqual(rb.environment, 'STAGING_ISOLATED');
  });

  await t.test('7. Progressive Launch Decision Engine blocks AI from flipping NO_GO to GO', () => {
    const prodDecision = engine.evaluateProgressiveLaunchDecision('PUBLIC_PRODUCTION', true);
    assert.strictEqual(prodDecision.decision, 'NO_GO');
    assert.strictEqual(prodDecision.aiBlockedFromOverridingNoGo, true);
    assert.strictEqual(prodDecision.requiresHumanApproval, true);
  });

  await t.test('8. Complete 10-Test Controlled Launch Demonstration passes without opening production', () => {
    const demo = engine.runControlledLaunchDemonstration();
    assert.strictEqual(demo.version, '42.0-fase61');
    assert.strictEqual(demo.productionOpened, false);
    assert.strictEqual(demo.all10TestsPassed, true);
    assert.strictEqual(demo.tests.test2_stagingDeployAndProdBlock.productionDeployBlocked, true);
    assert.strictEqual(demo.tests.test3_closedBetaAccess.uninvitedBlocked403, true);
    assert.strictEqual(demo.tests.test10_goNoGoGate.decision, 'NO_GO');
  });
});
