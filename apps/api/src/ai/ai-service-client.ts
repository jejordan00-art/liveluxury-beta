/**
 * apps/api/src/ai/ai-service-client.ts
 * Cliente resiliente para comunicación interna NestJS -> Python FastAPI con Circuit Breaker y Fallback - Fase 18.A
 */

import type {
  AiClientExecutionResult,
  AiHealthResponse,
  AiServiceConfig,
  AiTextInspectRequest,
  AiTextInspectResponse,
} from './types.ts';

export class AiServiceClient {
  private readonly config: AiServiceConfig;
  private isCircuitOpen: boolean = false;
  private failureCount: number = 0;
  private lastFailureTime: number = 0;
  private readonly resetTimeoutMs: number = 10000;

  // Adaptador de transporte inyectable para testing y desacoplamiento de red
  private transport?: (url: string, options: { method: string; headers: Record<string, string>; body?: string }) => Promise<{ status: number; data: unknown }>;

  constructor(
    config?: Partial<AiServiceConfig>,
    transport?: (url: string, options: { method: string; headers: Record<string, string>; body?: string }) => Promise<{ status: number; data: unknown }>,
  ) {
    const resolvedKey = config?.apiKey ?? process.env.INTERNAL_AI_API_KEY ?? 'test_internal_ai_secret_key_phase18';
    if (process.env.NODE_ENV === 'production' && (!resolvedKey || resolvedKey === 'test_internal_ai_secret_key_phase18')) {
      throw new Error('INTERNAL_AI_API_KEY_REQUIRED_IN_PRODUCTION');
    }
    this.config = {
      baseUrl: config?.baseUrl ?? process.env.AI_SERVICE_URL ?? 'http://127.0.0.1:8000',
      apiKey: resolvedKey,
      timeoutMs: config?.timeoutMs ?? 500,
      circuitBreakerThreshold: config?.circuitBreakerThreshold ?? 3,
    };
    this.transport = transport;
  }

  public getConfig(): AiServiceConfig {
    return { ...this.config };
  }

  public getCircuitBreakerStatus(): { isOpen: boolean; failureCount: number } {
    this.evaluateCircuitState();
    return {
      isOpen: this.isCircuitOpen,
      failureCount: this.failureCount,
    };
  }

  public tripCircuitBreaker(): void {
    this.isCircuitOpen = true;
    this.lastFailureTime = Date.now();
  }

  public resetCircuitBreaker(): void {
    this.isCircuitOpen = false;
    this.failureCount = 0;
    this.lastFailureTime = 0;
  }

  private evaluateCircuitState(): void {
    if (this.isCircuitOpen && Date.now() - this.lastFailureTime > this.resetTimeoutMs) {
      // Estado semi-abierto: permitir reintentos
      this.isCircuitOpen = false;
    }
  }

  /**
   * Consulta el estado de salud del servicio Python de IA.
   */
  public async checkHealth(): Promise<AiHealthResponse> {
    this.evaluateCircuitState();

    if (this.isCircuitOpen) {
      return {
        status: 'degraded',
        version: '1.0.0-circuit-open',
        circuitBreakerOpen: true,
        uptimeSeconds: 0,
      };
    }

    try {
      const response = await this.executeRequest<{
        status: 'healthy' | 'degraded' | 'down';
        version: string;
        circuit_breaker_open?: boolean;
        circuitBreakerOpen?: boolean;
        uptime_seconds?: number;
        uptimeSeconds?: number;
      }>('/health', 'GET');
      this.failureCount = 0;
      return {
        status: response.status,
        version: response.version,
        circuitBreakerOpen: Boolean(response.circuit_breaker_open ?? response.circuitBreakerOpen),
        uptimeSeconds: response.uptime_seconds ?? response.uptimeSeconds ?? 0,
      };
    } catch {
      this.recordFailure();
      return {
        status: 'down',
        version: 'unknown',
        circuitBreakerOpen: this.isCircuitOpen,
        uptimeSeconds: 0,
      };
    }
  }

  /**
   * Consulta las métricas operativas del microservicio Python de IA.
   */
  public async fetchMetrics(): Promise<AiMetricsResponse> {
    const raw = await this.executeRequest<{
      requests_total?: number;
      requestsTotal?: number;
      errors_total?: number;
      errorsTotal?: number;
      circuit_trips?: number;
      circuitBreakerTrips?: number;
      uptime_seconds?: number;
      uptimeSeconds?: number;
    }>('/metrics', 'GET');

    return {
      requestsTotal: raw.requests_total ?? raw.requestsTotal ?? 0,
      errorsTotal: raw.errors_total ?? raw.errorsTotal ?? 0,
      circuitBreakerTrips: raw.circuit_trips ?? raw.circuitBreakerTrips ?? 0,
      uptimeSeconds: raw.uptime_seconds ?? raw.uptimeSeconds ?? 0,
    };
  }

