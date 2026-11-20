/**
 * apps/web/src/features/rooms/room-engine.ts
 * Motor lógico para salas públicas, propinas en chat, privados y billetera TEST - Fase 8.A
 */

import type {
  RoomDetails,
  ChatMessage,
  QuickTipOption,
  SendTipResult,
  PrivateSessionState,
  WalletSummary,
  WalletTransaction,
} from './types.ts';

export const QUICK_TIP_OPTIONS: QuickTipOption[] = [
  { credits: 10, label: '10 créditos' },
  { credits: 25, label: '25 créditos' },
  { credits: 50, label: '50 créditos' },
  { credits: 100, label: '100 créditos' },
];

export class RoomEngine {
  private room: RoomDetails;
  private chatMessages: ChatMessage[] = [];
  private wallet: WalletSummary;
  private activePrivateSession: PrivateSessionState | null = null;

  constructor(room: RoomDetails, initialViewerBalance: number = 500, viewerId: string = 'view-user-1') {
    this.room = { ...room };
    this.wallet = {
      userId: viewerId,
      balanceCredits: initialViewerBalance,
      transactions: [
        {
          id: 'tx-init',
          type: 'DEMO_FAUCET',
          direction: 'CREDIT',
          amountCredits: initialViewerBalance,
          balanceAfterCredits: initialViewerBalance,
          description: 'Carga inicial de bienvenida DEMO',
          timestamp: new Date().toISOString(),
        },
      ],
    };
  }

  public getRoomDetails(): RoomDetails {
    return { ...this.room };
  }

  public getChatMessages(): ChatMessage[] {
    return [...this.chatMessages];
  }

  public getWalletSummary(): WalletSummary {
    return {
      userId: this.wallet.userId,
      balanceCredits: this.wallet.balanceCredits,
      transactions: [...this.wallet.transactions],
    };
  }

  public getActivePrivateSession(): PrivateSessionState | null {
    return this.activePrivateSession ? { ...this.activePrivateSession } : null;
  }

  /**
   * Envía un mensaje normal al chat
   */
  public postChatMessage(senderName: string, text: string): ChatMessage {
    const trimmed = text.trim();
    if (!trimmed) {
      throw new Error('El mensaje no puede estar vacío');
    }

    const msg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderId: this.wallet.userId,
      senderName,
      senderRole: 'VIEWER',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    this.chatMessages.push(msg);
    return msg;
  }

  /**
   * Envía una propina en sala pública con deducción en billetera y mensaje destacado
   */
  public sendTip(senderName: string, credits: number, messageText?: string): SendTipResult {
    if (credits <= 0) {
      return { success: false, remainingBalance: this.wallet.balanceCredits, error: 'La propina debe ser mayor a 0 créditos' };
    }

    if (this.wallet.balanceCredits < credits) {
      return { success: false, remainingBalance: this.wallet.balanceCredits, error: 'Saldo insuficiente de créditos TEST' };
    }

    this.wallet.balanceCredits -= credits;

    const tx: WalletTransaction = {
      id: `tx-tip-${Date.now()}`,
      type: 'TIP_SENT',
      direction: 'DEBIT',
      amountCredits: credits,
      balanceAfterCredits: this.wallet.balanceCredits,
      description: `Propina enviada a ${this.room.creatorDisplayName}`,
      timestamp: new Date().toISOString(),
    };
    this.wallet.transactions.push(tx);

    const chatMsg: ChatMessage = {
      id: `msg-tip-${Date.now()}`,
      senderId: this.wallet.userId,
      senderName,
      senderRole: 'VIEWER',
      text: messageText?.trim() ? `${messageText.trim()} (Propina: ${credits} créditos)` : `¡Envió una propina de ${credits} créditos!`,
      tipCredits: credits,
      timestamp: new Date().toISOString(),
    };
    this.chatMessages.push(chatMsg);

    return {
      success: true,
      remainingBalance: this.wallet.balanceCredits,
      chatMessage: chatMsg,
    };
  }

