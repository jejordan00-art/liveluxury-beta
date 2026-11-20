/**
 * apps/web/src/features/admin/ai-admin-client.ts
 * Cliente frontend de telemetría, monitoreo y control de emergencia del servicio de IA - Fase 18.C
 */

import type { AiController } from '../../../../api/src/ai/ai-controller.ts';
import type {
  AiClientExecutionResult,
  AiHealthResponse,
  AiMetricsResponse,
  AiTextInspectResponse,
} from '../../../../api/src/ai/types.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

export interface AiAdminClientOptions {
  controller: AiController;
  session?: AuthSessionPayload;
}

export type ErrorListener = (error: string) => void;

export class AiAdminClient {
  private controller: AiController;
  private session?: AuthSessionPayload;
  private errorListeners: Set<ErrorListener> = new Set();

  constructor(options: AiAdminClientOptions) {
    this.controller = options.controller;
    this.session = options.session;
  }

  public setSession(session: AuthSessionPayload | undefined): void {
    this.session = session;
  }

  public onError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  private notifyError(message: string): void {
    for (const listener of this.errorListeners) {
      listener(message);
    }
  }

  /**
   * Consulta el estado de salud del microservicio de IA.
   */
  public async fetchHealth(): Promise<AiHealthResponse | null> {
    const res = await this.controller.handleGetHealth(this.session);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    return res.body.data;
  }

  /**
   * Consulta métricas acumuladas de procesamiento de IA.
   */
  public async fetchMetrics(): Promise<AiMetricsResponse | null> {
    const res = await this.controller.handleGetMetrics(this.session);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    return res.body.data;
  }

  /**
   * Dispara o restaura manualmente el interruptor de emergencia (Circuit Breaker).
   */
  public async toggleCircuitBreaker(trip: boolean): Promise<{ circuitBreakerOpen: boolean; message: string } | null> {
    const res = await this.controller.handleToggleCircuitBreaker(this.session, trip);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    return res.body.data;
  }

  /**
   * Ejecuta una inspección asistida de texto con fallback automático.
   */
  public async inspectText(
    text: string,
    context: 'chat' | 'profile' | 'support' = 'chat',
  ): Promise<AiClientExecutionResult<AiTextInspectResponse> | null> {
    const res = await this.controller.handleInspectText(this.session, { text, context });
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    return res.body.data;
  }

  /**
   * Renderiza el panel de telemetría y control de emergencia de IA cumpliendo WCAG 2.2 AA.
   */
  public renderTelemetryWidgetHtml(health: AiHealthResponse, metrics?: AiMetricsResponse): string {
    const statusClass = health.status === 'healthy' ? 'status-healthy' : health.status === 'degraded' ? 'status-degraded' : 'status-down';
    const statusLabel = health.status === 'healthy' ? 'OPERATIVO' : health.status === 'degraded' ? 'DEGRADADO (FALLBACK)' : 'INACTIVO';

    const circuitLabel = health.circuitBreakerOpen ? 'CIRCUITO ABIERTO (EMERGENCIA)' : 'CIRCUITO ACTIVO (NORMAL)';
    const toggleButtonText = health.circuitBreakerOpen ? 'REANUDAR SERVICIO IA' : 'DESCONECTAR IA (KILL-SWITCH)';

    const metricsHtml = metrics
      ? `
        <div class="metrics-grid" role="list" aria-label="Métricas de procesamiento">
          <div class="metric-card" role="listitem">
            <span class="metric-label">Peticiones Totales:</span>
            <strong class="metric-value">${metrics.requestsTotal}</strong>
          </div>
          <div class="metric-card" role="listitem">
            <span class="metric-label">Errores Registrados:</span>
            <strong class="metric-value">${metrics.errorsTotal}</strong>
          </div>
          <div class="metric-card" role="listitem">
            <span class="metric-label">Disparos de Emergencia:</span>
            <strong class="metric-value">${metrics.circuitBreakerTrips}</strong>
          </div>
          <div class="metric-card" role="listitem">
            <span class="metric-label">Tiempo Activo:</span>
            <strong class="metric-value">${Math.round(metrics.uptimeSeconds)} s</strong>
          </div>
        </div>
      `.trim()
      : '<p class="text-muted">Métricas no disponibles.</p>';

    return `
      <section class="ai-telemetry-panel" role="region" aria-labelledby="ai-panel-title">
        <div class="ai-panel-header">
          <h2 id="ai-panel-title" class="ai-panel-title">Telemetría y Control del Microservicio de IA</h2>
          <div class="ai-status-badge ${statusClass}" role="status" aria-live="polite">
            <span class="badge-dot" aria-hidden="true"></span>
            <span>${statusLabel}</span>
          </div>
        </div>

        <div class="ai-panel-body">
          <div class="ai-version-info">
            <p>Versión: <strong>${health.version}</strong> | Estado del circuito: <strong class="${health.circuitBreakerOpen ? 'text-danger' : 'text-success'}">${circuitLabel}</strong></p>
          </div>

          ${metricsHtml}
        </div>

        <div class="ai-panel-actions">
          <button
            type="button"
            class="button ${health.circuitBreakerOpen ? 'button-success' : 'button-danger'}"
            data-action="toggle-ai-breaker"
            data-target-trip="${!health.circuitBreakerOpen}"
            aria-pressed="${health.circuitBreakerOpen}"
            aria-label="${toggleButtonText}"
          >
            ${toggleButtonText}
          </button>
        </div>
      </section>
    `.trim();
  }
}
