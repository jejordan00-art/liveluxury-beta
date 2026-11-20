/**
 * apps/web/src/features/ai-analytics/ai-analytics-client.ts
 * Cliente frontend de analítica agregada, alertas tempranas de calidad y recomendaciones IA - Fase 21.C
 */

import type {
  AiAnalyticsController,
  TelemetryEvaluateInput,
} from '../../../../api/src/ai-analytics/ai-analytics-controller.ts';
import type {
  AiRecommendation,
  AnalyticsPeriod,
  CreatorPerformanceSummary,
  EarlyQualityAlert,
  PlatformMacroAnalytics,
} from '../../../../api/src/ai-analytics/types.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

export interface AiAnalyticsClientOptions {
  controller: AiAnalyticsController;
  session?: AuthSessionPayload;
}

export type AlertListener = (alert: EarlyQualityAlert) => void;
export type ErrorListener = (error: string) => void;

export class AiAnalyticsClient {
  private controller: AiAnalyticsController;
  private session?: AuthSessionPayload;
  private alertListeners: Set<AlertListener> = new Set();
  private errorListeners: Set<ErrorListener> = new Set();
  private activeAlerts: EarlyQualityAlert[] = [];
  private recommendations: AiRecommendation[] = [];
  private summary?: CreatorPerformanceSummary;

  constructor(options: AiAnalyticsClientOptions) {
    this.controller = options.controller;
    this.session = options.session;
  }

  public setSession(session: AuthSessionPayload | undefined): void {
    this.session = session;
  }

  public onAlert(listener: AlertListener): () => void {
    this.alertListeners.add(listener);
    return () => this.alertListeners.delete(listener);
  }

  public onError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  private notifyAlert(alert: EarlyQualityAlert): void {
    for (const listener of this.alertListeners) {
      listener(alert);
    }
  }

  private notifyError(message: string): void {
    for (const listener of this.errorListeners) {
      listener(message);
    }
  }

  /**
   * Consulta el resumen de rendimiento agregado para la creadora.
   */
  public async fetchCreatorSummary(
    period: AnalyticsPeriod = '30d'
  ): Promise<CreatorPerformanceSummary | null> {
    const res = this.controller.handleGetCreatorSummary(this.session, undefined, period);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    this.summary = res.body.data;
    return this.summary;
  }

  /**
   * Envía telemetría de emisión activa y evalúa alertas tempranas en vivo.
   */
  public async sendTelemetry(
    input: Omit<TelemetryEvaluateInput, 'creatorId'>
  ): Promise<EarlyQualityAlert[]> {
    const res = this.controller.handleEvaluateTelemetry(this.session, input);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return [];
    }

