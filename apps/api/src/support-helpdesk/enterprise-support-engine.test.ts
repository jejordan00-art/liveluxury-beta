import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EnterpriseSupportHelpdeskEngine,
  SupportHelpdesk117Error,
} from './enterprise-support-engine.ts';

test('Fase 117: EnterpriseSupportHelpdeskEngine executes all 20 lab scenarios and 6-role RBAC', () => {
  const engine = EnterpriseSupportHelpdeskEngine.getInstance();
  const demo = engine.runPracticalDemonstration117();

  assert.equal(demo.all20ScenariosPassed, true, JSON.stringify(demo.scenarios, null, 2));
  assert.equal(demo.passedCount, 20);
  assert.equal(demo.broadcastEnabledAtEnd, false);
  assert.equal(demo.maxResolution, '1920x1080');
});

test('Fase 117: End user cannot force CRITICAL priority and dangerous files are rejected', () => {
  const engine = EnterpriseSupportHelpdeskEngine.getInstance();
  const tkt = engine.createTicket(
    { actorId: 'viewer-prio', role: 'VIEWER' },
    {
      category: 'CUENTA',
      subject: 'Prueba de prioridad',
      description: 'Intento de forzar prioridad crítica.',
      suggestedPriority: 'CRITICAL',
    },
  );
  assert.equal(tkt.priority, 'HIGH');

  assert.throws(
    () =>
      engine.uploadAttachment(
        { actorId: 'viewer-prio', role: 'VIEWER' },
        tkt.ticketId,
        { filename: 'script.sh', mimeType: 'text/plain', contentPreview: 'rm -rf', sizeBytes: 64 },
      ),
    (err: unknown) => err instanceof SupportHelpdesk117Error && err.status === 422,
  );
});
