/**
 * apps/api/src/ai/ai-controller.ts
 * Controlador HTTP para integración API NestJS ↔ FastAPI de IA - Fase 18.B
 */

import { AiServiceClient } from './ai-service-client.ts';
import type {
  AiClientExecutionResult,
  AiHealthResponse,
  AiMetricsResponse,
  AiTextInspectResponse,
} from './types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';
import type { AuthSessionPayload } from '../auth/types.ts';

export interface HttpHandlerResult<T> {
  status: number;
  body: ApiResponse<T> | ApiErrorResponse;
}

export interface InspectTextInput {
  text?: string;
  context?: 'chat' | 'profile' | 'support';
}

export class AiController {
  private readonly client: AiServiceClient;

  constructor(client?: AiServiceClient) {
    this.client = client ?? new AiServiceClient();
  }

  public getClient(): AiServiceClient {
    return this.client;
  }

  /**
   * GET /api/admin/ai/health - Diagnóstico del microservicio de IA (exclusivo ADMIN).
   */
  public async handleGetHealth(session: AuthSessionPayload | undefined): Promise<HttpHandlerResult<AiHealthResponse>> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida para consultar telemetría de IA.',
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
            message: 'Acceso restringido exclusivamente a administradores del sistema.',
          },
        },
      };
    }

    const health = await this.client.checkHealth();
    return {
      status: 200,
      body: {
        success: true,
        data: health,
      },
    };
  }

  /**
   * GET /api/admin/ai/metrics - Métricas operativas del microservicio de IA (exclusivo ADMIN).
   */
  public async handleGetMetrics(session: AuthSessionPayload | undefined): Promise<HttpHandlerResult<AiMetricsResponse>> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida para consultar métricas de IA.',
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
            message: 'Acceso restringido exclusivamente a administradores del sistema.',
          },
        },
      };
    }

    try {
      const metrics = await this.client.fetchMetrics();
      return {
        status: 200,
        body: {
          success: true,
          data: metrics,
        },
      };
    } catch (err) {
      return {
        status: 503,
        body: {
          success: false,
          error: {
            code: 'AI_SERVICE_UNAVAILABLE',
            message: `No fue posible recuperar métricas del microservicio de IA: ${err instanceof Error ? err.message : String(err)}`,
          },
        },
      };
    }
  }

  /**
   * POST /api/admin/ai/circuit-breaker - Control del interruptor de emergencia de IA (exclusivo ADMIN).
   */
  public async handleToggleCircuitBreaker(
    session: AuthSessionPayload | undefined,
    trip: boolean | undefined,
  ): Promise<HttpHandlerResult<{ circuitBreakerOpen: boolean; message: string }>> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida para operar el circuit breaker de IA.',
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
            message: 'Acceso restringido exclusivamente a administradores del sistema.',
          },
        },
      };
    }

    if (typeof trip !== 'boolean') {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: "El parámetro 'trip' es obligatorio y debe ser un valor booleano.",
          },
        },
      };
    }

    const result = await this.client.toggleCircuitBreaker(trip);
    return {
      status: 200,
      body: {
        success: true,
        data: {
          circuitBreakerOpen: result.circuitBreakerOpen,
          message: result.message,
        },
      },
    };
  }

  /**
   * POST /api/ai/inspect - Inspección de texto con fallback automático ante caídas de IA.
   */
  public async handleInspectText(
    session: AuthSessionPayload | undefined,
    input: InspectTextInput,
  ): Promise<HttpHandlerResult<AiClientExecutionResult<AiTextInspectResponse>>> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión para utilizar la asistencia de IA.',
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

    if (!input.text || typeof input.text !== 'string' || input.text.trim().length === 0) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El texto a inspeccionar no puede estar vacío.',
          },
        },
      };
    }

    if (input.text.length > 2000) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El texto excede el límite máximo permitido de 2000 caracteres.',
          },
        },
      };
    }

    const result = await this.client.inspectText({
      text: input.text.trim(),
      context: input.context ?? 'chat',
      userId: session.userId,
    });

    return {
      status: 200,
      body: {
        success: true,
        data: result,
      },
    };
  }
}
