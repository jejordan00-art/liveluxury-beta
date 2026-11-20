/**
 * apps/api/src/security-audit/security-audit-controller.ts
 * Controlador HTTP para auditoría de seguridad, sanitización y diagnóstico de rendimiento QA - Fase 23.B
 */

import { SecurityAuditEngine } from './security-audit-engine.ts';
import type {
  ComprehensiveSecurityReport,
  ContentSanitizationResult,
  PerformanceBudgetAudit,
  PerformanceBudgetMetrics,
  RateLimitCheckResult,
  RateLimitConfig,
  SecurityHeaderAuditResult,
} from './types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';
import type { AuthSessionPayload } from '../auth/types.ts';

export interface HttpHandlerResult<T> {
  status: number;
  body: ApiResponse<T> | ApiErrorResponse;
}

export interface SanitizeInput {
  content?: string;
}

export interface AuditHeadersInput {
  headers?: Record<string, string>;
}

export interface AuditPerformanceInput {
  metrics?: PerformanceBudgetMetrics;
}

export interface RateLimitCheckInput {
  clientIp?: string;
  endpoint?: string;
  config?: RateLimitConfig;
}

export class SecurityAuditController {
  private readonly engine: SecurityAuditEngine;

  constructor(engine?: SecurityAuditEngine) {
    this.engine = engine ?? new SecurityAuditEngine();
  }

  public getEngine(): SecurityAuditEngine {
    return this.engine;
  }

  /**
   * POST /api/security/sanitize - Sanitiza contenido de usuario y reporta amenazas potenciales.
   */
  public handleSanitizeContent(
    session: AuthSessionPayload | undefined,
    input: SanitizeInput
  ): HttpHandlerResult<ContentSanitizationResult> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión para utilizar los servicios de sanitización.',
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

    if (typeof input.content !== 'string') {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El campo content (string) es obligatorio.',
          },
        },
      };
    }

    const result = this.engine.sanitizeContent(input.content);

    return {
      status: 200,
      body: {
        success: true,
        data: result,
      },
    };
  }

  /**
   * GET /api/admin/security/report - Reporte integral de seguridad, rate limiter y QA exclusivo para ADMIN.
   */
  public handleGetSecurityReport(
    session: AuthSessionPayload | undefined,
    headers?: Record<string, string>,
    metrics?: PerformanceBudgetMetrics
  ): HttpHandlerResult<ComprehensiveSecurityReport> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión como administrador para acceder al reporte de seguridad.',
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
            message: 'Acceso restringido: se requiere rol de administrador para consultar el reporte integral de seguridad.',
          },
        },
      };
    }

    const defaultHeaders = headers || {
      'Content-Security-Policy': "default-src 'self'",
      'Strict-Transport-Security': 'max-age=31536000',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(self), microphone=(self)',
    };

    const defaultMetrics = metrics || {
      ttfbMs: 140,
      lcpMs: 1950,
      clsScore: 0.02,
      webrtcLatencyMs: 310,
    };

    const report = this.engine.generateSecurityReport(defaultHeaders, defaultMetrics);

    return {
      status: 200,
      body: {
        success: true,
        data: report,
      },
    };
  }

  /**
   * POST /api/admin/security/audit-headers - Diagnóstico y auditoría de cabeceras HTTP exclusivo para ADMIN.
   */
  public handleAuditHeaders(
    session: AuthSessionPayload | undefined,
    input: AuditHeadersInput
  ): HttpHandlerResult<SecurityHeaderAuditResult> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión como administrador.',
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
            message: 'Acceso restringido a administradores.',
          },
        },
      };
    }

    if (!input.headers || typeof input.headers !== 'object') {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El objeto headers es obligatorio.',
          },
        },
      };
    }

    const result = this.engine.auditSecurityHeaders(input.headers);

    return {
      status: 200,
      body: {
        success: true,
        data: result,
      },
    };
  }

  /**
   * POST /api/admin/security/audit-performance - Diagnóstico de presupuestos de rendimiento exclusivo para ADMIN.
   */
  public handleAuditPerformance(
    session: AuthSessionPayload | undefined,
    input: AuditPerformanceInput
  ): HttpHandlerResult<PerformanceBudgetAudit> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión como administrador.',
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
            message: 'Acceso restringido a administradores.',
          },
        },
      };
    }

    if (!input.metrics || typeof input.metrics !== 'object') {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El objeto metrics es obligatorio.',
          },
        },
      };
    }

    const result = this.engine.auditPerformanceBudgets(input.metrics);

    return {
      status: 200,
      body: {
        success: true,
        data: result,
      },
    };
  }

  /**
   * POST /api/security/rate-limit-check - Verificación y registro de limitación de tasa.
   */
  public handleCheckRateLimit(
    input: RateLimitCheckInput
  ): HttpHandlerResult<RateLimitCheckResult> {
    const clientIp = input.clientIp || '127.0.0.1';
    const endpoint = input.endpoint || '/api/default';

    const result = this.engine.checkRateLimit(clientIp, endpoint, input.config);

    const status = result.allowed ? 200 : 429;

    return {
      status,
      body: {
        success: result.allowed,
        data: result,
        ...(result.allowed
          ? {}
          : {
              error: {
                code: 'RATE_LIMIT_EXCEEDED',
                message: 'Límite de peticiones alcanzado. Intente nuevamente en unos momentos.',
              },
            }),
      },
    };
  }
}