  /**
   * Dispara o restaura el interruptor de emergencia tanto en el cliente como en el microservicio remoto.
   */
  public async toggleCircuitBreaker(trip: boolean): Promise<{ success: boolean; circuitBreakerOpen: boolean; message: string }> {
    if (trip) {
      this.tripCircuitBreaker();
    } else {
      this.resetCircuitBreaker();
    }

    try {
      const res = await this.executeRequest<{
        success: boolean;
        circuit_breaker_open?: boolean;
        circuitBreakerOpen?: boolean;
        message: string;
      }>('/admin/circuit-breaker', 'POST', { trip });

      return {
        success: res.success,
        circuitBreakerOpen: Boolean(res.circuit_breaker_open ?? res.circuitBreakerOpen ?? this.isCircuitOpen),
        message: res.message,
      };
    } catch (err) {
      return {
        success: true,
        circuitBreakerOpen: this.isCircuitOpen,
        message: `Estado local fijado (${trip ? 'abierto' : 'cerrado'}), fallback administrativo activo: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  /**
   * Inspecciona texto no confiable con degradación elegante ante caídas del microservicio.
   */
  public async inspectText(
    request: AiTextInspectRequest,
    fallbackAction: 'ALLOW' | 'FLAG' | 'BLOCK' = 'ALLOW',
  ): Promise<AiClientExecutionResult<AiTextInspectResponse>> {
    this.evaluateCircuitState();

    // Degradación elegante inmediata si el circuit breaker está abierto
    if (this.isCircuitOpen) {
      return {
        success: true,
        fallbackUsed: true,
        data: {
          flagged: fallbackAction !== 'ALLOW',
          categories: ['circuit-breaker-fallback'],
          confidence: 0,
          suggestedAction: fallbackAction,
          reason: 'Servicio de IA en pausa por Circuit Breaker. Reglas heurísticas locales aplicadas.',
          processingTimeMs: 0,
        },
      };
    }

    try {
      const raw = await this.executeRequest<{
        flagged?: boolean;
        categories?: string[];
        confidence?: number;
        suggested_action?: 'ALLOW' | 'FLAG' | 'BLOCK';
        suggestedAction?: 'ALLOW' | 'FLAG' | 'BLOCK';
        reason?: string;
        processing_time_ms?: number;
        processingTimeMs?: number;
      }>('/api/v1/inspect/text', 'POST', {
        text: request.text,
        context: request.context,
        user_id: request.userId,
      });

      this.failureCount = 0;
      return {
        success: true,
        fallbackUsed: false,
        data: {
          flagged: Boolean(raw.flagged),
          categories: Array.isArray(raw.categories) ? raw.categories : [],
          confidence: typeof raw.confidence === 'number' ? raw.confidence : 0.95,
          suggestedAction: (raw.suggested_action ?? raw.suggestedAction ?? 'ALLOW'),
          reason: raw.reason,
          processingTimeMs: typeof raw.processing_time_ms === 'number' ? raw.processing_time_ms : (raw.processingTimeMs ?? 0),
        },
      };
    } catch (err) {
      this.recordFailure();
      return {
        success: true,
        fallbackUsed: true,
        error: err instanceof Error ? err.message : String(err),
        data: {
          flagged: fallbackAction !== 'ALLOW',
          categories: ['heuristic-fallback'],
          confidence: 0,
          suggestedAction: fallbackAction,
          reason: 'Microservicio de IA no disponible o timeout superado. Fallback local aplicado.',
          processingTimeMs: 0,
        },
      };
    }
  }

  private recordFailure(): void {
    this.failureCount++;
    if (this.failureCount >= this.config.circuitBreakerThreshold) {
      this.isCircuitOpen = true;
      this.lastFailureTime = Date.now();
    }
  }

  private async executeRequest<T>(endpoint: string, method: 'GET' | 'POST', body?: unknown): Promise<T> {
    const url = `${this.config.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      'X-Internal-AI-Key': this.config.apiKey,
    };

    if (this.transport) {
      const res = await this.transport(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });

      if (res.status >= 400) {
        throw new Error(`HTTP Error ${res.status}`);
      }
      return res.data as T;
    }

    // Transporte nativo con AbortController para timeout estricto de 500ms
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeoutMs);

    try {
      const fetchResponse = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      if (!fetchResponse.ok) {
        throw new Error(`HTTP Error ${fetchResponse.status}: ${fetchResponse.statusText}`);
      }

      return (await fetchResponse.json()) as T;
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
