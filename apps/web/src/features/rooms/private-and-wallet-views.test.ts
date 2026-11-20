/**
 * apps/web/src/features/rooms/private-and-wallet-views.test.ts
 * Pruebas unitarias para renderPrivateSessionView y renderWalletView: accesibilidad, advertencias y ledger DEMO.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { renderPrivateSessionView, renderWalletView } from './private-and-wallet-views.ts';
import type { PrivateSessionState, WalletSummary } from './types.ts';

test('Fase 8.C - Renderizadores de show privado y billetera virtual DEMO', async (t) => {
  await t.test('renderPrivateSessionView debe renderizar temporizador accesible y conexión cifrada en estado ACTIVE', () => {
    const session: PrivateSessionState = {
      sessionId: 'sess-100',
      roomId: 'room-50',
      creatorId: 'mod-1',
      viewerId: 'view-1',
      ratePerMinute: 60,
      elapsedSeconds: 180,
      billedMinutes: 3,
      viewerBalanceCredits: 300, // 5 minutos restantes
      status: 'ACTIVE',
    };

    const rendered = renderPrivateSessionView({
      session,
      creatorDisplayName: 'Camila Torres',
    });

    assert.match(rendered.html, /Show Privado Exclusivo con Camila Torres/);
    assert.match(rendered.html, /role="timer"/);
    assert.match(rendered.html, /3 min \(180s\)/);
    assert.match(rendered.html, /Conexión Cifrada 1-a-1/);
    assert.match(rendered.html, /Finalizar Show Privado \(Alt\+Q\)/);
    assert.equal(rendered.isLowBalance, false);
    assert.equal(rendered.minutesRemaining, 5);
  });

  await t.test('renderPrivateSessionView debe activar alerta accesible cuando el saldo es bajo (<= 1 min)', () => {
    const session: PrivateSessionState = {
      sessionId: 'sess-101',
      roomId: 'room-50',
      creatorId: 'mod-1',
      viewerId: 'view-1',
      ratePerMinute: 60,
      elapsedSeconds: 300,
      billedMinutes: 5,
      viewerBalanceCredits: 40, // menos de 1 minuto restante
      status: 'LOW_BALANCE_WARNING',
    };

    const rendered = renderPrivateSessionView({
      session,
      creatorDisplayName: 'Camila Torres',
    });

    assert.equal(rendered.isLowBalance, true);
    assert.equal(rendered.minutesRemaining, 0);
    assert.match(rendered.html, /low-balance-alert/);
    assert.match(rendered.html, /role="alert"/);
    assert.match(rendered.html, /Le quedan aproximadamente 0 minuto\(s\)/);
  });

  await t.test('renderWalletView debe mostrar disclaimer de créditos TEST, paquetes faucet e historial contable', () => {
    const wallet: WalletSummary = {
      userId: 'view-user-test',
      balanceCredits: 450,
      transactions: [
        {
          id: 'tx-1',
          type: 'DEMO_FAUCET',
          direction: 'CREDIT',
          amountCredits: 500,
          balanceAfterCredits: 500,
          description: 'Carga inicial DEMO',
          timestamp: '2026-11-13T10:00:00Z',
        },
        {
          id: 'tx-2',
          type: 'TIP_SENT',
          direction: 'DEBIT',
          amountCredits: 50,
          balanceAfterCredits: 450,
          description: 'Propina enviada a Camila',
          timestamp: '2026-11-13T10:05:00Z',
        },
      ],
    };

    const rendered = renderWalletView({ wallet });

    assert.match(rendered.html, /Mi Billetera de Créditos TEST/);
    assert.match(rendered.html, /Los créditos TEST son 100% gratuitos/);
    assert.match(rendered.html, /450.*créditos TEST/);
    assert.match(rendered.html, /Recargar Créditos Gratuitos \(DEMO\)/);
    assert.match(rendered.html, /tx-credit/);
    assert.match(rendered.html, /\+500/);
    assert.match(rendered.html, /tx-debit/);
    assert.match(rendered.html, /-50/);
  });
});
