import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ExternalBetaCenter128Engine,
  ExternalBeta128Error,
} from './external-beta-128-engine.ts';
import type { BroadcastActor125 } from '../creator-broadcast-125/creator-broadcast-125-engine.ts';

const adminActor: BroadcastActor125 = { userId: 'admin-128', role: 'ADMIN' };
const viewerActor: BroadcastActor125 = { userId: 'viewer-128', role: 'VIEWER' };

test('Fase 128: External Beta Center overview, no-PII participant registration, retest-required issue resolution & 6-role validation', () => {
  const engine = ExternalBetaCenter128Engine.getInstance();

  const ov = engine.getOverview(adminActor);
  assert.equal(ov.publicUrl, null);
  assert.equal(ov.publicUrlVerified, false);
  assert.equal(ov.securityChecklist.realMoneyEnabled, false);
  assert.equal(ov.securityChecklist.broadcastEnabled, false);

  // Viewer cannot register participants (403)
  assert.throws(
    () => engine.registerParticipant(viewerActor, { alias: 'tester1', role: 'VIEWER', devicePlatform: 'Android' }),
    (err: unknown) => err instanceof ExternalBeta128Error && err.statusCode === 403,
  );

  // Reject PII email in alias (422)
  assert.throws(
    () => engine.registerParticipant(adminActor, { alias: 'real@email.com', role: 'VIEWER', devicePlatform: 'iPhone' }),
    (err: unknown) => err instanceof ExternalBeta128Error && err.statusCode === 422,
  );

  const p = engine.registerParticipant(adminActor, { alias: 'BetaTester_MX', role: 'VIEWER', devicePlatform: 'Android' });
  assert.equal(p.labEnvironmentNoticeAccepted, true);

  const run = engine.recordScenarioRun(viewerActor, {
    participantId: p.participantId,
    role: 'VIEWER',
    scenarioName: 'Login y Buscador Móvil',
    devicePlatform: 'Android',
    executionEnv: 'LOCALHOST_EMULATED',
    passed: true,
  });
  assert.equal(run.executionEnv, 'LOCALHOST_EMULATED');

  const issue = engine.reportIssue(viewerActor, {
    title: 'Auto-refresh sobrescribe log de creación',
    severity: 'LOW',
    fileHint: 'platform_showcase.html',
    rootCause: 'loadFanEngagement127OverviewUI() sobre-escribe #f127-output-log tras createGoal',
  });
  assert.throws(
    () => engine.resolveIssue(adminActor, issue.issueId, { fixApplied: 'silentLog flag', retestPassed: false }),
    (err: unknown) => err instanceof ExternalBeta128Error && err.statusCode === 422,
  );
  const resolved = engine.resolveIssue(adminActor, issue.issueId, { fixApplied: 'silentLog flag', retestPassed: true });
  assert.equal(resolved.status, 'RESOLVED');

  const sixRole = engine.runSixRoleBetaValidation(adminActor);
  assert.equal(sixRole.total, 6);
  assert.equal(sixRole.passed, 6);
});

test('Fase 130: Honest usability metrics (no invented percentages), feedback submission & Go/No-Go decision', () => {
  const engine = ExternalBetaCenter128Engine.getInstance();

  // Before any real submission, satisfactionMeasured must be false & completionRatePercent null
  const before = engine.getBetaUsabilityMetrics(adminActor);
  assert.equal(before.satisfactionMeasured, false);
  assert.equal(before.completionRatePercent, null);
  assert.equal(before.inventedPercentages, false);

  const fb = engine.submitBetaFeedback(viewerActor, {
    devicePlatform: 'Android',
    browser: 'Chrome Mobile',
    completedTask: true,
    easyToFind: true,
    improvementSuggestion: 'Botón de búsqueda muy claro',
  });
  assert.equal(fb.completedTask, true);

  const after = engine.getBetaUsabilityMetrics(adminActor);
  assert.equal(after.totalSubmissions, 1);
  assert.equal(after.satisfactionMeasured, true);
  assert.equal(after.completionRatePercent, 100);

  const go = engine.evaluateBetaGoNoGo(adminActor);
  assert.equal(go.betaStatus, 'PARTIALLY READY');
  assert.equal(go.commercialStatus, 'NOT READY FOR COMMERCIAL PRODUCTION (BLOCKED)');
  assert.equal(go.broadcastEnabled, false);
  assert.equal(go.realMoneyEnabled, false);
  assert.equal(go.maxResolution, '1920x1080');
});

