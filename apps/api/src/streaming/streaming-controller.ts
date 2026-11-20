/**
 * apps/api/src/streaming/streaming-controller.ts
 * Controlador HTTP para unirse a salas WebRTC, obtener tokens efímeros y gestionar estado - Fase 12.B
 */

import { StreamingEngine } from './streaming-engine.ts';
import type { JoinRoomResult, LiveRoomRecord, LiveStreamStatus } from './types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';
import type { AuthSessionPayload } from '../auth/types.ts';

export interface HttpHandlerResult<T> {
  status: number;
  body: ApiResponse<T> | ApiErrorResponse;
}

export class StreamingController {
  private readonly engine: StreamingEngine;

  constructor(engine?: StreamingEngine) {
    this.engine = engine ?? new StreamingEngine();
  }

  public getEngine(): StreamingEngine {
    return this.engine;
  }

  /**
   * POST /api/rooms/:id/join - Obtiene un token efímero LiveKit WebRTC para conectarse a la sala
   */
  public handleJoinRoom(
    roomId: string | undefined,
    session: AuthSessionPayload | undefined,
    participantName?: string
  ): HttpHandlerResult<JoinRoomResult> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Se requiere iniciar sesión para conectarse a la sala.',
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
            message: 'El identificador de la sala es obligatorio.',
          },
        },
      };
    }

    const tokenRes = this.engine.generateJoinToken(roomId, session, participantName);
    if (!tokenRes.success || !tokenRes.result) {
      const isEnded = tokenRes.error?.includes('finalizado');
      const isBlockedKyc = tokenRes.error?.includes('KYC');

      return {
        status: isEnded ? 410 : isBlockedKyc ? 403 : 404,
        body: {
          success: false,
          error: {
            code: isEnded ? 'ROOM_ENDED' : isBlockedKyc ? 'KYC_BLOCKED' : 'ROOM_NOT_FOUND',
            message: tokenRes.error ?? 'Error al ingresar a la sala de streaming.',
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: tokenRes.result,
      },
    };
  }

  /**
   * GET /api/rooms/:id/status - Consulta el estado actual de la sala
   */
  public handleGetRoomStatus(roomId?: string): HttpHandlerResult<LiveRoomRecord> {
    if (!roomId || !roomId.trim()) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El identificador de la sala es obligatorio.',
          },
        },
      };
    }

    const room = this.engine.getRoom(roomId);
    if (!room) {
      return {
        status: 404,
        body: {
          success: false,
          error: {
            code: 'ROOM_NOT_FOUND',
            message: 'La sala de transmisión especificada no existe.',
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: room,
      },
    };
  }

  /**
   * PATCH /api/rooms/:id/status - Actualiza el estado de la transmisión (pausa de privacidad / fin)
   */
  public handleUpdateRoomStatus(
    roomId: string | undefined,
    session: AuthSessionPayload | undefined,
    newStatus: LiveStreamStatus
  ): HttpHandlerResult<LiveRoomRecord> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Debe iniciar sesión para modificar el estado de la sala.',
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
            message: 'El identificador de la sala es obligatorio.',
          },
        },
      };
    }

    const result = this.engine.updateRoomStatus(roomId, session.userId, newStatus);
    if (!result.success || !result.room) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: result.error ?? 'No tiene autorización para modificar esta sala.',
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: result.room,
      },
    };
  }
}
