/**
 * apps/api/src/streaming/streaming-engine.ts
 * Motor de generación de tokens efímeros LiveKit, control de permisos y salas - Fase 12.A
 */

import { createHmac } from 'node:crypto';
import type {
  JoinRoomResult,
  LiveKitTokenPayload,
  LiveRoomRecord,
  LiveStreamStatus,
  StreamingGrant,
} from './types.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

const DEFAULT_API_KEY = 'livekit-dev-key';
const DEFAULT_API_SECRET = 'livekit-dev-secret-key-32chars-min!!';
const DEFAULT_WS_URL = 'wss://livekit.local.internal';

export class StreamingEngine {
  private apiKey: string;
  private apiSecret: string;
  private wsUrl: string;
  private rooms: Map<string, LiveRoomRecord> = new Map();

  constructor(
    apiKey: string = DEFAULT_API_KEY,
    apiSecret: string = DEFAULT_API_SECRET,
    wsUrl: string = DEFAULT_WS_URL
  ) {
    if (process.env.NODE_ENV === 'production' && (apiKey === DEFAULT_API_KEY || apiSecret === DEFAULT_API_SECRET)) {
      throw new Error('SECURITY_ERROR: Production requires explicit LIVEKIT_API_KEY and LIVEKIT_API_SECRET.');
    }
    this.apiKey = apiKey;
    this.apiSecret = apiSecret;
    this.wsUrl = wsUrl;
    if (process.env.NODE_ENV !== 'production') {
      this.seedDefaultRooms();
    }
  }

  private seedDefaultRooms(): void {
    this.rooms.set('room-101', {
      roomId: 'room-101',
      creatorId: 'user-val',
      creatorDisplayName: 'Valentina Gómez',
      status: 'ACTIVE',
      startedAt: new Date().toISOString(),
    });
    this.rooms.set('room-102', {
      roomId: 'room-102',
      creatorId: 'user-sophia',
      creatorDisplayName: 'Sophia Restrepo',
      status: 'ACTIVE',
      startedAt: new Date().toISOString(),
    });
  }

  public getRoom(roomId: string): LiveRoomRecord | undefined {
    return this.rooms.get(roomId);
  }

  public listActiveRooms(): LiveRoomRecord[] {
    return Array.from(this.rooms.values()).filter((r) => r.status === 'ACTIVE' && !(r as any).isPrivate);
  }

  /**
   * Genera un token efímero firmado para unirse a una sala pública
   */
  public generateJoinToken(
    roomId: string,
    session: AuthSessionPayload,
    participantName?: string,
    ttlSeconds: number = 600 // 10 minutos
  ): { success: boolean; result?: JoinRoomResult; error?: string } {
    const room = this.rooms.get(roomId);
    if (!room) {
      return { success: false, error: 'Sala no encontrada' };
    }

    if (room.status === 'ENDED') {
      return { success: false, error: 'La transmisión ha finalizado' };
    }

    // Comprobación de rol y permisos: creador puede publicar, espectador solo suscribirse
    const isPublisher = session.role === 'MODEL' && session.userId === room.creatorId;

    if (isPublisher && session.kycStatus !== 'APPROVED') {
      return { success: false, error: 'Emisión bloqueada: KYC en revisión o no aprobado' };
    }

    const grant: StreamingGrant = {
      canPublish: isPublisher,
      canPublishData: true, // chat y eventos
      canSubscribe: true,
      roomName: roomId,
      participantIdentity: session.userId,
      participantName: participantName ?? (isPublisher ? room.creatorDisplayName : `Viewer-${session.userId.slice(-4)}`),
      record: false, // Política inviolable de no grabación automática
    };

    const now = Math.floor(Date.now() / 1000);
    const exp = now + ttlSeconds;

    const payload: LiveKitTokenPayload = {
      sub: session.userId,
      iss: this.apiKey,
      room: roomId,
      grant,
      iat: now,
      exp,
    };

    const token = this.signPayload(payload);

    return {
      success: true,
      result: {
        token,
        wsUrl: this.wsUrl,
        roomName: roomId,
        grant,
        status: room.status,
      },
    };
  }

  /**
   * Actualiza el estado de la sala (pausa de privacidad o fin de transmisión)
   */
  public updateRoomStatus(
    roomId: string,
    creatorUserId: string,
    newStatus: LiveStreamStatus
  ): { success: boolean; room?: LiveRoomRecord; error?: string } {
    const room = this.rooms.get(roomId);
    if (!room) {
      return { success: false, error: 'Sala no encontrada' };
    }

    if (room.creatorId !== creatorUserId) {
      return { success: false, error: 'Solo el creador titular puede alterar el estado de la sala' };
    }

    room.status = newStatus;
    if (newStatus === 'ENDED') {
      room.endedAt = new Date().toISOString();
    }

    return { success: true, room: { ...room } };
  }

  /**
   * Verifica la firma y vigencia de un token emitido
   */
  public verifyToken(token: string): { valid: boolean; payload?: LiveKitTokenPayload; error?: string } {
    if (!token || typeof token !== 'string') {
      return { valid: false, error: 'Token no provisto' };
    }

    const parts = token.split('.');
    if (parts.length !== 2) {
      return { valid: false, error: 'Token malformado' };
    }

    const [payloadB64, signature] = parts;
    if (!payloadB64 || !signature) {
      return { valid: false, error: 'Segmentos de token incompletos' };
    }

    const expectedSig = createHmac('sha256', this.apiSecret).update(payloadB64).digest('base64url');
    if (signature !== expectedSig) {
      return { valid: false, error: 'Firma de token inválida' };
    }

    try {
      const json = Buffer.from(payloadB64, 'base64url').toString('utf8');
      const payload: LiveKitTokenPayload = JSON.parse(json);

      const now = Math.floor(Date.now() / 1000);
      if (now > payload.exp) {
        return { valid: false, error: 'Token expirado' };
      }

      return { valid: true, payload };
    } catch {
      return { valid: false, error: 'Payload ilegible' };
    }
  }

  private signPayload(payload: LiveKitTokenPayload): string {
    const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signature = createHmac('sha256', this.apiSecret).update(payloadB64).digest('base64url');
    return `${payloadB64}.${signature}`;
  }
}
