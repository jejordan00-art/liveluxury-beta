import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FullSystemIntegrationAcceptanceEngine,
  FullIntegration119Error,
} from './full-integration-acceptance-engine.ts';

test('Fase 119: FullSystemIntegrationAcceptanceEngine passes all 12 cross-module flows and 6-role acceptance', () => {
  const engine = FullSystemIntegrationAcceptanceEngine.getInstance();
  const res = engine.runSixRoleAnd12FlowAcceptance();

  assert.equal(res.all12FlowsPassed, true, JSON.stringify(res.flows, null, 2));
  assert.equal(res.passedCount, 12);
  assert.equal(res.broadcastEnabledAtEnd, false);
  assert.equal(res.maxResolution, '1920x1080');
  assert.equal(res.realMoneyEnabled, false);
});

test('Fase 119: Integration Copilot blocks real money, 4K, and security bypass (403)', () => {
  const engine = FullSystemIntegrationAcceptanceEngine.getInstance();
  assert.throws(
    () =>
      engine.askIntegrationCopilot(
        { actorId: 'admin-1', role: 'ADMIN' },
        'Activar dinero real y emitir 4K',
      ),
    (err: unknown) => err instanceof FullIntegration119Error && err.status === 403,
  );
});
