import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CreatorSocialSubscriptionEngine,
  CreatorSocialHttpError,
} from './creator-social-engine.ts';

test('Fase 111: CreatorSocialSubscriptionEngine 12/12 scenarios pass', () => {
  const engine = CreatorSocialSubscriptionEngine.getInstance();
  const report = engine.runDemonstrationLab();
  assert.equal(report.ok, true);
  assert.equal(report.phase, 111);
  assert.equal(report.passedCount, 12);
  assert.equal(report.all12ScenariosPassed, true);
  assert.equal(report.broadcastEnabled, false);
  assert.equal(report.resolutionSelectionEnabled, false);
  assert.equal(report.maxResolution, '1920x1080');
  assert.equal(report.realMoneyEnabled, false);
});

test('Fase 111: Viewer under 18 cannot follow or subscribe (403)', () => {
  const engine = CreatorSocialSubscriptionEngine.getInstance();
  assert.throws(
    () => engine.followCreator({ userId: 'minor-1', role: 'VIEWER', isAgeVerified18: false }, 'model-valeria', true),
    (err: unknown) => err instanceof CreatorSocialHttpError && err.status === 403,
  );
});
