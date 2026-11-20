import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LedgerEngine } from './ledger-engine.ts';

describe('Fase 14.A - Motor de contabilidad de doble entrada para créditos TEST', () => {
  it('creditFaucet acredita saldo, garantiza igualdad estricta Débito == Crédito y respeta idempotencia', () => {
    const ledger = new LedgerEngine();

    const res = ledger.creditFaucet({
      userId: 'usr_viewer_1',
      amount: 500,
      idempotencyKey: 'idem_faucet_1',
      reason: 'Bono inicial de prueba',
    });

    assert.equal(res.status, 201);
    assert.ok(res.transaction);
    assert.equal(res.transaction.status, 'POSTED');

    // Comprobar saldo resultante del usuario
    const balance = ledger.getWalletBalance('usr_viewer_1');
    assert.equal(balance.availableCredits, 500);

    // Suma de débitos debe ser exactamente igual a suma de créditos
    const debits = res.transaction.entries.filter(e => e.direction === 'DEBIT').reduce((s, e) => s + e.amount, 0);
    const credits = res.transaction.entries.filter(e => e.direction === 'CREDIT').reduce((s, e) => s + e.amount, 0);
    assert.equal(debits, 500);
    assert.equal(credits, 500);

    // Idempotencia: reintento con misma clave retorna la misma transacción sin duplicar saldo
    const duplicate = ledger.creditFaucet({
      userId: 'usr_viewer_1',
      amount: 500,
      idempotencyKey: 'idem_faucet_1',
    });
    assert.equal(duplicate.status, 200);
    assert.equal(duplicate.transaction?.id, res.transaction.id);
    assert.equal(ledger.getWalletBalance('usr_viewer_1').availableCredits, 500);
  });

  it('processTip transfiere propina con división 80/20, bloquea sobregiros y auto-propinas', () => {
    const ledger = new LedgerEngine();

    // Fondear espectador con 200 créditos TEST
    ledger.creditFaucet({
      userId: 'usr_viewer_1',
      amount: 200,
      idempotencyKey: 'faucet_init',
    });

    // Rechazar propina a uno mismo
    const selfTip = ledger.processTip({
      senderUserId: 'usr_viewer_1',
      recipientUserId: 'usr_viewer_1',
      amount: 50,
      roomId: 'room_1',
      idempotencyKey: 'tip_self',
    });
    assert.equal(selfTip.status, 400);

    // Rechazar propina superior al saldo disponible (402)
    const overspend = ledger.processTip({
      senderUserId: 'usr_viewer_1',
      recipientUserId: 'model_1',
      amount: 250,
      roomId: 'room_1',
      idempotencyKey: 'tip_over',
    });
    assert.equal(overspend.status, 402);
    assert.match(overspend.error!, /Saldo insuficiente/i);

    // Propina exitosa de 100 créditos TEST: 80% para modelo (80), 20% para plataforma (20)
    const validTip = ledger.processTip({
      senderUserId: 'usr_viewer_1',
      recipientUserId: 'model_1',
      amount: 100,
      roomId: 'room_1',
      idempotencyKey: 'tip_valid_1',
      platformCommissionPercent: 20,
    });

    assert.equal(validTip.status, 201);
    assert.ok(validTip.transaction);

    // Saldos finales
    assert.equal(ledger.getWalletBalance('usr_viewer_1').availableCredits, 100);
    assert.equal(ledger.getWalletBalance('model_1').availableCredits, 80);
    assert.equal(ledger.getBalance('platform:commission'), 20);

    // Verificación matemática estricta de partida doble
    const debits = validTip.transaction.entries.filter(e => e.direction === 'DEBIT').reduce((s, e) => s + e.amount, 0);
    const credits = validTip.transaction.entries.filter(e => e.direction === 'CREDIT').reduce((s, e) => s + e.amount, 0);
    assert.equal(debits, 100);
    assert.equal(credits, 100);
  });

  it('processReversal invierte con precisión los asientos y restaura saldos sin destruir historial', () => {
    const ledger = new LedgerEngine();

    // Fondear y enviar propina
    ledger.creditFaucet({ userId: 'usr_viewer_1', amount: 100, idempotencyKey: 'faucet_rev' });
    const tip = ledger.processTip({
      senderUserId: 'usr_viewer_1',
      recipientUserId: 'model_1',
      amount: 100,
      roomId: 'room_1',
      idempotencyKey: 'tip_to_rev',
    });
    assert.equal(tip.status, 201);

    // Revertir la propina por decisión administrativa
    const rev = ledger.processReversal({
      originalTransactionId: tip.transaction!.id,
      reason: 'Disputa aprobada por corte inesperado de red',
      authorizedBy: 'admin_sys',
      idempotencyKey: 'rev_action_1',
    });

    assert.equal(rev.status, 201);
    assert.ok(rev.transaction);
    assert.equal(rev.transaction.type, 'REVERSAL');

    // Saldos restaurados al estado original
    assert.equal(ledger.getWalletBalance('usr_viewer_1').availableCredits, 100);
    assert.equal(ledger.getWalletBalance('model_1').availableCredits, 0);
    assert.equal(ledger.getBalance('platform:commission'), 0);

    // Intento de doble reverso es rechazado con 409
    const doubleRev = ledger.processReversal({
      originalTransactionId: tip.transaction!.id,
      reason: 'Reintento',
      authorizedBy: 'admin_sys',
      idempotencyKey: 'rev_action_2',
    });
    assert.equal(doubleRev.status, 409);
  });

  it('getTransactionHistory permite auditar transacciones globales o por usuario', () => {
    const ledger = new LedgerEngine();

    ledger.creditFaucet({ userId: 'user_a', amount: 300, idempotencyKey: 'f_a' });
    ledger.creditFaucet({ userId: 'user_b', amount: 300, idempotencyKey: 'f_b' });
    ledger.processTip({
      senderUserId: 'user_a',
      recipientUserId: 'model_x',
      amount: 100,
      roomId: 'room_x',
      idempotencyKey: 'tip_ab',
    });

    const globalHistory = ledger.getTransactionHistory();
    assert.equal(globalHistory.length, 3);

    const userAHistory = ledger.getTransactionHistory('user_a');
    assert.equal(userAHistory.length, 2); // Faucet + Tip

    const userBHistory = ledger.getTransactionHistory('user_b');
    assert.equal(userBHistory.length, 1); // Solo su faucet
  });
});
