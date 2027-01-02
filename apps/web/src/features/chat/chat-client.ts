/**
 * apps/web/src/features/chat/chat-client.ts
 * Cliente de chat y moderación accesible para espectadores y creadores - Fase 13.C
 */

import type {
  ChatMessage,
  ChatReport,
  ReportReason,
} from '../../../../api/src/chat/types.ts';
import type { ChatController, HttpHandlerResult } from '../../../../api/src/chat/chat-controller.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';
import { escapeHtmlStrict } from '../../../../api/src/chat/media-security.ts';
import { findGifById, renderAnimatedGifMarkup } from '../../../../api/src/chat/gif-catalog.ts';

export interface ChatClientOptions {
  roomId: string;
  controller: ChatController;
  session?: AuthSessionPayload;
  roomOwnerId?: string;
}

export type MessageListener = (msg: ChatMessage) => void;
export type ErrorListener = (error: string) => void;
export type MuteListener = (isMuted: boolean, reason?: string) => void;

export class ChatClient {
  private roomId: string;
  private controller: ChatController;
  private session?: AuthSessionPayload;
  private roomOwnerId?: string;

  private messages: ChatMessage[] = [];
  private isMuted: boolean = false;
  private muteReason?: string;

  private messageListeners: Set<MessageListener> = new Set();
  private errorListeners: Set<ErrorListener> = new Set();
  private muteListeners: Set<MuteListener> = new Set();

  constructor(options: ChatClientOptions) {
    this.roomId = options.roomId;
    this.controller = options.controller;
    this.session = options.session;
    this.roomOwnerId = options.roomOwnerId;
  }

  public setSession(session: AuthSessionPayload | undefined): void {
    this.session = session;
  }

