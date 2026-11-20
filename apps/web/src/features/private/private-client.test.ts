import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PrivateClient } from './private-client.ts';
import { PrivateSessionController } from '../../../../api/src/private-sessions/private-session-controller.ts';
import { LedgerEngine } from '../../../../api/src/ledger/ledger-engine.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

const mockViewerSession: AuthSessionPayload = {
  userId: 'usr_viewer_priv_client',
  email: 'viewer_priv_client@example.com',
  username: 'viewer_client',
  role: 'VIEWER',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'NOT_SUBMITTED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockModelSession: AuthSessionPayload = {
  userId: 'model_priv_client',
  email: 'model_priv_client@example.com',
  username: 'model_client',
  role: 'MODEL',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

describe('Fase 15.C - Cliente frontend de privados, sala exclusiva y corte por fondos', () => {
  it('requestPrivate maneja saldo insuficiente reportando error y crea solicitud con fondos suficientes', async () => {
    const ledger = new LedgerEngine();
    const controller = new PrivateSessionController(undefined);
    (controller.getEngine() as any).ledger = ledger;

    const viewerClient = new PrivateClient({
      controller,
      session: mockViewerSession,
    });

    let caughtError = '';
    viewerClient.onError((err) => {
      caughtError = err;
    });

    // Saldo 0 -> error fondos insuficientes
    const failed = await viewerClient.requestPrivate(mockModelSession.userId, 60);
    assert.equal(failed, null);
    assert.match(caughtError, /Saldo insuficiente/i);

    // Fondear con 150 créditos TEST
    ledger.creditFaucet({ userId: mockViewerSession.userId, amount: 150, idempotencyKey: 'f_client_1' });

    let statusUpdated = '';
    viewerClient.onStatusChange((st) => {
      statusUpdated = st;
    });

    const success = await viewerClient.requestPrivate(mockModelSession.userId, 60);
    assert.ok(success);
    assert.equal(success.status, 'REQUESTED');
    assert.equal(statusUpdated, 'REQUESTED');
    assert.equal(viewerClient.getCurrentSession()?.id, success.id);
  });

  it('gestiona aceptación por modelo e inicio de sesión', async () => {
    const ledger = new LedgerEngine();
    const controller = new PrivateSessionController(undefined);
    (controller.getEngine() as any).ledger = ledger;

    ledger.creditFaucet({ userId: mockViewerSession.userId, amount: 200, idempotencyKey: 'f_client_2' });

    const viewerClient = new PrivateClient({ controller, session: mockViewerSession });
    const modelClient = new PrivateClient({ controller, session: mockModelSession });

    const session = await viewerClient.requestPrivate(mockModelSession.userId, 50);
    const sId = session!.id;

    // Modelo responde ACCEPT
    const accepted = await modelClient.respondPrivate(sId, 'ACCEPT');
    assert.ok(accepted);
    assert.equal(accepted.status, 'ACCEPTED');

    // Iniciar privado
    const started = await viewerClient.startPrivate(sId);
    assert.ok(started);
    assert.equal(started.status, 'IN_PROGRESS');
  });

  it('syncMinuteTick actualiza facturación y dispara onTerminated ante fondos insuficientes', async () => {
    const ledger = new LedgerEngine();
    const controller = new PrivateSessionController(undefined);
    (controller.getEngine() as any).ledger = ledger;

    // Fondear exactamente 60 créditos para tarifa de 50
    // (Alcanza para 1 minuto, en el minuto 2 se cortará)
    ledger.creditFaucet({ userId: mockViewerSession.userId, amount: 60, idempotencyKey: 'f_client_exact' });

    const viewerClient = new PrivateClient({ controller, session: mockViewerSession });
    const modelClient = new PrivateClient({ controller, session: mockModelSession });

    const session = await viewerClient.requestPrivate(mockModelSession.userId, 50);
    const sId = session!.id;
    await modelClient.respondPrivate(sId, 'ACCEPT');
    await viewerClient.startPrivate(sId);

    let terminatedReason = '';
    viewerClient.onTerminated((reason) => {
      terminatedReason = reason;
    });

    // Minuto 1
    const tick1 = await viewerClient.syncMinuteTick(sId);
    assert.ok(tick1);
    assert.equal(tick1.billed, true);
    assert.equal(viewerClient.getCurrentSession()?.durationMinutesBilled, 1);
    assert.equal(viewerClient.getCurrentSession()?.totalCreditsBilled, 50);

    // Minuto 2 -> fondos insuficientes
    const tick2 = await viewerClient.syncMinuteTick(sId);
    assert.ok(tick2);
    assert.equal(tick2.billed, false);
    assert.equal(tick2.sessionStatus, 'TERMINATED_INSUFFICIENT_FUNDS');
    assert.match(terminatedReason, /Saldo insuficiente/i);
    assert.equal(viewerClient.getCurrentSession()?.status, 'TERMINATED_INSUFFICIENT_FUNDS');
  });

  it('renderPrivateRoomViewHtml genera HTML semántico conforme a WCAG 2.2 AA', async () => {
    const ledger = new LedgerEngine();
    const controller = new PrivateSessionController(undefined);
    (controller.getEngine() as any).ledger = ledger;

    const viewerClient = new PrivateClient({ controller, session: mockViewerSession });

    // Estado sin sesión activa
    const emptyHtml = viewerClient.renderPrivateRoomViewHtml();
    assert.match(emptyHtml, /role="status"/);
    assert.match(emptyHtml, /No se encuentra en ninguna sesión/);

    // Con sesión activa
    ledger.creditFaucet({ userId: mockViewerSession.userId, amount: 100, idempotencyKey: 'f_client_html' });
    const s = await viewerClient.requestPrivate(mockModelSession.userId, 40);
    await controller.handleRespondRequest(mockModelSession, s!.id, 'ACCEPT');
    await viewerClient.startPrivate(s!.id);

    const activeHtml = viewerClient.renderPrivateRoomViewHtml();
    assert.match(activeHtml, /role="region"/);
    assert.match(activeHtml, /role="timer"/);
    assert.match(activeHtml, /aria-live="polite"/);
    assert.match(activeHtml, /SALA EXCLUSIVA 1 A 1/);
    assert.match(activeHtml, /Minutos consumidos:/);

    // Forzar terminación por saldo
    await viewerClient.syncMinuteTick(s!.id); // Min 1 (quedan 60)
    await viewerClient.syncMinuteTick(s!.id); // Min 2 (quedan 20)
    await viewerClient.syncMinuteTick(s!.id); // Min 3 -> saldo insuficiente

    const terminatedHtml = viewerClient.renderPrivateRoomViewHtml();
    assert.match(terminatedHtml, /role="alert"/);
    assert.match(terminatedHtml, /aria-live="assertive"/);
    assert.match(terminatedHtml, /Sesión Desconectada Automáticamente/);
  });
});
