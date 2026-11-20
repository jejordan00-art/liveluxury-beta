/**
 * apps/web/src/features/private/private-client.ts
 * Cliente frontend para show privado exclusivo, cronómetro sincronizado y desconexión por fondos - Fase 15.C
 */

import type { PrivateSessionController, HttpHandlerResult } from '../../../../api/src/private-sessions/private-session-controller.ts';
import type {
  MinuteTickResult,
  PrivateSession,
  PrivateSessionStatus,
} from '../../../../api/src/private-sessions/types.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

export interface PrivateClientOptions {
  controller: PrivateSessionController;
  session?: AuthSessionPayload;
}

export type StatusListener = (status: PrivateSessionStatus, session: PrivateSession) => void;
export type MinuteBilledListener = (tick: MinuteTickResult) => void;
export type ErrorListener = (error: string) => void;
export type TerminatedListener = (reason: string) => void;

export class PrivateClient {
  private controller: PrivateSessionController;
  private session?: AuthSessionPayload;

  private currentSession?: PrivateSession;

  private statusListeners: Set<StatusListener> = new Set();
  private minuteBilledListeners: Set<MinuteBilledListener> = new Set();
  private errorListeners: Set<ErrorListener> = new Set();
  private terminatedListeners: Set<TerminatedListener> = new Set();

  constructor(options: PrivateClientOptions) {
    this.controller = options.controller;
    this.session = options.session;
  }

  public setSession(session: AuthSessionPayload | undefined): void {
    this.session = session;
  }

  public getCurrentSession(): PrivateSession | undefined {
    return this.currentSession;
  }

  public onStatusChange(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  public onMinuteBilled(listener: MinuteBilledListener): () => void {
    this.minuteBilledListeners.add(listener);
    return () => this.minuteBilledListeners.delete(listener);
  }

  public onError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  public onTerminated(listener: TerminatedListener): () => void {
    this.terminatedListeners.add(listener);
    return () => this.terminatedListeners.delete(listener);
  }

  /**
   * Espectador solicita un show privado.
   */
  public async requestPrivate(creatorId: string, ratePerMinute: number): Promise<PrivateSession | null> {
    const res = this.controller.handleRequestSession(this.session, creatorId, ratePerMinute);
    return this.handleSessionResponse(res);
  }

  /**
   * Modelo acepta o rechaza la solicitud.
   */
  public async respondPrivate(sessionId: string, action: 'ACCEPT' | 'DECLINE', reason?: string): Promise<PrivateSession | null> {
    const res = this.controller.handleRespondRequest(this.session, sessionId, action, reason);
    return this.handleSessionResponse(res);
  }

  /**
   * Inicia formalmente la sesión privada.
   */
  public async startPrivate(sessionId: string): Promise<PrivateSession | null> {
    const res = this.controller.handleStartSession(this.session, sessionId);
    return this.handleSessionResponse(res);
  }

  /**
   * Pausa temporal de privacidad.
   */
  public async pausePrivate(sessionId: string, reason?: string): Promise<PrivateSession | null> {
    const res = this.controller.handlePauseSession(this.session, sessionId, reason);
    return this.handleSessionResponse(res);
  }

  /**
   * Reanuda la sesión en curso.
   */
  public async resumePrivate(sessionId: string): Promise<PrivateSession | null> {
    const res = this.controller.handleResumeSession(this.session, sessionId);
    return this.handleSessionResponse(res);
  }

  /**
   * Finalización voluntaria de la sesión.
   */
  public async endPrivate(sessionId: string, reason?: string): Promise<PrivateSession | null> {
    const res = this.controller.handleEndSession(this.session, sessionId, reason);
    return this.handleSessionResponse(res);
  }

  /**
   * Sincroniza el tick de cobro por minuto reportado por el backend o invocado de forma autoritativa.
   */
  public async syncMinuteTick(sessionId: string): Promise<MinuteTickResult | null> {
    const res = this.controller.handleMinuteTick(this.session, sessionId);
    if (res.status === 200 && 'data' in res.body) {
      const tick = res.body.data;
      if (this.currentSession && this.currentSession.id === sessionId) {
        this.currentSession.status = tick.sessionStatus;
        if (tick.billed) {
          this.currentSession.durationMinutesBilled = tick.totalDurationMinutes;
          this.currentSession.totalCreditsBilled = tick.totalDurationMinutes * this.currentSession.ratePerMinute;
        }
      }

      this.minuteBilledListeners.forEach(l => l(tick));

      if (tick.sessionStatus === 'TERMINATED_INSUFFICIENT_FUNDS') {
        const errorMsg = tick.error || 'Sesión finalizada por saldo insuficiente.';
        this.terminatedListeners.forEach(l => l(errorMsg));
      }

      return tick;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error al sincronizar tick de cobro.';
    this.errorListeners.forEach(l => l(errorMsg));
    return null;
  }

  /**
   * Sincroniza el estado de la sesión desde el backend.
   */
  public async syncSession(sessionId: string): Promise<PrivateSession | null> {
    const res = this.controller.handleGetSession(this.session, sessionId);
    return this.handleSessionResponse(res);
  }

  private handleSessionResponse(res: HttpHandlerResult<PrivateSession>): PrivateSession | null {
    if ((res.status === 200 || res.status === 201) && 'data' in res.body) {
      this.currentSession = res.body.data;
      this.statusListeners.forEach(l => l(this.currentSession!.status, this.currentSession!));
      return this.currentSession;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error en operación de show privado.';
    this.errorListeners.forEach(l => l(errorMsg));
    return null;
  }

  /**
   * Renderiza la vista accesible de la sala privada (WCAG 2.2 AA).
   */
  public renderPrivateRoomViewHtml(): string {
    if (!this.currentSession) {
      return `
        <div class="private-empty" role="status" aria-live="polite">
          <p>No se encuentra en ninguna sesión privada activa.</p>
        </div>
      `.trim();
    }

    const s = this.currentSession;
    const isTerminated = s.status === 'TERMINATED_INSUFFICIENT_FUNDS';

    return `
      <section class="private-room-container status-${s.status.toLowerCase()}" role="region" aria-label="Sala de Show Privado Exclusivo">
        <header class="private-header">
          <div class="privacy-badge" role="status">
            <span class="lock-icon" aria-hidden="true">🔒</span>
            <strong>SALA EXCLUSIVA 1 A 1</strong>
            <small>(Cifrado WebRTC • Sin grabación)</small>
          </div>
          <div class="session-timer" role="timer" aria-live="polite" aria-atomic="true">
            <span class="timer-label">Minutos consumidos:</span>
            <strong class="minutes-count">${s.durationMinutesBilled} min</strong>
            <span class="rate-info">(${s.ratePerMinute} TEST/min • Total: ${s.totalCreditsBilled} TEST)</span>
          </div>
        </header>

        <main class="private-media-zone">
          <div class="stream-placeholder" aria-label="Transmisión exclusiva de video">
            <p>Conexión WebRTC directa entre participantes (${s.privateRoomId})</p>
          </div>
        </main>

        ${isTerminated ? `
          <div class="alert alert-danger" role="alert" aria-live="assertive">
            <strong>⚠️ Sesión Desconectada Automáticamente:</strong>
            <span>Fondos insuficientes para continuar el show privado. Recargue créditos para solicitar una nueva sesión.</span>
          </div>
        ` : ''}
      </section>
    `.trim();
  }
}
