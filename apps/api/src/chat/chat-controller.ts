/**
 * apps/api/src/chat/chat-controller.ts
 * Controlador HTTP para mensajería en tiempo real, moderación, silenciamientos y reportes - Fase 13.B
 */

import { ChatEngine } from './chat-engine.ts';
import type {
  ChatMessage,
  ChatReport,
  MuteRecord,
  ReportReason,
} from './types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';
import type { AuthSessionPayload } from '../auth/types.ts';

export interface HttpHandlerResult<T> {
  status: number;
  body: ApiResponse<T> | ApiErrorResponse;
}

export class ChatController {
  private readonly engine: ChatEngine;

  constructor(engine?: ChatEngine) {
    this.engine = engine ?? new ChatEngine();
  }

  public getEngine(): ChatEngine {
    return this.engine;
  }

  /**
   * POST /api/rooms/:id/chat/messages - Envía un mensaje a la sala con filtrado y anti-flood
   */
  public handleSendMessage(
    roomId: string | undefined,
    session: AuthSessionPayload | undefined,
    content: string | undefined,
    type?: 'TEXT' | 'TIP_ANNOUNCEMENT' | 'SYSTEM',
    tipAmount?: number,
  ): HttpHandlerResult<ChatMessage> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Se requiere iniciar sesión para participar en el chat.',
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

    if (!roomId || !roomId.trim()) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El identificador de sala es obligatorio.',
          },
        },
      };
    }

    if (content === undefined || content === null) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El contenido del mensaje es obligatorio.',
          },
        },
      };
    }

    const result = this.engine.processMessage({
      roomId,
      senderId: session.userId,
      senderUsername: session.username || session.email.split('@')[0],
      senderRole: session.role,
      content,
      type: type ?? 'TEXT',
      tipAmount,
    });

    if (result.error || !result.message) {
      const errorCodeMap: Record<number, string> = {
        400: 'INVALID_MESSAGE_CONTENT',
        403: 'USER_MUTED',
        422: 'MESSAGE_BLOCKED_POLICY',
        429: 'RATE_LIMIT_EXCEEDED',
      };

      return {
        status: result.status,
        body: {
          success: false,
          error: {
            code: errorCodeMap[result.status] || 'CHAT_ERROR',
            message: result.error || 'Error al procesar el mensaje.',
          },
        },
      };
    }

    return {
      status: 201,
      body: {
        success: true,
        data: result.message,
      },
    };
  }

  /**
   * POST /api/rooms/:id/chat/mute - Silencia a un participante en la sala
   */
  public handleMuteUser(
    roomId: string | undefined,
    session: AuthSessionPayload | undefined,
    targetUserId: string | undefined,
    durationMinutes: number | undefined,
    reason: string | undefined,
    roomOwnerId?: string,
  ): HttpHandlerResult<MuteRecord> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida para moderar.',
          },
        },
      };
    }

    const isOwner = session.role === 'MODEL' && (!roomOwnerId || session.userId === roomOwnerId);
    const isAdmin = session.role === 'ADMIN';

    if (!isOwner && !isAdmin) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Solo el creador titular de la sala o administradores pueden silenciar usuarios.',
          },
        },
      };
    }

    if (!roomId || !targetUserId || !durationMinutes) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Parámetros incompletos para silenciar al usuario.',
          },
        },
      };
    }

    const record = this.engine.muteUser(
      roomId,
      targetUserId,
      durationMinutes,
      reason || 'Moderación por conducta inapropiada',
      session.userId,
    );

    return {
      status: 200,
      body: {
        success: true,
        data: record,
      },
    };
  }

  /**
   * DELETE /api/rooms/:id/chat/mute/:userId - Remueve el silencio de un usuario
   */
  public handleUnmuteUser(
    roomId: string | undefined,
    session: AuthSessionPayload | undefined,
    targetUserId: string | undefined,
    roomOwnerId?: string,
  ): HttpHandlerResult<{ unmuted: boolean }> {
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

    const isOwner = session.role === 'MODEL' && (!roomOwnerId || session.userId === roomOwnerId);
    const isAdmin = session.role === 'ADMIN';

    if (!isOwner && !isAdmin) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Permiso denegado para remover silencio.',
          },
        },
      };
    }

    if (!roomId || !targetUserId) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Parámetros incompletos.',
          },
        },
      };
    }

    const unmuted = this.engine.unmuteUser(roomId, targetUserId);

    return {
      status: 200,
      body: {
        success: true,
        data: { unmuted },
      },
    };
  }

  /**
   * POST /api/rooms/:id/chat/reports - Registra un reporte de usuario
   */
  public handleCreateReport(
    roomId: string | undefined,
    session: AuthSessionPayload | undefined,
    reportedUserId: string | undefined,
    reason: ReportReason | undefined,
    messageId?: string,
    notes?: string,
  ): HttpHandlerResult<ChatReport> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Debe iniciar sesión para reportar un incidente.',
          },
        },
      };
    }

    if (!roomId || !reportedUserId || !reason) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Parámetros obligatorios faltantes para el reporte.',
          },
        },
      };
    }

    const report = this.engine.createReport({
      roomId,
      reportedUserId,
      reporterUserId: session.userId,
      reason,
      messageId,
      notes,
    });

    return {
      status: 201,
      body: {
        success: true,
        data: report,
      },
    };
  }

  /**
   * GET /api/admin/chat/reports - Consulta cola de reportes pendientes (Solo ADMIN)
   */
  public handleGetPendingReports(session: AuthSessionPayload | undefined): HttpHandlerResult<ChatReport[]> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Sesión administrativa requerida.',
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
            message: 'Acceso restringido a moderadores y administradores.',
          },
        },
      };
    }

    const reports = this.engine.getPendingReports();

    return {
      status: 200,
      body: {
        success: true,
        data: reports,
      },
    };
  }

  /**
   * POST /api/admin/chat/reports/:reportId/review - Dictamina resolución de reporte con supervisión humana
   */
  public handleReviewReport(
    reportId: string | undefined,
    session: AuthSessionPayload | undefined,
    action: 'ACTIONED' | 'DISMISSED' | undefined,
    actionDetails?: string,
  ): HttpHandlerResult<ChatReport> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Sesión administrativa requerida.',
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
            message: 'Acceso restringido a moderadores y administradores.',
          },
        },
      };
    }

    if (!reportId || !action) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Identificador de reporte y acción requeridos.',
          },
        },
      };
    }

    const reviewed = this.engine.reviewReport(reportId, session.userId, action, actionDetails);

    if (!reviewed) {
      return {
        status: 404,
        body: {
          success: false,
          error: {
            code: 'REPORT_NOT_FOUND',
            message: 'El reporte especificado no existe.',
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: reviewed,
      },
    };
  }
}
