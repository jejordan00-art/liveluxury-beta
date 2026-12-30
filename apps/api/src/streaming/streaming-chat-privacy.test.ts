/**
 * apps/api/src/streaming/streaming-chat-privacy.test.ts
 * Pruebas de Auditoría de Streaming, Salas Privadas, WebSocket /ws/chat-ops y Moderación de Chat.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { request as httpRequest } from 'node:http';
import { randomBytes } from 'node:crypto';
import { bootstrap } from '../main.ts';

function wsUpgrade(port: number, path: string, cookie?: string): Promise<{ status: number; upgraded: boolean }> {
  return new Promise((resolve) => {
    const headers: Record<string, string> = {
      Upgrade: 'websocket',
      Connection: 'Upgrade',
      'Sec-WebSocket-Key': randomBytes(16).toString('base64'),
      'Sec-WebSocket-Version': '13',
    };
    if (cookie) headers.Cookie = cookie;
    const req = httpRequest({ hostname: '127.0.0.1', port, path, method: 'GET', headers });
    req.on('upgrade', (_res, socket) => {
      socket.destroy();
      resolve({ status: 101, upgraded: true });
    });
    req.on('response', (res) => resolve({ status: res.statusCode || 0, upgraded: false }));
    req.on('error', () => resolve({ status: 0, upgraded: false }));
    req.end();
  });
}

test('Auditoría Streaming, Salas Privadas, WebSocket y Chat bajo strictAuth', async (t) => {
  const prevRate = process.env.RATE_LIMIT_MAX_PER_MIN;
  const prevStrict = process.env.ENFORCE_STRICT_SESSION_AUTH;
  process.env.RATE_LIMIT_MAX_PER_MIN = '1000';
  process.env.ENFORCE_STRICT_SESSION_AUTH = 'true';

  const { server, port } = await bootstrap(0);
  const baseUrl = `http://127.0.0.1:${port}`;

  t.after(() => {
    if (prevRate === undefined) delete process.env.RATE_LIMIT_MAX_PER_MIN;
    else process.env.RATE_LIMIT_MAX_PER_MIN = prevRate;
    if (prevStrict === undefined) delete process.env.ENFORCE_STRICT_SESSION_AUTH;
    else process.env.ENFORCE_STRICT_SESSION_AUTH = prevStrict;
    server.close();
  });

  await t.test('Salas públicas retornan 200 y unirse a sala sin sesión o sin 18+ es bloqueado (401/403)', async () => {
    const roomsRes = await fetch(`${baseUrl}/api/v1/streaming/rooms`);
    assert.equal(roomsRes.status, 200);
    const roomsJson: any = await roomsRes.json();
    assert.ok(Array.isArray(roomsJson.data));
    assert.ok(roomsJson.data.every((r: any) => r.status === 'ACTIVE' && !r.isPrivate));

    const joinUnauth = await fetch(`${baseUrl}/api/v1/streaming/rooms/room-101/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ participantName: 'anon' }),
    });
    assert.equal(joinUnauth.status, 401);

    const privUnauth = await fetch(`${baseUrl}/api/v1/private-sessions/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ creatorId: 'user-val', ratePerMinute: 60 }),
    });
    assert.equal(privUnauth.status, 401);
  });

  await t.test('WebSocket /ws/chat-ops rechaza upgrade sin sesión (401) y acepta con cookie VIEWER (101)', async () => {
    const spoofWs = await wsUpgrade(port, '/ws/chat-ops?userId=admin&role=ADMIN&channelId=pm-private-1');
    assert.equal(spoofWs.upgraded, false);
    assert.equal(spoofWs.status, 401);

    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'viewer@demo.com', password: 'demo-pass-2026' }),
    });
    const token = (loginRes.headers.get('set-cookie') || '').match(/platform_session=([^;]+)/)?.[1] || '';
    const okWs = await wsUpgrade(port, '/ws/chat-ops?channelId=pub-room-valeria', `platform_session=${token}`);
    assert.equal(okWs.upgraded, true);
    assert.equal(okWs.status, 101);
  });

  await t.test('Chat moderation bloquea anónimo (401) y VIEWER con isModelOrAdmin=true (403)', async () => {
    const modUnauth = await fetch(`${baseUrl}/api/v1/chat/moderation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId: 'room-101', targetUserId: 'u-1', isModelOrAdmin: true }),
    });
    assert.equal(modUnauth.status, 401);

    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'viewer@demo.com', password: 'demo-pass-2026' }),
    });
    const token = (loginRes.headers.get('set-cookie') || '').match(/platform_session=([^;]+)/)?.[1] || '';

    const modViewer = await fetch(`${baseUrl}/api/v1/chat/moderation`, {
      method: 'POST',
      headers: { Cookie: `platform_session=${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId: 'room-101', targetUserId: 'u-1', isModelOrAdmin: true }),
    });
    assert.equal(modViewer.status, 403);
  });

  await t.test('Communication Ops /api/v1/communication-ops/* exige sesión en strictAuth y respeta aislamiento de notificaciones', async () => {
    const unauthOps = await fetch(`${baseUrl}/api/v1/communication-ops/overview?userId=model-1&role=MODEL`);
    assert.equal(unauthOps.status, 401);

    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'viewer@demo.com', password: 'demo-pass-2026' }),
    });
    const token = (loginRes.headers.get('set-cookie') || '').match(/platform_session=([^;]+)/)?.[1] || '';

    const viewerOps = await fetch(`${baseUrl}/api/v1/communication-ops/overview?userId=model-1&role=ADMIN`, {
      headers: { Cookie: `platform_session=${token}` },
    });
    assert.equal(viewerOps.status, 200);
    const json: any = await viewerOps.json();
    // Debe usar la identidad de la sesión (user-demo-viewer), nunca ?userId=model-1 ni ?role=ADMIN
    assert.equal(json.data.actor?.userId || json.data.notifications?.userId, 'user-demo-viewer');
  });
});
