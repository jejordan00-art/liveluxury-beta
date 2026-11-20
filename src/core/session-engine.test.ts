import test from 'node:test';
import assert from 'node:assert/strict';
import type { UserSession, PrivateSessionRequest } from './session-engine.ts';
import { SessionIntegrationEngine } from './session-engine.ts';

test('Fase 0.C - Pruebas de integración de ciclo de sesión y ledger simulado', async (t) => {
  const mockModel: UserSession = {
    sessionId: 'sess-model-1',
    userId: 'user-model-1',
    role: 'MODEL',
    countryCode: 'CO',
    ageVerified: true,
    kycApproved: true,
    tokenBalance: 0,
  };

  const mockViewer: UserSession = {
    sessionId: 'sess-viewer-1',
    userId: 'user-viewer-1',
    role: 'VIEWER',
    countryCode: 'CO',
    ageVerified: true,
    kycApproved: false,
    tokenBalance: 250, // 250 créditos TEST
  };

  await t.test('Autoriza privado con balance suficiente para varios minutos', () => {
    const req: PrivateSessionRequest = {
      modelId: mockModel.userId,
      viewerId: mockViewer.userId,
      ratePerMinute: 60,
    };
    const res = SessionIntegrationEngine.validatePrivateSessionStart(mockViewer, mockModel, req);
    assert.equal(res.ok, true);
    assert.equal(res.initialMinutesAvailable, 4); // 250 / 60 = 4 minutos completos
  });

  await t.test('Rechaza privado si el espectador no tiene saldo ni para 1 minuto', () => {
    const poorViewer: UserSession = { ...mockViewer, tokenBalance: 30 };
    const req: PrivateSessionRequest = {
      modelId: mockModel.userId,
      viewerId: poorViewer.userId,
      ratePerMinute: 60,
    };
    const res = SessionIntegrationEngine.validatePrivateSessionStart(poorViewer, mockModel, req);
    assert.equal(res.ok, false);
    assert.match(res.error || '', /Saldo insuficiente/);
  });

  await t.test('Bloquea solicitud si el creador pierde KYC o está suspendido', () => {
    const unapprovedModel: UserSession = { ...mockModel, kycApproved: false };
    const req: PrivateSessionRequest = {
      modelId: unapprovedModel.userId,
      viewerId: mockViewer.userId,
      ratePerMinute: 60,
    };
    const res = SessionIntegrationEngine.validatePrivateSessionStart(mockViewer, unapprovedModel, req);
    assert.equal(res.ok, false);
    assert.match(res.error || '', /KYC/);
  });

  await t.test('Ejecuta cobro por minuto con reparto de comisión exacto y detiene al agotar saldo', () => {
    let viewerBal = 130;
    let modelBal = 0;
    const rate = 60; // 60 créditos/minuto (20% fee = 12 créditos plataforma, 48 créditos modelo)

    // Minuto 1
    const tick1 = SessionIntegrationEngine.processMinuteTick(viewerBal, modelBal, rate, 0.20);
    assert.equal(tick1.nextViewerBalance, 70);
    assert.equal(tick1.nextModelBalance, 48);
    assert.equal(tick1.platformCollected, 12);
    assert.equal(tick1.canContinue, true); // 70 >= 60

    // Minuto 2
    const tick2 = SessionIntegrationEngine.processMinuteTick(
      tick1.nextViewerBalance,
      tick1.nextModelBalance,
      rate,
      0.20
    );
    assert.equal(tick2.nextViewerBalance, 10);
    assert.equal(tick2.nextModelBalance, 96);
    assert.equal(tick2.platformCollected, 12);
    assert.equal(tick2.canContinue, false); // 10 < 60, debe detenerse la sesión
  });
});
