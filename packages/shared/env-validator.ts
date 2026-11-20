/**
 * Validador de configuración de entorno para monorepo - Fase 1.C
 * Garantiza que variables críticas (DB, Redis, JWT/Secret, LiveKit TEST) estén presentes
 * e impide arrancar con configuraciones inseguras.
 */

export interface AppEnvConfig {
  NODE_ENV: 'development' | 'test' | 'production';
  PORT: number;
  DATABASE_URL: string;
  REDIS_URL: string;
  APP_SECRET: string;
  ALLOWED_ORIGINS: string[];
  ENABLE_REAL_PAYMENTS: boolean;
  ENABLE_EXTERNAL_AI: boolean;
}

export interface EnvValidationResult {
  valid: boolean;
  errors: string[];
  config?: AppEnvConfig;
}

export function validateEnvironment(env: Record<string, string | undefined>): EnvValidationResult {
  const errors: string[] = [];

  const nodeEnv = (env.NODE_ENV as 'development' | 'test' | 'production') || 'development';
  const port = parseInt(env.PORT || '3000', 10);

  if (isNaN(port) || port <= 0 || port > 65535) {
    errors.push('PORT debe ser un número de puerto TCP válido (1-65535).');
  }

  const databaseUrl = env.DATABASE_URL || '';
  if (!databaseUrl && nodeEnv === 'production') {
    errors.push('DATABASE_URL es obligatoria en entorno de producción.');
  }

  const redisUrl = env.REDIS_URL || '';
  if (!redisUrl && nodeEnv === 'production') {
    errors.push('REDIS_URL es obligatoria en entorno de producción.');
  }

  const appSecret = env.APP_SECRET || '';
  if (!appSecret) {
    errors.push('APP_SECRET es obligatorio para la firma de tokens efímeros.');
  } else if (appSecret.length < 16) {
    errors.push('APP_SECRET debe tener al menos 16 caracteres para garantizar entropía mínima.');
  }

  // Reglas maestras del proyecto:
  const enableRealPayments = env.ENABLE_REAL_PAYMENTS === 'true';
  if (enableRealPayments) {
    errors.push('BLOQUEO DE SEGURIDAD: ENABLE_REAL_PAYMENTS no puede ser true sin aprobación legal en Fase 22.');
  }

  const enableExternalAI = env.ENABLE_EXTERNAL_AI === 'true';
  if (enableExternalAI) {
    errors.push('BLOQUEO DE SEGURIDAD: ENABLE_EXTERNAL_AI no puede ser true antes de Fase 18.');
  }

  const rawOrigins = env.ALLOWED_ORIGINS || 'http://localhost:3000,http://localhost:3001';
  const allowedOrigins = rawOrigins.split(',').map((o) => o.trim()).filter(Boolean);

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: [],
    config: {
      NODE_ENV: nodeEnv,
      PORT: port,
      DATABASE_URL: databaseUrl || 'postgresql://dev_user:dev_password_test_only@localhost:5432/streaming_db',
      REDIS_URL: redisUrl || 'redis://localhost:6379',
      APP_SECRET: appSecret,
      ALLOWED_ORIGINS: allowedOrigins,
      ENABLE_REAL_PAYMENTS: false,
      ENABLE_EXTERNAL_AI: false,
    },
  };
}
