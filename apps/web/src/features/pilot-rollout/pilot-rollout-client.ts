/**
 * apps/web/src/features/pilot-rollout/pilot-rollout-client.ts
 * Cliente frontend para piloto controlado, compuertas de salud y canary rollout - Fase 24.C
 */

import type {
  EligibilityCheckInput,
  PilotRolloutController,
} from '../../../../api/src/pilot-rollout/pilot-rollout-controller.ts';
import type {
  PilotHealthMetricsInput,
  PilotStatusSummary,
  RolloutFeatureFlag,
  UserPilotEligibility,
} from '../../../../api/src/pilot-rollout/types.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

export interface PilotRolloutClientOptions {
  controller: PilotRolloutController;
  session?: AuthSessionPayload;
}

export type RollbackListener = (reason: string) => void;
export type EligibilityListener = (eligibility: UserPilotEligibility) => void;
export type ErrorListener = (error: string) => void;

export class PilotRolloutClient {
  private controller: PilotRolloutController;
  private session?: AuthSessionPayload;
  private rollbackListeners: Set<RollbackListener> = new Set();
  private eligibilityListeners: Set<EligibilityListener> = new Set();
  private errorListeners: Set<ErrorListener> = new Set();

  constructor(options: PilotRolloutClientOptions) {
    this.controller = options.controller;
    this.session = options.session;
  }

  public setSession(session: AuthSessionPayload | undefined): void {
    this.session = session;
  }

  public onRollback(listener: RollbackListener): () => void {
    this.rollbackListeners.add(listener);
    return () => this.rollbackListeners.delete(listener);
  }

  public onEligibilityChanged(listener: EligibilityListener): () => void {
    this.eligibilityListeners.add(listener);
    return () => this.eligibilityListeners.delete(listener);
  }

  public onError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  private notifyRollback(reason: string): void {
    for (const listener of this.rollbackListeners) {
      listener(reason);
    }
  }

  private notifyEligibility(eligibility: UserPilotEligibility): void {
    for (const listener of this.eligibilityListeners) {
      listener(eligibility);
    }
  }

  private notifyError(message: string): void {
    for (const listener of this.errorListeners) {
      listener(message);
    }
  }

  /**
   * Consulta la elegibilidad del usuario para el piloto controlado.
   */
  public async checkEligibility(input: EligibilityCheckInput = {}): Promise<UserPilotEligibility | null> {
    const res = this.controller.handleCheckEligibility(this.session, input);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    const data = res.body.data;
    this.notifyEligibility(data);
    return data;
  }

  /**
   * Obtiene el resumen consolidado de estado del piloto y compuertas de salud (ADMIN).
   */
  public async fetchPilotSummary(metrics?: PilotHealthMetricsInput): Promise<PilotStatusSummary | null> {
    const res = this.controller.handleGetPilotSummary(this.session, metrics);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    const data = res.body.data;
    if (data.autoRollbackTriggered && data.rollbackReason) {
      this.notifyRollback(data.rollbackReason);
    }
    return data;
  }

  /**
   * Actualiza la configuración de una bandera de funcionalidad (ADMIN).
   */
  public async updateFeatureFlag(flag: RolloutFeatureFlag): Promise<RolloutFeatureFlag | null> {
    const res = this.controller.handleUpdateFeatureFlag(this.session, flag);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    return res.body.data;
  }

  /**
   * Evalúa métricas en tiempo real y detecta si se transgreden compuertas de salud (ADMIN).
   */
  public async evaluateHealth(metrics: PilotHealthMetricsInput): Promise<PilotStatusSummary | null> {
    const res = this.controller.handleEvaluateHealth(this.session, metrics);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    const data = res.body.data;
    if (data.autoRollbackTriggered && data.rollbackReason) {
      this.notifyRollback(data.rollbackReason);
    }
    return data;
  }

  /**
   * Activa manualmente la reversión de emergencia (ADMIN).
   */
  public async triggerRollback(reason: string): Promise<PilotStatusSummary | null> {
    const res = this.controller.handleTriggerRollback(this.session, { reason });
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    const data = res.body.data;
    this.notifyRollback(reason);
    return data;
  }

  /**
   * Restablece el estado de reversión de emergencia (ADMIN).
   */
  public async resetRollback(): Promise<PilotStatusSummary | null> {
    const res = this.controller.handleResetRollback(this.session);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    return res.body.data;
  }

  /**
   * Renderiza el banner accesible de acceso anticipado (WCAG 2.2 AA).
   */
  public renderEarlyAccessBannerHtml(eligibility: UserPilotEligibility): string {
    const cohortLabels: Record<string, string> = {
      ALPHA_CREATORS: 'Creadora Pionera (Alpha)',
      BETA_TESTERS: 'Tester Exclusivo (Beta)',
      GENERAL_PILOT: 'Piloto General Colombia',
      PUBLIC_LAUNCH: 'Lanzamiento Oficial',
    };

    const cohortName = cohortLabels[eligibility.cohort] || eligibility.cohort;

    return `
<section class="pilot-early-access-banner" role="region" aria-label="Estado de acceso anticipado al piloto">
  <div class="pilot-banner-content">
    <div class="pilot-badge-wrapper">
      <span class="pilot-badge" role="status" aria-live="polite">Acceso Piloto: ${cohortName}</span>
      <span class="pilot-territory-pill">Territorio: Colombia (CO)</span>
    </div>
    <p class="pilot-desc">
      ${eligibility.isEligible ? 'Participas activamente en el programa de validación temprana.' : eligibility.reason}
    </p>
    <div class="pilot-features-list" role="list" aria-label="Características habilitadas en tu cuenta">
      ${eligibility.assignedFeatures
        .map((feat) => `<div class="pilot-feature-item" role="listitem">✓ ${feat}</div>`)
        .join('')}
    </div>
  </div>
</section>`.trim();
  }

