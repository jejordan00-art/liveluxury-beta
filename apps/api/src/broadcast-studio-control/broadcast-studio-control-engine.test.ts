import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BroadcastStudioQualityControlEngine,
  BroadcastStudioHttpError,
} from './broadcast-studio-control-engine.ts';

test('Fase 109: BroadcastStudioQualityControlEngine 30/30 scenarios pass', () => {
  const engine = BroadcastStudioQualityControlEngine.getInstance();
  const report = engine.runDemonstrationLab();

  assert.equal(report.ok, true);
  assert.equal(report.phase, 109);
  assert.equal(report.version, '90.0');
  assert.equal(report.totalScenarios, 30);
  assert.equal(report.passedCount, 30);
  assert.equal(report.all30ScenariosPassed, true);
  assert.equal(report.broadcastEnabled, false);
  assert.equal(report.broadcastResolutionSelectionEnabled, false);
  assert.equal(report.maxResolution, '1920x1080');
  assert.equal(report.realMoneyEnabled, false);
  assert.equal(report.duplicatesStreamingOrObsEngine, false);
});

test('Fase 109: 4K resolution and unauthorized OBS key access are rejected', () => {
  const engine = BroadcastStudioQualityControlEngine.getInstance();
  assert.throws(
    () => engine.validateQualityProfile({ userId: 'm-1', role: 'MODEL' }, { width: 3840, height: 2160, fps: 60, videoBitrateKbps: 8000 }),
    (err: unknown) => err instanceof BroadcastStudioHttpError && err.status === 422,
  );
  assert.throws(
    () => engine.getObsKeyMetadata({ userId: 'viewer-x', role: 'VIEWER' }, 'model-valeria'),
    (err: unknown) => err instanceof BroadcastStudioHttpError && err.status === 403,
  );
});
