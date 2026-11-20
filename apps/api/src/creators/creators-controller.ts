/**
 * apps/api/src/creators/creators-controller.ts
 * Controlador HTTP para el directorio, perfiles, actualización y seguimiento de creadores - Fase 11.B
 */

import { CreatorsEngine } from './creators-engine.ts';
import type {
  CreatorDirectoryQuery,
  CreatorDirectoryResult,
  CreatorPublicProfile,
  FollowActionResult,
  UpdateCreatorProfileInput,
} from './types.ts';
import type { ApiErrorResponse, ApiResponse } from '@platform/shared';
import type { AuthSessionPayload } from '../auth/types.ts';

export interface HttpHandlerResult<T> {
  status: number;
  body: ApiResponse<T> | ApiErrorResponse;
}

export class CreatorsController {
  private readonly engine: CreatorsEngine;

  constructor(engine?: CreatorsEngine) {
    this.engine = engine ?? new CreatorsEngine();
  }

  public getEngine(): CreatorsEngine {
    return this.engine;
  }

  /**
   * GET /api/creators - Consulta el directorio de creadores autorizados
   */
  public handleGetDirectory(query: CreatorDirectoryQuery = {}): HttpHandlerResult<CreatorDirectoryResult> {
    const result = this.engine.queryDirectory(query);
    return {
      status: 200,
      body: {
        success: true,
        data: result,
      },
    };
  }

  /**
   * GET /api/creators/:slug - Obtiene el perfil público de un creador por slug
   */
  public handleGetProfileBySlug(slug?: string): HttpHandlerResult<CreatorPublicProfile> {
    if (!slug || !slug.trim()) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El slug del creador es obligatorio.',
          },
        },
      };
    }

    const profile = this.engine.getPublicProfileBySlug(slug);
    if (!profile) {
      return {
        status: 404,
        body: {
          success: false,
          error: {
            code: 'CREATOR_NOT_FOUND',
            message: 'El perfil del creador solicitado no existe o no está autorizado.',
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: profile,
      },
    };
  }

  /**
   * PATCH /api/creators/:id/profile - Actualiza el perfil artístico y tarifas
   */
  public handleUpdateProfile(
    creatorId: string | undefined,
    session: AuthSessionPayload | undefined,
    input: UpdateCreatorProfileInput
  ): HttpHandlerResult<CreatorPublicProfile> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Debe iniciar sesión para modificar el perfil.',
          },
        },
      };
    }

    if (!creatorId || !creatorId.trim()) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El identificador del creador es obligatorio.',
          },
        },
      };
    }

    const isAdmin = session.role === 'ADMIN';
    const result = this.engine.updateProfile(creatorId, session.userId, input, isAdmin);

    if (!result.success) {
      const isForbidden = result.error?.includes('autorizado');
      return {
        status: isForbidden ? 403 : 400,
        body: {
          success: false,
          error: {
            code: isForbidden ? 'FORBIDDEN' : 'VALIDATION_ERROR',
            message: result.error ?? 'Error al actualizar el perfil del creador.',
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: result.profile!,
      },
    };
  }

  /**
   * POST /api/creators/:id/follow - Alterna el seguimiento de un creador
   */
  public handleToggleFollow(
    creatorId: string | undefined,
    session: AuthSessionPayload | undefined
  ): HttpHandlerResult<FollowActionResult> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Debe iniciar sesión para seguir a un creador.',
          },
        },
      };
    }

    if (!creatorId || !creatorId.trim()) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El identificador del creador es obligatorio.',
          },
        },
      };
    }

    try {
      const result = this.engine.toggleFollow(session.userId, creatorId);
      return {
        status: 200,
        body: {
          success: true,
          data: result,
        },
      };
    } catch (err) {
      return {
        status: 404,
        body: {
          success: false,
          error: {
            code: 'CREATOR_NOT_FOUND',
            message: err instanceof Error ? err.message : 'Creador no disponible.',
          },
        },
      };
    }
  }
}