  /**
   * Recarga créditos TEST en la billetera virtual
   */
  public addTestCredits(credits: number): WalletSummary {
    if (credits <= 0) {
      throw new Error('La recarga de créditos TEST debe ser positiva');
    }

    this.wallet.balanceCredits += credits;
    this.wallet.transactions.push({
      id: `tx-faucet-${Date.now()}`,
      type: 'DEMO_FAUCET',
      direction: 'CREDIT',
      amountCredits: credits,
      balanceAfterCredits: this.wallet.balanceCredits,
      description: 'Recarga gratuita de créditos TEST',
      timestamp: new Date().toISOString(),
    });

    return this.getWalletSummary();
  }

  /**
   * Inicia show privado simulado verificando tarifa mínima
   */
  public startPrivateSession(): { success: boolean; session?: PrivateSessionState; error?: string } {
    if (this.wallet.balanceCredits < this.room.privateRatePerMinute) {
      return {
        success: false,
        error: `Saldo insuficiente para al menos 1 minuto (${this.room.privateRatePerMinute} créditos necesarios)`,
      };
    }

    this.activePrivateSession = {
      sessionId: `priv-sess-${Date.now()}`,
      roomId: this.room.id,
      creatorId: this.room.creatorId,
      viewerId: this.wallet.userId,
      ratePerMinute: this.room.privateRatePerMinute,
      elapsedSeconds: 0,
      billedMinutes: 0,
      viewerBalanceCredits: this.wallet.balanceCredits,
      status: 'ACTIVE',
    };

    return { success: true, session: { ...this.activePrivateSession } };
  }

  /**
   * Cobra un minuto transcurrido en sesión privada
   */
  public tickPrivateMinute(): { continued: boolean; session: PrivateSessionState } {
    if (!this.activePrivateSession || this.activePrivateSession.status === 'TERMINATED') {
      throw new Error('No hay sesión privada activa');
    }

    const cost = this.activePrivateSession.ratePerMinute;
    if (this.wallet.balanceCredits < cost) {
      this.activePrivateSession.status = 'TERMINATED';
      this.activePrivateSession.terminationReason = 'INSUFFICIENT_FUNDS';
      return { continued: false, session: { ...this.activePrivateSession } };
    }

    this.wallet.balanceCredits -= cost;
    this.activePrivateSession.billedMinutes += 1;
    this.activePrivateSession.elapsedSeconds += 60;
    this.activePrivateSession.viewerBalanceCredits = this.wallet.balanceCredits;

    this.wallet.transactions.push({
      id: `tx-priv-${Date.now()}`,
      type: 'PRIVATE_MINUTES_BILLED',
      direction: 'DEBIT',
      amountCredits: cost,
      balanceAfterCredits: this.wallet.balanceCredits,
      description: `Minuto ${this.activePrivateSession.billedMinutes} en privado con ${this.room.creatorDisplayName}`,
      timestamp: new Date().toISOString(),
    });

    // Advertencia de bajo saldo si no alcanza para el siguiente minuto
    if (this.wallet.balanceCredits < cost) {
      this.activePrivateSession.status = 'LOW_BALANCE_WARNING';
    } else {
      this.activePrivateSession.status = 'ACTIVE';
    }

    return { continued: true, session: { ...this.activePrivateSession } };
  }

  /**
   * Finaliza voluntariamente la sesión privada
   */
  public endPrivateSession(reason: string = 'USER_DISCONNECTED'): PrivateSessionState {
    if (!this.activePrivateSession) {
      throw new Error('No hay sesión privada activa para finalizar');
    }

    this.activePrivateSession.status = 'TERMINATED';
    this.activePrivateSession.terminationReason = reason;
    const ended = { ...this.activePrivateSession };
    this.activePrivateSession = null;
    return ended;
  }
}
