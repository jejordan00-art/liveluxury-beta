/**
 * apps/web/src/features/wallet/wallet-client.ts
 * Cliente frontend para billetera de créditos TEST, recargas simuladas y propinas - Fase 14.C
 */

import type { LedgerController, HttpHandlerResult } from '../../../../api/src/ledger/ledger-controller.ts';
import type {
  LedgerTransaction,
  WalletBalance,
} from '../../../../api/src/ledger/types.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

export interface WalletClientOptions {
  controller: LedgerController;
  session?: AuthSessionPayload;
}

export type BalanceListener = (availableCredits: number) => void;
export type ErrorListener = (error: string) => void;

export class WalletClient {
  private controller: LedgerController;
  private session?: AuthSessionPayload;

  private availableCredits: number = 0;
  private transactions: LedgerTransaction[] = [];

  private balanceListeners: Set<BalanceListener> = new Set();
  private errorListeners: Set<ErrorListener> = new Set();

  constructor(options: WalletClientOptions) {
    this.controller = options.controller;
    this.session = options.session;
  }

  public setSession(session: AuthSessionPayload | undefined): void {
    this.session = session;
  }

  public getAvailableCredits(): number {
    return this.availableCredits;
  }

  public getTransactions(): LedgerTransaction[] {
    return [...this.transactions];
  }

  public onBalanceChange(listener: BalanceListener): () => void {
    this.balanceListeners.add(listener);
    return () => this.balanceListeners.delete(listener);
  }

  public onError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  /**
   * Genera una clave de idempotencia única para cada intento de transacción.
   */
  private generateIdempotencyKey(prefix: string): string {
    return `idem_${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  }

  /**
   * Sincroniza el saldo actual de la billetera desde el backend.
   */
  public async syncBalance(): Promise<WalletBalance | null> {
    const res = this.controller.handleGetBalance(this.session);
    if (res.status === 200 && 'data' in res.body) {
      this.availableCredits = res.body.data.availableCredits;
      this.notifyBalance();
      return res.body.data;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error al sincronizar saldo.';
    this.errorListeners.forEach(l => l(errorMsg));
    return null;
  }

  /**
   * Solicita una recarga de créditos TEST mediante el Faucet de pruebas.
   */
  public async requestFaucet(amount: number, reason?: string): Promise<LedgerTransaction | null> {
    const idempotencyKey = this.generateIdempotencyKey('faucet');
    const res = this.controller.handleFaucet(this.session, amount, idempotencyKey, reason);

    if ((res.status === 200 || res.status === 201) && 'data' in res.body) {
      await this.syncBalance();
      this.transactions.unshift(res.body.data);
      return res.body.data;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error en recarga de prueba.';
    this.errorListeners.forEach(l => l(errorMsg));
    return null;
  }

  /**
   * Envía una propina simulada a un creador en la sala.
   */
  public async sendTip(recipientUserId: string, amount: number, roomId: string): Promise<LedgerTransaction | null> {
    const idempotencyKey = this.generateIdempotencyKey('tip');
    const res = this.controller.handleTip(
      this.session,
      recipientUserId,
      amount,
      roomId,
      idempotencyKey,
    );

    if (res.status === 201 && 'data' in res.body) {
      await this.syncBalance();
      this.transactions.unshift(res.body.data);
      return res.body.data;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error al transferir propina.';
    this.errorListeners.forEach(l => l(errorMsg));
    return null;
  }

  /**
   * Obtiene y almacena el historial de transacciones.
   */
  public async fetchTransactions(): Promise<LedgerTransaction[]> {
    const res = this.controller.handleGetTransactions(this.session);
    if (res.status === 200 && 'data' in res.body) {
      this.transactions = res.body.data;
      return this.transactions;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error al obtener historial.';
    this.errorListeners.forEach(l => l(errorMsg));
    return [];
  }

  private notifyBalance(): void {
    this.balanceListeners.forEach(l => l(this.availableCredits));
  }

  /**
   * Renderiza el resumen de saldo accesible (WCAG 2.2 AA).
   */
  public renderBalanceSummaryHtml(): string {
    return `
      <section class="wallet-summary" role="region" aria-label="Resumen de Billetera">
        <div class="balance-card" role="status" aria-live="polite">
          <span class="balance-label">Saldo Disponible:</span>
          <strong class="balance-value" aria-label="${this.availableCredits} créditos TEST">${this.availableCredits} <small>TEST</small></strong>
          <span class="badge badge-test" title="Moneda simulada para pruebas">100% SIMULADO</span>
        </div>
      </section>
    `.trim();
  }

  /**
   * Renderiza la tabla de transacciones de doble entrada accesible.
   */
  public renderTransactionHistoryHtml(): string {
    if (this.transactions.length === 0) {
      return `
        <div class="transactions-empty" role="status" aria-live="polite">
          <p>No registra movimientos contables en su billetera.</p>
        </div>
      `.trim();
    }

    const rows = this.transactions.map(tx => {
      const typeLabel = tx.type === 'TEST_FAUCET'
        ? 'Recarga Faucet TEST'
        : tx.type === 'TIP'
        ? 'Propina Enviada'
        : tx.type === 'REVERSAL'
        ? 'Reverso de Fondos'
        : tx.type;

      // Calcular monto relevante para este usuario
      const totalAmount = tx.entries.reduce((acc, e) => Math.max(acc, e.amount), 0);

      return `
        <tr class="transaction-row status-${tx.status.toLowerCase()}">
          <td class="tx-date">${new Date(tx.createdAt).toLocaleDateString()} ${new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
          <td class="tx-type">${typeLabel}</td>
          <td class="tx-amount">${totalAmount} TEST</td>
          <td class="tx-status"><span class="badge badge-${tx.status.toLowerCase()}">${tx.status}</span></td>
        </tr>
      `.trim();
    }).join('\n');

    return `
      <div class="transactions-container" role="region" aria-label="Historial de Transacciones Contables">
        <table class="transactions-table" aria-describedby="tx-desc">
          <caption id="tx-desc" class="sr-only">Movimientos contables de créditos TEST en partida doble</caption>
          <thead>
            <tr>
              <th scope="col">Fecha</th>
              <th scope="col">Operación</th>
              <th scope="col">Monto</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    `.trim();
  }
}
