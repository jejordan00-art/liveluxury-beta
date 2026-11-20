/**
 * apps/web/src/features/rooms/public-room-view.test.ts
 * Pruebas unitarias para renderPublicRoomView: accesibilidad, chat, propinas y botón de privado.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { renderPublicRoomView } from './public-room-view.ts';
import type { RoomDetails, ChatMessage } from './types.ts';

test('Fase 8.B - Renderizador accesible de sala pública y feed de chat', async (t) => {
  const mockRoom: RoomDetails = {
    id: 'room-102',
    creatorId: 'mod-sophia',
    creatorUsername: 'sophia_vip',
    creatorDisplayName: 'Sophia Restrepo',
    title: 'Tarde de piano clásico y preguntas íntimas',
    category: 'Música en Vivo',
    tags: ['piano', 'relax', 'bogota'],
    status: 'STREAMING',
    viewerCount: 220,
    privateRatePerMinute: 75,
  };

  await t.test('debe renderizar título, relación de aspecto 16:9 y chat accesible en estado vacío', () => {
    const rendered = renderPublicRoomView({
      room: mockRoom,
      chatMessages: [],
      viewerBalanceCredits: 100,
    });

    assert.match(rendered.html, /Tarde de piano clásico y preguntas íntimas/);
    assert.match(rendered.html, /Sophia Restrepo/);
    assert.match(rendered.html, /ratio-16-9/);
    assert.match(rendered.html, /role="log"/);
    assert.match(rendered.html, /aria-live="polite"/);
    assert.match(rendered.html, /¡Sé el primero en saludar en el chat!/);
    assert.equal(rendered.hasEnoughBalanceForPrivate, true);
    assert.equal(rendered.canTipMinimum, true);
  });

  await t.test('debe renderizar mensajes de chat normales y propinas destacadas con insignias accesibles', () => {
    const messages: ChatMessage[] = [
      {
        id: 'msg-1',
        senderId: 'view-1',
        senderName: 'Felipe',
        senderRole: 'VIEWER',
        text: '¡Hermosa melodía!',
        timestamp: '2026-11-13T10:00:00Z',
      },
      {
        id: 'msg-2',
        senderId: 'view-2',
        senderName: 'Mateo',
        senderRole: 'VIEWER',
        text: '¡Para que toques Chopin! (Propina: 50 créditos)',
        tipCredits: 50,
        timestamp: '2026-11-13T10:01:00Z',
      },
    ];

    const rendered = renderPublicRoomView({
      room: mockRoom,
      chatMessages: messages,
      viewerBalanceCredits: 200,
    });

    assert.match(rendered.html, /Felipe/);
    assert.match(rendered.html, /¡Hermosa melodía!/);
    assert.match(rendered.html, /chat-message-tip/);
    assert.match(rendered.html, /Propina de 50 créditos TEST/);
  });

  await t.test('debe deshabilitar botón de privado y opciones de propina si el saldo es insuficiente', () => {
    // Tarifa: 75 créditos/min. Saldo: 5 créditos (no alcanza ni para propina mínima de 10)
    const rendered = renderPublicRoomView({
      room: mockRoom,
      chatMessages: [],
      viewerBalanceCredits: 5,
    });

    assert.equal(rendered.hasEnoughBalanceForPrivate, false);
    assert.equal(rendered.canTipMinimum, false);
    assert.match(rendered.html, /Saldo insuficiente para privado/);
    assert.match(rendered.html, /disabled aria-disabled="true"/);
  });
});
