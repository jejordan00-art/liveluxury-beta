/**
 * apps/web/src/features/rooms/streaming-client.test.ts
 * Pruebas unitarias de integración para StreamingClient: conexión, reconexión y ciclo de vida WebRTC - Fase 12.C
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { StreamingClient } from './streaming-client.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

test('Fase 12.C - Integración frontend-backend: cliente de streaming WebRTC y reconexión', async (t) => {
  const client = new StreamingClient();

  const viewerSession: AuthSessionPayload = {
    userId: 'user-viewer-45',
    email: 'viewer45@platform.com',
    role: 'VIEWER',
    isAgeVerified: true,
    kycStatus: 'NOT_SUBMITTED',
    country: 'CO',
    issuedAt: Date.now(),
    expiresAt: Date.now() + 3600000,
  };

  const minorSession: AuthSessionPayload = {
    userId: 'user-minor-1',
    email: 'minor@platform.com',
    role: 'VIEWER',
    isAgeVerified: false,
    kycStatus: 'NOT_SUBMITTED',
    country: 'CO',
    issuedAt: Date.now(),
    expiresAt: Date.now() + 3600000,
  };

  await t.test('debe conectarse exitosamente a sala activa y pasar a estado CONNECTED', async () => {
    assert.equal(client.getConnectionState(), 'DISCONNECTED');

    const res = await client.connect('room-101', viewerSession, 'CarlosViewer');
    assert.equal(res.success, true);
    assert.equal(client.getConnectionState(), 'CONNECTED');
    assert.equal(client.getCurrentRoomId(), 'room-101');
    assert.equal(client.getCurrentRoomStatus(), 'ACTIVE');
  });

  await t.test('debe pasar a FAILED si el usuario no tiene la edad verificada', async () => {
    const res = await client.connect('room-101', minorSession);
    assert.equal(res.success, false);
    assert.equal(client.getConnectionState(), 'FAILED');
    if (!res.success) {
      assert.equal(res.error.code, 'AGE_VERIFICATION_REQUIRED');
    }
  });

  await t.test('debe soportar reconexión automática tras una caída de red', async () => {
    // Conectar inicialmente
    await client.connect('room-102', viewerSession);
    assert.equal(client.getConnectionState(), 'CONNECTED');

    // Simular caída transitoria
    const reconnected = await client.handleNetworkDrop(viewerSession);
    assert.equal(reconnected, true);
    assert.equal(client.getConnectionState(), 'CONNECTED');
  });

  await t.test('debe limpiar el estado en desconexión voluntaria', () => {
    client.disconnect();
    assert.equal(client.getConnectionState(), 'DISCONNECTED');
    assert.equal(client.getCurrentRoomId(), null);
  });
});
