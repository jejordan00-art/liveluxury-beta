/**
 * apps/api/src/pilot-rollout/pilot-rollout-controller.ts
 * Controlador HTTP para gestión de piloto controlado, compuertas de salud y rollback - Fase 24.B
 */

import { PilotRolloutEngine } from './pilot-rollout-engine.ts';
import type {
  PilotHealthMetricsInput,
  PilotStatusSummary,
  RolloutFeatureFlag,
  UserPilotEligibility,
} from './types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';
import type { AuthSessionPayload } from '../auth/types.ts';

export interface HttpHandlerResult<T> {
  status: number;
  body: ApiResponse<T> | ApiErrorResponse;
}

export interface EligibilityCheckInput {
  featureKey?: string;
  userCountry?: string;
  kycVerified?: boolean;
}

export interface RollbackTriggerInput {
  reason: string;
}

export class PilotRolloutController {
  private readonly engine: PilotRolloutEngine;

  constructor(engine?: PilotRolloutEngine) {
    this.engine = engine ?? new PilotRolloutEngine();
  }

  public getEngine(): PilotRolloutEngine {
    return this.engine;
  }

  /**
   * POST /api/pilot/eligibility
   * Evalúa la elegibilidad del usuario para el piloto controlado y sus características asignadas.
   */
  public handleCheckEligibility(
    session: AuthSessionPayload | undefined,
    input: EligibilityCheckInput = {}
  ): HttpHandlerResult<UserPilotEligibility> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Se requiere sesión activa para consultar elegibilidad en el piloto.',
          },
        },
      };
    }

    const country = (input.userCountry || session.country || 'CO').toUpperCase();
    const isAgeVerified = session.isAgeVerified ?? false;
    const kycVerified = input.kycVerified ?? false;

    // Regla territorial: Colombia única región autorizada en piloto
    if (country !== 'CO') {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'TERRITORIAL_RESTRICTION_ACTIVE',
            message: 'El acceso al piloto está estrictamente limitado a Colombia (CO).',
          },
        },
      };
    }

    // Regla de mayoría de edad obligatoria
    if (!isAgeVerified) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'AGE_VERIFICATION_REQUIRED',
            message: 'Se requiere verificación estricta de mayoría de edad para ingresar al piloto.',
          },
        },
      };
    }

    // Regla KYC obligatoria para modelos
    if (session.role === 'MODEL' && !kycVerified) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'KYC_VERIFICATION_REQUIRED',
            message: 'Las creadoras deben contar con verificación KYC aprobada para emitir en el piloto.',
          },
        },
      };
    }

    const result = this.engine.evaluateUserEligibility(
      session.userId,
      isAgeVerified,
      kycVerified,
      session.role,
      country,
      input.featureKey
    );

    return {
      status: 200,
      body: {
        success: true,
        data: result,
      },
    };
  }

  /**
   * GET /api/admin/pilot/summary
   * Obtiene el resumen de estado del piloto y compuertas de salud (Solo ADMIN).
   */
  public handleGetPilotSummary(
    session: AuthSessionPayload | undefined,
    metricsInput?: PilotHealthMetricsInput
  ): HttpHandlerResult<PilotStatusSummary> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Se requiere autenticación para consultar el resumen del piloto.',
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
            code: 'ACCESS_DENIED',
            message: 'Solo administradores autorizados pueden consultar las métricas del piloto.',
          },
        },
      };
    }

    const defaultMetrics: PilotHealthMetricsInput = metricsInput ?? {
      errorRatePercent: 0.2,
      streamDropPercent: 1.5,
      supportEscalationsCount: 2,
      avgLatencyMs: 240,
    };

    const summary = this.engine.evaluateHealthGates(defaultMetrics);

    return {
      status: 200,
      body: {
        success: true,
        data: summary,
      },
    };
  }

  /**
   * POST /api/admin/pilot/flags
   * Actualiza o crea una bandera de funcionalidad del piloto (Solo ADMIN).
   */
  public handleUpdateFeatureFlag(
    session: AuthSessionPayload | undefined,
    flag: RolloutFeatureFlag
  ): HttpHandlerResult<RolloutFeatureFlag> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Se requiere autenticación para actualizar banderas de funcionalidad.',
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
            code: 'ACCESS_DENIED',
            message: 'Solo administradores autorizados pueden modificar la configuración de banderas.',
          },
        },
      };
    }

    if (!flag || !flag.key || typeof flag.percentage !== 'number' || flag.percentage < 0 || flag.percentage > 100) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_FLAG_CONFIG',
            message: 'La configuración de la bandera es inválida o el porcentaje está fuera del rango 0-100.',
          },
        },
      };
    }

    this.engine.setFeatureFlag(flag);

    return {
      status: 200,
      body: {
        success: true,
        data: flag,
      },
    };
  }

  /**
   * POST /api/admin/pilot/health-check
   * Evalúa métricas en tiempo real contra compuertas de salud operativas (Solo ADMIN).
   */
  public handleEvaluateHealth(
    session: AuthSessionPayload | undefined,
    metrics: PilotHealthMetricsInput
  ): HttpHandlerResult<PilotStatusSummary> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Se requiere autenticación para evaluar compuertas de salud.',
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
            code: 'ACCESS_DENIED',
            message: 'Solo administradores autorizados pueden evaluar compuertas de salud.',
          },
        },
      };
    }

    if (!metrics || typeof metrics.errorRatePercent !== 'number' || typeof metrics.streamDropPercent !== 'number') {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_METRICS_INPUT',
            message: 'Las métricas proporcionadas son incompletas o de formato inválido.',
          },
        },
      };
    }

    const summary = this.engine.evaluateHealthGates(metrics);

    return {
      status: 200,
      body: {
        success: true,
        data: summary,
      },
    };
  }

  /**
   * POST /api/admin/pilot/rollback
   * Activa manualmente reversión de emergencia (Auto-Rollback) (Solo ADMIN).
   */
  public handleTriggerRollback(
    session: AuthSessionPayload | undefined,
    input: RollbackTriggerInput
  ): HttpHandlerResult<PilotStatusSummary> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Se requiere autenticación para activar reversión de emergencia.',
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
            code: 'ACCESS_DENIED',
            message: 'Solo administradores autorizados pueden accionar reversiones de emergencia.',
          },
        },
      };
    }

    if (!input || !input.reason || input.reason.trim().length === 0) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_ROLLBACK_REASON',
            message: 'Es obligatorio registrar un motivo detallado para activar la reversión de emergencia.',
          },
        },
      };
    }

    this.engine.triggerEmergencyRollback(input.reason.trim());

    const summary = this.engine.evaluateHealthGates({
      errorRatePercent: 0,
      streamDropPercent: 0,
      supportEscalationsCount: 0,
      avgLatencyMs: 0,
    });

    return {
      status: 200,
      body: {
        success: true,
        data: summary,
      },
    };
  }

  /**
   * POST /api/admin/pilot/reset-rollback
   * Restablece el estado de reversión de emergencia y normaliza el piloto (Solo ADMIN).
   */
  public handleResetRollback(
    session: AuthSessionPayload | undefined
  ): HttpHandlerResult<PilotStatusSummary> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Se requiere autenticación para reiniciar el estado de reversión.',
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
            code: 'ACCESS_DENIED',
            message: 'Solo administradores autorizados pueden reiniciar el estado de reversión.',
          },
        },
      };
    }

    this.engine.resetRollback();

    const summary = this.engine.evaluateHealthGates({
      errorRatePercent: 0.1,
      streamDropPercent: 0.5,
      supportEscalationsCount: 1,
      avgLatencyMs: 220,
    });

    return {
      status: 200,
      body: {
        success: true,
        data: summary,
      },
    };
  }
}
