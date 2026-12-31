import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { WalletClient } from './wallet-client.ts';
import { LedgerController } from '../../../../api/src/ledger/ledger-controller.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

const mockViewerSession: AuthSessionPayload = {
  userId: 'usr_viewer_wallet',
  email: 'viewer_wallet@example.com',
  username: 'wallet_fan',
  role: 'VIEWER',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'NOT_SUBMITTED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockModelSession: AuthSessionPayload = {
  userId: 'model_wallet',
  email: 'model_wallet@example.com',
  username: 'model_star',
  role: 'MODEL',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockAdminSession: AuthSessionPayload = {
  userId: 'admin_wallet',
  email: 'admin_wallet@example.com',
  username: 'admin_star',
  role: 'ADMIN',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

describe('Fase 14.C - Cliente frontend de billetera, recargas TEST y propinas', () => {
  it('syncBalance consulta saldo y notifica reactivamente a los observadores', async () => {
    const controller = new LedgerController();
    const client = new WalletClient({
      controller,
      session: mockViewerSession,
    });

    let notifiedBalance = -1;
    client.onBalanceChange((bal) => {
      notifiedBalance = bal;
    });

    const res = await client.syncBalance();
    assert.ok(res);
    assert.equal(res.availableCredits, 0);
    assert.equal(client.getAvailableCredits(), 0);
    assert.equal(notifiedBalance, 0);
  });

  it('requestFaucet bloquea VIEWER y permite a ADMIN recargar créditos TEST y actualizar saldo', async () => {
    const controller = new LedgerController();
    const viewerClient = new WalletClient({
      controller,
      session: mockViewerSession,
    });
    assert.equal(await viewerClient.requestFaucet(250, 'Intento no autorizado'), null);

    const adminClient = new WalletClient({
      controller,
      session: mockAdminSession,
    });

    let lastBalance = 0;
    adminClient.onBalanceChange((bal) => {
      lastBalance = bal;
    });

    const tx = await adminClient.requestFaucet(250, 'Recarga para pruebas');
    assert.ok(tx);
    assert.equal(tx.type, 'TEST_FAUCET');
    assert.equal(adminClient.getAvailableCredits(), 250);
    assert.equal(lastBalance, 250);
    assert.equal(adminClient.getTransactions().length, 1);
  });

  it('sendTip transfiere créditos, reduce el saldo y emite error si los fondos son insuficientes', async () => {
    const controller = new LedgerController();
    const client = new WalletClient({
      controller,
      session: mockViewerSession,
    });

    let reportedError = '';
    client.onError((err) => {
      reportedError = err;
    });

    // Intento con saldo 0
    const failedTip = await client.sendTip(mockModelSession.userId, 50, 'room_live_1');
    assert.equal(failedTip, null);
    assert.match(reportedError, /Saldo insuficiente/i);

    // Recargar vía ADMIN y volver a intentar
    controller.handleFaucet(mockAdminSession, 100, 'idem_wc_tip', undefined, mockViewerSession.userId);
    await client.syncBalance();
    assert.equal(client.getAvailableCredits(), 100);

    const successfulTip = await client.sendTip(mockModelSession.userId, 40, 'room_live_1');
    assert.ok(successfulTip);
    assert.equal(successfulTip.type, 'TIP');
    assert.equal(client.getAvailableCredits(), 60); // 100 - 40 = 60
  });

  it('fetchTransactions recupera y almacena el listado histórico de transacciones', async () => {
    const controller = new LedgerController();
    const client = new WalletClient({
      controller,
      session: mockViewerSession,
    });

    controller.handleFaucet(mockAdminSession, 100, 'idem_wc_hist', undefined, mockViewerSession.userId);
    await client.syncBalance();
    await client.sendTip(mockModelSession.userId, 30, 'room_1');

    const list = await client.fetchTransactions();
    assert.equal(list.length, 2);
  });

  it('renderBalanceSummaryHtml y renderTransactionHistoryHtml cumplen WCAG 2.2 AA', async () => {
    const controller = new LedgerController();
    const client = new WalletClient({
      controller,
      session: mockViewerSession,
    });

    // HTML vacío de transacciones
    const emptyTxHtml = client.renderTransactionHistoryHtml();
    assert.match(emptyTxHtml, /role="status"/);
    assert.match(emptyTxHtml, /aria-live="polite"/);
    assert.match(emptyTxHtml, /No registra movimientos/);

    // Con saldo y transacciones
    controller.handleFaucet(mockAdminSession, 200, 'idem_wc_render', undefined, mockViewerSession.userId);
    await client.syncBalance();
    await client.sendTip(mockModelSession.userId, 50, 'room_1');
    await client.fetchTransactions();

    const balanceHtml = client.renderBalanceSummaryHtml();
    assert.match(balanceHtml, /role="status"/);
    assert.match(balanceHtml, /aria-live="polite"/);
    assert.match(balanceHtml, /150 <small>TEST<\/small>/);
    assert.match(balanceHtml, /100% SIMULADO/);

    const historyHtml = client.renderTransactionHistoryHtml();
    assert.match(historyHtml, /role="region"/);
    assert.match(historyHtml, /scope="col"/);
    assert.match(historyHtml, /Recarga Faucet TEST/);
    assert.match(historyHtml, /Propina Enviada/);
  });
});
