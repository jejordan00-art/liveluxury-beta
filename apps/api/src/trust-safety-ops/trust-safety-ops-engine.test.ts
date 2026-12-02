import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TrustSafetyModerationCenterEngine,
  TrustSafetyOpsHttpError,
} from './trust-safety-ops-engine.ts';

test('Fase 107: TrustSafetyModerationCenterEngine 28/28 scenarios pass', () => {
  const engine = TrustSafetyModerationCenterEngine.getInstance();
  const report = engine.runDemonstrationLab();

  assert.equal(report.ok, true);
  assert.equal(report.phase, 107);
  assert.equal(report.version, '88.0');
  assert.equal(report.totalScenarios, 28);
  assert.equal(report.passedCount, 28);
  assert.equal(report.all28ScenariosPassed, true);
  assert.equal(report.broadcastEnabled, false);
  assert.equal(report.broadcastResolutionSelectionEnabled, false);
  assert.equal(report.maxResolution, '1920x1080');
  assert.equal(report.realMoneyEnabled, false);
  assert.equal(report.duplicatesTrustSafetyOrChat, false);
});

test('Fase 107: Case workflow rejects invalid transitions and unauthorized roles', () => {
  const engine = TrustSafetyModerationCenterEngine.getInstance();
  const created = engine.createCase(
    { userId: 'viewer-unit-1', role: 'VIEWER' },
    {
      targetUserId: 'viewer-bad-unit',
      targetRoomId: 'room-unit-1',
      targetStudioId: 'studio-unit-1',
      category: 'HARASSMENT',
      description: 'Prueba de transición inválida',
    },
  );

  assert.throws(
    () =>
      engine.transitionCase(
        { userId: 'viewer-unit-1', role: 'VIEWER' },
        created.id,
        { nextStatus: 'RESOLVED' },
      ),
    (err: unknown) => err instanceof TrustSafetyOpsHttpError && err.status === 403,
  );

  assert.throws(
    () =>
      engine.transitionCase(
        { userId: 'mod-unit-1', role: 'MODERATOR' },
        created.id,
        { nextStatus: 'APPEALED' },
      ),
    (err: unknown) => err instanceof TrustSafetyOpsHttpError && err.status === 409,
  );
});
