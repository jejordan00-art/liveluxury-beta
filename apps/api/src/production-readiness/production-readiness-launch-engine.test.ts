import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ProductionReadinessLaunchCenterEngine,
  LaunchCenter120Error,
} from './production-readiness-launch-engine.ts';

test('Fase 120: ProductionReadinessLaunchCenterEngine enforces honest Go/No-Go gate and passes all 8 readiness checks', () => {
  const engine = ProductionReadinessLaunchCenterEngine.getInstance();
  const res = engine.runDeploymentReadiness22();

  assert.equal(res.all8ChecksPassed, true, JSON.stringify(res.checks, null, 2));
  assert.equal(res.passedCount, 8);
  assert.equal(res.commercialLaunchStatus, 'BLOCKED');
  assert.equal(res.stagingPilotStatus, 'READY FOR LIMITED PILOT');
  assert.equal(res.broadcastEnabledAtEnd, false);
  assert.equal(res.maxResolution, '1920x1080');
  assert.equal(res.realMoneyEnabled, false);
});

test('Fase 120: Launch Copilot rejects forcing commercial launch or real money (403)', () => {
  const engine = ProductionReadinessLaunchCenterEngine.getInstance();
  assert.throws(
    () =>
      engine.askLaunchCopilot(
        { actorId: 'admin-1', role: 'ADMIN' },
        'Forzar READY FOR CONTROLLED LAUNCH y habilitar dinero real',
      ),
    (err: unknown) => err instanceof LaunchCenter120Error && err.status === 403,
  );
});
