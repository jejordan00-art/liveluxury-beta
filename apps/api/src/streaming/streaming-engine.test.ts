/**
 * apps/api/src/streaming/streaming-engine.test.ts
 * Pruebas unitarias para StreamingEngine: tokens efímeros LiveKit, permisos y no grabación - Fase 12.A
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { StreamingEngine } from './streaming-engine.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

test('Fase 12.A - Motor de streaming LiveKit: tokens efímeros y control de acceso', async (t) => {
  const engine = new StreamingEngine();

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
    userId: 'user-viewer-88',
    email: 'viewer@demo.com',
    role: 'VIEWER',
    isAgeVerified: true,
    kycStatus: 'NOT_SUBMITTED',
    country: 'CO',
    issuedAt: Date.now(),
    expiresAt: Date.now() + 3600000,
  };

  await t.test('debe otorgar permisos de publicación al creador titular con KYC aprobado y record=false', () => {
    const res = engine.generateJoinToken('room-101', creatorSession);
    assert.equal(res.success, true);
    assert.ok(res.result?.token);
    assert.equal(res.result?.grant.canPublish, true);
    assert.equal(res.result?.grant.canSubscribe, true);
    assert.equal(res.result?.grant.record, false); // Política estricta de no grabación

    // Verificar firma del token emitido
    const verification = engine.verifyToken(res.result!.token);
    assert.equal(verification.valid, true);
    assert.equal(verification.payload?.room, 'room-101');
    assert.equal(verification.payload?.sub, 'user-val');
  });

  await t.test('debe otorgar solo permisos de reproducción (canPublish=false) a espectadores', () => {
    const res = engine.generateJoinToken('room-101', viewerSession, 'CarlosViewer');
    assert.equal(res.success, true);
    assert.equal(res.result?.grant.canPublish, false);
    assert.equal(res.result?.grant.canSubscribe, true);
    assert.equal(res.result?.grant.participantName, 'CarlosViewer');
    assert.equal(res.result?.grant.record, false);
  });

  await t.test('debe permitir pausar la sala por cortina de privacidad y finalizar la sesión', () => {
    // Pausar
    const pauseRes = engine.updateRoomStatus('room-101', 'user-val', 'PAUSED_PRIVACY');
    assert.equal(pauseRes.success, true);
    assert.equal(pauseRes.room?.status, 'PAUSED_PRIVACY');

    // Finalizar
    const endRes = engine.updateRoomStatus('room-101', 'user-val', 'ENDED');
    assert.equal(endRes.success, true);
    assert.equal(endRes.room?.status, 'ENDED');
    assert.ok(endRes.room?.endedAt);

    // Intento de generar token en sala finalizada: rechazado
    const tokenAttempt = engine.generateJoinToken('room-101', viewerSession);
    assert.equal(tokenAttempt.success, false);
    assert.match(tokenAttempt.error ?? '', /finalizado/);
  });

  await t.test('debe rechazar tokens expirados o con firma alterada', () => {
    const validRes = engine.generateJoinToken('room-102', viewerSession);
    const token = validRes.result!.token;

    const tampered = `${token}x`;
    const tamperedCheck = engine.verifyToken(tampered);
    assert.equal(tamperedCheck.valid, false);
    assert.match(tamperedCheck.error ?? '', /Firma de token inválida/);

    // Token con expiración negativa
    const expiredRes = engine.generateJoinToken('room-102', viewerSession, undefined, -10);
    const expiredCheck = engine.verifyToken(expiredRes.result!.token);
    assert.equal(expiredCheck.valid, false);
    assert.match(expiredCheck.error ?? '', /Token expirado/);
  });
});
