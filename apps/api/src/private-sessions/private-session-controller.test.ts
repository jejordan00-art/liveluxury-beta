import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PrivateSessionController } from './private-session-controller.ts';
import { LedgerEngine } from '../ledger/ledger-engine.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

const mockViewerSession: AuthSessionPayload = {
  userId: 'usr_viewer_priv_1',
  email: 'viewer_priv@example.com',
  username: 'viewer_priv',
  role: 'VIEWER',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'NOT_SUBMITTED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockUnverifiedSession: AuthSessionPayload = {
  ...mockViewerSession,
  userId: 'usr_unverified_priv',
  isAgeVerified: false,
};

const mockModelSession: AuthSessionPayload = {
  userId: 'creator_camila_priv',
  email: 'camila_priv@example.com',
  username: 'camila_priv',
  role: 'MODEL',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

describe('Fase 15.B - Controlador HTTP de sesiones privadas y facturación de servidor', () => {
  it('handleRequestSession valida edad (403), saldo para 1 minuto (402) y crea solicitud (201)', () => {
    const ledger = new LedgerEngine();
    const controller = new PrivateSessionController(undefined);
    // Asignar el ledger con fondos
    (controller.getEngine() as any).ledger = ledger;

    // Sin edad verificada
    const noAge = controller.handleRequestSession(mockUnverifiedSession, mockModelSession.userId, 60);
    assert.equal(noAge.status, 403);

    // Saldo insuficiente (0 créditos disponible para tarifa 60)
    const noFunds = controller.handleRequestSession(mockViewerSession, mockModelSession.userId, 60);
    assert.equal(noFunds.status, 402);
    assert.equal((noFunds.body as any).error.code, 'INSUFFICIENT_FUNDS');

    // Fondear y solicitar exitosamente
    ledger.creditFaucet({ userId: mockViewerSession.userId, amount: 150, idempotencyKey: 'f_priv_1' });
    const okReq = controller.handleRequestSession(mockViewerSession, mockModelSession.userId, 60);
    assert.equal(okReq.status, 201);
    assert.equal((okReq.body as any).success, true);
    assert.equal((okReq.body as any).data.status, 'REQUESTED');
  });

  it('handleRespondRequest protege titularidad (403) y permite aceptar (200)', () => {
    const ledger = new LedgerEngine();
    const controller = new PrivateSessionController(undefined);
    (controller.getEngine() as any).ledger = ledger;

    ledger.creditFaucet({ userId: mockViewerSession.userId, amount: 200, idempotencyKey: 'f_priv_2' });
    const req = controller.handleRequestSession(mockViewerSession, mockModelSession.userId, 50);
    const sessionId = (req.body as any).data.id;

    // Usuario ajeno intentando responder
    const foreignResp = controller.handleRespondRequest(
      mockViewerSession,
      sessionId,
      'ACCEPT',
    );
    assert.equal(foreignResp.status, 403);

    // Aceptación por la modelo titular
    const okResp = controller.handleRespondRequest(
      mockModelSession,
      sessionId,
      'ACCEPT',
    );
    assert.equal(okResp.status, 200);
    assert.equal((okResp.body as any).data.status, 'ACCEPTED');
  });

  it('gestiona ciclo de vida: start -> pause -> resume -> end con códigos 200', () => {
    const ledger = new LedgerEngine();
    const controller = new PrivateSessionController(undefined);
    (controller.getEngine() as any).ledger = ledger;

    ledger.creditFaucet({ userId: mockViewerSession.userId, amount: 300, idempotencyKey: 'f_priv_3' });
    const req = controller.handleRequestSession(mockViewerSession, mockModelSession.userId, 60);
    const sId = (req.body as any).data.id;
    controller.handleRespondRequest(mockModelSession, sId, 'ACCEPT');

    // Iniciar
    const startRes = controller.handleStartSession(mockViewerSession, sId);
    assert.equal(startRes.status, 200);
    assert.equal((startRes.body as any).data.status, 'IN_PROGRESS');

    // Pausar
    const pauseRes = controller.handlePauseSession(mockModelSession, sId, 'Pausa descanso');
    assert.equal(pauseRes.status, 200);
    assert.equal((pauseRes.body as any).data.status, 'PAUSED');

    // Reanudar
    const resumeRes = controller.handleResumeSession(mockViewerSession, sId);
    assert.equal(resumeRes.status, 200);
    assert.equal((resumeRes.body as any).data.status, 'IN_PROGRESS');

    // Finalizar
    const endRes = controller.handleEndSession(mockViewerSession, sId, 'Fin del show');
    assert.equal(endRes.status, 200);
    assert.equal((endRes.body as any).data.status, 'COMPLETED');
  });

  it('handleMinuteTick cobra de forma autoritativa y finaliza por agotamiento de saldo', () => {
    const ledger = new LedgerEngine();
    const controller = new PrivateSessionController(undefined);
    (controller.getEngine() as any).ledger = ledger;

    // Fondear exactamente 70 créditos para tarifa de 50
    // (Alcanza para minuto 1, pero minuto 2 requiere 50 y solo quedarán 20)
    ledger.creditFaucet({ userId: mockViewerSession.userId, amount: 70, idempotencyKey: 'f_tick_test' });

    const req = controller.handleRequestSession(mockViewerSession, mockModelSession.userId, 50);
    const sId = (req.body as any).data.id;
    controller.handleRespondRequest(mockModelSession, sId, 'ACCEPT');
    controller.handleStartSession(mockViewerSession, sId);

    // Minuto 1: exitoso
    const tick1 = controller.handleMinuteTick(mockViewerSession, sId);
    assert.equal(tick1.status, 200);
    assert.equal((tick1.body as any).data.billed, true);
    assert.equal((tick1.body as any).data.creditsDeducted, 50);

    // Minuto 2: fondos insuficientes -> TERMINATED_INSUFFICIENT_FUNDS
    const tick2 = controller.handleMinuteTick(mockViewerSession, sId);
    assert.equal(tick2.status, 200);
    assert.equal((tick2.body as any).data.billed, false);
    assert.equal((tick2.body as any).data.sessionStatus, 'TERMINATED_INSUFFICIENT_FUNDS');

    // Comprobar estado final en handleGetSession
    const sessionRes = controller.handleGetSession(mockViewerSession, sId);
    assert.equal(sessionRes.status, 200);
    assert.equal((sessionRes.body as any).data.status, 'TERMINATED_INSUFFICIENT_FUNDS');
  });
});
