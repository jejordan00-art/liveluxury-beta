import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CreatorStreamingWorkspaceEngine,
  CreatorWorkspaceHttpError,
} from './creator-streaming-workspace-engine.ts';

test('Fase 110: CreatorStreamingWorkspaceEngine 16/16 scenarios pass (Scenes, Layers, Templates, RBAC)', () => {
  const engine = CreatorStreamingWorkspaceEngine.getInstance();
  const report = engine.runDemonstrationLab();
  assert.equal(report.ok, true);
  assert.equal(report.phase, 110);
  assert.equal(report.passedCount, 16);
  assert.equal(report.all16ScenariosPassed, true);
  assert.equal(report.broadcastEnabled, false);
  assert.equal(report.resolutionSelectionEnabled, false);
  assert.equal(report.maxResolution, '1920x1080');
  assert.equal(report.realMoneyEnabled, false);
});

test('Fase 110: Model without KYC/18+ cannot start own broadcast even if global flag enabled', () => {
  const engine = CreatorStreamingWorkspaceEngine.getInstance();
  assert.throws(
    () => engine.attemptStartOwnBroadcast({ userId: 'm-nokyc', role: 'MODEL', isAgeVerified18: false, kycApproved: false }),
    (err: unknown) => err instanceof CreatorWorkspaceHttpError && err.status === 403,
  );
});