  public getMessages(): ChatMessage[] {
    return [...this.messages];
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public onMessage(listener: MessageListener): () => void {
    this.messageListeners.add(listener);
    return () => this.messageListeners.delete(listener);
  }

  public onError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  public onMuteStateChange(listener: MuteListener): () => void {
    this.muteListeners.add(listener);
    return () => this.muteListeners.delete(listener);
  }

  /**
   * Envía un mensaje de texto normal a la sala.
   */
  public async sendMessage(content: string): Promise<ChatMessage | null> {
    const res = this.controller.handleSendMessage(
      this.roomId,
      this.session,
      content,
      'TEXT',
    );

    return this.handleSendResponse(res);
  }

  /**
   * Envía un mensaje con anuncio de propina simulada (TEST credits).
   */
  public async sendTipAnnouncement(content: string, tipAmount: number): Promise<ChatMessage | null> {
    const res = this.controller.handleSendMessage(
      this.roomId,
      this.session,
      content,
      'TIP_ANNOUNCEMENT',
      tipAmount,
    );

    return this.handleSendResponse(res);
  }

  private handleSendResponse(res: HttpHandlerResult<ChatMessage>): ChatMessage | null {
    if (res.status === 201 && 'data' in res.body) {
      const msg = res.body.data;
      this.messages.push(msg);
      this.messageListeners.forEach(listener => listener(msg));
      return msg;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error desconocido al enviar mensaje.';

    if (res.status === 403 && 'error' in res.body && res.body.error.code === 'USER_MUTED') {
      this.isMuted = true;
      this.muteReason = errorMsg;
      this.muteListeners.forEach(listener => listener(true, errorMsg));
    }

    this.errorListeners.forEach(listener => listener(errorMsg));
    return null;
  }

  /**
   * Silencia a un participante (solo creador de sala o admin).
   */
  public async muteParticipant(targetUserId: string, durationMinutes: number, reason: string): Promise<boolean> {
    const res = this.controller.handleMuteUser(
      this.roomId,
      this.session,
      targetUserId,
      durationMinutes,
      reason,
      this.roomOwnerId,
    );

    if (res.status === 200 && 'data' in res.body) {
      return true;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error al silenciar usuario.';
    this.errorListeners.forEach(listener => listener(errorMsg));
    return false;
  }

  /**
   * Remueve el silencio de un participante.
   */
  public async unmuteParticipant(targetUserId: string): Promise<boolean> {
    const res = this.controller.handleUnmuteUser(
      this.roomId,
      this.session,
      targetUserId,
      this.roomOwnerId,
    );

    if (res.status === 200 && 'data' in res.body) {
      if (this.session && this.session.userId === targetUserId) {
        this.isMuted = false;
        this.muteReason = undefined;
        this.muteListeners.forEach(listener => listener(false));
      }
      return true;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error al remover silencio.';
    this.errorListeners.forEach(listener => listener(errorMsg));
    return false;
  }

  /**
   * Emite un reporte de usuario o mensaje.
   */
  public async reportIncident(
    targetUserId: string,
    reason: ReportReason,
    messageId?: string,
    notes?: string,
  ): Promise<ChatReport | null> {
    const res = this.controller.handleCreateReport(
      this.roomId,
      this.session,
      targetUserId,
      reason,
      messageId,
      notes,
    );

    if (res.status === 201 && 'data' in res.body) {
      return res.body.data;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error al registrar reporte.';
    this.errorListeners.forEach(listener => listener(errorMsg));
    return null;
  }

  /**
   * Genera el marcado HTML accesible para el registro de chat (WCAG 2.2 AA).
   */
  public renderChatLogHtml(): string {
    const items = this.messages.map(msg => {
      let badge = '';
      if (msg.type === 'TIP_ANNOUNCEMENT') {
        badge = `<span class="badge badge-tip" aria-label="Propina de ${Number(msg.tipAmount || 0)} créditos TEST">★ PROPINA ${Number(msg.tipAmount || 0)} TEST</span> `;
      } else if (msg.type === 'SYSTEM') {
        badge = '<span class="badge badge-system" aria-label="Mensaje del sistema">[SISTEMA]</span> ';
      } else if (msg.senderRole === 'MODEL') {
        badge = '<span class="badge badge-model" aria-label="Creador de la sala">👑 MODELO</span> ';
      } else if (msg.senderRole === 'MODERATOR') {
        badge = '<span class="badge badge-mod" aria-label="Moderador">🛡️ MOD</span> ';
      } else if (msg.senderRole === 'ADMIN' || msg.senderRole === 'SUPER_ADMIN') {
        badge = '<span class="badge badge-admin" aria-label="Administrador">🛡️ ADMIN</span> ';
      }

      const flagWarning = msg.moderationStatus === 'FLAGGED'
        ? ' <span class="badge badge-flagged" title="Marcado para revisión">[Bajo revisión]</span>'
        : '';

      const safeUsername = escapeHtmlStrict(msg.senderUsername);
      const safeContent = escapeHtmlStrict(msg.content);
      const safeId = escapeHtmlStrict(msg.id);

      let mediaHtml = '';
      if (msg.media && (msg.type === 'IMAGE' || msg.type === 'GIF' || msg.type === 'STICKER')) {
        const safeAlt = escapeHtmlStrict(msg.media.altText || msg.type);
        if (msg.type === 'IMAGE' && msg.media.url && (msg.media.url.startsWith('https://') || msg.media.url.startsWith('/'))) {
          mediaHtml = `<figure class="chat-media-image"><img src="${escapeHtmlStrict(msg.media.url)}" alt="${safeAlt}" loading="lazy" /></figure>`;
        } else if (msg.type === 'GIF') {
          const entry = msg.media.catalogId ? findGifById(msg.media.catalogId) : undefined;
          if (entry) {
            mediaHtml = renderAnimatedGifMarkup(entry, true);
          } else {
            mediaHtml = `<span class="ll-gif-card" data-catalog-id="${escapeHtmlStrict(msg.media.catalogId || '')}" role="img" aria-label="GIF: ${safeAlt}"><span class="ll-gif-caption">${safeAlt}</span></span>`;
          }
        } else if (msg.type === 'STICKER') {
          const soundBtn =
            msg.media.soundUrl && (msg.media.soundUrl.startsWith('https://') || msg.media.soundUrl.startsWith('/'))
              ? `<button type="button" class="chat-sound-btn" data-sound-url="${escapeHtmlStrict(msg.media.soundUrl)}" aria-label="Reproducir sonido: ${escapeHtmlStrict(msg.media.soundLabel || 'Sticker')}">🔊</button>`
              : '';
          mediaHtml = `<figure class="ll-sticker-frame" data-catalog-id="${escapeHtmlStrict(msg.media.catalogId || '')}" aria-label="Sticker: ${safeAlt}"><span class="ll-sticker-content">${safeAlt}</span>${soundBtn}</figure>`;
        }
      }

      const reactionsHtml = Array.isArray(msg.reactions) && msg.reactions.length > 0
        ? `<div class="chat-reactions">${msg.reactions.map(r => `<span class="chat-reaction-chip">${escapeHtmlStrict(r.emoji)} ${r.userIds.length}</span>`).join('')}</div>`
        : '';

      return `
        <article class="chat-message type-${escapeHtmlStrict(msg.type.toLowerCase())}" id="${safeId}">
          <header class="message-meta">
            ${badge}
            <strong class="sender-name">${safeUsername}</strong>
            <time datetime="${escapeHtmlStrict(msg.createdAt)}" class="timestamp">${new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
          </header>
          <div class="message-body">${mediaHtml}${safeContent}${flagWarning}</div>
          ${reactionsHtml}
        </article>
      `.trim();
    }).join('\n');

    return `
      <section class="chat-log" role="log" aria-live="polite" aria-atomic="false" aria-label="Historial de mensajes de la sala">
        ${items.length > 0 ? items : '<p class="chat-empty" aria-live="polite">No hay mensajes en esta sala aún. ¡Sé el primero en saludar!</p>'}
      </section>
    `.trim();
  }
}
