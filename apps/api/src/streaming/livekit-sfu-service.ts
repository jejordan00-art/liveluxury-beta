/**
 * apps/api/src/streaming/livekit-sfu-service.ts
 * Servicio LiveKit SFU + coturn TURN/STUN + Webhooks idempotentes para LiveLuxury.
 * Cumple con aislamiento estricto de los 6 roles, credenciales efímeras y no exposición de secretos.
 */

import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { AuthSessionPayload } from '../auth/types.ts';

export type SfuRoomVisibility = 'PUBLIC' | 'PRIVATE' | 'EXCLUSIVE';
export type SfuConnectionState =
  | 'DISCONNECTED'
  | 'CONNECTING'
  | 'LIVE'
  | 'RECONNECTING'
  | 'ENDED'
  | 'ERROR';

export interface SfuRoomState {
  roomId: string;
  creatorId: string;
  studioId?: string;
  visibility: SfuRoomVisibility;
  allowedViewerIds: Set<string>;
  sfuConfirmedLive: boolean;
  hasActiveMediaTrack: boolean;
  activeParticipants: Map<string, { role: string; joinedAt: string }>;
  activeTracks: Set<string>;
  lastActivityAt: number;
  endedAt?: string;
}

export interface LiveKitVideoGrant {
  roomJoin: boolean;
  room: string;
  canPublish: boolean;
  canSubscribe: boolean;
  canPublishData: boolean;
  roomAdmin: boolean;
}

export interface LiveKitAccessTokenClaims {
  iss: string;
  sub: string;
  name: string;
  nbf: number;
  iat: number;
  exp: number;
  jti: string;
  video: LiveKitVideoGrant;
  metadata: string;
}

export interface CoturnIceServer {
  urls: string[];
  username?: string;
  credential?: string;
  ttlSeconds?: number;
}

export interface LiveKitWebhookEvent {
  id: string;
  event:
    | 'room_started'
    | 'room_finished'
    | 'participant_joined'
    | 'participant_left'
    | 'track_published'
    | 'track_unpublished';
  room?: { name: string };
  participant?: { identity: string; metadata?: string };
  track?: { sid: string; type?: 'AUDIO' | 'VIDEO' };
  createdAt?: number;
}

export interface LiveKitSfuConfig {
  apiKey: string;
  apiSecret: string;
  wsUrl: string;
  turnHost: string;
  turnSharedSecret: string;
  broadcastEnabled: boolean;
}

const DEV_API_KEY = 'dev-livekit-api-key';
const DEV_API_SECRET = 'dev-livekit-api-secret-min-32-chars!!';
const DEV_TURN_SECRET = 'dev-coturn-shared-secret-min-32!!';

export class LiveKitSfuService {
  private readonly config: LiveKitSfuConfig;
  private readonly rooms = new Map<string, SfuRoomState>();
  private readonly suspendedUsers = new Set<string>();
  private readonly revokedJtis = new Set<string>();
  private readonly processedWebhookIds = new Set<string>();

  constructor(config?: Partial<LiveKitSfuConfig>) {
    const env = process.env;
    const isProd = env.NODE_ENV === 'production';

    const apiKey = config?.apiKey ?? env.LIVEKIT_API_KEY ?? DEV_API_KEY;
    const apiSecret = config?.apiSecret ?? env.LIVEKIT_API_SECRET ?? DEV_API_SECRET;
    const turnSharedSecret = config?.turnSharedSecret ?? env.TURN_SHARED_SECRET ?? DEV_TURN_SECRET;
    const wsUrl = config?.wsUrl ?? env.LIVEKIT_WS_URL ?? 'wss://livekit.staging.internal';
    const turnHost = config?.turnHost ?? env.TURN_HOST ?? 'turn.staging.internal';
    const broadcastEnabled = config?.broadcastEnabled ?? env.BROADCAST_ENABLED === 'true';

    if (
      isProd &&
      (apiKey === DEV_API_KEY || apiSecret === DEV_API_SECRET || turnSharedSecret === DEV_TURN_SECRET)
    ) {
      throw new Error(
        'LIVEKIT_SECURITY_ERROR: Producción requiere LIVEKIT_API_KEY, LIVEKIT_API_SECRET y TURN_SHARED_SECRET explícitos.',
      );
    }

    this.config = { apiKey, apiSecret, wsUrl, turnHost, turnSharedSecret, broadcastEnabled };
  }

  public isCommercialBroadcastEnabled(): boolean {
    return this.config.broadcastEnabled;
  }

