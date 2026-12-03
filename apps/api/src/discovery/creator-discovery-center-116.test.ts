import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CreatorDiscoveryCenter116Engine,
  DiscoveryCenter116Error,
} from './creator-discovery-center-116.ts';

test('Fase 116: CreatorDiscoveryCenter116Engine executes all 18 lab scenarios and enforces 6-role RBAC', () => {
  const engine = CreatorDiscoveryCenter116Engine.getInstance();
  const demo = engine.runPracticalDemonstration116();

  assert.equal(demo.all18ScenariosPassed, true, JSON.stringify(demo.scenarios, null, 2));
  assert.equal(demo.passedCount, 18);
  assert.equal(demo.broadcastEnabledAtEnd, false);
  assert.equal(demo.maxResolution, '1920x1080');
});

test('Fase 116: Private favorites, moderation queue, and tag validation enforce security boundaries', () => {
  const engine = CreatorDiscoveryCenter116Engine.getInstance();

  assert.throws(
    () => engine.listFavorites({ actorId: 'viewer-2', role: 'VIEWER' }, 'viewer-1'),
    (err: unknown) => err instanceof DiscoveryCenter116Error && err.status === 403,
  );

  assert.throws(
    () => engine.updateCreatorTags116({ actorId: 'creator_valentina', role: 'MODEL' }, 'creator_valentina', ['illegal']),
    (err: unknown) => err instanceof DiscoveryCenter116Error && err.status === 422,
  );

  const modQueue = engine.getModerationQueue({ actorId: 'mod-1', role: 'MODERATOR' });
  assert.ok(modQueue.length >= 1);
});
