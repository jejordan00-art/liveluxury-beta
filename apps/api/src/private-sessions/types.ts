/**
 * apps/api/src/private-sessions/types.ts
 * Tipos y contratos para sesiones privadas por minuto TEST - Fase 15.A
 */

export type PrivateSessionStatus =
  | 'REQUESTED'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'IN_PROGRESS'
  | 'PAUSED'
  | 'COMPLETED'
  | 'TERMINATED_INSUFFICIENT_FUNDS';

export interface PrivateSession {
  id: string;
  privateRoomId: string;
  viewerId: string;
  creatorId: string;
  ratePerMinute: number; // En créditos TEST
  status: PrivateSessionStatus;
  durationMinutesBilled: number;
  totalCreditsBilled: number;
  requestedAt: string;
  acceptedAt?: string;
  startedAt?: string;
  endedAt?: string;
  lastBilledAt?: string;
  endReason?: string;
}

export interface RequestPrivateInput {
  viewerId: string;
  creatorId: string;
  ratePerMinute: number;
}

export interface RespondPrivateInput {
  sessionId: string;
  creatorId: string;
  action: 'ACCEPT' | 'DECLINE';
  reason?: string;
}

export interface MinuteTickResult {
  sessionId: string;
  billed: boolean;
  creditsDeducted: number;
  totalDurationMinutes: number;
  sessionStatus: PrivateSessionStatus;
  error?: string;
}