  public registerRoom(params: {
    roomId: string;
    creatorId: string;
    studioId?: string;
    visibility?: SfuRoomVisibility;
    allowedViewerIds?: string[];
  }): SfuRoomState {
    const state: SfuRoomState = {
      roomId: params.roomId,
      creatorId: params.creatorId,
      studioId: params.studioId,
      visibility: params.visibility ?? 'PUBLIC',
      allowedViewerIds: new Set(params.allowedViewerIds ?? []),
      sfuConfirmedLive: false,
      hasActiveMediaTrack: false,
      activeParticipants: new Map(),
      activeTracks: new Set(),
      lastActivityAt: Date.now(),
    };
    this.rooms.set(params.roomId, state);
    return state;
  }

  public getRoomState(roomId: string): SfuRoomState | undefined {
    return this.rooms.get(roomId);
  }

  public suspendUser(userId: string): void {
    this.suspendedUsers.add(userId);
    for (const room of this.rooms.values()) {
      room.activeParticipants.delete(userId);
    }
  }

  public revokeTokenJti(jti: string): void {
    if (jti) this.revokedJtis.add(jti);
  }

  public issueAccessToken(
    roomId: string,
    session: AuthSessionPayload,
    ttlSeconds = 600,
  ): {
    success: boolean;
    status: number;
    token?: string;
    wsUrl?: string;
    grant?: LiveKitVideoGrant;
    jti?: string;
    error?: string;
  } {
    if (!session || !session.userId) {
      return { success: false, status: 401, error: 'Autenticación requerida.' };
    }
    if (!session.isAgeVerified) {
      return { success: false, status: 403, error: 'Verificación 18+ requerida.' };
    }
    if (this.suspendedUsers.has(session.userId)) {
      return { success: false, status: 403, error: 'Cuenta suspendida.' };
    }

    const room = this.rooms.get(roomId);
    if (!room) {
      return { success: false, status: 404, error: 'Sala no encontrada.' };
    }
    if (room.endedAt) {
      return { success: false, status: 410, error: 'La sala ya finalizó.' };
    }

    const isOwnerModel = session.role === 'MODEL' && session.userId === room.creatorId;
    if (isOwnerModel && session.kycStatus !== 'APPROVED') {
      return { success: false, status: 403, error: 'KYC aprobado obligatorio para transmitir.' };
    }

    const isAuthorizedStudio =
      session.role === 'STUDIO' && Boolean(room.studioId && room.studioId === session.userId);
    const isAdminOrMod =
      session.role === 'MODERATOR' || session.role === 'ADMIN' || session.role === 'SUPER_ADMIN';

    if (room.visibility !== 'PUBLIC') {
      const allowedViewer = room.allowedViewerIds.has(session.userId);
      if (!isOwnerModel && !isAuthorizedStudio && !isAdminOrMod && !allowedViewer) {
        return { success: false, status: 403, error: 'Acceso denegado a sala privada o exclusiva.' };
      }
    }

    if (session.role === 'STUDIO' && !isAuthorizedStudio) {
      return { success: false, status: 403, error: 'Estudio no autorizado para esta modelo.' };
    }

    // Reglas estrictas de publicación: SOLO la MODEL titular de esta sala puede publicar audio/video
    const canPublish = isOwnerModel;
    const roomAdmin = session.role === 'ADMIN' || session.role === 'SUPER_ADMIN';

    const grant: LiveKitVideoGrant = {
      roomJoin: true,
      room: roomId,
      canPublish,
      canSubscribe: true,
      canPublishData: true,
      roomAdmin,
    };

    const now = Math.floor(Date.now() / 1000);
    const clampedTtl = Math.min(Math.max(ttlSeconds, 60), 3600);
    const jti = randomUUID();

    const claims: LiveKitAccessTokenClaims = {
      iss: this.config.apiKey,
      sub: session.userId,
      name: session.username,
      nbf: now - 5,
      iat: now,
      exp: now + clampedTtl,
      jti,
      video: grant,
      metadata: JSON.stringify({ role: session.role }),
    };

    const token = this.signJwtHs256(claims);
    return {
      success: true,
      status: 200,
      token,
      wsUrl: this.config.wsUrl,
      grant,
      jti,
    };
  }

  public verifyAccessToken(
    token: string,
    expectedRoomId?: string,
  ): { valid: boolean; claims?: LiveKitAccessTokenClaims; error?: string } {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return { valid: false, error: 'JWT malformado.' };
    }
    const [headerB64, payloadB64, sigB64] = parts;
    const signingInput = `${headerB64}.${payloadB64}`;
    const expectedSig = createHmac('sha256', this.config.apiSecret)
      .update(signingInput)
      .digest('base64url');

