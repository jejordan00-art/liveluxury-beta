/**
 * apps/api/src/ai-analytics/ai-analytics-controller.ts
 * Controlador HTTP para analítica agregada, alertas tempranas de calidad y recomendaciones IA.
 */

import { AiAnalyticsEngine } from './ai-analytics-engine.ts';
import type {
  AiRecommendation,
  AnalyticsPeriod,
  CreatorPerformanceSummary,
  EarlyQualityAlert,
  LiveTelemetryPayload,
  PlatformMacroAnalytics,
} from './types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';
import type { AuthSessionPayload } from '../auth/types.ts';

export interface HttpHandlerResult<T> {
  status: number;
  body: ApiResponse<T> | ApiErrorResponse;
}

export interface TelemetryEvaluateInput {
  sessionId?: string;
  creatorId?: string;
  currentBitrateKbps?: number;
  currentFps?: number;
  packetLossPercent?: number;
  currentViewers?: number;
  previousViewers?: number;
  minutesSinceLastChat?: number;
}

export interface DismissRecommendationInput {
  recommendationId?: string;
}

export class AiAnalyticsController {
  private readonly engine: AiAnalyticsEngine;

  constructor(engine?: AiAnalyticsEngine) {
    this.engine = engine ?? new AiAnalyticsEngine();
  }

  public getEngine(): AiAnalyticsEngine {
    return this.engine;
  }

  /**
   * GET /api/analytics/creator/summary - Resumen agregado de rendimiento para creadoras.
   */
  public handleGetCreatorSummary(
    session: AuthSessionPayload | undefined,
    creatorIdQuery?: string,
    periodQuery?: AnalyticsPeriod
  ): HttpHandlerResult<CreatorPerformanceSummary> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión para acceder a las métricas del canal.',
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

    // Espectadores o anónimos no tienen acceso a métricas de creador
    if (session.role !== 'MODEL' && session.role !== 'ADMIN') {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'CREATOR_METRICS_RESTRICTED',
            message: 'Acceso restringido: las métricas de rendimiento son exclusivas para creadoras o administración.',
          },
        },
      };
    }

    const targetCreatorId = creatorIdQuery || session.userId;

    // Una creadora no puede inspeccionar las métricas de otra creadora
    if (session.role === 'MODEL' && targetCreatorId !== session.userId) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'ACCESS_DENIED',
            message: 'No está autorizado para consultar métricas de otro canal.',
          },
        },
      };
    }

    const validPeriods: AnalyticsPeriod[] = ['7d', '30d', 'all'];
    const period: AnalyticsPeriod = validPeriods.includes(periodQuery as AnalyticsPeriod)
      ? (periodQuery as AnalyticsPeriod)
      : '30d';

    const summary = this.engine.getCreatorPerformanceSummary(targetCreatorId, period);

    return {
      status: 200,
      body: {
        success: true,
        data: summary,
      },
    };
  }

  /**
   * POST /api/analytics/telemetry/evaluate - Evalúa telemetría en vivo y devuelve alertas de calidad.
   */
  public handleEvaluateTelemetry(
    session: AuthSessionPayload | undefined,
    input: TelemetryEvaluateInput
  ): HttpHandlerResult<EarlyQualityAlert[]> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión para transmitir telemetría.',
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

    if (session.role !== 'MODEL' && session.role !== 'ADMIN') {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'TELEMETRY_RESTRICTED',
            message: 'La evaluación de telemetría es exclusiva para emisoras autorizadas.',
          },
        },
      };
    }

    if (!input.sessionId || typeof input.sessionId !== 'string') {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El identificador de sesión (sessionId) es obligatorio.',
          },
        },
      };
    }

    const creatorId = input.creatorId || session.userId;
    if (session.role === 'MODEL' && creatorId !== session.userId) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'ACCESS_DENIED',
            message: 'No puede enviar telemetría en nombre de otra creadora.',
          },
        },
      };
    }

    const payload: LiveTelemetryPayload = {
      sessionId: input.sessionId,
      creatorId,
      currentBitrateKbps: Math.max(0, Number(input.currentBitrateKbps) || 0),
      currentFps: Math.max(0, Number(input.currentFps) || 0),
      packetLossPercent: Math.max(0, Number(input.packetLossPercent) || 0),
      currentViewers: Math.max(0, Number(input.currentViewers) || 0),
      previousViewers: Math.max(0, Number(input.previousViewers) || 0),
      minutesSinceLastChat: Math.max(0, Number(input.minutesSinceLastChat) || 0),
    };

    const alerts = this.engine.evaluateLiveTelemetry(payload);

    return {
      status: 200,
      body: {
        success: true,
        data: alerts,
      },
    };
  }

  /**
   * GET /api/analytics/creator/recommendations - Recomendaciones inteligentes para el canal.
   */
  public handleGetCreatorRecommendations(
    session: AuthSessionPayload | undefined,
    creatorIdQuery?: string
  ): HttpHandlerResult<AiRecommendation[]> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión para acceder a las recomendaciones.',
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

    if (session.role !== 'MODEL' && session.role !== 'ADMIN') {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'CREATOR_RECOMMENDATIONS_RESTRICTED',
            message: 'Acceso restringido: las recomendaciones son exclusivas para creadoras o administración.',
          },
        },
      };
    }

    const targetCreatorId = creatorIdQuery || session.userId;

    if (session.role === 'MODEL' && targetCreatorId !== session.userId) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'ACCESS_DENIED',
            message: 'No está autorizado para ver las recomendaciones de otra creadora.',
          },
        },
      };
    }

    const recs = this.engine.generateCreatorRecommendations(targetCreatorId);

    return {
      status: 200,
      body: {
        success: true,
        data: recs,
      },
    };
  }

  /**
   * POST /api/analytics/creator/recommendations/dismiss - Descarta una recomendación sugerida.
   */
  public handleDismissRecommendation(
    session: AuthSessionPayload | undefined,
    input: DismissRecommendationInput
  ): HttpHandlerResult<{ dismissed: boolean; recommendationId: string }> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión para gestionar recomendaciones.',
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

    if (session.role !== 'MODEL' && session.role !== 'ADMIN') {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Acción no permitida para este rol.',
          },
        },
      };
    }

    if (!input.recommendationId || typeof input.recommendationId !== 'string') {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El identificador de la recomendación (recommendationId) es obligatorio.',
          },
        },
      };
    }

    const creatorId = session.userId;
    this.engine.dismissRecommendation(creatorId, input.recommendationId);

    return {
      status: 200,
      body: {
        success: true,
        data: {
          dismissed: true,
          recommendationId: input.recommendationId,
        },
      },
    };
  }

  /**
   * GET /api/admin/analytics/platform - Métricas macro agregadas de plataforma exclusivas para ADMIN.
   */
  public handleGetPlatformMacroAnalytics(
    session: AuthSessionPayload | undefined,
    activeRooms = 0,
    currentLiveViewers = 0
  ): HttpHandlerResult<PlatformMacroAnalytics> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión como administrador para acceder a la macro analítica.',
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
            code: 'ADMIN_ROLE_REQUIRED',
            message: 'Acceso restringido: se requiere rol de administrador para consultar la macro analítica de plataforma.',
          },
        },
      };
    }

    const macro = this.engine.getPlatformMacroAnalytics(activeRooms, currentLiveViewers);

    return {
      status: 200,
      body: {
        success: true,
        data: macro,
      },
    };
  }
}
