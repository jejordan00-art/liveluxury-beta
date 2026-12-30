import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { LiveKitSfuService } from './livekit-sfu-service.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

function makeSession(
  userId: string,
  role: AuthSessionPayload['role'],
  kycStatus: AuthSessionPayload['kycStatus'] = 'APPROVED',
): AuthSessionPayload {
  const now = Math.floor(Date.now() / 1000);
  return {
    userId,
    email: `${userId}@example.com`,
    username: userId,
    role,
    isAgeVerified: true,
    country: 'CO',
    kycStatus,
    iat: now,
    exp: now + 3600,
  };
}

describe('PROMPT 16 - LiveKit SFU, coturn TURN y Webhooks Idempotentes', () => {
  it('aplica permisos diferenciados para los 6 roles y bloquea publicación ajena', () => {
    const sfu = new LiveKitSfuService();
    assert.equal(sfu.isCommercialBroadcastEnabled(), false);

    sfu.registerRoom({
      roomId: 'room-pub-1',
      creatorId: 'model_ana',
      studioId: 'studio_elite',
      visibility: 'PUBLIC',
    });

    const modelRes = sfu.issueAccessToken('room-pub-1', makeSession('model_ana', 'MODEL', 'APPROVED'));
    assert.equal(modelRes.status, 200);
    assert.equal(modelRes.grant?.canPublish, true);
    assert.equal(modelRes.grant?.roomAdmin, false);

    const otherModelRes = sfu.issueAccessToken('room-pub-1', makeSession('model_otra', 'MODEL', 'APPROVED'));
    assert.equal(otherModelRes.status, 200);
    assert.equal(otherModelRes.grant?.canPublish, false);

    const viewerRes = sfu.issueAccessToken('room-pub-1', makeSession('viewer_1', 'VIEWER', 'NOT_SUBMITTED'));
    assert.equal(viewerRes.grant?.canPublish, false);
    assert.equal(viewerRes.grant?.canSubscribe, true);

    const studioRes = sfu.issueAccessToken('room-pub-1', makeSession('studio_elite', 'STUDIO'));
    assert.equal(studioRes.status, 200);
    assert.equal(studioRes.grant?.canPublish, false);

    const modRes = sfu.issueAccessToken('room-pub-1', makeSession('mod_1', 'MODERATOR'));
    assert.equal(modRes.grant?.canPublish, false);

    const adminRes = sfu.issueAccessToken('room-pub-1', makeSession('admin_1', 'ADMIN'));
    assert.equal(adminRes.grant?.canPublish, false);
    assert.equal(adminRes.grant?.roomAdmin, true);

    const superRes = sfu.issueAccessToken('room-pub-1', makeSession('super_1', 'SUPER_ADMIN'));
    assert.equal(superRes.grant?.canPublish, false);
    assert.equal(superRes.grant?.roomAdmin, true);
  });

  it('protege salas privadas, revoca tokens al suspender cuenta y valida sala destino en JWT', () => {
    const sfu = new LiveKitSfuService();
    sfu.registerRoom({
      roomId: 'room-vip-9',
      creatorId: 'model_ana',
      studioId: 'studio_elite',
      visibility: 'PRIVATE',
      allowedViewerIds: ['viewer_vip'],
    });

    const denied = sfu.issueAccessToken('room-vip-9', makeSession('viewer_free', 'VIEWER'));
    assert.equal(denied.status, 403);

    const allowed = sfu.issueAccessToken('room-vip-9', makeSession('viewer_vip', 'VIEWER'));
    assert.equal(allowed.status, 200);
    assert.equal(sfu.verifyAccessToken(allowed.token!, 'room-vip-9').valid, true);
    assert.equal(sfu.verifyAccessToken(allowed.token!, 'room-other').valid, false);

    sfu.suspendUser('viewer_vip');
    assert.equal(sfu.verifyAccessToken(allowed.token!, 'room-vip-9').valid, false);
    assert.equal(sfu.issueAccessToken('room-vip-9', makeSession('viewer_vip', 'VIEWER')).status, 403);
  });

  it('genera credenciales efímeras coturn HMAC-SHA1 sin exponer secreto permanente', () => {
    const sfu = new LiveKitSfuService({ turnHost: 'turn.liveluxury.test', turnSharedSecret: 'secret-turn-key-123' });
    const servers = sfu.generateCoturnIceServers(makeSession('viewer_1', 'VIEWER'), 1800);

    assert.equal(servers.length, 2);
    assert.match(servers[0].urls[0], /^stun:turn\.liveluxury\.test:3478$/);
    assert.ok(servers[1].username?.endsWith(':viewer_1'));
    assert.ok(servers[1].credential);
    assert.ok(!JSON.stringify(servers).includes('secret-turn-key-123'));
  });

  it('verifica firma de webhooks LiveKit, sincroniza sala/pistas y evita duplicados', () => {
    const secret = 'webhook-secret-32-chars-minimum!!';
    const sfu = new LiveKitSfuService({ apiSecret: secret });
    sfu.registerRoom({ roomId: 'room-sync-1', creatorId: 'model_ana' });

    const sendSigned = (payload: object) => {
      const raw = JSON.stringify(payload);
      const sig = createHmac('sha256', secret).update(raw).digest('hex');
      return sfu.processWebhook(raw, sig);
    };

    assert.equal(sfu.processWebhook('{"id":"x","event":"room_started"}', 'bad-sig').status, 401);

    assert.equal(sendSigned({ id: 'evt-1', event: 'room_started', room: { name: 'room-sync-1' } }).duplicate, false);
    assert.equal(sendSigned({ id: 'evt-1', event: 'room_started', room: { name: 'room-sync-1' } }).duplicate, true);
    assert.equal(sfu.getRoomState('room-sync-1')?.sfuConfirmedLive, true);

    sendSigned({
      id: 'evt-2',
      event: 'participant_joined',
      room: { name: 'room-sync-1' },
      participant: { identity: 'viewer_1', metadata: 'VIEWER' },
    });
    sendSigned({
      id: 'evt-3',
      event: 'track_published',
      room: { name: 'room-sync-1' },
      track: { sid: 'trk_v1', type: 'VIDEO' },
    });
    assert.equal(sfu.getRoomState('room-sync-1')?.activeParticipants.size, 1);
    assert.equal(sfu.getRoomState('room-sync-1')?.hasActiveMediaTrack, true);

    sendSigned({ id: 'evt-4', event: 'room_finished', room: { name: 'room-sync-1' } });
    assert.equal(sfu.getRoomState('room-sync-1')?.sfuConfirmedLive, false);
    assert.equal(sfu.getRoomState('room-sync-1')?.activeParticipants.size, 0);
  });
});