    const newAlerts = res.body.data;
    this.activeAlerts = newAlerts;
    for (const alert of newAlerts) {
      this.notifyAlert(alert);
    }
    return newAlerts;
  }

  /**
   * Obtiene la lista de recomendaciones inteligentes no invasivas.
   */
  public async fetchRecommendations(): Promise<AiRecommendation[]> {
    const res = this.controller.handleGetCreatorRecommendations(this.session);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return [];
    }
    this.recommendations = res.body.data;
    return this.recommendations;
  }

  /**
   * Descarta una recomendación para ocultarla permanentemente.
   */
  public async dismissRecommendation(recommendationId: string): Promise<boolean> {
    const res = this.controller.handleDismissRecommendation(this.session, { recommendationId });
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return false;
    }
    this.recommendations = this.recommendations.filter((r) => r.id !== recommendationId);
    return true;
  }

  /**
   * Obtiene la macro analítica de plataforma para administradores.
   */
  public async fetchPlatformMacro(
    activeRooms = 0,
    currentLiveViewers = 0
  ): Promise<PlatformMacroAnalytics | null> {
    const res = this.controller.handleGetPlatformMacroAnalytics(
      this.session,
      activeRooms,
      currentLiveViewers
    );
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    return res.body.data;
  }

  /**
   * Renderiza el widget de rendimiento y recomendaciones para el Creator Studio (WCAG 2.2 AA).
   */
  public renderCreatorAnalyticsWidgetHtml(
    summary: CreatorPerformanceSummary,
    recommendations: AiRecommendation[] = [],
    alerts: EarlyQualityAlert[] = []
  ): string {
    const optimalHours = summary.optimalStreamingHours.map((h) => `${h}:00`).join(', ');
    const tagsHtml =
      summary.topPerformingTags.length > 0
        ? summary.topPerformingTags
            .map(
              (t) =>
                `<span class="tag-badge" style="background:#2a2e39;color:#e5e7eb;padding:3px 8px;border-radius:12px;font-size:0.8rem;margin-right:4px;">#${t.tag} (${t.count})</span>`
            )
            .join('')
        : '<span style="color:#9ca3af;font-size:0.85rem;">Sin etiquetas suficientes</span>';

    // Banner de alertas tempranas de calidad en vivo
    let alertsHtml = '';
    if (alerts.length > 0) {
      const alertItems = alerts
        .map((a) => {
          const bg = a.severity === 'ALERT' ? '#7f1d1d' : a.severity === 'WARNING' ? '#78350f' : '#1e3a8a';
          const border = a.severity === 'ALERT' ? '#ef4444' : a.severity === 'WARNING' ? '#f59e0b' : '#3b82f6';
          return `
          <div role="alert" aria-live="assertive" class="early-alert-item" style="background:${bg};border-left:4px solid ${border};color:#f9fafb;padding:8px 12px;border-radius:4px;margin-bottom:6px;font-size:0.85rem;">
            <strong>[${a.severity}] ${a.message}</strong>
            <p style="margin:2px 0 0;color:#e5e7eb;font-size:0.8rem;">💡 ${a.suggestedAction}</p>
          </div>
        `;
        })
        .join('');

      alertsHtml = `
        <div class="quality-alerts-container" style="margin-bottom:16px;">
          <h4 style="margin:0 0 8px;font-size:0.9rem;color:#f87171;">⚠️ Alertas de calidad en vivo</h4>
          ${alertItems}
        </div>
      `;
    }

    // Lista de recomendaciones no invasivas
    let recsHtml = '';
    if (recommendations.length > 0) {
      const recItems = recommendations
        .map(
          (r) => `
        <li role="listitem" class="rec-item" style="background:#1f2937;border:1px solid #374151;border-radius:6px;padding:10px 12px;margin-bottom:8px;list-style:none;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-weight:600;font-size:0.9rem;color:#f3f4f6;">${r.title}</span>
            <span style="background:#3b82f6;color:#ffffff;font-size:0.75rem;padding:2px 6px;border-radius:10px;">Impacto ${r.impactScore}/10</span>
          </div>
          <p style="margin:4px 0;font-size:0.82rem;color:#d1d5db;">${r.description}</p>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
            <span style="font-size:0.8rem;color:#93c5fd;">👉 ${r.actionableAdvice}</span>
            <button 
              type="button" 
              class="dismiss-rec-btn" 
              data-rec-id="${r.id}" 
              aria-label="Descartar recomendación: ${r.title}" 
              style="background:transparent;border:1px solid #6b7280;color:#9ca3af;padding:2px 8px;border-radius:4px;font-size:0.75rem;cursor:pointer;">
              Descartar
            </button>
          </div>
        </li>
      `
        )
        .join('');

      recsHtml = `
        <div class="recommendations-section" style="margin-top:16px;">
          <h4 style="margin:0 0 8px;font-size:0.9rem;color:#93c5fd;">✨ Recomendaciones para tu canal</h4>
          <ul role="list" aria-label="Recomendaciones inteligentes" style="padding:0;margin:0;">
            ${recItems}
          </ul>
        </div>
      `;
    }

    return `
      <section role="region" aria-label="Rendimiento y recomendaciones del canal" class="creator-analytics-widget" style="background:#111827;color:#f9fafb;border:1px solid #374151;border-radius:8px;padding:16px;max-width:680px;font-family:sans-serif;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;border-bottom:1px solid #1f2937;padding-bottom:8px;">
          <h3 style="margin:0;font-size:1.1rem;color:#ffffff;">📊 Métricas de rendimiento (${summary.period})</h3>
          <span role="status" aria-label="Calidad de transmisión: ${summary.qualityScore} sobre 100" style="background:#065f46;color:#34d399;padding:3px 10px;border-radius:12px;font-size:0.8rem;font-weight:600;">
            Calidad: ${summary.qualityScore}/100
          </span>
        </div>

        ${alertsHtml}

        <div class="metrics-grid" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));gap:10px;margin-bottom:14px;">
          <div style="background:#1f2937;padding:10px;border-radius:6px;border:1px solid #374151;">
            <div style="font-size:0.75rem;color:#9ca3af;">Concurrencia media</div>
            <div role="status" aria-label="Concurrencia promedio" style="font-size:1.2rem;font-weight:700;color:#60a5fa;">${summary.avgConcurrence} viewers</div>
          </div>
          <div style="background:#1f2937;padding:10px;border-radius:6px;border:1px solid #374151;">
            <div style="font-size:0.75rem;color:#9ca3af;">Retención</div>
            <div role="status" aria-label="Tasa de retención" style="font-size:1.2rem;font-weight:700;color:#34d399;">${summary.retentionRate}%</div>
          </div>
          <div style="background:#1f2937;padding:10px;border-radius:6px;border:1px solid #374151;">
            <div style="font-size:0.75rem;color:#9ca3af;">Tiempo total en vivo</div>
            <div style="font-size:1.2rem;font-weight:700;color:#f3f4f6;">${summary.totalStreamTimeMinutes} min</div>
          </div>
          <div style="background:#1f2937;padding:10px;border-radius:6px;border:1px solid #374151;">
            <div style="font-size:0.75rem;color:#9ca3af;">Créditos TEST generados</div>
            <div style="font-size:1.2rem;font-weight:700;color:#fbbf24;">${summary.totalEarningsCredits}</div>
          </div>
        </div>

        <div style="background:#1f2937;padding:10px;border-radius:6px;border:1px solid #374151;margin-bottom:12px;">
          <div style="font-size:0.8rem;color:#9ca3af;margin-bottom:4px;">🕒 Horas con mayor afluencia (Colombia UTC-5):</div>
          <div style="font-weight:600;color:#e5e7eb;font-size:0.85rem;">${optimalHours}</div>
        </div>

        <div style="background:#1f2937;padding:10px;border-radius:6px;border:1px solid #374151;">
          <div style="font-size:0.8rem;color:#9ca3af;margin-bottom:6px;">🏷️ Etiquetas con mejor rendimiento:</div>
          <div>${tagsHtml}</div>
        </div>

        ${recsHtml}
      </section>
    `;
  }

  /**
   * Renderiza el panel macro de telemetría de plataforma para administradores (WCAG 2.2 AA).
   */
  public renderAdminMacroAnalyticsHtml(macro: PlatformMacroAnalytics): string {
    const healthColor =
      macro.systemQualityHealth === 'EXCELLENT'
        ? '#34d399'
        : macro.systemQualityHealth === 'GOOD'
          ? '#fbbf24'
          : '#f87171';

    const tagsRows =
      macro.topPlatformTags.length > 0
        ? macro.topPlatformTags
            .map(
              (t, i) => `
          <tr>
            <th scope="row" style="padding:6px 10px;border-bottom:1px solid #374151;text-align:left;">#${t.tag}</th>
            <td style="padding:6px 10px;border-bottom:1px solid #374151;text-align:right;">${t.roomCount} salas</td>
          </tr>
        `
            )
            .join('')
        : `<tr><td colspan="2" style="padding:10px;text-align:center;color:#9ca3af;">Sin datos agregados</td></tr>`;

    return `
      <section role="region" aria-label="Macro analítica global de la plataforma" class="admin-macro-analytics" style="background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:20px;max-width:760px;font-family:sans-serif;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;border-bottom:1px solid #1e293b;padding-bottom:10px;">
          <div>
            <h3 style="margin:0;font-size:1.2rem;color:#ffffff;">🌐 Telemetría Macro de Plataforma</h3>
            <span style="font-size:0.8rem;color:#94a3b8;">Datos 100% agregados · Cero PII garantizado</span>
          </div>
          <span role="status" aria-live="polite" style="background:#1e293b;border:1px solid ${healthColor};color:${healthColor};padding:4px 12px;border-radius:12px;font-size:0.8rem;font-weight:700;">
            Salud: ${macro.systemQualityHealth}
          </span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(150px, 1fr));gap:12px;margin-bottom:18px;">
          <div style="background:#1e293b;padding:12px;border-radius:6px;border:1px solid #334155;">
            <div style="font-size:0.75rem;color:#94a3b8;">Salas activas</div>
            <div role="status" style="font-size:1.3rem;font-weight:700;color:#38bdf8;">${macro.totalActiveRooms}</div>
          </div>
          <div style="background:#1e293b;padding:12px;border-radius:6px;border:1px solid #334155;">
            <div style="font-size:0.75rem;color:#94a3b8;">Espectadores concurrentes</div>
            <div role="status" style="font-size:1.3rem;font-weight:700;color:#a855f7;">${macro.totalConcurrentViewers}</div>
          </div>
          <div style="background:#1e293b;padding:12px;border-radius:6px;border:1px solid #334155;">
            <div style="font-size:0.75rem;color:#94a3b8;">Transmisiones completadas</div>
            <div style="font-size:1.3rem;font-weight:700;color:#f1f5f9;">${macro.totalCompletedStreams}</div>
          </div>
          <div style="background:#1e293b;padding:12px;border-radius:6px;border:1px solid #334155;">
            <div style="font-size:0.75rem;color:#94a3b8;">Volumen simulado TEST</div>
            <div style="font-size:1.3rem;font-weight:700;color:#eab308;">${macro.totalSimulatedVolumeCredits} cr</div>
          </div>
        </div>

        <div style="background:#1e293b;padding:12px;border-radius:6px;border:1px solid #334155;">
          <h4 style="margin:0 0 10px;font-size:0.9rem;color:#94a3b8;">Top Etiquetas Más Populares</h4>
          <table role="table" style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="color:#64748b;border-bottom:1px solid #334155;">
                <th scope="col" style="padding:6px 10px;text-align:left;">Etiqueta</th>
                <th scope="col" style="padding:6px 10px;text-align:right;">Salas activas</th>
              </tr>
            </thead>
            <tbody>
              ${tagsRows}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }
}
