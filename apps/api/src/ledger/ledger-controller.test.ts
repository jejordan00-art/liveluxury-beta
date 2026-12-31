import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LedgerController } from './ledger-controller.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

const mockViewerSession: AuthSessionPayload = {
  userId: 'usr_viewer_10',
  email: 'viewer10@example.com',
  username: 'fan10',
  role: 'VIEWER',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'NOT_SUBMITTED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockUnverifiedSession: AuthSessionPayload = {
  ...mockViewerSession,
  userId: 'usr_unverified_10',
  isAgeVerified: false,
};

const mockModelSession: AuthSessionPayload = {
  userId: 'creator_camila',
  email: 'camila@example.com',
  username: 'camila_live',
  role: 'MODEL',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockAdminSession: AuthSessionPayload = {
  userId: 'admin_audit',
  email: 'admin@example.com',
  username: 'admin',
  role: 'ADMIN',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

describe('Fase 14.B - Controlador HTTP de billetera y transacciones TEST', () => {
  it('handleGetBalance valida autenticación (401), edad (403) y retorna saldo (200)', () => {
    const controller = new LedgerController();

    const noAuth = controller.handleGetBalance(undefined);
    assert.equal(noAuth.status, 401);

    const noAge = controller.handleGetBalance(mockUnverifiedSession);
    assert.equal(noAge.status, 403);

    const validRes = controller.handleGetBalance(mockViewerSession);
    assert.equal(validRes.status, 200);
    assert.equal((validRes.body as any).success, true);
    assert.equal((validRes.body as any).data.availableCredits, 0);
  });

  it('handleFaucet restringe a ADMIN/SUPER_ADMIN (403 a VIEWER), permite recarga con 201 y respeta idempotencia con 200', () => {
    const controller = new LedgerController();

    // VIEWER o MODEL no pueden ejecutar faucet (403)
    const viewerForbidden = controller.handleFaucet(mockViewerSession, 100, 'idem_forbidden_v');
    assert.equal(viewerForbidden.status, 403);
    assert.equal(controller.handleFaucet(mockModelSession, 100, 'idem_forbidden_m').status, 403);

    // Monto negativo o no entero es rechazado con 400
    const invalidAmount = controller.handleFaucet(mockAdminSession, -50, 'idem_1');
    assert.equal(invalidAmount.status, 400);

    // Sin clave de idempotencia es rechazado con 400
    const missingIdem = controller.handleFaucet(mockAdminSession, 100, '');
    assert.equal(missingIdem.status, 400);

    // Recarga válida ejecutada por ADMIN hacia cuenta de prueba
    const valid = controller.handleFaucet(mockAdminSession, 300, 'idem_faucet_300', undefined, mockViewerSession.userId);
    assert.equal(valid.status, 201);
    assert.equal((valid.body as any).success, true);

    // Verificar balance
    const balance = controller.handleGetBalance(mockViewerSession);
    assert.equal((balance.body as any).data.availableCredits, 300);

    // Reintento idéntico retorna 200 sin duplicar saldo
    const duplicate = controller.handleFaucet(mockAdminSession, 300, 'idem_faucet_300', undefined, mockViewerSession.userId);
    assert.equal(duplicate.status, 200);
    assert.equal(controller.handleGetBalance(mockViewerSession).body.data.availableCredits, 300);
  });

  it('handleTip bloquea fondos insuficientes (402), auto-propina (400) y procesa propina 80/20 (201)', () => {
    const controller = new LedgerController();

    // Fondear al espectador con 100 créditos vía ADMIN
    controller.handleFaucet(mockAdminSession, 100, 'faucet_init_100', undefined, mockViewerSession.userId);

    // Auto-propina
    const selfTip = controller.handleTip(
      mockViewerSession,
      mockViewerSession.userId,
      50,
      'room_1',
      'tip_self',
    );
    assert.equal(selfTip.status, 400);

    // Saldo insuficiente
    const overspend = controller.handleTip(
      mockViewerSession,
      mockModelSession.userId,
      150,
      'room_1',
      'tip_overspend',
    );
    assert.equal(overspend.status, 402);
    assert.equal((overspend.body as any).error.code, 'INSUFFICIENT_FUNDS');

    // Propina exitosa de 50 créditos
    const validTip = controller.handleTip(
      mockViewerSession,
      mockModelSession.userId,
      50,
      'room_1',
      'tip_success_50',
    );
    assert.equal(validTip.status, 201);

    // Saldos actualizados
    assert.equal(controller.handleGetBalance(mockViewerSession).body.data.availableCredits, 50);
    assert.equal(controller.handleGetBalance(mockModelSession).body.data.availableCredits, 40); // 80% de 50 = 40
  });

  it('handleGetTransactions filtra por usuario para espectadores y muestra global a administradores', () => {
    const controller = new LedgerController();

    controller.handleFaucet(mockAdminSession, 200, 'f_usr1', undefined, mockViewerSession.userId);
    controller.handleFaucet(mockAdminSession, 100, 'f_mod1', undefined, mockModelSession.userId);

    const viewerHistory = controller.handleGetTransactions(mockViewerSession);
    assert.equal(viewerHistory.status, 200);
    assert.equal((viewerHistory.body as any).data.length, 1);

    const adminHistory = controller.handleGetTransactions(mockAdminSession);
    assert.equal(adminHistory.status, 200);
    assert.equal((adminHistory.body as any).data.length, 2);
  });

  it('handleReversal restringe a ADMIN (403 para usuarios) y revierte fondos con 201', () => {
    const controller = new LedgerController();

    // Fondear y enviar propina
    controller.handleFaucet(mockAdminSession, 100, 'faucet_for_rev', undefined, mockViewerSession.userId);
    const tip = controller.handleTip(
      mockViewerSession,
      mockModelSession.userId,
      100,
      'room_1',
      'tip_for_rev',
    );
    const txId = (tip.body as any).data.id;

    // Intento de espectador de revertir
    const viewerAttempt = controller.handleReversal(
      mockViewerSession,
      txId,
      'Quiero mi dinero',
      'idem_rev_viewer',
    );
    assert.equal(viewerAttempt.status, 403);

    // Reverso válido por ADMIN
    const adminRev = controller.handleReversal(
      mockAdminSession,
      txId,
      'Corte de conexión imprevisto comprobado',
      'idem_rev_admin',
    );
    assert.equal(adminRev.status, 201);
    assert.equal((adminRev.body as any).data.type, 'REVERSAL');

    // Saldos restaurados
    assert.equal(controller.handleGetBalance(mockViewerSession).body.data.availableCredits, 100);
    assert.equal(controller.handleGetBalance(mockModelSession).body.data.availableCredits, 0);

    // Doble reverso es rechazado con 409
    const doubleRev = controller.handleReversal(
      mockAdminSession,
      txId,
      'Reintento',
      'idem_rev_double',
    );
    assert.equal(doubleRev.status, 409);
  });

  it('rechaza sesiones no autenticadas (401), edad no verificada (403) y parámetros inválidos (400/404) en todos los endpoints', () => {
    const controller = new LedgerController();

    assert.equal(controller.handleFaucet(undefined, 100, 'idem_no_auth').status, 401);
    assert.equal(controller.handleFaucet(mockUnverifiedSession, 100, 'idem_no_age').status, 403);
    assert.equal(controller.handleFaucet(mockAdminSession, 10.5, 'idem_float').status, 400);

    assert.equal(controller.handleTip(undefined, 'creator_camila', 10, 'room_1', 'idem_tip_no_auth').status, 401);
    assert.equal(controller.handleTip(mockUnverifiedSession, 'creator_camila', 10, 'room_1', 'idem_tip_no_age').status, 403);
    assert.equal(controller.handleTip(mockViewerSession, '', 10, 'room_1', 'idem_tip_no_recipient').status, 400);
    assert.equal(controller.handleTip(mockViewerSession, 'creator_camila', 10.5, 'room_1', 'idem_tip_float').status, 400);
    assert.equal(controller.handleTip(mockViewerSession, 'creator_camila', 10, 'room_1', '').status, 400);

    assert.equal(controller.handleGetTransactions(undefined).status, 401);
    assert.equal(controller.handleGetTransactions(mockUnverifiedSession).status, 403);

    assert.equal(controller.handleReversal(undefined, 'tx_1', 'motivo', 'idem_rev_no_auth').status, 401);
    assert.equal(controller.handleReversal(mockAdminSession, '', 'motivo', 'idem_rev_missing_tx').status, 400);
    assert.equal(controller.handleReversal(mockAdminSession, 'tx_nonexistent', 'motivo', 'idem_rev_404').status, 404);
  });
});
