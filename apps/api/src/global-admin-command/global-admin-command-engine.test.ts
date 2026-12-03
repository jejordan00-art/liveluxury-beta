import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GlobalAdminCommandCenterEngine,
  GlobalAdminHttpError,
} from './global-admin-command-engine.ts';

test('Fase 115: GlobalAdminCommandCenterEngine 12/12 scenarios pass', () => {
  const engine = GlobalAdminCommandCenterEngine.getInstance();
  const report = engine.runDemonstrationLab();
  assert.equal(report.ok, true);
  assert.equal(report.phase, 115);
  assert.equal(report.passedCount, 12);
  assert.equal(report.all12ScenariosPassed, true);
  assert.equal(report.broadcastEnabled, false);
  assert.equal(report.resolutionSelectionEnabled, false);
  assert.equal(report.maxResolution, '1920x1080');
  assert.equal(report.realMoneyEnabled, false);
});

test('Fase 115: Non-admin role cannot read global audit trail (403)', () => {
  const engine = GlobalAdminCommandCenterEngine.getInstance();
  assert.throws(
    () => engine.listAuditTrail({ userId: 'v-1', role: 'VIEWER' }),
    (err: unknown) => err instanceof GlobalAdminHttpError && err.status === 403,
  );
});
