/**
 * apps/api/src/streaming/streaming-controller.test.ts
 * Pruebas unitarias para StreamingController: conexión a sala, tokens, permisos y ciclo de vida - Fase 12.B
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { StreamingController } from './streaming-controller.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

test('Fase 12.B - Controlador HTTP de streaming LiveKit: conexión y estado de sala', async (t) => {
  const controller = new StreamingController();

  const creatorSession: AuthSessionPayload = {
    userId: 'user-val',
    email: 'val@platform.com',
    role: 'MODEL',
    isAgeVerified: true,
    kycStatus: 'APPROVED',
    country: 'CO',
    issuedAt: Date.now(),
    expiresAt: Date.now() + 3600000,
  };

  const viewerSession: AuthSessionPayload = {
    userId: 'user-view-1',
    email: 'view@platform.com',
    role: 'VIEWER',
    isAgeVerified: true,
    kycStatus: 'NOT_SUBMITTED',
    country: 'CO',
    issuedAt: Date.now(),
    expiresAt: Date.now() + 3600000,
  };

  const minorSession: AuthSessionPayload = {
    userId: 'user-minor',
    email: 'minor@platform.com',
    role: 'VIEWER',
    isAgeVerified: false,
    kycStatus: 'NOT_SUBMITTED',
    country: 'CO',
    issuedAt: Date.now(),
    expiresAt: Date.now() + 3600000,
  };

  await t.test('handleJoinRoom debe exigir autenticación (401) y mayoría de edad (403)', () => {
    const noAuth = controller.handleJoinRoom('room-101', undefined);
    assert.equal(noAuth.status, 401);
    assert.equal(noAuth.body.success, false);

    const minor = controller.handleJoinRoom('room-101', minorSession);
    assert.equal(minor.status, 403);
    assert.equal(minor.body.success, false);
    if (!minor.body.success) {
      assert.equal(minor.body.error.code, 'AGE_VERIFICATION_REQUIRED');
    }
  });

  await t.test('handleJoinRoom debe emitir token con permisos diferenciados (publicación vs suscripción)', () => {
    // Creador titular: canPublish=true
    const creatorJoin = controller.handleJoinRoom('room-101', creatorSession);
    assert.equal(creatorJoin.status, 200);
    assert.equal(creatorJoin.body.success, true);
    if (creatorJoin.body.success) {
      assert.equal(creatorJoin.body.data.grant.canPublish, true);
      assert.equal(creatorJoin.body.data.grant.record, false);
      assert.ok(creatorJoin.body.data.token);
    }

    // Espectador: canPublish=false
    const viewerJoin = controller.handleJoinRoom('room-101', viewerSession, 'CarlosViewer');
    assert.equal(viewerJoin.status, 200);
    assert.equal(viewerJoin.body.success, true);
    if (viewerJoin.body.success) {
      assert.equal(viewerJoin.body.data.grant.canPublish, false);
      assert.equal(viewerJoin.body.data.grant.canSubscribe, true);
    }
  });

  await t.test('handleGetRoomStatus retorna 200 con estado o 404 si la sala no existe', () => {
    const ok = controller.handleGetRoomStatus('room-101');
    assert.equal(ok.status, 200);
    assert.equal(ok.body.success, true);
    if (ok.body.success) {
      assert.equal(ok.body.data.roomId, 'room-101');
      assert.equal(ok.body.data.status, 'ACTIVE');
    }

    const notFound = controller.handleGetRoomStatus('room-999');
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body.success, false);
  });

  await t.test('handleUpdateRoomStatus protege titularidad (403) y permite pausar o finalizar (200)', () => {
    // Espectador intentando modificar la sala: 403
    const forbidden = controller.handleUpdateRoomStatus('room-101', viewerSession, 'PAUSED_PRIVACY');
    assert.equal(forbidden.status, 403);

    // Creador titular pausando: 200
    const paused = controller.handleUpdateRoomStatus('room-101', creatorSession, 'PAUSED_PRIVACY');
    assert.equal(paused.status, 200);
    assert.equal(paused.body.success, true);
    if (paused.body.success) {
      assert.equal(paused.body.data.status, 'PAUSED_PRIVACY');
    }

    // Creador titular finalizando: 200
    const ended = controller.handleUpdateRoomStatus('room-101', creatorSession, 'ENDED');
    assert.equal(ended.status, 200);
    if (ended.body.success) {
      assert.equal(ended.body.data.status, 'ENDED');
    }

    // Intento de unirse a sala finalizada: 410 ROOM_ENDED
    const joinEnded = controller.handleJoinRoom('room-101', viewerSession);
    assert.equal(joinEnded.status, 410);
    if (!joinEnded.body.success) {
      assert.equal(joinEnded.body.error.code, 'ROOM_ENDED');
    }
  });
});
