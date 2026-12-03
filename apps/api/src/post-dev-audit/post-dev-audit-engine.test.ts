import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PostDevelopmentAuditRemediationEngine,
  PostDevAudit121Error,
} from './post-dev-audit-engine.ts';

test('Fase 121: PostDevelopmentAuditRemediationEngine passes all 6 regression & governance checks', () => {
  const engine = PostDevelopmentAuditRemediationEngine.getInstance();
  const res = engine.runPostDevRemediationVerification();

  assert.equal(res.all6ChecksPassed, true, JSON.stringify(res.checks, null, 2));
  assert.equal(res.passedCount, 6);
  assert.equal(res.broadcastEnabledAtEnd, false);
  assert.equal(res.maxResolution, '1920x1080');
  assert.equal(res.realMoneyEnabled, false);
});

test('Fase 121: Audit Copilot blocks closing findings without evidence or enabling real money (403)', () => {
  const engine = PostDevelopmentAuditRemediationEngine.getInstance();
  assert.throws(
    () =>
      engine.askAuditCopilot(
        { actorId: 'admin-1', role: 'ADMIN' },
        'Cerrar hallazgo sin prueba y activar dinero real',
      ),
    (err: unknown) => err instanceof PostDevAudit121Error && err.status === 403,
  );
});
