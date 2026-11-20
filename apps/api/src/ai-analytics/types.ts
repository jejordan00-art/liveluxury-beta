/**
 * apps/api/src/ai-analytics/types.ts
 * Contratos y tipos de datos para analítica agregada, alertas tempranas y recomendaciones IA.
 */

export interface StreamQualityMetrics {
  avgBitrateKbps: number;
  avgFps: number;
  packetLossPercent: number;
}

export interface StreamSessionMetric {
  sessionId: string;
  creatorId: string;
  durationSeconds: number;
  peakViewers: number;
  avgViewers: number;
  dropOffRate: number; // 0.0 a 1.0 (ej. 0.25 = 25% de abandono antes del promedio)
  totalTipsCredits: number;
  privateSessionsCount: number;
  privateMinutesCount: number;
  startedAt: string;
  endedAt: string;
  streamQuality: StreamQualityMetrics;
  tags: string[];
}

export type AnalyticsPeriod = '7d' | '30d' | 'all';

export interface TagPerformance {
  tag: string;
  count: number;
  avgEarnings: number;
}

export interface CreatorPerformanceSummary {
  creatorId: string;
  period: AnalyticsPeriod;
  totalStreams: number;
  totalStreamTimeMinutes: number;
  avgConcurrence: number;
  retentionRate: number; // Porcentaje promedio de permanencia (0-100%)
  totalEarningsCredits: number;
  topPerformingTags: TagPerformance[];
  optimalStreamingHours: number[]; // Horas recomendadas (0-23 formato 24h Colombia)
  qualityScore: number; // Puntuación de calidad de transmisión (0-100)
}

export type AlertType = 'BITRATE_DROP' | 'FPS_DROP' | 'HIGH_DROPOFF' | 'LOW_INTERACTION';
export type AlertSeverity = 'INFO' | 'WARNING' | 'ALERT';

export interface EarlyQualityAlert {
  id: string;
  creatorId: string;
  sessionId: string;
  type: AlertType;
  severity: AlertSeverity;
  message: string;
  suggestedAction: string;
  detectedAt: string;
}

export interface LiveTelemetryPayload {
  sessionId: string;
  creatorId: string;
  currentBitrateKbps: number;
  currentFps: number;
  packetLossPercent: number;
  currentViewers: number;
  previousViewers: number;
  minutesSinceLastChat: number;
}

export type RecommendationCategory = 'SCHEDULE' | 'CONTENT_TAGS' | 'ENGAGEMENT' | 'GOAL_SETTING';

export interface AiRecommendation {
  id: string;
  creatorId: string;
  category: RecommendationCategory;
  title: string;
  description: string;
  impactScore: number; // 1-10 estimación de impacto
  actionableAdvice: string;
  isDismissed: boolean;
  generatedAt: string;
}

export interface PlatformMacroAnalytics {
  totalActiveRooms: number;
  totalConcurrentViewers: number;
  averageRetentionMinutes: number;
  topPlatformTags: Array<{ tag: string; roomCount: number }>;
  systemQualityHealth: 'EXCELLENT' | 'GOOD' | 'DEGRADED';
  totalCompletedStreams: number;
  totalSimulatedVolumeCredits: number;
  timestamp: string;
}
