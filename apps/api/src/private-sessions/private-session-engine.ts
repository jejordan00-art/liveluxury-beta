/**
 * apps/api/src/private-sessions/private-session-engine.ts
 * Motor autoritativo del servidor para sesiones privadas por minuto TEST - Fase 15.A
 */

import { LedgerEngine } from '../ledger/ledger-engine.ts';
import type {
  MinuteTickResult,
  PrivateSession,
  RequestPrivateInput,
  RespondPrivateInput,
} from './types.ts';

export class PrivateSessionEngine {
  private sessions: Map<string, PrivateSession> = new Map();
  private readonly ledger: LedgerEngine;
  private auditLog: Array<{ timestamp: string; action: string; details: Record<string, unknown> }> = [];

  constructor(ledger?: LedgerEngine) {
    this.ledger = ledger ?? new LedgerEngine();
  }

  public getLedger(): LedgerEngine {
    return this.ledger;
  }

  public getSession(sessionId: string): PrivateSession | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * Espectador solicita sesión privada validando saldo mínimo para 1 minuto.
   */
  public requestSession(input: RequestPrivateInput): { session?: PrivateSession; error?: string; status: number } {
    if (input.ratePerMinute <= 0 || !Number.isInteger(input.ratePerMinute)) {
      return { error: 'La tarifa por minuto debe ser un entero positivo.', status: 400 };
    }

    if (input.viewerId === input.creatorId) {
      return { error: 'No es posible solicitar sesión privada a uno mismo.', status: 400 };
    }

    const viewerBalance = this.ledger.getWalletBalance(input.viewerId);
    if (viewerBalance.availableCredits < input.ratePerMinute) {
      return {
        error: `Saldo insuficiente para solicitar show privado. Requiere al menos ${input.ratePerMinute} créditos TEST para 1 minuto (disponibles: ${viewerBalance.availableCredits}).`,
        status: 402,
      };
    }

    const sessionId = `priv_sess_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const privateRoomId = `priv_room_${sessionId}`;
    const now = new Date().toISOString();

    const session: PrivateSession = {
      id: sessionId,
      privateRoomId,
      viewerId: input.viewerId,
      creatorId: input.creatorId,
      ratePerMinute: input.ratePerMinute,
      status: 'REQUESTED',
      durationMinutesBilled: 0,
      totalCreditsBilled: 0,
      requestedAt: now,
    };

    this.sessions.set(session.id, session);
    this.recordAudit('SESSION_REQUESTED', {
      sessionId: session.id,
      viewerId: session.viewerId,
      creatorId: session.creatorId,
      ratePerMinute: session.ratePerMinute,
    });

    return { session, status: 201 };
  }

  /**
   * Creador responde a la solicitud (ACCEPT o DECLINE).
   */
  public respondRequest(input: RespondPrivateInput): { session?: PrivateSession; error?: string; status: number } {
    const session = this.sessions.get(input.sessionId);
    if (!session) {
      return { error: 'Sesión privada no encontrada.', status: 404 };
    }

    if (session.creatorId !== input.creatorId) {
      return { error: 'Solo la modelo destinataria puede responder la solicitud.', status: 403 };
    }

    if (session.status !== 'REQUESTED') {
      return { error: `La sesión no puede responderse en estado ${session.status}.`, status: 409 };
    }

    const now = new Date().toISOString();
    if (input.action === 'DECLINE') {
      session.status = 'DECLINED';
      session.endedAt = now;
      session.endReason = input.reason || 'Solicitud rechazada por la creadora';
      this.recordAudit('SESSION_DECLINED', { sessionId: session.id, reason: session.endReason });
      return { session, status: 200 };
    }

    session.status = 'ACCEPTED';
    session.acceptedAt = now;
    this.recordAudit('SESSION_ACCEPTED', { sessionId: session.id });
    return { session, status: 200 };
  }

  /**
   * Inicia formalmente la transmisión en la sala privada aislada.
   */
  public startSession(sessionId: string, actorId: string): { session?: PrivateSession; error?: string; status: number } {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return { error: 'Sesión privada no encontrada.', status: 404 };
    }

    if (session.viewerId !== actorId && session.creatorId !== actorId) {
      return { error: 'Solo los participantes de la sesión pueden iniciarla.', status: 403 };
    }

    if (session.status !== 'ACCEPTED') {
      return { error: `La sesión no puede iniciarse en estado actual (${session.status}).`, status: 409 };
    }

    const now = new Date().toISOString();
    session.status = 'IN_PROGRESS';
    session.startedAt = now;
    session.lastBilledAt = now;

    this.recordAudit('SESSION_STARTED', { sessionId: session.id, startedAt: now });
    return { session, status: 200 };
  }

  /**
   * Pausa temporal de privacidad o reconexión (suspende cobro).
   */
  public pauseSession(sessionId: string, actorId: string, reason?: string): { session?: PrivateSession; error?: string; status: number } {
    const session = this.sessions.get(sessionId);
    if (!session) return { error: 'Sesión privada no encontrada.', status: 404 };

    if (session.viewerId !== actorId && session.creatorId !== actorId) {
      return { error: 'No autorizado para pausar la sesión.', status: 403 };
    }

    if (session.status !== 'IN_PROGRESS') {
      return { error: 'Solo se puede pausar una sesión activa en progreso.', status: 409 };
    }

    session.status = 'PAUSED';
    this.recordAudit('SESSION_PAUSED', { sessionId, actorId, reason });
    return { session, status: 200 };
  }

  /**
   * Reanuda la sesión privada y reactiva el contador de cobro.
   */
  public resumeSession(sessionId: string, actorId: string): { session?: PrivateSession; error?: string; status: number } {
    const session = this.sessions.get(sessionId);
    if (!session) return { error: 'Sesión privada no encontrada.', status: 404 };

    if (session.viewerId !== actorId && session.creatorId !== actorId) {
      return { error: 'No autorizado para reanudar la sesión.', status: 403 };
    }

    if (session.status !== 'PAUSED') {
      return { error: 'Solo se puede reanudar una sesión en pausa.', status: 409 };
    }

    session.status = 'IN_PROGRESS';
    this.recordAudit('SESSION_RESUMED', { sessionId, actorId });
    return { session, status: 200 };
  }

  /**
   * Finalización voluntaria de la sesión por el espectador o la modelo.
   */
  public endSession(sessionId: string, actorId: string, reason?: string): { session?: PrivateSession; error?: string; status: number } {
    const session = this.sessions.get(sessionId);
    if (!session) return { error: 'Sesión privada no encontrada.', status: 404 };

    if (session.viewerId !== actorId && session.creatorId !== actorId) {
      return { error: 'No autorizado para finalizar la sesión.', status: 403 };
    }

    if (session.status !== 'IN_PROGRESS' && session.status !== 'PAUSED') {
      return { error: 'La sesión no se encuentra en curso.', status: 409 };
    }

    const now = new Date().toISOString();
    session.status = 'COMPLETED';
    session.endedAt = now;
    session.endReason = reason || 'Finalización voluntaria';

    this.recordAudit('SESSION_COMPLETED', {
      sessionId,
      actorId,
      totalMinutesBilled: session.durationMinutesBilled,
      totalCreditsBilled: session.totalCreditsBilled,
    });

    return { session, status: 200 };
  }

  /**
   * Tick de liquidación por minuto del servidor (Server-Authoritative Billing).
   * Ejecutado por el backend cada 60 segundos de sesión activa.
   */
  public processMinuteTick(sessionId: string): MinuteTickResult {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return {
        sessionId,
        billed: false,
        creditsDeducted: 0,
        totalDurationMinutes: 0,
        sessionStatus: 'COMPLETED',
        error: 'Sesión no encontrada',
      };
    }

    if (session.status !== 'IN_PROGRESS') {
      return {
        sessionId,
        billed: false,
        creditsDeducted: 0,
        totalDurationMinutes: session.durationMinutesBilled,
        sessionStatus: session.status,
      };
    }

    const nextMinuteIndex = session.durationMinutesBilled + 1;
    const idempotencyKey = `priv_tick_${session.id}_min_${nextMinuteIndex}`;

    // Intentar liquidación contable de doble entrada en el Ledger
    const ledgerResult = this.ledger.processPrivateMinute({
      viewerId: session.viewerId,
      creatorId: session.creatorId,
      ratePerMinute: session.ratePerMinute,
      sessionId: session.id,
      minuteIndex: nextMinuteIndex,
      idempotencyKey,
    });

    // Si el espectador ya no dispone de fondos suficientes para este minuto:
    if (ledgerResult.status === 402 || !ledgerResult.transaction) {
      const now = new Date().toISOString();
      session.status = 'TERMINATED_INSUFFICIENT_FUNDS';
      session.endedAt = now;
      session.endReason = 'Desconexión automática por saldo insuficiente';

      this.recordAudit('SESSION_AUTO_TERMINATED_INSUFFICIENT_FUNDS', {
        sessionId: session.id,
        viewerId: session.viewerId,
        ratePerMinute: session.ratePerMinute,
        minutesBilled: session.durationMinutesBilled,
      });

      return {
        sessionId,
        billed: false,
        creditsDeducted: 0,
        totalDurationMinutes: session.durationMinutesBilled,
        sessionStatus: 'TERMINATED_INSUFFICIENT_FUNDS',
        error: ledgerResult.error || 'Saldo insuficiente para continuar show privado.',
      };
    }

    // Liquidación exitosa del minuto
    session.durationMinutesBilled = nextMinuteIndex;
    session.totalCreditsBilled += session.ratePerMinute;
    session.lastBilledAt = new Date().toISOString();

    this.recordAudit('MINUTE_BILLED', {
      sessionId: session.id,
      minuteIndex: nextMinuteIndex,
      amount: session.ratePerMinute,
      transactionId: ledgerResult.transaction.id,
    });

    return {
      sessionId,
      billed: true,
      creditsDeducted: session.ratePerMinute,
      totalDurationMinutes: session.durationMinutesBilled,
      sessionStatus: 'IN_PROGRESS',
    };
  }

  private recordAudit(action: string, details: Record<string, unknown>) {
    this.auditLog.push({
      timestamp: new Date().toISOString(),
      action,
      details,
    });
  }
}
