/**
 * apps/web/src/features/security-audit/security-audit-client.ts
 * Cliente frontend para panel de auditoría de seguridad, sanitización y diagnóstico QA - Fase 23.C
 */

import type {
  SecurityAuditController,
} from '../../../../api/src/security-audit/security-audit-controller.ts';
import type {
  ComprehensiveSecurityReport,
  ContentSanitizationResult,
  PerformanceBudgetAudit,
  PerformanceBudgetMetrics,
  RateLimitCheckResult,
  RateLimitConfig,
  SecurityHeaderAuditResult,
} from '../../../../api/src/security-audit/types.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

export interface SecurityAuditClientOptions {
  controller: SecurityAuditController;
  session?: AuthSessionPayload;
}

export type ViolationListener = (violation: string) => void;
export type ErrorListener = (error: string) => void;

export class SecurityAuditClient {
  private controller: SecurityAuditController;
  private session?: AuthSessionPayload;
  private violationListeners: Set<ViolationListener> = new Set();
  private errorListeners: Set<ErrorListener> = new Set();

  constructor(options: SecurityAuditClientOptions) {
    this.controller = options.controller;
    this.session = options.session;
  }

  public setSession(session: AuthSessionPayload | undefined): void {
    this.session = session;
  }

  public onViolation(listener: ViolationListener): () => void {
    this.violationListeners.add(listener);
    return () => this.violationListeners.delete(listener);
  }

  public onError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  private notifyViolation(violation: string): void {
    for (const listener of this.violationListeners) {
      listener(violation);
    }
  }

  private notifyError(message: string): void {
    for (const listener of this.errorListeners) {
      listener(message);
    }
  }

  /**
   * Sanitiza contenido ingresado por el usuario previo a su visualización o persistencia.
   */
  public async sanitizeUserInput(content: string): Promise<ContentSanitizationResult | null> {
    const res = this.controller.handleSanitizeContent(this.session, { content });
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    const data = res.body.data;
    if (data.hasThreat) {
      for (const t of data.threatTypes) {
        this.notifyViolation(`Amenaza detectada en contenido: ${t}`);
      }
    }
    return data;
  }

  /**
   * Obtiene el reporte integral de seguridad y QA consolidado (requiere rol ADMIN).
   */
  public async fetchSecurityReport(
    headers?: Record<string, string>,
    metrics?: PerformanceBudgetMetrics
  ): Promise<ComprehensiveSecurityReport | null> {
    const res = this.controller.handleGetSecurityReport(this.session, headers, metrics);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }

    const report = res.body.data;
    if (!report.headerSecurity.passed) {
      for (const missing of report.headerSecurity.missingHeaders) {
        this.notifyViolation(`Cabecera de seguridad ausente: ${missing}`);
      }
    }

    if (report.performanceBudget.overallStatus === 'DEGRADED') {
      for (const v of report.performanceBudget.violations) {
        this.notifyViolation(`Violación de rendimiento: ${v}`);
      }
    }

