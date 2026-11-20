/**
 * apps/api/src/streaming/types.ts
 * Contratos y tipos de datos para LiveKit / Streaming público WebRTC - Fase 12.A
 */

export interface StreamingGrant {
  canPublish: boolean;
  canPublishData: boolean;
  canSubscribe: boolean;
  roomName: string;
  participantIdentity: string;
  participantName: string;
  record: boolean; // Obligatoriamente false por política de no grabación
}

export interface LiveKitTokenPayload {
  sub: string;
  iss: string;
  room: string;
  grant: StreamingGrant;
  iat: number;
  exp: number;
}

export type LiveStreamStatus = 'ACTIVE' | 'PAUSED_PRIVACY' | 'ENDED';

export interface LiveRoomRecord {
  roomId: string;
  creatorId: string;
  creatorDisplayName: string;
  status: LiveStreamStatus;
  startedAt: string;
  endedAt?: string;
}

export interface JoinRoomResult {
  token: string;
  wsUrl: string;
  roomName: string;
  grant: StreamingGrant;
  status: LiveStreamStatus;
}