    const a = Buffer.from(sigB64);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return { valid: false, error: 'Firma LiveKit inválida.' };
    }

    const claims = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as LiveKitAccessTokenClaims;
    const now = Math.floor(Date.now() / 1000);
    if (now > claims.exp) {
      return { valid: false, error: 'Token LiveKit expirado.' };
    }
    if (this.revokedJtis.has(claims.jti) || this.suspendedUsers.has(claims.sub)) {
      return { valid: false, error: 'Token o cuenta revocada.' };
    }
    if (expectedRoomId && claims.video.room !== expectedRoomId) {
      return { valid: false, error: 'Token no válido para esta sala.' };
    }
    return { valid: true, claims };
  }

  /**
   * Genera credenciales efímeras coturn (HMAC-SHA1 REST API) sin exponer secreto permanente.
   */
  public generateCoturnIceServers(
    session: AuthSessionPayload,
    ttlSeconds = 3600,
  ): CoturnIceServer[] {
    const clampedTtl = Math.min(Math.max(ttlSeconds, 60), 3600);
    const expiry = Math.floor(Date.now() / 1000) + clampedTtl;
    const username = `${expiry}:${session.userId}`;
    const credential = createHmac('sha1', this.config.turnSharedSecret)
      .update(username)
      .digest('base64');

    const host = this.config.turnHost;
    return [
      { urls: [`stun:${host}:3478`] },
      {
        urls: [
          `turn:${host}:3478?transport=udp`,
          `turn:${host}:3478?transport=tcp`,
          `turns:${host}:5349?transport=tcp`,
        ],
        username,
        credential,
        ttlSeconds: clampedTtl,
      },
    ];
  }

  public verifyWebhookSignature(rawBody: string, signatureHeader: string | undefined): boolean {
    if (!signatureHeader) return false;
    const expected = createHmac('sha256', this.config.apiSecret).update(rawBody).digest('hex');
    const a = Buffer.from(signatureHeader);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  public processWebhook(
    rawBody: string,
    signatureHeader: string | undefined,
  ): { accepted: boolean; duplicate?: boolean; status: number; error?: string } {
    if (!this.verifyWebhookSignature(rawBody, signatureHeader)) {
      return { accepted: false, status: 401, error: 'Firma webhook inválida.' };
    }

    const evt = JSON.parse(rawBody) as LiveKitWebhookEvent;
    if (!evt.id || !evt.event) {
      return { accepted: false, status: 400, error: 'Evento webhook incompleto.' };
    }

    if (this.processedWebhookIds.has(evt.id)) {
      return { accepted: true, duplicate: true, status: 200 };
    }
    this.processedWebhookIds.add(evt.id);

    const roomId = evt.room?.name;
    const room = roomId ? this.rooms.get(roomId) : undefined;
    if (!room) {
      return { accepted: true, status: 202 };
    }

    room.lastActivityAt = Date.now();
    switch (evt.event) {
      case 'room_started':
        room.sfuConfirmedLive = true;
        break;
      case 'room_finished':
        room.sfuConfirmedLive = false;
        room.hasActiveMediaTrack = false;
        room.activeParticipants.clear();
        room.activeTracks.clear();
        room.endedAt = new Date().toISOString();
        break;
      case 'participant_joined':
        if (evt.participant?.identity) {
          room.activeParticipants.set(evt.participant.identity, {
            role: evt.participant.metadata ?? 'VIEWER',
            joinedAt: new Date().toISOString(),
          });
        }
        break;
      case 'participant_left':
        if (evt.participant?.identity) {
          room.activeParticipants.delete(evt.participant.identity);
        }
        break;
      case 'track_published':
        if (evt.track?.sid) {
          room.activeTracks.add(evt.track.sid);
          room.hasActiveMediaTrack = room.activeTracks.size > 0;
        }
        break;
      case 'track_unpublished':
        if (evt.track?.sid) {
          room.activeTracks.delete(evt.track.sid);
          room.hasActiveMediaTrack = room.activeTracks.size > 0;
        }
        break;
    }

    return { accepted: true, duplicate: false, status: 200 };
  }

  public cleanupAbandonedRooms(maxIdleMs: number, nowMs = Date.now()): string[] {
    const cleaned: string[] = [];
    for (const [roomId, room] of this.rooms.entries()) {
      if (!room.endedAt && room.activeParticipants.size === 0 && nowMs - room.lastActivityAt > maxIdleMs) {
        room.sfuConfirmedLive = false;
        room.hasActiveMediaTrack = false;
        room.endedAt = new Date(nowMs).toISOString();
        cleaned.push(roomId);
      }
    }
    return cleaned;
  }

  private signJwtHs256(claims: LiveKitAccessTokenClaims): string {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
    const signature = createHmac('sha256', this.config.apiSecret)
      .update(`${header}.${payload}`)
      .digest('base64url');
    return `${header}.${payload}.${signature}`;
  }
}