    return report;
  }

  /**
   * Audita un conjunto específico de cabeceras HTTP.
   */
  public async auditClientHeaders(
    headers: Record<string, string>
  ): Promise<SecurityHeaderAuditResult | null> {
    const res = this.controller.handleAuditHeaders(this.session, { headers });
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    return res.body.data;
  }

  /**
   * Audita métricas de rendimiento técnico frente a los presupuestos establecidos.
   */
  public async auditClientPerformance(
    metrics: PerformanceBudgetMetrics
  ): Promise<PerformanceBudgetAudit | null> {
    const res = this.controller.handleAuditPerformance(this.session, { metrics });
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    return res.body.data;
  }

  /**
   * Verifica la limitación de tasa para un endpoint específico.
   */
  public async checkEndpointRateLimit(
    endpoint: string,
    clientIp = '127.0.0.1',
    config?: RateLimitConfig
  ): Promise<RateLimitCheckResult | null> {
    const res = this.controller.handleCheckRateLimit({ endpoint, clientIp, config });
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return res.body.data || null;
    }
    return res.body.data;
  }

  /**
   * Renderiza el panel administrativo de seguridad y QA conforme a WCAG 2.2 AA.
   */
  public renderSecurityDashboardHtml(report: ComprehensiveSecurityReport): string {
    const isCompliant = report.complianceStatus === 'COMPLIANT';
    const isAttention = report.complianceStatus === 'NEEDS_ATTENTION';
    const statusBg = isCompliant ? '#065f46' : isAttention ? '#78350f' : '#7f1d1d';
    const statusText = isCompliant ? '#34d399' : isAttention ? '#fbbf24' : '#f87171';

    // Lista de recomendaciones o cabeceras faltantes
    let recommendationsHtml = '';
    if (report.headerSecurity.missingHeaders.length > 0) {
      const items = report.headerSecurity.missingHeaders
        .map(
          (h) => `
        <li role="listitem" style="margin-bottom:4px;color:#fca5a5;">
          ⚠️ <strong>${h}</strong>: Ausente o configuración incompleta.
        </li>
      `
        )
        .join('');

      recommendationsHtml = `
        <div style="margin-top:12px;background:#1e1e2d;border:1px solid #374151;border-radius:6px;padding:12px;">
          <h4 style="margin:0 0 8px;font-size:0.85rem;color:#fca5a5;">Cabeceras a corregir:</h4>
          <ul role="list" aria-label="Cabeceras faltantes" style="padding-left:18px;margin:0;font-size:0.8rem;">
            ${items}
          </ul>
        </div>
      `;
    }

    // Violaciones de rendimiento si existen
    let perfViolationsHtml = '';
    if (report.performanceBudget.violations.length > 0) {
      const vItems = report.performanceBudget.violations
        .map(
          (v) => `
        <li role="listitem" style="margin-bottom:4px;color:#fde047;">
          ⏱️ ${v}
        </li>
      `
        )
        .join('');

      perfViolationsHtml = `
        <div role="alert" style="margin-top:12px;background:#2d261e;border-left:4px solid #f59e0b;padding:10px 12px;border-radius:4px;">
          <h4 style="margin:0 0 6px;font-size:0.85rem;color:#fde047;">Desviaciones de Presupuesto Web / WebRTC:</h4>
          <ul role="list" aria-label="Violaciones de presupuesto" style="padding-left:18px;margin:0;font-size:0.8rem;">
            ${vItems}
          </ul>
        </div>
      `;
    }

    return `
      <section role="region" aria-label="Panel de diagnóstico de seguridad y rendimiento QA" class="security-dashboard-widget" style="background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:20px;max-width:760px;font-family:sans-serif;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;padding-bottom:12px;margin-bottom:16px;">
          <div>
            <h3 style="margin:0;font-size:1.2rem;color:#ffffff;">🛡️ Auditoría de Seguridad y Diagnóstico QA</h3>
            <span style="font-size:0.8rem;color:#94a3b8;">Última evaluación: ${new Date(report.timestamp).toLocaleTimeString()}</span>
          </div>
          <span role="status" aria-live="polite" style="background:${statusBg};color:${statusText};padding:4px 12px;border-radius:12px;font-size:0.85rem;font-weight:700;">
            ${report.complianceStatus}
          </span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(150px, 1fr));gap:12px;margin-bottom:16px;">
          <div style="background:#1e293b;padding:12px;border-radius:6px;border:1px solid #334155;">
            <div style="font-size:0.75rem;color:#94a3b8;">Puntuación de Cabeceras</div>
            <div role="status" style="font-size:1.4rem;font-weight:700;color:${report.headerSecurity.passed ? '#34d399' : '#f87171'};">
              ${report.headerSecurity.score}/100
            </div>
          </div>
          <div style="background:#1e293b;padding:12px;border-radius:6px;border:1px solid #334155;">
            <div style="font-size:0.75rem;color:#94a3b8;">Estado de Presupuestos</div>
            <div role="status" style="font-size:1.2rem;font-weight:700;color:${report.performanceBudget.overallStatus === 'OPTIMAL' ? '#38bdf8' : '#fbbf24'};">
              ${report.performanceBudget.overallStatus}
            </div>
          </div>
          <div style="background:#1e293b;padding:12px;border-radius:6px;border:1px solid #334155;">
            <div style="font-size:0.75rem;color:#94a3b8;">Latencia WebRTC</div>
            <div style="font-size:1.3rem;font-weight:700;color:#f1f5f9;">
              ${report.performanceBudget.webrtcLatencyMs} ms
            </div>
          </div>
          <div style="background:#1e293b;padding:12px;border-radius:6px;border:1px solid #334155;">
            <div style="font-size:0.75rem;color:#94a3b8;">Ataques de Tasa Bloqueados</div>
            <div style="font-size:1.3rem;font-weight:700;color:#eab308;">
              ${report.rateLimiterStatus.totalBlockedAttempts}
            </div>
          </div>
        </div>

        <div style="background:#1e293b;padding:12px;border-radius:6px;border:1px solid #334155;margin-bottom:14px;">
          <h4 style="margin:0 0 8px;font-size:0.85rem;color:#94a3b8;">Métricas Técnicas de Rendimiento (Web Vitals)</h4>
          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(120px, 1fr));gap:8px;font-size:0.85rem;">
            <div>TTFB: <strong>${report.performanceBudget.ttfbMs} ms</strong> (límite 200 ms)</div>
            <div>LCP: <strong>${report.performanceBudget.lcpMs} ms</strong> (límite 2500 ms)</div>
            <div>CLS: <strong>${report.performanceBudget.clsScore}</strong> (límite 0.05)</div>
          </div>
        </div>

        ${recommendationsHtml}
        ${perfViolationsHtml}
      </section>
    `;
  }
}
