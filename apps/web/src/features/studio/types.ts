/**
 * Tipos de datos para el Studio de Transmisión - Fase 7.A
 */

export type StudioState = 
  | 'PREPARING'
  | 'LIVE_PUBLIC'
  | 'PAUSED_PRIVACY'
  | 'IN_PRIVATE_SESSION'
  | 'DISCONNECTED'
  | 'ENDED';

export interface MediaDeviceDescriptor {
  deviceId: string;
  label: string;
  kind: 'videoinput' | 'audioinput';
}

export interface StreamHealthMetrics {
  bitrateKbps: number;
  fps: number;
  pingMs: number;
  packetLossPercent: number;
  quality: 'EXCELLENT' | 'FAIR' | 'POOR';
}

export interface IncomingPrivateRequest {
  requestId: string;
  viewerId: string;
  viewerName: string;
  ratePerMinute: number;
  viewerBalance: number;
  maxMinutesAvailable: number;
  requestedAt: string;
}

export interface StudioSessionSummary {
  durationSeconds: number;
  totalTipsCollected: number;
  totalPrivateMinutes: number;
  peakViewers: number;
}
