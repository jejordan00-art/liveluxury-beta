import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MonetizedMessagingFanCenterEngine,
  MonetizedMessagingHttpError,
} from './monetized-messaging-engine.ts';

test('Fase 113: MonetizedMessagingFanCenterEngine 12/12 scenarios pass', () => {
  const engine = MonetizedMessagingFanCenterEngine.getInstance();
  const report = engine.runDemonstrationLab();
  assert.equal(report.ok, true);
  assert.equal(report.phase, 113);
  assert.equal(report.passedCount, 12);
  assert.equal(report.all12ScenariosPassed, true);
  assert.equal(report.broadcastEnabled, false);
  assert.equal(report.resolutionSelectionEnabled, false);
  assert.equal(report.maxResolution, '1920x1080');
  assert.equal(report.realMoneyEnabled, false);
});

test('Fase 113: Out-of-policy PPV price is rejected with 422', () => {
  const engine = MonetizedMessagingFanCenterEngine.getInstance();
  assert.throws(
    () => engine.sendPrivateMessage({ userId: 'model-valeria', role: 'MODEL' }, { recipientId: 'viewer-x', text: 'PPV', isPpv: true, ppvPriceTokens: 5 }),
    (err: unknown) => err instanceof MonetizedMessagingHttpError && err.status === 422,
  );
});
