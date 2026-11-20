/**
 * apps/web/src/features/rooms/public-room-view.ts
 * Renderizador accesible de la vista de sala pública (/rooms/[id]) - Fase 8.B
 */

import type { RoomDetails, ChatMessage, QuickTipOption } from './types.ts';
import { QUICK_TIP_OPTIONS } from './room-engine.ts';

export interface PublicRoomViewProps {
  room: RoomDetails;
  chatMessages: ChatMessage[];
  viewerBalanceCredits: number;
  quickTipOptions?: QuickTipOption[];
  isRequestingPrivate?: boolean;
}

export interface PublicRoomViewOutput {
  html: string;
  hasEnoughBalanceForPrivate: boolean;
  canTipMinimum: boolean;
}

export function renderPublicRoomView(props: PublicRoomViewProps): PublicRoomViewOutput {
  const {
    room,
    chatMessages,
    viewerBalanceCredits,
    quickTipOptions = QUICK_TIP_OPTIONS,
    isRequestingPrivate = false,
  } = props;

  const hasEnoughBalanceForPrivate = viewerBalanceCredits >= room.privateRatePerMinute;
  const minTipOption = quickTipOptions[0]?.credits ?? 10;
  const canTipMinimum = viewerBalanceCredits >= minTipOption;

  // Renderizador de mensajes de chat
  const chatMessagesHtml = chatMessages.length === 0
    ? `<div class="chat-empty-state"><p>¡Sé el primero en saludar en el chat!</p></div>`
    : chatMessages
        .map((msg) => {
          const isTip = typeof msg.tipCredits === 'number' && msg.tipCredits > 0;
          return `
            <div class="chat-message ${isTip ? 'chat-message-tip' : ''}" data-msg-id="${msg.id}">
              <span class="chat-sender role-${msg.senderRole.toLowerCase()}">${msg.senderName}</span>
              <span class="chat-text">${msg.text}</span>
              ${
                isTip
                  ? `<span class="tip-badge" aria-label="Propina de ${msg.tipCredits} créditos TEST">✨ ${msg.tipCredits} créditos</span>`
                  : ''
              }
            </div>
          `.trim();
        })
        .join('\n');

  // Opciones de propina rápida
  const quickTipsHtml = quickTipOptions
    .map((opt) => {
      const canAfford = viewerBalanceCredits >= opt.credits;
      return `
        <button type="button" class="btn btn-quick-tip" data-tip-amount="${opt.credits}" ${
          !canAfford ? 'disabled aria-disabled="true"' : ''
        } aria-label="Enviar propina de ${opt.credits} créditos TEST">
          +${opt.credits}
        </button>
      `.trim();
    })
    .join('\n');

  const html = `
    <div class="public-room-layout" data-room-id="${room.id}">
      <!-- Reproductor y Datos del Streamer -->
      <section class="room-video-section" aria-labelledby="room-title">
        <div class="video-player-container ratio-16-9" role="region" aria-label="Reproductor de transmisión en vivo">
          <div class="livekit-video-mock stream-active">
            <span class="stream-badge-live" aria-label="Transmisión en directo">EN VIVO</span>
            <span class="stream-viewers" aria-label="${room.viewerCount} espectadores">${room.viewerCount} viewers</span>
          </div>
        </div>

        <header class="room-info-header">
          <div class="room-creator-meta">
            <h1 id="room-title" class="room-title">${room.title}</h1>
            <h2 class="creator-name">Por ${room.creatorDisplayName} (@${room.creatorUsername})</h2>
            <div class="room-tags" aria-label="Etiquetas de sala">
              <span class="category-pill">${room.category}</span>
              ${room.tags.map((t) => `<span class="tag-pill">#${t}</span>`).join('')}
            </div>
          </div>

          <div class="room-private-action">
            <div class="rate-disclosure" aria-label="Tarifa de show privado">
              <span class="rate-amount">${room.privateRatePerMinute} créditos TEST/min</span>
            </div>
            <button type="button" class="btn btn-accent btn-request-private" data-action="request-private" ${
              !hasEnoughBalanceForPrivate || isRequestingPrivate ? 'disabled aria-disabled="true"' : ''
            }>
              ${
                isRequestingPrivate
                  ? 'Solicitando show privado...'
                  : hasEnoughBalanceForPrivate
                  ? 'Solicitar Show Privado'
                  : 'Saldo insuficiente para privado'
              }
            </button>
          </div>
        </header>
      </section>

      <!-- Panel de Chat y Propinas Rápidas -->
      <aside class="room-chat-aside" aria-label="Chat de la sala">
        <header class="chat-header">
          <h3>Chat en Vivo</h3>
          <div class="viewer-balance-chip" role="status" aria-label="Saldo de billetera: ${viewerBalanceCredits} créditos TEST">
            Saldo: <strong>${viewerBalanceCredits}</strong> créditos TEST
          </div>
        </header>

        <div class="chat-feed" role="log" aria-live="polite" aria-atomic="false">
          ${chatMessagesHtml}
        </div>

        <footer class="chat-controls">
          <div class="quick-tips-row" role="group" aria-label="Propinas rápidas con créditos TEST">
            ${quickTipsHtml}
          </div>

          <form class="chat-input-form" data-action="send-message" aria-label="Enviar mensaje al chat">
            <label for="chat-input-text" class="sr-only">Escribe un mensaje</label>
            <input type="text" id="chat-input-text" name="message" placeholder="Envía un mensaje público..." autocomplete="off" />
            <button type="submit" class="btn btn-primary btn-send">Enviar</button>
          </form>
        </footer>
      </aside>
    </div>
  `.trim();

  return {
    html,
    hasEnoughBalanceForPrivate,
    canTipMinimum,
  };
}
