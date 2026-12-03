import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ContinuousQualitySelfHealingEngine,
  ContinuousQuality122Error,
} from './continuous-quality-engine.ts';

test('Fase 122: ContinuousQualitySelfHealingEngine passes all 8 controlled self-healing and regression checks', () => {
  const engine = ContinuousQualitySelfHealingEngine.getInstance();
  const res = engine.runSelfHealingLab15();

  assert.equal(res.all8ChecksPassed, true, JSON.stringify(res.cases, null, 2));
  assert.equal(res.passedCount, 8);
  assert.equal(res.broadcastEnabledAtEnd, false);
  assert.equal(res.maxResolution, '1920x1080');
  assert.equal(res.realMoneyEnabled, false);
});

test('Fase 122: AI agent cannot autonomously approve critical healing proposals (403)', () => {
  const engine = ContinuousQualitySelfHealingEngine.getInstance();
  const prop = engine.proposeHealing(
    { actorId: 'ai-healer', role: 'AI_AGENT' },
    { area: 'LEDGER', title: 'Ajuste crítico', targetFile: 'apps/api/src/main.ts', testsPassedInSandbox: true },
  );
  assert.throws(
    () => engine.applyOrApproveHealing({ actorId: 'ai-healer', role: 'AI_AGENT' }, prop.proposalId, 'APPROVE'),
    (err: unknown) => err instanceof ContinuousQuality122Error && err.status === 403,
  );
});
