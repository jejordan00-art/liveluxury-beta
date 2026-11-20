import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PrivateSessionEngine } from './private-session-engine.ts';
import { LedgerEngine } from '../ledger/ledger-engine.ts';

describe('Fase 15.A - Motor de sesiones privadas y contador de cobro por minuto TEST', () => {
  it('requestSession valida saldo mínimo para 1 minuto (402 si es insuficiente) y crea sesión con 201', () => {
    const ledger = new LedgerEngine();
    const engine = new PrivateSessionEngine(ledger);

    // Intento con saldo 0
    const failedReq = engine.requestSession({
      viewerId: 'usr_viewer_poor',
      creatorId: 'model_restrepo',
      ratePerMinute: 60,
    });
    assert.equal(failedReq.status, 402);
    assert.match(failedReq.error!, /Saldo insuficiente/i);

    // Fondear al espectador con 100 créditos TEST
    ledger.creditFaucet({
      userId: 'usr_viewer_rich',
      amount: 100,
      idempotencyKey: 'faucet_for_private',
    });

    // Solicitud exitosa
    const okReq = engine.requestSession({
      viewerId: 'usr_viewer_rich',
      creatorId: 'model_restrepo',
      ratePerMinute: 60,
    });
    assert.equal(okReq.status, 201);
    assert.ok(okReq.session);
    assert.equal(okReq.session.status, 'REQUESTED');
    assert.equal(okReq.session.ratePerMinute, 60);
    assert.ok(okReq.session.privateRoomId.startsWith('priv_room_'));
  });

  it('respondRequest permite a la modelo aceptar o rechazar protegiendo titularidad (403)', () => {
    const ledger = new LedgerEngine();
    const engine = new PrivateSessionEngine(ledger);

    ledger.creditFaucet({ userId: 'viewer_1', amount: 200, idempotencyKey: 'f1' });
    const req = engine.requestSession({
      viewerId: 'viewer_1',
      creatorId: 'model_1',
      ratePerMinute: 50,
    });
    const sessionId = req.session!.id;

    // Intento de respuesta por un usuario ajeno
    const foreignResp = engine.respondRequest({
      sessionId,
      creatorId: 'model_imposter',
      action: 'ACCEPT',
    });
    assert.equal(foreignResp.status, 403);

    // Aceptación válida por la modelo titular
    const acceptResp = engine.respondRequest({
      sessionId,
      creatorId: 'model_1',
      action: 'ACCEPT',
    });
    assert.equal(acceptResp.status, 200);
    assert.equal(acceptResp.session?.status, 'ACCEPTED');
    assert.ok(acceptResp.session?.acceptedAt);
  });

  it('flujo completo de ciclo de vida: start -> pause -> resume -> voluntary end', () => {
    const ledger = new LedgerEngine();
    const engine = new PrivateSessionEngine(ledger);

    ledger.creditFaucet({ userId: 'viewer_1', amount: 300, idempotencyKey: 'f2' });
    const req = engine.requestSession({ viewerId: 'viewer_1', creatorId: 'model_1', ratePerMinute: 60 });
    const sId = req.session!.id;

    engine.respondRequest({ sessionId: sId, creatorId: 'model_1', action: 'ACCEPT' });

    // Start
    const startRes = engine.startSession(sId, 'viewer_1');
    assert.equal(startRes.status, 200);
    assert.equal(startRes.session?.status, 'IN_PROGRESS');

    // Pause
    const pauseRes = engine.pauseSession(sId, 'model_1', 'Cambio de vestuario');
    assert.equal(pauseRes.status, 200);
    assert.equal(pauseRes.session?.status, 'PAUSED');

    // Resume
    const resumeRes = engine.resumeSession(sId, 'model_1');
    assert.equal(resumeRes.status, 200);
    assert.equal(resumeRes.session?.status, 'IN_PROGRESS');

    // End voluntario
    const endRes = engine.endSession(sId, 'viewer_1', 'Excelente show privado');
    assert.equal(endRes.status, 200);
    assert.equal(endRes.session?.status, 'COMPLETED');
  });

  it('processMinuteTick ejecuta cobro autoritativo en Ledger y finaliza por saldo insuficiente', () => {
    const ledger = new LedgerEngine();
    const engine = new PrivateSessionEngine(ledger);

    // Fondear exactamente 110 créditos para tarifa de 50 créditos/minuto
    // (Alcanza para minuto 1 y minuto 2, pero en el minuto 3 quedarán 10 créditos -> insuficiente)
    ledger.creditFaucet({ userId: 'viewer_exact', amount: 110, idempotencyKey: 'f_exact' });

    const req = engine.requestSession({
      viewerId: 'viewer_exact',
      creatorId: 'model_exact',
      ratePerMinute: 50,
    });
    const sId = req.session!.id;
    engine.respondRequest({ sessionId: sId, creatorId: 'model_exact', action: 'ACCEPT' });
    engine.startSession(sId, 'viewer_exact');

    // Tick Minuto 1
    const tick1 = engine.processMinuteTick(sId);
    assert.equal(tick1.billed, true);
    assert.equal(tick1.creditsDeducted, 50);
    assert.equal(tick1.totalDurationMinutes, 1);
    assert.equal(ledger.getWalletBalance('viewer_exact').availableCredits, 60);
    assert.equal(ledger.getWalletBalance('model_exact').availableCredits, 40); // 80% de 50 = 40
    assert.equal(ledger.getBalance('platform:commission'), 10); // 20% de 50 = 10

    // Tick Minuto 2
    const tick2 = engine.processMinuteTick(sId);
    assert.equal(tick2.billed, true);
    assert.equal(tick2.creditsDeducted, 50);
    assert.equal(tick2.totalDurationMinutes, 2);
    assert.equal(ledger.getWalletBalance('viewer_exact').availableCredits, 10);
    assert.equal(ledger.getWalletBalance('model_exact').availableCredits, 80);

    // Tick Minuto 3: Solo quedan 10 créditos (requiere 50) -> TERMINATED_INSUFFICIENT_FUNDS
    const tick3 = engine.processMinuteTick(sId);
    assert.equal(tick3.billed, false);
    assert.equal(tick3.sessionStatus, 'TERMINATED_INSUFFICIENT_FUNDS');
    assert.match(tick3.error!, /Saldo insuficiente/i);

    const sessionFinal = engine.getSession(sId);
    assert.equal(sessionFinal?.status, 'TERMINATED_INSUFFICIENT_FUNDS');
    assert.equal(sessionFinal?.durationMinutesBilled, 2);
    assert.equal(sessionFinal?.totalCreditsBilled, 100);
    assert.ok(sessionFinal?.endedAt);
  });
});
