import type { ApiResponse, SystemHealthStatus } from '../../../../packages/shared/index.ts';

export interface ClientFetchResult<T> {
  data: T | null;
  error: string | null;
  isDegraded: boolean;
  isLoading: boolean;
}

export class WebApiClient {
  /**
   * Procesa la respuesta de la API y extrae el estado UI seguro
   */
  public handleHealthResponse(response: ApiResponse<SystemHealthStatus>): ClientFetchResult<SystemHealthStatus> {
    if (!response.success || !response.data) {
      return {
        data: null,
        error: response.error?.userFacingMessage || 'Error al conectar con el servidor.',
        isDegraded: false,
        isLoading: false,
      };
    }

    return {
      data: response.data,
      error: null,
      isDegraded: response.data.status === 'degraded',
      isLoading: false,
    };
  }
}
