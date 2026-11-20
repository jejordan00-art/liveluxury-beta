/**
 * @platform/shared
 * Contratos y tipos compartidos entre apps/web y apps/api.
 */

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiErrorEnvelope;
  timestamp: string;
}

export interface ApiErrorEnvelope {
  code: string;
  message: string;
  userFacingMessage: string;
  details?: Record<string, unknown>;
  statusCode: number;
}

export interface SystemHealthStatus {
  status: 'ok' | 'degraded' | 'error';
  service: string;
  version: string;
  timestamp: string;
  services: {
    database: 'connected' | 'disconnected' | 'mocked';
    redis: 'connected' | 'disconnected' | 'mocked';
  };
  environment: 'development' | 'test' | 'production';
}

export function createSuccessResponse<T>(data: T): ApiResponse<T> {
  return {
    success: true,
    data,
    timestamp: new Date().toISOString(),
  };
}

export function createErrorResponse(
  code: string,
  message: string,
  userFacingMessage: string,
  statusCode = 400,
  details?: Record<string, unknown>
): ApiResponse<never> {
  return {
    success: false,
    error: {
      code,
      message,
      userFacingMessage,
      statusCode,
      details,
    },
    timestamp: new Date().toISOString(),
  };
}
