/**
 * apps/web/src/features/discover/creators-api-client.ts
 * Cliente API tipado y seguro para consumo de creadores y directorio desde el frontend - Fase 11.C
 */

import type {
  CreatorDirectoryQuery,
  CreatorDirectoryResult,
  CreatorPublicProfile,
  FollowActionResult,
  UpdateCreatorProfileInput,
} from '../../../../api/src/creators/types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';
import { CreatorsController } from '../../../../api/src/creators/creators-controller.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

export class CreatorsApiClient {
  private controller: CreatorsController;

  constructor(controller?: CreatorsController) {
    this.controller = controller ?? new CreatorsController();
  }

  /**
   * Obtiene la lista de creadores autorizados para la vista de descubrimiento (/discover)
   */
  public async getDirectory(
    query?: CreatorDirectoryQuery
  ): Promise<ApiResponse<CreatorDirectoryResult> | ApiErrorResponse> {
    const res = this.controller.handleGetDirectory(query);
    return res.body;
  }

  /**
   * Obtiene el perfil público del creador para la ruta /creators/[slug]
   */
  public async getProfileBySlug(
    slug: string
  ): Promise<ApiResponse<CreatorPublicProfile> | ApiErrorResponse> {
    const res = this.controller.handleGetProfileBySlug(slug);
    return res.body;
  }

  /**
   * Actualiza los datos del creador desde su panel
   */
  public async updateProfile(
    creatorId: string,
    session: AuthSessionPayload | undefined,
    input: UpdateCreatorProfileInput
  ): Promise<ApiResponse<CreatorPublicProfile> | ApiErrorResponse> {
    const res = this.controller.handleUpdateProfile(creatorId, session, input);
    return res.body;
  }

  /**
   * Alterna el seguimiento de un creador (Favorito)
   */
  public async toggleFollow(
    creatorId: string,
    session: AuthSessionPayload | undefined
  ): Promise<ApiResponse<FollowActionResult> | ApiErrorResponse> {
    const res = this.controller.handleToggleFollow(creatorId, session);
    return res.body;
  }
}
