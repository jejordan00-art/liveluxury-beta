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
