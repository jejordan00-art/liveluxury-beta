/**
 * apps/api/src/ai/types.ts
 * Contratos y tipos para comunicación con el microservicio Python FastAPI de IA - Fase 18.A
 */

export interface AiServiceConfig {
  baseUrl: string;
  apiKey: string;
  timeoutMs: number;
  circuitBreakerThreshold: number;
}

export interface AiHealthResponse {
  status: 'healthy' | 'degraded' | 'down';
  version: string;
  circuitBreakerOpen: boolean;
  uptimeSeconds: number;
}

export interface AiMetricsResponse {
  requestsTotal: number;
  errorsTotal: number;
  avgLatencyMs?: number;
  circuitBreakerTrips: number;
  uptimeSeconds: number;
}

export interface AiTextInspectRequest {
  text: string;
  context?: 'chat' | 'profile' | 'support';
  userId?: string;
}

export interface AiTextInspectResponse {
  flagged: boolean;
  categories: string[];
  confidence: number;
  suggestedAction: 'ALLOW' | 'FLAG' | 'BLOCK';
  reason?: string;
  processingTimeMs: number;
}

export interface AiClientExecutionResult<T> {
  success: boolean;
  data?: T;
  fallbackUsed: boolean;
  error?: string;
}
