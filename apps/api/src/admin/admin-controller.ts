/**
 * apps/api/src/admin/admin-controller.ts
 * Controlador HTTP para soporte, conciliación financiera y auditoría administrativa - Fase 16.B
 */

import { AdminEngine } from './admin-engine.ts';
import type {
  AdminAuditRecord,
  ReconciliationReport,
  SupportTicket,
  TicketCategory,
  TicketMessage,
  TicketPriority,
  TicketStatus,
} from './types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';
import type { AuthSessionPayload } from '../auth/types.ts';

export interface HttpHandlerResult<T> {
  status: number;
  body: ApiResponse<T> | ApiErrorResponse;
}

export class AdminController {
  private readonly engine: AdminEngine;

  constructor(engine?: AdminEngine) {
    this.engine = engine ?? new AdminEngine();
  }

  public getEngine(): AdminEngine {
    return this.engine;
  }

  /**
   * POST /api/support/tickets - Abre un nuevo ticket de soporte o disputa
   */
  public handleCreateTicket(
    session: AuthSessionPayload | undefined,
    category: TicketCategory | undefined,
    subject: string | undefined,
    description: string | undefined,
    priority?: TicketPriority,
    relatedTransactionId?: string,
    relatedRoomId?: string,
  ): HttpHandlerResult<SupportTicket> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida para reportar un caso.',
          },
        },
      };
    }

    if (!session.isAgeVerified) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'AGE_VERIFICATION_REQUIRED',
            message: 'Verificación de mayoría de edad obligatoria.',
          },
        },
      };
    }

    if (!category || !subject || !description || !subject.trim() || !description.trim()) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Categoría, asunto y descripción son obligatorios.',
          },
        },
      };
    }

    const ticket = this.engine.createTicket({
      userId: session.userId,
      userRole: session.role,
      category,
      priority,
      subject: subject.trim(),
      description: description.trim(),
      relatedTransactionId,
      relatedRoomId,
    });

    return {
      status: 201,
      body: {
        success: true,
        data: ticket,
      },
    };
  }

  /**
   * GET /api/support/tickets - Lista tickets con filtro de rol y estado
   */
  public handleListTickets(
    session: AuthSessionPayload | undefined,
    statusFilter?: TicketStatus,
    categoryFilter?: TicketCategory,
  ): HttpHandlerResult<SupportTicket[]> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida.',
          },
        },
      };
    }

    const isAdmin = session.role === 'ADMIN';
    const userIdFilter = isAdmin ? undefined : session.userId;

    const tickets = this.engine.listTickets({
      userId: userIdFilter,
      status: statusFilter,
      category: categoryFilter,
    });

    return {
      status: 200,
      body: {
        success: true,
        data: tickets,
      },
    };
  }

  /**
   * POST /api/support/tickets/:id/messages - Añade un mensaje al hilo del caso
   */
  public handleAddMessage(
    session: AuthSessionPayload | undefined,
    ticketId: string | undefined,
    message: string | undefined,
  ): HttpHandlerResult<TicketMessage> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida.',
          },
        },
      };
    }

    if (!ticketId || !message || !message.trim()) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Identificador de ticket y mensaje son requeridos.',
          },
        },
      };
    }

    const ticket = this.engine.getTicket(ticketId);
    if (!ticket) {
      return {
        status: 404,
        body: {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Ticket no encontrado.',
          },
        },
      };
    }

    const isOwner = ticket.userId === session.userId;
    const isAdmin = session.role === 'ADMIN';

    if (!isOwner && !isAdmin) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'No tiene permiso para participar en este caso.',
          },
        },
      };
    }

    const senderRole = isAdmin ? 'ADMIN' : 'USER';
    const senderName = isAdmin ? 'Soporte y Finanzas' : (session.username || session.email.split('@')[0]);

    const msg = this.engine.addTicketMessage(
      ticketId,
      session.userId,
      senderRole,
      senderName,
      message.trim(),
    );

    return {
      status: 201,
      body: {
        success: true,
        data: msg!,
      },
    };
  }

  /**
   * PATCH /api/admin/support/tickets/:id - Administrador actualiza o resuelve caso (Solo ADMIN)
   */
  public handleUpdateTicket(
    session: AuthSessionPayload | undefined,
    ticketId: string | undefined,
    status?: TicketStatus,
    priority?: TicketPriority,
    resolution?: string,
    replyMessage?: string,
  ): HttpHandlerResult<SupportTicket> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida.',
          },
        },
      };
    }

    if (session.role !== 'ADMIN') {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Acceso restringido a administradores.',
          },
        },
      };
    }

    if (!ticketId) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Identificador de ticket requerido.',
          },
        },
      };
    }

    const updated = this.engine.updateTicket({
      ticketId,
      adminId: session.userId,
      status,
      priority,
      resolution,
      replyMessage,
    });

    if (!updated) {
      return {
        status: 404,
        body: {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Ticket no encontrado.',
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: updated,
      },
    };
  }

  /**
   * POST /api/admin/finance/reconcile - Ejecuta conciliación financiera global del Ledger (Solo ADMIN)
   */
  public handleReconcileLedger(session: AuthSessionPayload | undefined): HttpHandlerResult<ReconciliationReport> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida.',
          },
        },
      };
    }

    if (session.role !== 'ADMIN') {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Solo administradores pueden ejecutar conciliaciones financieras.',
          },
        },
      };
    }

    const report = this.engine.reconcileLedger(session.userId);

    return {
      status: 200,
      body: {
        success: true,
        data: report,
      },
    };
  }

  /**
   * GET /api/admin/audit-log - Consulta bitácora de auditoría administrativa (Solo ADMIN)
   */
  public handleGetAuditLog(session: AuthSessionPayload | undefined, limit?: number): HttpHandlerResult<AdminAuditRecord[]> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida.',
          },
        },
      };
    }

    if (session.role !== 'ADMIN') {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Acceso restringido a administradores.',
          },
        },
      };
    }

    const logs = this.engine.getAuditLog(limit);

    return {
      status: 200,
      body: {
        success: true,
        data: logs,
      },
    };
  }
}