  /**
   * Renderiza el modal accesible de invitación y consentimiento de piloto (WCAG 2.2 AA).
   */
  public renderInvitationModalHtml(cohort: string): string {
    return `
<div class="pilot-invitation-dialog" role="dialog" aria-modal="true" aria-labelledby="pilot-invite-title" aria-describedby="pilot-invite-desc">
  <div class="pilot-dialog-panel">
    <h2 id="pilot-invite-title" class="pilot-dialog-heading">Bienvenida al Piloto Exclusivo (${cohort})</h2>
    <p id="pilot-invite-desc" class="pilot-dialog-notice">
      Estás participando en el despliegue controlado de la plataforma en Colombia. Todas las recargas son créditos TEST simulados.
      Se requiere estricto cumplimiento de mayoría de edad (18+) y verificación KYC para creadoras.
    </p>
    <div class="pilot-rules-box" role="note" aria-label="Reglas de la fase de piloto">
      <ul role="list">
        <li role="listitem">Acceso limitado exclusivamente al territorio colombiano.</li>
        <li role="listitem">Moneda y propinas simuladas (sin dinero real).</li>
        <li role="listitem">Transmisiones en vivo con cero grabación por defecto.</li>
      </ul>
    </div>
    <div class="pilot-dialog-actions">
      <button type="button" class="btn btn-primary" id="btn-accept-pilot">Aceptar y Continuar</button>
    </div>
  </div>
</div>`.trim();
  }

  /**
   * Renderiza el dashboard accesible de compuertas de salud y rollback para administración (WCAG 2.2 AA).
   */
  public renderHealthGatesDashboardHtml(summary: PilotStatusSummary): string {
    const isEmergency = summary.autoRollbackTriggered || summary.overallHealth === 'EMERGENCY_ROLLBACK';

    const healthStatusClass = isEmergency ? 'health-emergency' : summary.overallHealth === 'DEGRADED' ? 'health-warning' : 'health-healthy';

    const rollbackAlertHtml = isEmergency
      ? `
<div class="pilot-emergency-alert" role="alert" aria-live="assertive">
  <h3>¡REVERSIÓN DE EMERGENCIA ACTIVA!</h3>
  <p>${summary.rollbackReason || 'Se han activado salvaguardas por superación de umbrales críticos de estabilidad.'}</p>
  <button type="button" class="btn btn-warning" id="btn-reset-rollback">Reiniciar y Normalizar Piloto</button>
</div>`
      : '';

    return `
<section class="pilot-health-dashboard" role="region" aria-label="Panel de Compuertas de Salud Operativa del Piloto">
  <header class="pilot-dashboard-header">
    <h2>Control Operativo de Expansión Gradual (Canary Rollout)</h2>
    <div class="pilot-health-status-badge ${healthStatusClass}" role="status" aria-live="polite">
      Estado Global: ${summary.overallHealth}
    </div>
  </header>

  ${rollbackAlertHtml}

  <div class="pilot-summary-grid">
    <div class="pilot-metric-card" role="region" aria-label="Etapa actual de despliegue">
      <span class="metric-title">Etapa Actual</span>
      <span class="metric-value">${summary.currentStage}</span>
    </div>
    <div class="pilot-metric-card" role="region" aria-label="Participantes activos">
      <span class="metric-title">Participantes Activos</span>
      <span class="metric-value">${summary.activeParticipants}</span>
    </div>
    <div class="pilot-metric-card" role="region" aria-label="Creadoras registradas">
      <span class="metric-title">Creadoras KYC en Piloto</span>
      <span class="metric-value">${summary.totalCreatorsInPilot}</span>
    </div>
    <div class="pilot-metric-card" role="region" aria-label="Banderas activas">
      <span class="metric-title">Banderas de Funcionalidad</span>
      <span class="metric-value">${summary.activeFlagsCount} Activas</span>
    </div>
  </div>

  <div class="pilot-gates-section">
    <h3>Compuertas de Salud Supervisadas</h3>
    <div class="pilot-gates-list" role="list" aria-label="Listado de compuertas de salud">
      ${summary.gates
        .map(
          (gate) => `
        <div class="pilot-gate-card gate-${gate.status.toLowerCase()}" role="listitem">
          <div class="gate-header">
            <span class="gate-name">${gate.name}</span>
            <span class="gate-status-tag" role="status">${gate.status}</span>
          </div>
          <div class="gate-body">
            <span>Valor: ${gate.currentValue} (Umbral seguro: &lt; ${gate.threshold})</span>
            ${gate.isCritical ? '<span class="gate-critical-tag">Crítico</span>' : ''}
          </div>
        </div>`
        )
        .join('')}
    </div>
  </div>

  <div class="pilot-dashboard-controls">
    <button type="button" class="btn btn-danger" id="btn-manual-rollback">Forzar Reversión de Emergencia</button>
  </div>
</section>`.trim();
  }
}
