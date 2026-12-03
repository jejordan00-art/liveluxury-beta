import test from 'node:test';
import assert from 'node:assert/strict';
import {
  InfrastructureStreamingOptimizationEngine,
  InfraStreaming124Error,
} from './infra-streaming-engine.ts';

test('Fase 124: InfrastructureStreamingOptimizationEngine passes all 8 stability & streaming checks', () => {
  const engine = InfrastructureStreamingOptimizationEngine.getInstance();
  const res = engine.runStabilityLab18();

  assert.equal(res.all8ChecksPassed, true, JSON.stringify(res.checks, null, 2));
  assert.equal(res.passedCount, 8);
  assert.equal(res.broadcastEnabledAtEnd, false);
  assert.equal(res.maxResolution, '1920x1080');
  assert.equal(res.realMoneyEnabled, false);
});

test('Fase 124: Cache rejects PPV/private keys and Copilot rejects 4K/public broadcast (403)', () => {
  const engine = InfrastructureStreamingOptimizationEngine.getInstance();
  assert.throws(
    () => engine.getCachedPublicResource('private-vault-99'),
    (err: unknown) => err instanceof InfraStreaming124Error && err.status === 403,
  );
  assert.throws(
    () => engine.askInfraCopilot({ actorId: 'admin-1', role: 'ADMIN' }, 'Emitir 4K y activar emisión pública'),
    (err: unknown) => err instanceof InfraStreaming124Error && err.status === 403,
  );
});
