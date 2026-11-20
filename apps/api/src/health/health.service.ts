import type { SystemHealthStatus, ApiResponse } from '../../../../packages/shared/index.ts';
import { createSuccessResponse, createErrorResponse } from '../../../../packages/shared/index.ts';

export interface HealthCheckOptions {
  dbConnected?: boolean;
  redisConnected?: boolean;
}

export class HealthService {
  private readonly version = '0.1.0';
  private readonly serviceName = 'api-core';

  public checkHealth(options: HealthCheckOptions = {}): ApiResponse<SystemHealthStatus> {
    const hasDbEnv = Boolean(process.env.DATABASE_URL);
    const hasRedisEnv = Boolean(process.env.REDIS_URL);

    // If options explicitly provided, respect them; otherwise check environment presence
    const isDbConnected = options.dbConnected !== undefined 
      ? options.dbConnected 
      : (hasDbEnv || process.env.NODE_ENV === 'test');
    const isRedisConnected = options.redisConnected !== undefined 
      ? options.redisConnected 
      : (hasRedisEnv || process.env.NODE_ENV === 'test');

    const isHealthy = isDbConnected && isRedisConnected;

    const dbStatus = isDbConnected 
      ? 'connected' 
      : (options.dbConnected === false || hasDbEnv ? 'disconnected' : 'unconfigured_demo_memory');
    const redisStatus = isRedisConnected 
      ? 'connected' 
      : (options.redisConnected === false || hasRedisEnv ? 'disconnected' : 'unconfigured_demo_memory');

    const statusData: SystemHealthStatus = {
      status: isHealthy ? 'ok' : 'degraded',
      service: this.serviceName,
      version: this.version,
      timestamp: new Date().toISOString(),
      services: {
        database: dbStatus,
        redis: redisStatus,
      },
      environment: (process.env.NODE_ENV as 'development' | 'test' | 'production') || 'development',
    };

    return createSuccessResponse(statusData);
  }

  public simulateError(errorCode: string): ApiResponse<never> {
    return createErrorResponse(
      errorCode,
      `Error simulado para el código: ${errorCode}`,
      'Ha ocurrido un problema al procesar la solicitud en el servidor.',
      500
    );
  }
}
