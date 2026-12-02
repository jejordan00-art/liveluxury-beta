import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RealtimeChatCommunicationEngine,
  CommunicationOpsHttpError,
} from './communication-ops-engine.ts';

test('Fase 108: RealtimeChatCommunicationEngine 32/32 scenarios pass', () => {
  const engine = RealtimeChatCommunicationEngine.getInstance();
  const report = engine.runDemonstrationLab();

  assert.equal(report.ok, true);
  assert.equal(report.phase, 108);
  assert.equal(report.version, '89.0');
  assert.equal(report.totalScenarios, 32);
  assert.equal(report.passedCount, 32);
  assert.equal(report.all32ScenariosPassed, true);
  assert.equal(report.broadcastEnabled, false);
  assert.equal(report.broadcastResolutionSelectionEnabled, false);
  assert.equal(report.maxResolution, '1920x1080');
  assert.equal(report.realMoneyEnabled, false);
  assert.equal(report.duplicatesChatEngine, false);
});

test('Fase 108: Unsafe executable links are rejected with 422', () => {
  const engine = RealtimeChatCommunicationEngine.getInstance();
  const ch = engine.openOrGetChannel({ userId: 'viewer-link-test', role: 'VIEWER' }, { kind: 'PUBLIC_ROOM', roomId: 'room-valeria' });
  assert.throws(
    () =>
      engine.sendMessage(
        { userId: 'viewer-link-test', role: 'VIEWER' },
        { channelId: ch.channelId, content: 'descarga https://evil.test/payload.exe' },
      ),
    (err: unknown) => err instanceof CommunicationOpsHttpError && err.status === 422,
  );
});
