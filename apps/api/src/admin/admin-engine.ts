/**
 * apps/api/src/admin/admin-engine.ts
 * Motor de gestión de casos de soporte, conciliación financiera y auditoría administrativa - Fase 16.A
 */

import { LedgerEngine } from '../ledger/ledger-engine.ts';
import type {
  AdminAuditRecord,
  CreateTicketInput,
  ReconciliationReport,
  SupportTicket,
  TicketCategory,
  TicketMessage,
  TicketPriority,
  TicketStatus,
  UpdateTicketInput,
} from './types.ts';

export class AdminEngine {
  private tickets: Map<string, SupportTicket> = new Map();
  private auditLog: AdminAuditRecord[] = [];
  private readonly ledger: LedgerEngine;

  constructor(ledger?: LedgerEngine) {
    this.ledger = ledger ?? new LedgerEngine();
  }

  public getLedger(): LedgerEngine {
    return this.ledger;
  }

  /**
   * Crea un nuevo caso de soporte o disputa.
   */
  public createTicket(input: CreateTicketInput): SupportTicket {
    const id = `tkt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const initialMessage: TicketMessage = {
      id: `msg_tkt_1`,
      ticketId: id,
      senderId: input.userId,
      senderRole: 'USER',
      senderName: input.userRole,
      message: input.description,
      createdAt: now,
    };

    const ticket: SupportTicket = {
      id,
      userId: input.userId,
      userRole: input.userRole,
      category: input.category,
      priority: input.priority ?? 'MEDIUM',
      status: 'OPEN',
      subject: input.subject,
      description: input.description,
      relatedTransactionId: input.relatedTransactionId,
      relatedRoomId: input.relatedRoomId,
      messages: [initialMessage],
      createdAt: now,
      updatedAt: now,
    };

    this.tickets.set(id, ticket);
    return ticket;
  }

  /**
   * Obtiene un ticket por su identificador.
   */
  public getTicket(ticketId: string): SupportTicket | undefined {
    return this.tickets.get(ticketId);
  }

  /**
   * Lista tickets con filtros opcionales.
   */
  public listTickets(filters?: { status?: TicketStatus; userId?: string; category?: TicketCategory }): SupportTicket[] {
    let list = Array.from(this.tickets.values());

    if (filters?.status) {
      list = list.filter(t => t.status === filters.status);
    }
    if (filters?.userId) {
      list = list.filter(t => t.userId === filters.userId);
    }
    if (filters?.category) {
      list = list.filter(t => t.category === filters.category);
    }

    return list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  /**
   * Actualiza el estado, prioridad o resolución de un caso de soporte por un administrador.
   */
  public updateTicket(input: UpdateTicketInput): SupportTicket | null {
    const ticket = this.tickets.get(input.ticketId);
    if (!ticket) return null;

    const now = new Date().toISOString();
    if (input.status) {
      ticket.status = input.status;
      if (input.status === 'RESOLVED' || input.status === 'CLOSED') {
        ticket.resolvedAt = now;
      }
    }
    if (input.priority) {
      ticket.priority = input.priority;
    }
    if (input.resolution) {
      ticket.resolution = input.resolution;
    }
    ticket.assignedAdminId = input.adminId;
    ticket.updatedAt = now;

    if (input.replyMessage) {
      ticket.messages.push({
        id: `msg_tkt_${Date.now()}`,
        ticketId: ticket.id,
        senderId: input.adminId,
        senderRole: 'ADMIN',
        senderName: 'Soporte y Finanzas',
        message: input.replyMessage,
        createdAt: now,
      });
    }

    this.recordAudit(
      input.adminId,
      'TICKET_UPDATED',
      'SupportTicket',
      ticket.id,
      { status: ticket.status, priority: ticket.priority, resolution: ticket.resolution },
    );

    return ticket;
  }

  /**
   * Añade una respuesta al hilo de mensajes de un caso.
   */
  public addTicketMessage(
    ticketId: string,
    senderId: string,
    senderRole: 'USER' | 'ADMIN',
    senderName: string,
    message: string,
  ): TicketMessage | null {
    const ticket = this.tickets.get(ticketId);
    if (!ticket) return null;

    const now = new Date().toISOString();
    const msg: TicketMessage = {
      id: `msg_tkt_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      ticketId,
      senderId,
      senderRole,
      senderName,
      message,
      createdAt: now,
    };

    ticket.messages.push(msg);
    ticket.updatedAt = now;
    return msg;
  }

  /**
   * Ejecuta una conciliación financiera integral sobre el Ledger.
   * Verifica que: Total Emitido (Faucet) == Total Billeteras Usuarios + Total Comisión Plataforma
   */
  public reconcileLedger(auditedBy: string): ReconciliationReport {
    const transactions = this.ledger.getTransactionHistory();
    let totalTransactionsAudited = transactions.length;
    let totalIssuedCredits = 0;

    // Calcular emisión total desde transacciones TEST_FAUCET
    for (const tx of transactions) {
      if (tx.type === 'TEST_FAUCET' && tx.status === 'POSTED') {
        const creditEntry = tx.entries.find(e => e.direction === 'CREDIT' && e.accountId.startsWith('wallet:'));
        if (creditEntry) {
          totalIssuedCredits += creditEntry.amount;
        }
      }
    }

    // Calcular suma de saldos en billeteras de usuarios y comisión
    const accountIds = new Set<string>();
    for (const tx of transactions) {
      for (const entry of tx.entries) {
        accountIds.add(entry.accountId);
      }
    }

    let totalUserWalletCredits = 0;
    let totalPlatformCommission = 0;

    for (const acc of accountIds) {
      const balance = this.ledger.getBalance(acc);
      if (acc.startsWith('wallet:')) {
        totalUserWalletCredits += Math.max(0, balance);
      } else if (acc === 'platform:commission') {
        totalPlatformCommission += Math.max(0, balance);
      }
    }

    const currentHoldings = totalUserWalletCredits + totalPlatformCommission;
    const discrepancyAmount = Math.abs(totalIssuedCredits - currentHoldings);
    const status = discrepancyAmount === 0 ? 'BALANCED' : 'DISCREPANCY_DETECTED';

    const report: ReconciliationReport = {
      id: `rec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      status,
      totalTransactionsAudited,
      totalIssuedCredits,
      totalUserWalletCredits,
      totalPlatformCommission,
      discrepancyAmount,
      auditedBy,
    };

    this.recordAudit(auditedBy, 'LEDGER_RECONCILED', 'FinancialLedger', 'GLOBAL', {
      status: report.status,
      totalIssued: totalIssuedCredits,
      totalHoldings: currentHoldings,
      discrepancy: discrepancyAmount,
    });

    return report;
  }

  /**
   * Registra una acción administrativa inmutable en la bitácora de auditoría.
   */
  public recordAudit(
    adminId: string,
    action: string,
    targetEntity: string,
    targetId: string,
    details: Record<string, unknown>,
  ): AdminAuditRecord {
    const record: AdminAuditRecord = {
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      adminId,
      action,
      targetEntity,
      targetId,
      details,
    };

    this.auditLog.push(record);
    return record;
  }

  /**
   * Consulta la bitácora de auditoría administrativa.
   */
  public getAuditLog(limit?: number): AdminAuditRecord[] {
    const copy = [...this.auditLog].reverse();
    return limit ? copy.slice(0, limit) : copy;
  }
}
