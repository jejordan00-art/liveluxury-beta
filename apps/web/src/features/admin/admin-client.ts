/**
 * apps/web/src/features/admin/admin-client.ts
 * Cliente frontend para soporte, casos, conciliación financiera y auditoría administrativa - Fase 16.C
 */

import type { AdminController, HttpHandlerResult } from '../../../../api/src/admin/admin-controller.ts';
import type {
  AdminAuditRecord,
  ReconciliationReport,
  SupportTicket,
  TicketCategory,
  TicketMessage,
  TicketPriority,
  TicketStatus,
} from '../../../../api/src/admin/types.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

export interface AdminClientOptions {
  controller: AdminController;
  session?: AuthSessionPayload;
}

export type ErrorListener = (error: string) => void;

export class AdminClient {
  private controller: AdminController;
  private session?: AuthSessionPayload;

  private errorListeners: Set<ErrorListener> = new Set();

  constructor(options: AdminClientOptions) {
    this.controller = options.controller;
    this.session = options.session;
  }

  public setSession(session: AuthSessionPayload | undefined): void {
    this.session = session;
  }

  public onError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  /**
   * Abre un nuevo ticket de soporte o disputa (Espectador o Modelo).
   */
  public async createTicket(
    category: TicketCategory,
    subject: string,
    description: string,
    priority?: TicketPriority,
    relatedTransactionId?: string,
    relatedRoomId?: string,
  ): Promise<SupportTicket | null> {
    const res = this.controller.handleCreateTicket(
      this.session,
      category,
      subject,
      description,
      priority,
      relatedTransactionId,
      relatedRoomId,
    );

    if (res.status === 201 && 'data' in res.body) {
      return res.body.data;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error al crear ticket de soporte.';
    this.errorListeners.forEach(l => l(errorMsg));
    return null;
  }

  /**
   * Lista los tickets correspondientes a la sesión actual (o todos si es ADMIN).
   */
  public async listTickets(statusFilter?: TicketStatus, categoryFilter?: TicketCategory): Promise<SupportTicket[]> {
    const res = this.controller.handleListTickets(this.session, statusFilter, categoryFilter);
    if (res.status === 200 && 'data' in res.body) {
      return res.body.data;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error al listar tickets.';
    this.errorListeners.forEach(l => l(errorMsg));
    return [];
  }

  /**
   * Añade una respuesta a un ticket.
   */
  public async replyToTicket(ticketId: string, message: string): Promise<TicketMessage | null> {
    const res = this.controller.handleAddMessage(this.session, ticketId, message);
    if (res.status === 201 && 'data' in res.body) {
      return res.body.data;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error al responder al ticket.';
    this.errorListeners.forEach(l => l(errorMsg));
    return null;
  }

  /**
   * Resuelve o actualiza un caso (Exclusivo ADMIN).
   */
  public async resolveTicket(
    ticketId: string,
    resolution: string,
    replyMessage?: string,
    newStatus: TicketStatus = 'RESOLVED',
  ): Promise<SupportTicket | null> {
    const res = this.controller.handleUpdateTicket(
      this.session,
      ticketId,
      newStatus,
      undefined,
      resolution,
      replyMessage,
    );

    if (res.status === 200 && 'data' in res.body) {
      return res.body.data;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error al dictaminar resolución del caso.';
    this.errorListeners.forEach(l => l(errorMsg));
    return null;
  }

  /**
   * Ejecuta conciliación financiera global del Ledger (Exclusivo ADMIN).
   */
  public async runFinancialReconciliation(): Promise<ReconciliationReport | null> {
    const res = this.controller.handleReconcileLedger(this.session);
    if (res.status === 200 && 'data' in res.body) {
      return res.body.data;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error al ejecutar conciliación financiera.';
    this.errorListeners.forEach(l => l(errorMsg));
    return null;
  }

  /**
   * Consulta bitácora de auditoría administrativa (Exclusivo ADMIN).
   */
  public async fetchAuditLog(limit?: number): Promise<AdminAuditRecord[]> {
    const res = this.controller.handleGetAuditLog(this.session, limit);
    if (res.status === 200 && 'data' in res.body) {
      return res.body.data;
    }

    const errorMsg = 'error' in res.body ? res.body.error.message : 'Error al consultar auditoría.';
    this.errorListeners.forEach(l => l(errorMsg));
    return [];
  }

  /**
   * Renderiza el listado de tickets accesible (WCAG 2.2 AA).
   */
  public renderTicketsListHtml(tickets: SupportTicket[]): string {
    if (tickets.length === 0) {
      return `
        <div class="tickets-empty" role="status" aria-live="polite">
          <p>No registra tickets de soporte ni disputas activas.</p>
        </div>
      `.trim();
    }

    const rows = tickets.map(t => `
      <tr class="ticket-row status-${t.status.toLowerCase()}">
        <td class="tkt-id font-mono">${t.id}</td>
        <td class="tkt-category">${t.category}</td>
        <td class="tkt-subject"><strong>${t.subject}</strong></td>
        <td class="tkt-priority"><span class="badge badge-priority-${t.priority.toLowerCase()}">${t.priority}</span></td>
        <td class="tkt-status"><span class="badge badge-status-${t.status.toLowerCase()}">${t.status}</span></td>
        <td class="tkt-date">${new Date(t.createdAt).toLocaleDateString()}</td>
      </tr>
    `).join('\n');

    return `
      <div class="tickets-table-container" role="region" aria-label="Bandeja de Tickets y Casos">
        <table class="tickets-table">
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Categoría</th>
              <th scope="col">Asunto</th>
              <th scope="col">Prioridad</th>
              <th scope="col">Estado</th>
              <th scope="col">Fecha</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    `.trim();
  }

  /**
   * Renderiza el informe accesible de conciliación financiera (WCAG 2.2 AA).
   */
  public renderReconciliationSummaryHtml(report: ReconciliationReport): string {
    const isBalanced = report.status === 'BALANCED';
    const statusClass = isBalanced ? 'status-balanced' : 'status-discrepancy';

    return `
      <section class="reconciliation-report ${statusClass}" role="region" aria-label="Informe de Conciliación Contable">
        <header class="report-header">
          <h3>Conciliación Financiera del Ledger</h3>
          <span class="badge badge-${statusClass}" role="status" aria-live="polite">
            ${isBalanced ? '✓ BALANCEADO (∑ Bal = 0)' : '⚠️ DISCREPANCIA DETECTADA'}
          </span>
        </header>

        <div class="report-metrics grid grid-cols-2 gap-4">
          <div class="metric-card" role="group" aria-label="Créditos Emitidos">
            <span class="metric-label">Total Emitido (Faucet):</span>
            <strong class="metric-value font-mono">${report.totalIssuedCredits} TEST</strong>
          </div>
          <div class="metric-card" role="group" aria-label="Billeteras de Usuarios">
            <span class="metric-label">Saldos en Billeteras:</span>
            <strong class="metric-value font-mono">${report.totalUserWalletCredits} TEST</strong>
          </div>
          <div class="metric-card" role="group" aria-label="Comisión de Plataforma">
            <span class="metric-label">Ingresos por Comisión:</span>
            <strong class="metric-value font-mono">${report.totalPlatformCommission} TEST</strong>
          </div>
          <div class="metric-card" role="group" aria-label="Transacciones Auditadas">
            <span class="metric-label">Transacciones Verificadas:</span>
            <strong class="metric-value font-mono">${report.totalTransactionsAudited}</strong>
          </div>
        </div>

        <footer class="report-footer text-xs text-muted">
          <span>Auditado por: <code>${report.auditedBy}</code></span> •
          <time datetime="${report.timestamp}">Fecha: ${new Date(report.timestamp).toLocaleString()}</time>
        </footer>
      </section>
    `.trim();
  }
}