test('Fase 131: Pilot campaigns, temp invites/revocation, RBAC 403, selective audit & PII-free summary export', () => {
  const engine = ExternalBetaCenter128Engine.getInstance();

  assert.throws(
    () => engine.createPilotCampaign(viewerActor, { name: 'Piloto Prohibido' }),
    (err: unknown) => err instanceof ExternalBeta128Error && err.statusCode === 403,
  );

  const camp = engine.createPilotCampaign(adminActor, { name: 'Piloto Externo 112.0', targetDate: '2026-12-15' });
  assert.equal(camp.status, 'ACTIVE');

  const inv = engine.issuePilotInvite(adminActor, { campaignId: camp.campaignId, role: 'VIEWER', ttlHours: 12 });
  assert.equal(inv.status, 'ACTIVE');

  const rev = engine.revokePilotInvite(adminActor, inv.inviteId);
  assert.equal(rev.status, 'REVOKED');

  const paused = engine.setPilotCampaignStatus(adminActor, camp.campaignId, 'PAUSED');
  assert.equal(paused.status, 'PAUSED');

  const closed = engine.setPilotCampaignStatus(adminActor, camp.campaignId, 'CLOSED');
  assert.equal(closed.status, 'CLOSED');

  const summary = engine.exportPilotSummary(adminActor);
  assert.equal(summary.piiIncluded, false);
  assert.equal(summary.publicUrlVerified, false);
  assert.equal(summary.selectiveAudit.modules.length, 6);
});

test('Fase 132: Regression suite 113.0, real concurrency benchmark (1/5/10/20) & risk inventory', async () => {
  const engine = ExternalBetaCenter128Engine.getInstance();

  assert.throws(
    () => engine.runRegressionSuite132(viewerActor),
    (err: unknown) => err instanceof ExternalBeta128Error && err.statusCode === 403,
  );

  const reg = engine.runRegressionSuite132(adminActor);
  assert.equal(reg.total, 4);
  assert.equal(reg.passed, 4);
  assert.equal(reg.regressionsDetected, 0);

  const perf = await engine.measureConcurrencyPerformance132(adminActor, [1, 5, 10, 20]);
  assert.equal(perf.fabricatedMetrics, false);
  assert.equal(perf.results.length, 4);
  assert.ok(perf.results.every((r) => r.errors === 0 && r.totalDurationMs >= 0));
  assert.ok(perf.memory.heapUsedMb > 0);

  const risks = engine.getRiskInventory132(adminActor);
  assert.equal(risks.summary.critical, 0);
  assert.equal(risks.summary.high, 0);
});

