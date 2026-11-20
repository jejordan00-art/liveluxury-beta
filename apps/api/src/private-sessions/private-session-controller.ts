/**
 * apps/api/src/private-sessions/private-session-controller.ts
 * Controlador HTTP para solicitudes, sala exclusiva y contador servidor de privados TEST - Fase 15.B
 */

import { PrivateSessionEngine } from './private-session-engine.ts';
import type {
  MinuteTickResult,
  PrivateSession,
} from './types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';
import type { AuthSessionPayload } from '../auth/types.ts';

export interface HttpHandlerResult<T> {
  status: number;
  body: ApiResponse<T> | ApiErrorResponse;
}

export class PrivateSessionController {
  private readonly engine: PrivateSessionEngine;

  constructor(engine?: PrivateSessionEngine) {
    this.engine = engine ?? new PrivateSessionEngine();
  }

  public getEngine(): PrivateSessionEngine {
    return this.engine;
  }

  /**
   * POST /api/private-sessions/request - Solicita un show privado validando saldo para 1 minuto
   */
  public handleRequestSession(
    session: AuthSessionPayload | undefined,
    creatorId: string | undefined,
    ratePerMinute: number | undefined,
  ): HttpHandlerResult<PrivateSession> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida para solicitar show privado.',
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

    if (!creatorId || !ratePerMinute || ratePerMinute <= 0 || !Number.isInteger(ratePerMinute)) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Identificador de modelo y tarifa por minuto positiva son requeridos.',
          },
        },
      };
    }

    const result = this.engine.requestSession({
      viewerId: session.userId,
      creatorId,
      ratePerMinute,
    });

    if (result.error || !result.session) {
      const code = result.status === 402 ? 'INSUFFICIENT_FUNDS' : 'REQUEST_ERROR';
      return {
        status: result.status,
        body: {
          success: false,
          error: {
            code,
            message: result.error || 'Error al solicitar sesión privada.',
          },
        },
      };
    }

    return {
      status: 201,
      body: {
        success: true,
        data: result.session,
      },
    };
  }

  /**
   * POST /api/private-sessions/:id/respond - Modelo acepta o rechaza la solicitud
   */
  public handleRespondRequest(
    session: AuthSessionPayload | undefined,
    sessionId: string | undefined,
    action: 'ACCEPT' | 'DECLINE' | undefined,
    reason?: string,
  ): HttpHandlerResult<PrivateSession> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida para responder.',
          },
        },
      };
    }

    if (!sessionId || !action || (action !== 'ACCEPT' && action !== 'DECLINE')) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Identificador de sesión y acción válida (ACCEPT/DECLINE) requeridos.',
          },
        },
      };
    }

    const result = this.engine.respondRequest({
      sessionId,
      creatorId: session.userId,
      action,
      reason,
    });

    if (result.error || !result.session) {
      const code = result.status === 403 ? 'FORBIDDEN' : result.status === 404 ? 'NOT_FOUND' : 'RESPOND_ERROR';
      return {
        status: result.status,
        body: {
          success: false,
          error: {
            code,
            message: result.error || 'Error al responder la solicitud privada.',
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: result.session,
      },
    };
  }

  /**
   * POST /api/private-sessions/:id/start - Inicia formalmente la transmisión en la sala aislada
   */
  public handleStartSession(
    session: AuthSessionPayload | undefined,
    sessionId: string | undefined,
  ): HttpHandlerResult<PrivateSession> {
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

    if (!sessionId) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Identificador de sesión requerido.',
          },
        },
      };
    }

    const result = this.engine.startSession(sessionId, session.userId);
    if (result.error || !result.session) {
      return {
        status: result.status,
        body: {
          success: false,
          error: {
            code: result.status === 403 ? 'FORBIDDEN' : result.status === 404 ? 'NOT_FOUND' : 'START_ERROR',
            message: result.error || 'Error al iniciar la sesión.',
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: result.session,
      },
    };
  }

  /**
   * POST /api/private-sessions/:id/pause - Pausa temporal de privacidad
   */
  public handlePauseSession(
    session: AuthSessionPayload | undefined,
    sessionId: string | undefined,
    reason?: string,
  ): HttpHandlerResult<PrivateSession> {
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

    const result = this.engine.pauseSession(sessionId!, session.userId, reason);
    if (result.error || !result.session) {
      return {
        status: result.status,
        body: {
          success: false,
          error: {
            code: result.status === 403 ? 'FORBIDDEN' : result.status === 404 ? 'NOT_FOUND' : 'PAUSE_ERROR',
            message: result.error || 'Error al pausar la sesión.',
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: result.session,
      },
    };
  }

  /**
   * POST /api/private-sessions/:id/resume - Reanuda la sesión en pausa
   */
  public handleResumeSession(
    session: AuthSessionPayload | undefined,
    sessionId: string | undefined,
  ): HttpHandlerResult<PrivateSession> {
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

    const result = this.engine.resumeSession(sessionId!, session.userId);
    if (result.error || !result.session) {
      return {
        status: result.status,
        body: {
          success: false,
          error: {
            code: result.status === 403 ? 'FORBIDDEN' : result.status === 404 ? 'NOT_FOUND' : 'RESUME_ERROR',
            message: result.error || 'Error al reanudar la sesión.',
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: result.session,
      },
    };
  }

  /**
   * POST /api/private-sessions/:id/end - Finalización voluntaria
   */
  public handleEndSession(
    session: AuthSessionPayload | undefined,
    sessionId: string | undefined,
    reason?: string,
  ): HttpHandlerResult<PrivateSession> {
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

    const result = this.engine.endSession(sessionId!, session.userId, reason);
    if (result.error || !result.session) {
      return {
        status: result.status,
        body: {
          success: false,
          error: {
            code: result.status === 403 ? 'FORBIDDEN' : result.status === 404 ? 'NOT_FOUND' : 'END_ERROR',
            message: result.error || 'Error al finalizar la sesión.',
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: result.session,
      },
    };
  }

  /**
   * POST /api/private-sessions/:id/tick - Cómputo autoritativo de cobro por minuto del servidor
   */
  public handleMinuteTick(
    session: AuthSessionPayload | undefined,
    sessionId: string | undefined,
  ): HttpHandlerResult<MinuteTickResult> {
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

    if (!sessionId) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Identificador de sesión requerido.',
          },
        },
      };
    }

    const currentSession = this.engine.getSession(sessionId);
    if (!currentSession) {
      return {
        status: 404,
        body: {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Sesión no encontrada.',
          },
        },
      };
    }

    // Solo participantes o administradores pueden accionar el tick del servidor
    const isParticipant = currentSession.viewerId === session.userId || currentSession.creatorId === session.userId;
    const isAdmin = session.role === 'ADMIN';

    if (!isParticipant && !isAdmin) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'No autorizado para ejecutar liquidación de sesión.',
          },
        },
      };
    }

    const tickResult = this.engine.processMinuteTick(sessionId);

    return {
      status: 200,
      body: {
        success: true,
        data: tickResult,
      },
    };
  }

  /**
   * GET /api/private-sessions/:id - Consulta de estado de sesión privada
   */
  public handleGetSession(
    session: AuthSessionPayload | undefined,
    sessionId: string | undefined,
  ): HttpHandlerResult<PrivateSession> {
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

    const s = this.engine.getSession(sessionId || '');
    if (!s) {
      return {
        status: 404,
        body: {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Sesión no encontrada.',
          },
        },
      };
    }

    const isParticipant = s.viewerId === session.userId || s.creatorId === session.userId;
    const isAdmin = session.role === 'ADMIN';

    if (!isParticipant && !isAdmin) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'No autorizado para consultar esta sesión privada.',
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: s,
      },
    };
  }
}
