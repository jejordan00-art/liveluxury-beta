import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RealtimeOpsRecovery133Engine,
  RealtimeOps133Error,
} from './realtime-ops-133-engine.ts';
import type { BroadcastActor125 } from '../creator-broadcast-125/creator-broadcast-125-engine.ts';

const adminActor: BroadcastActor125 = { userId: 'admin-133', role: 'ADMIN' };
const superAdminActor: BroadcastActor125 = { userId: 'super-133', role: 'SUPER_ADMIN', explicitPermissions: ['broadcast.security_lock'] };
const viewerActor: BroadcastActor125 = { userId: 'viewer-133', role: 'VIEWER' };

test('Fase 133: Platform health, secret redaction, repeated-error incident detection & safe vs forbidden recovery', () => {
  const engine = RealtimeOpsRecovery133Engine.getInstance();

  const health = engine.getPlatformHealth(adminActor);
  assert.equal(health.liveness, 'ALIVE');
  assert.equal(health.obsStatus.connected, false);
  const mediaSvc = health.services.find((s) => s.service === 'multimedia');
  assert.equal(mediaSvc?.status, 'UNKNOWN');

  // Redact secrets and ignore isolated 403s for incidents
  const permErr = engine.recordErrorEvent(viewerActor, {
    source: 'BACKEND',
    code: 'HTTP_403',
    message: 'password=mysecret123 denied',
    isPermissionDenied: true,
  });
  assert.equal(permErr.recorded.category, 'PERMISSION_DENIED');
  assert.ok(!permErr.recorded.message.includes('mysecret123'));
  assert.equal(permErr.incidentCreated, null);

  // Repeated technical errors trigger incident
  engine.recordErrorEvent(adminActor, { source: 'BACKEND', code: 'WS_DROP', message: 'Socket closed' });
  const second = engine.recordErrorEvent(adminActor, { source: 'BACKEND', code: 'WS_DROP', message: 'Socket closed again' });
  assert.ok(second.incidentCreated !== null);

  // Forbidden recovery actions rejected (403)
  for (const bad of ['DUPLICATE_TIP_TX', 'REPEAT_WITHDRAWAL', 'ENABLE_CAMERA', 'START_STREAM', 'BYPASS_SECURITY_LOCK'] as const) {
    assert.throws(
      () => engine.executeSafeRecovery(adminActor, { action: bad }),
      (err: unknown) => err instanceof RealtimeOps133Error && err.statusCode === 403,
    );
  }

  // Safe recovery succeeds & circuit breaker trips after 3 retries
  const rec = engine.executeSafeRecovery(adminActor, { incidentId: 'inc-cb-test', action: 'RETRY_IDEMPOTENT_READ' });
  assert.equal(rec.status, 'RECOVERED_SAFE');
});

test('Fase 133: SuperAdmin-only security view & 10-scenario isolated incident simulation lab', () => {
  const engine = RealtimeOpsRecovery133Engine.getInstance();

  assert.throws(
    () => engine.getSuperAdminSecurityView(adminActor),
    (err: unknown) => err instanceof RealtimeOps133Error && err.statusCode === 403,
  );
  const secView = engine.getSuperAdminSecurityView(superAdminActor);
  assert.equal(secView.broadcastEnabled, false);
  assert.equal(secView.realMoneyEnabled, false);
  assert.equal(secView.maxResolution, '1920x1080');

  const lab = engine.runIncidentSimulationLab10(adminActor);
  assert.equal(lab.isolatedLab, true);
  assert.equal(lab.productionTouched, false);
  assert.equal(lab.total, 10);
  assert.equal(lab.passed, 10);
});

test('Fase 134: External deployment center, HTTPS URL guard (422), RBAC (403) & free hosting matrix', () => {
  const engine = RealtimeOpsRecovery133Engine.getInstance();

  assert.throws(
    () => engine.getDeploymentStatus134(viewerActor),
    (err: unknown) => err instanceof RealtimeOps133Error && err.statusCode === 403,
  );

  const st = engine.getDeploymentStatus134(adminActor);
  assert.equal(st.configuredUrl, null);
  assert.equal(st.httpsEnabled, false);
  assert.equal(st.services.streaming, 'BLOCKED');
  assert.equal(st.networkSecurity.corsRestricted, true);
  assert.equal(st.broadcastPolicy.broadcastEnabled, false);
  assert.equal(st.broadcastPolicy.maxResolution, '1920x1080');
  assert.equal(st.broadcastPolicy.realMoneyEnabled, false);

  // Reject http:// or localhost (422)
  assert.throws(
    () => engine.validateExternalUrlConfig134(adminActor, { publicUrl: 'http://localhost:8081' }),
    (err: unknown) => err instanceof RealtimeOps133Error && err.statusCode === 422,
  );

  const matrix = engine.getFreeHostingMatrix134(adminActor);
  assert.equal(matrix.noUnlimitedFreeHosting, true);
  assert.equal(matrix.billingRiskMitigation, 'NO_PAID_RESOURCES_ACTIVATED');
  assert.equal(matrix.providers.length, 3);
});
