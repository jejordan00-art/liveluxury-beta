/**
 * apps/web/src/features/rooms/room-engine.test.ts
 * Pruebas unitarias para RoomEngine: chat, propinas, facturación por minuto de privado y billetera TEST.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomEngine } from './room-engine.ts';
import type { RoomDetails } from './types.ts';

test('Fase 8.A - Motor lógico de salas, chat, propinas y facturación por minuto', async (t) => {
  const mockRoom: RoomDetails = {
    id: 'room-101',
    creatorId: 'mod-val',
    creatorUsername: 'valentina_live',
    creatorDisplayName: 'Valentina Gómez',
    title: 'Show acústico y charla íntima en vivo',
    category: 'Música & Conversación',
    tags: ['música', 'charla', 'co'],
    status: 'STREAMING',
    viewerCount: 145,
    privateRatePerMinute: 60,
  };

  await t.test('debe inicializar la sala con saldo de billetera DEMO y registrar mensaje en chat', () => {
    const engine = new RoomEngine(mockRoom, 500, 'viewer-test-1');
    assert.equal(engine.getRoomDetails().title, 'Show acústico y charla íntima en vivo');
    assert.equal(engine.getWalletSummary().balanceCredits, 500);

    const msg = engine.postChatMessage('Carlos', '¡Hola Valentina, excelente música!');
    assert.equal(msg.senderName, 'Carlos');
    assert.equal(msg.text, '¡Hola Valentina, excelente música!');
    assert.equal(engine.getChatMessages().length, 1);
  });

  await t.test('debe permitir enviar propina deduciendo balance y reflejándose en el chat', () => {
    const engine = new RoomEngine(mockRoom, 300, 'viewer-test-2');
    const result = engine.sendTip('Andrés', 50, '¡Para una canción especial!');

    assert.equal(result.success, true);
    assert.equal(result.remainingBalance, 250);
    assert.equal(engine.getWalletSummary().balanceCredits, 250);

    const msgs = engine.getChatMessages();
    assert.equal(msgs.length, 1);
    assert.equal(msgs[0]?.tipCredits, 50);
    assert.match(msgs[0]?.text ?? '', /50 créditos/);

    // Comprobar transacción de billetera
    const txs = engine.getWalletSummary().transactions;
    assert.equal(txs.length, 2); // init + tip
    assert.equal(txs[1]?.type, 'TIP_SENT');
    assert.equal(txs[1]?.amountCredits, 50);
  });

  await t.test('debe rechazar propina si el saldo es insuficiente', () => {
    const engine = new RoomEngine(mockRoom, 40, 'viewer-test-3');
    const result = engine.sendTip('David', 50);

    assert.equal(result.success, false);
    assert.equal(result.remainingBalance, 40);
    assert.match(result.error ?? '', /Saldo insuficiente/);
    assert.equal(engine.getChatMessages().length, 0);
  });

  await t.test('debe permitir recargas gratuitas de créditos TEST en la billetera', () => {
    const engine = new RoomEngine(mockRoom, 100, 'viewer-test-4');
    const summary = engine.addTestCredits(500);
    assert.equal(summary.balanceCredits, 600);
  });

  await t.test('debe gestionar ciclo de sesión privada: inicio, cobro por minuto y corte por saldo', () => {
    // Tarifa: 60 créditos/min. Con 130 créditos alcanza para 2 minutos.
    const engine = new RoomEngine(mockRoom, 130, 'viewer-test-5');

    const startRes = engine.startPrivateSession();
    assert.equal(startRes.success, true);
    assert.equal(startRes.session?.status, 'ACTIVE');

    // Minuto 1: 130 - 60 = 70 créditos restantes (alcanza para 1 minuto más)
    const tick1 = engine.tickPrivateMinute();
    assert.equal(tick1.continued, true);
    assert.equal(tick1.session.billedMinutes, 1);
    assert.equal(tick1.session.viewerBalanceCredits, 70);
    assert.equal(tick1.session.status, 'ACTIVE');

    // Minuto 2: 70 - 60 = 10 créditos restantes (no alcanza para el siguiente -> LOW_BALANCE_WARNING)
    const tick2 = engine.tickPrivateMinute();
    assert.equal(tick2.continued, true);
    assert.equal(tick2.session.billedMinutes, 2);
    assert.equal(tick2.session.viewerBalanceCredits, 10);
    assert.equal(tick2.session.status, 'LOW_BALANCE_WARNING');

    // Minuto 3: requiere 60, tiene 10 -> TERMINATED por INSUFFICIENT_FUNDS
    const tick3 = engine.tickPrivateMinute();
    assert.equal(tick3.continued, false);
    assert.equal(tick3.session.status, 'TERMINATED');
    assert.equal(tick3.session.terminationReason, 'INSUFFICIENT_FUNDS');
  });

  await t.test('debe permitir terminación voluntaria de show privado', () => {
    const engine = new RoomEngine(mockRoom, 300, 'viewer-test-6');
    engine.startPrivateSession();
    engine.tickPrivateMinute();

    const ended = engine.endPrivateSession('USER_EXIT');
    assert.equal(ended.status, 'TERMINATED');
    assert.equal(ended.terminationReason, 'USER_EXIT');
    assert.equal(engine.getActivePrivateSession(), null);
  });
});