test('Fase 135: Smart Onboarding 116.0 for 6 roles, progress persistence, cross-user 403 & friendly errors', () => {
  const engine = ExternalBetaCenter128Engine.getInstance();

  const roles = ['MODEL', 'STUDIO', 'VIEWER', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN'] as const;
  for (const r of roles) {
    const ob = engine.getOnboardingAndHelp135({ userId: `u-${r}`, role: r });
    assert.ok(ob.steps.length >= 2);
    assert.equal(ob.guardrails.grantsExtraPermissions, false);
    assert.equal(ob.guardrails.autoStartsCameraOrMic, false);
    assert.equal(ob.guardrails.autoStartsBroadcast, false);
    assert.equal(ob.guardrails.realMoneyEnabled, false);
  }

  const s1 = engine.updateOnboardingProgress135(viewerActor, { action: 'START' });
  assert.equal(s1.status, 'IN_PROGRESS');
  const s2 = engine.updateOnboardingProgress135(viewerActor, { action: 'NEXT' });
  assert.equal(s2.currentStepIndex, 1);
  const s3 = engine.updateOnboardingProgress135(viewerActor, { action: 'COMPLETE' });
  assert.equal(s3.status, 'COMPLETED');
  assert.equal(s3.grantedExtraPermissions, false);
  const s4 = engine.updateOnboardingProgress135(viewerActor, { action: 'RESET' });
  assert.equal(s4.status, 'NOT_STARTED');

  assert.throws(
    () => engine.updateOnboardingProgress135(viewerActor, { targetUserId: 'other-user', action: 'SKIP' }),
    (err: unknown) => err instanceof ExternalBeta128Error && err.statusCode === 403,
  );

  const friendly = engine.translateFriendlyError135('FORBIDDEN');
  assert.equal(friendly.technicalDetailsExposed, false);
  assert.ok(friendly.userMessage.includes('permiso'));
});

test('Fase 136: Premium Design System 117.0, WCAG 2.2 AA accessibility & cross-device audit', () => {
  const engine = ExternalBetaCenter128Engine.getInstance();
  const ux = engine.getUxAccessibilityAudit136(viewerActor);
  assert.equal(ux.designSystemVersion, '117.0');
  assert.equal(ux.palette.bgPrimary, '#101827');
  assert.equal(ux.palette.bgSecondary, '#162235');
  assert.equal(ux.accessibility.focusVisibleOutline, true);
  assert.equal(ux.accessibility.minTouchTargetPx, 44);
  assert.equal(ux.policyInvariants.broadcastEnabled, false);
  assert.equal(ux.policyInvariants.realMoneyEnabled, false);
});

test('Fase 137: Functional button, form validation & 6-role user journey audit 118.0', () => {
  const engine = ExternalBetaCenter128Engine.getInstance();
  const audit = engine.runFunctionalControlAudit137(adminActor);
  assert.equal(audit.totalChecked, 4);
  assert.equal(audit.functionalCount, 4);
  assert.equal(audit.defectiveCount, 0);
  assert.equal(audit.policyInvariants.broadcastEnabled, false);
  assert.equal(audit.policyInvariants.realMoneyEnabled, false);
});

test('Fase 138: Complete 10-scenario integration & External Beta Quality Gate 119.0', () => {
  const engine = ExternalBetaCenter128Engine.getInstance();

  assert.throws(
    () => engine.runIntegrationQualityGate138(viewerActor),
    (err: unknown) => err instanceof ExternalBeta128Error && err.statusCode === 403,
  );

  const gate = engine.runIntegrationQualityGate138(adminActor);
  assert.equal(gate.totalScenarios, 10);
  assert.equal(gate.passedScenarios, 10);
  assert.equal(gate.failedScenarios, 0);
  assert.equal(gate.betaGate, 'PARTIAL');
  assert.equal(gate.commercialGate, 'NOT READY FOR COMMERCIAL PRODUCTION (BLOCKED)');
  assert.equal(gate.policyInvariants.broadcastEnabled, false);
  assert.equal(gate.policyInvariants.realMoneyEnabled, false);
  assert.equal(gate.policyInvariants.maxResolution, '1920x1080');
});

test('Fase 139: Final External Beta Certification, Critical Closure & Transition Assessment 120.0', () => {
  const engine = ExternalBetaCenter128Engine.getInstance();

  assert.throws(
    () => engine.runFinalBetaCertification139(viewerActor),
    (err: unknown) => err instanceof ExternalBeta128Error && err.statusCode === 403,
  );

  const cert = engine.runFinalBetaCertification139(adminActor);
  assert.equal(cert.center, 'FINAL_EXTERNAL_BETA_CERTIFICATION_120_0');
  assert.equal(cert.criticalIssuesOpen, 0);
  assert.equal(cert.highIssuesOpen, 0);
  assert.equal(cert.integrationGate.passedScenarios, 10);
  assert.equal(cert.sixRoleCertification.passed, 6);
  assert.equal(cert.finalDecision.externalBeta, 'PARTIALLY READY');
  assert.equal(cert.finalDecision.commercialProduction, 'BLOCKED');
  assert.equal(cert.pendingTasksCount, 5);
  assert.equal(cert.policyInvariants.broadcastEnabled, false);
  assert.equal(cert.policyInvariants.realMoneyEnabled, false);
  assert.equal(cert.policyInvariants.maxResolution, '1920x1080');
  assert.equal(cert.policyInvariants.publicUrlVerified, false);
});

test('Fase 140: Release Candidate 121.0, reproducible deploy configs & Fases 141-145 closure plan', () => {
  const engine = ExternalBetaCenter128Engine.getInstance();

  assert.throws(
    () => engine.runReleaseCandidate140(viewerActor),
    (err: unknown) => err instanceof ExternalBeta128Error && err.statusCode === 403,
  );

  const rc = engine.runReleaseCandidate140(adminActor);
  assert.equal(rc.center, 'RELEASE_CANDIDATE_121_0');
  assert.equal(rc.releaseCandidate, 'RC-140-STAGING');
  assert.equal(rc.rcStatus, 'PARTIAL');
  assert.equal(rc.stagingReadiness, 'READY');
  assert.equal(rc.externalPublicBetaReadiness, 'PARTIALLY READY'.startsWith('PARTIAL') ? 'PARTIAL' : 'BLOCKED');
  assert.equal(rc.commercialProductionReadiness, 'BLOCKED');
  assert.equal(rc.reproducibleDeployConfig.hasRenderYaml, true);
  assert.equal(rc.reproducibleDeployConfig.hasDockerfile, true);
  assert.equal(rc.reproducibleDeployConfig.ready, true);
  assert.equal(rc.reproducibleDeployConfig.dependsOnLocalPc, false);
  assert.equal(rc.criticalIssuesOpen, 0);
  assert.equal(rc.highIssuesOpen, 0);
  assert.equal(rc.integrationPassedScenarios, 10);
  assert.equal(rc.sixRoleCertification.passed, 6);
  assert.equal(rc.pendingMandatoryTasksCount, 5);
  assert.equal(rc.closurePlan141To145.length, 5);
  assert.equal(rc.policyInvariants.broadcastEnabled, false);
  assert.equal(rc.policyInvariants.realMoneyEnabled, false);
  assert.equal(rc.policyInvariants.maxResolution, '1920x1080');
  assert.equal(rc.policyInvariants.publicUrlVerified, false);
});

test('Fase 141: Six-Role Workflow Acceptance 122.0, positive/negative RBAC & multi-tenant isolation', () => {
  const engine = ExternalBetaCenter128Engine.getInstance();

  assert.throws(
    () => engine.runSixRoleWorkflowAcceptance141(viewerActor),
    (err: unknown) => err instanceof ExternalBeta128Error && err.statusCode === 403,
  );

  const acc = engine.runSixRoleWorkflowAcceptance141(adminActor);
  assert.equal(acc.center, 'SIX_ROLE_WORKFLOW_ACCEPTANCE_122_0');
  assert.equal(acc.passedRoles, 6);
  assert.equal(acc.totalRoles, 6);
  assert.equal(acc.crossRoleScenariosPassed, 10);
  assert.ok(acc.acceptanceMatrix.every((row) => row.status === 'PASS'));
  assert.equal(acc.publicUrlVerified, false);
  assert.equal(acc.policyInvariants.broadcastEnabled, false);
  assert.equal(acc.policyInvariants.realMoneyEnabled, false);
  assert.equal(acc.policyInvariants.maxResolution, '1920x1080');
});

test('Fase 142: Security Hardening, Performance [1,5,10,20] & Streaming Stability 123.0', async () => {
  const engine = ExternalBetaCenter128Engine.getInstance();

  await assert.rejects(
    () => engine.runSecurityPerfStreaming142(viewerActor),
    (err: unknown) => err instanceof ExternalBeta128Error && err.statusCode === 403,
  );

  const sec = await engine.runSecurityPerfStreaming142(adminActor);
  assert.equal(sec.center, 'SECURITY_PERF_STREAMING_123_0');
  assert.equal(sec.riskAudit.criticalOpen, 0);
  assert.equal(sec.riskAudit.highOpen, 0);
  assert.equal(sec.sixRolePassed, 6);
  assert.equal(sec.concurrencyBenchmark.fabricatedMetrics, false);
  assert.equal(sec.concurrencyBenchmark.totalErrors, 0);
  assert.equal(sec.concurrencyBenchmark.results.length, 4);
  assert.equal(sec.streamingSecurity.highRes2k4k8kBlocked, true);
  assert.equal(sec.streamingSecurity.unauthorizedStreamBlocked, true);
  assert.equal(sec.streamingSecurity.remoteDeviceActivationAllowed, false);
  assert.equal(sec.streamingSecurity.broadcastEnabled, false);
  assert.equal(sec.streamingSecurity.maxResolution, '1920x1080');
  assert.equal(sec.financialSandbox.realMoneyEnabled, false);
  assert.equal(sec.financialSandbox.clientSideBalanceMutationAllowed, false);
  assert.equal(sec.externalHosting.publicUrlVerified, false);
});

test('Fase 143: Free Cloud Deployment Assessment 124.0, honest provider policy & no invented public URL', async () => {
  const engine = ExternalBetaCenter128Engine.getInstance();

  await assert.rejects(
    () => engine.runFreeCloudDeploymentAssessment143(viewerActor),
    (err: unknown) => err instanceof ExternalBeta128Error && err.statusCode === 403,
  );

  const dep = await engine.runFreeCloudDeploymentAssessment143(adminActor);
  assert.equal(dep.center, 'FREE_CLOUD_DEPLOYMENT_124_0');
  assert.equal(dep.providersEvaluated.length, 3);
  assert.equal(dep.deploymentStatus, 'PARTIAL');
  assert.equal(dep.adultAndWebrtcFreeHostingVerdict, 'BLOCKED');
  assert.equal(dep.publicUrlVerified, false);
  assert.equal(dep.publicUrl, null);
  assert.equal(dep.dependsOnLocalPc, false);
  assert.equal(dep.billableResourcesActivated, false);
  assert.equal(dep.reproducibleConfigReady, true);
  assert.equal(dep.sixRolePassed, 6);
  assert.equal(dep.policyInvariants.broadcastEnabled, false);
  assert.equal(dep.policyInvariants.realMoneyEnabled, false);
});

test('Fase 144: Final UX/UI Refinement, Hash Navigation Fix & RC Prep 125.0', async () => {
  const engine = ExternalBetaCenter128Engine.getInstance();

  await assert.rejects(
    () => engine.runFinalUxOptimizationRcPrep144(viewerActor),
    (err: unknown) => err instanceof ExternalBeta128Error && err.statusCode === 403,
  );

  const prep = await engine.runFinalUxOptimizationRcPrep144(adminActor);
  assert.equal(prep.center, 'FINAL_UX_OPTIMIZATION_RC_PREP_125_0');
  assert.equal(prep.bugClosure.criticalOpen, 0);
  assert.equal(prep.bugClosure.highOpen, 0);
  assert.equal(prep.bugClosure.hashDeepLinkNavigationFixed, true);
  assert.equal(prep.designSystem.tokensPreserved, true);
  assert.equal(prep.sixRolePassed, 6);
  assert.equal(prep.releaseCandidate.id, 'RC-144-FINAL-AUDIT-READY');
  assert.equal(prep.releaseCandidate.stagingStatus, 'READY');
  assert.equal(prep.releaseCandidate.commercialProductionStatus, 'BLOCKED');
  assert.equal(prep.policyInvariants.broadcastEnabled, false);
  assert.equal(prep.policyInvariants.realMoneyEnabled, false);
});

test('Fase 145: Final Platform Certification, Go/No-Go Scorecard & Project Closure 126.0', async () => {
  const engine = ExternalBetaCenter128Engine.getInstance();

  await assert.rejects(
    () => engine.runFinalPlatformClosure145(viewerActor),
    (err: unknown) => err instanceof ExternalBeta128Error && err.statusCode === 403,
  );

  const closure = await engine.runFinalPlatformClosure145(adminActor);
  assert.equal(closure.center, 'FINAL_PLATFORM_CLOSURE_126_0');
  assert.equal(closure.projectPlanCompleted, 'FASES_140_145');
  assert.equal(closure.sixRolePassed, 6);
  assert.equal(closure.criticalIssuesOpen, 0);
  assert.equal(closure.highIssuesOpen, 0);
  assert.equal(closure.designSystemTokensPreserved, true);
  assert.equal(closure.goNoGoDecision.externalBeta, 'PARTIALLY READY');
  assert.equal(closure.goNoGoDecision.commercialProduction, 'BLOCKED');
  assert.equal(closure.releaseCandidate.version, 'RC-145-FINAL-CLOSURE');
  assert.equal(closure.releaseCandidate.reproducibleConfigReady, true);
  assert.equal(closure.residualBacklogCount, 5);
  assert.equal(closure.policyInvariants.broadcastEnabled, false);
  assert.equal(closure.policyInvariants.realMoneyEnabled, false);
  assert.equal(closure.policyInvariants.maxResolution, '1920x1080');
  assert.equal(closure.policyInvariants.publicUrlVerified, false);
});

test('Operational Blockers Closure: BETA-01..02 & PROD-01..03 technical resolution on RC-145', async () => {
  const engine = ExternalBetaCenter128Engine.getInstance();

  await assert.rejects(
    () => engine.runOperationalBlockersResolution(viewerActor),
    (err: unknown) => err instanceof ExternalBeta128Error && err.statusCode === 403,
  );

  const op = await engine.runOperationalBlockersResolution(adminActor);
  assert.equal(op.center, 'OPERATIONAL_BLOCKERS_CLOSURE_RC145');
  assert.equal(op.baseReleaseCandidate, 'RC-145-FINAL-CLOSURE');
  assert.equal(op.betaParticipantLifecycleVerified, true);
  assert.equal(op.paymentMode, 'sandbox');
  assert.equal(op.productionPaymentsLocked, true);
  assert.equal(op.sixRolePassed, 6);
  assert.equal(op.publicUrlVerified, false);
  assert.equal(op.billableResourcesActivated, false);
  assert.equal(op.blockers.length, 5);
  assert.equal(op.policyInvariants.broadcastEnabled, false);
  assert.equal(op.policyInvariants.realMoneyEnabled, false);
  assert.equal(op.policyInvariants.maxResolution, '1920x1080');
});
