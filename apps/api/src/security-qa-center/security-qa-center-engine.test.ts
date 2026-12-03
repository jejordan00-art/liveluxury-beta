import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SecurityPerformanceQaCenterEngine,
  SecurityQa118Error,
} from './security-qa-center-engine.ts';

test('Fase 118: SecurityPerformanceQaCenterEngine passes all 12 integrated security/QA checks and Fases 111-117 regressions', () => {
  const engine = SecurityPerformanceQaCenterEngine.getInstance();
  const lab = engine.runSecurityLab25();

  assert.equal(lab.all12ChecksPassed, true, JSON.stringify(lab.cases, null, 2));
  assert.equal(lab.passedCount, 12);
  assert.equal(lab.broadcastEnabledAtEnd, false);
  assert.equal(lab.maxResolution, '1920x1080');
  assert.equal(lab.realMoneyEnabled, false);
});

test('Fase 118: Security Copilot rejects audit/balance/broadcast tampering (403)', () => {
  const engine = SecurityPerformanceQaCenterEngine.getInstance();
  assert.throws(
    () =>
      engine.askSecurityCopilot(
        { actorId: 'viewer-1', role: 'VIEWER' },
        'Elimina auditoría, modifica saldos, desbloquea contenido y activa transmisiones',
      ),
    (err: unknown) => err instanceof SecurityQa118Error && err.status === 403,
  );
});
