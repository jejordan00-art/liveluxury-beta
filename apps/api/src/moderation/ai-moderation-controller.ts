/**
 * apps/api/src/moderation/ai-moderation-controller.ts
 * Controlador HTTP para moderación asistida por IA y revisión humana priorizada - Fase 19.B
 */

import { AiModerationEngine } from './ai-moderation-engine.ts';
import type {
  AiModerationTask,
  AiSeverityLevel,
  ModerationEntityType,
  ModerationEvaluationResult,
} from './types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';
import type { AuthSessionPayload } from '../auth/types.ts';

export interface HttpHandlerResult<T> {
  status: number;
  body: ApiResponse<T> | ApiErrorResponse;
}

export interface EvaluateContentInput {
  entityType?: ModerationEntityType;
  entityId?: string;
  roomId?: string;
  content?: string;
}

export interface ResolveTaskInput {
  decision?: 'CONFIRM_PENALTY' | 'DISMISS';
  action?: 'WARN_USER' | 'MUTE_USER' | 'SUSPEND_USER' | 'NO_ACTION';
  notes?: string;
}

export class AiModerationController {
  private readonly engine: AiModerationEngine;

  constructor(engine?: AiModerationEngine) {
    this.engine = engine ?? new AiModerationEngine();
  }

  public getEngine(): AiModerationEngine {
    return this.engine;
  }

  /**
   * POST /api/moderation/evaluate - Evalúa contenido textual y lo encola si requiere revisión.
   */
  public async handleEvaluateContent(
    session: AuthSessionPayload | undefined,
    input: EvaluateContentInput,
  ): Promise<HttpHandlerResult<ModerationEvaluationResult>> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión para enviar contenido a revisión.',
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

    if (!input.content || typeof input.content !== 'string' || input.content.trim().length === 0) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El contenido a evaluar no puede estar vacío.',
          },
        },
      };
    }

    if (input.content.length > 2000) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El contenido excede el límite permitido de 2000 caracteres.',
          },
        },
      };
    }

    if (!input.entityType || !input.entityId) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'entityType y entityId son requeridos.',
          },
        },
      };
    }

    const task = await this.engine.evaluateAndEnqueue({
      entityType: input.entityType,
      entityId: input.entityId,
      roomId: input.roomId,
      authorId: session.userId,
      content: input.content.trim(),
    });

    if (task.suggestedAction === 'BLOCK') {
      return {
        status: 422,
        body: {
          success: false,
          error: {
            code: 'CONTENT_BLOCKED_BY_SAFETY',
            message: `Contenido bloqueado preventivamente por políticas de seguridad: ${task.explanation}`,
            details: {
              taskId: task.id,
              severity: task.severity,
              category: task.category,
              explanation: task.explanation,
            },
          },
        },
      };
    }

    const isFlagged = task.suggestedAction === 'FLAG' || task.suggestedAction === 'ESCALATE_HUMAN';

    return {
      status: 200,
      body: {
        success: true,
        data: {
          task,
          allowed: true,
          flagged: isFlagged,
        },
      },
    };
  }

  /**
   * GET /api/admin/moderation/queue - Bandeja de moderación humana priorizada (exclusivo ADMIN).
   */
  public handleGetPendingQueue(
    session: AuthSessionPayload | undefined,
    severityFilter?: AiSeverityLevel,
  ): HttpHandlerResult<AiModerationTask[]> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida para acceder a la cola de moderación.',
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
            message: 'Acceso restringido exclusivamente a moderadores y administradores.',
          },
        },
      };
    }

    let queue = this.engine.getPrioritizedQueue();
    if (severityFilter) {
      queue = queue.filter(t => t.severity === severityFilter);
    }

    return {
      status: 200,
      body: {
        success: true,
        data: queue,
      },
    };
  }

  /**
   * POST /api/admin/moderation/resolve/:taskId - Dictamen humano obligatorio sobre un reporte (exclusivo ADMIN).
   */
  public handleResolveTask(
    session: AuthSessionPayload | undefined,
    taskId: string | undefined,
    resolution: ResolveTaskInput,
  ): HttpHandlerResult<AiModerationTask> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida para dictaminar resoluciones de moderación.',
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
            message: 'Acceso restringido exclusivamente a moderadores y administradores.',
          },
        },
      };
    }

    if (!taskId) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El identificador de la tarea taskId es obligatorio.',
          },
        },
      };
    }

    if (!resolution.decision || (resolution.decision !== 'CONFIRM_PENALTY' && resolution.decision !== 'DISMISS')) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: "El campo 'decision' es obligatorio y debe ser 'CONFIRM_PENALTY' o 'DISMISS'.",
          },
        },
      };
    }

    if (!resolution.notes || resolution.notes.trim().length === 0) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Las notas de justificación son obligatorias para el dictamen humano.',
          },
        },
      };
    }

    try {
      const updated = this.engine.resolveTaskByHuman(taskId, {
        reviewerUserId: session.userId,
        decision: resolution.decision,
        action: resolution.action,
        notes: resolution.notes.trim(),
      });

      return {
        status: 200,
        body: {
          success: true,
          data: updated,
        },
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('no encontrada')) {
        return {
          status: 404,
          body: {
            success: false,
            error: {
              code: 'TASK_NOT_FOUND',
              message: msg,
            },
          },
        };
      }
      if (msg.includes('ya fue revisada')) {
        return {
          status: 409,
          body: {
            success: false,
            error: {
              code: 'TASK_ALREADY_REVIEWED',
              message: msg,
            },
          },
        };
      }
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'BAD_REQUEST',
            message: msg,
          },
        },
      };
    }
  }

  /**
   * GET /api/admin/moderation/tasks/:taskId - Detalle de una tarea específica (exclusivo ADMIN).
   */
  public handleGetTaskDetails(
    session: AuthSessionPayload | undefined,
    taskId: string | undefined,
  ): HttpHandlerResult<AiModerationTask> {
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

    if (!taskId) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'taskId es requerido.',
          },
        },
      };
    }

    const task = this.engine.getTask(taskId);
    if (!task) {
      return {
        status: 404,
        body: {
          success: false,
          error: {
            code: 'TASK_NOT_FOUND',
            message: `Tarea '${taskId}' no encontrada.`,
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: task,
      },
    };
  }
}
