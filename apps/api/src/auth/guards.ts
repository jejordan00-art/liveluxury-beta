/**
 * apps/api/src/auth/guards.ts
 * Guardias de autorización RBAC e interceptores de contexto para NestJS - Fase 9.C
 */

import { AuthEngine } from './auth-engine.ts';
import type { AuthSessionPayload, UserPermission, UserRole } from './types.ts';
import type { ApiErrorResponse } from '@platform/shared';

export interface HttpRequestLike {
  headers: Record<string, string | string[] | undefined>;
  cookies?: Record<string, string | undefined>;
  user?: AuthSessionPayload;
}

export interface GuardExecutionResult {
  canActivate: boolean;
  statusCode?: 401 | 403;
  errorResponse?: ApiErrorResponse;
}

export class RbacGuard {
  private engine: AuthEngine;

  constructor(engine: AuthEngine) {
    this.engine = engine;
  }

  /**
   * Extrae el token de la cabecera Authorization (Bearer) o de la cookie platform_session
   */
  public extractToken(req: HttpRequestLike): string | null {
    const authHeader = req.headers['authorization'];
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      return authHeader.slice(7).trim();
    }

    if (req.cookies && typeof req.cookies['platform_session'] === 'string') {
      return req.cookies['platform_session'];
    }

    // Soporte para cabecera cookie raw
    const rawCookie = req.headers['cookie'];
    if (typeof rawCookie === 'string') {
      const match = rawCookie.match(/platform_session=([^;]+)/);
      if (match && match[1]) {
        return match[1];
      }
    }

    return null;
  }

  /**
   * Intercepta la petición e inyecta el payload verificado en req.user
   */
  public authenticateRequest(req: HttpRequestLike): { authenticated: boolean; user?: AuthSessionPayload; error?: string } {
    const token = this.extractToken(req);
    if (!token) {
      return { authenticated: false, error: 'No se proveyó token ni cookie de sesión' };
    }

    const verification = this.engine.verifySessionToken(token);
    if (!verification.valid || !verification.payload) {
      return { authenticated: false, error: verification.error ?? 'Token inválido' };
    }

    req.user = verification.payload;
    return { authenticated: true, user: verification.payload };
  }

  /**
   * Guardia que evalúa si el usuario autenticado posee los roles requeridos
   */
  public checkRoles(req: HttpRequestLike, allowedRoles: UserRole[]): GuardExecutionResult {
    const authResult = this.authenticateRequest(req);
    if (!authResult.authenticated || !req.user) {
      return {
        canActivate: false,
        statusCode: 401,
        errorResponse: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: authResult.error ?? 'Autenticación requerida',
          },
        },
      };
    }

    if (!allowedRoles.includes(req.user.role)) {
      return {
        canActivate: false,
        statusCode: 403,
        errorResponse: {
          success: false,
          error: {
            code: 'FORBIDDEN_ROLE',
            message: `El rol ${req.user.role} no tiene acceso a este recurso`,
          },
        },
      };
    }

    return { canActivate: true };
  }

  /**
   * Guardia que evalúa si el usuario posee un permiso de granularidad fina
   */
  public checkPermission(req: HttpRequestLike, permission: UserPermission): GuardExecutionResult {
    const authResult = this.authenticateRequest(req);
    if (!authResult.authenticated || !req.user) {
      return {
        canActivate: false,
        statusCode: 401,
        errorResponse: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: authResult.error ?? 'Autenticación requerida',
          },
        },
      };
    }

    const evaluation = this.engine.evaluatePermission(req.user, permission);
    if (!evaluation.allowed) {
      return {
        canActivate: false,
        statusCode: evaluation.statusCode as 401 | 403,
        errorResponse: {
          success: false,
          error: {
            code: evaluation.statusCode === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN_PERMISSION',
            message: evaluation.error ?? 'Acceso denegado',
          },
        },
      };
    }

    return { canActivate: true };
  }
}
