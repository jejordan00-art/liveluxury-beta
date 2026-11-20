/**
 * apps/api/src/auth/auth-engine.ts
 * Motor criptográfico de sesiones y evaluador de permisos RBAC - Fase 9.A
 */

import { createHmac } from 'node:crypto';
import type {
  AuthSessionPayload,
  AuthenticatedUser,
  AuthTokenResult,
  GuardEvaluationResult,
  UserPermission,
  UserRole,
} from './types.ts';

const DEFAULT_SECRET = 'antigravity-secure-dev-secret-key-32chars-min!!';

export class AuthEngine {
  private secretKey: string;

  constructor(secretKey: string = DEFAULT_SECRET) {
    if (process.env.NODE_ENV === 'production' && (!secretKey || secretKey === DEFAULT_SECRET)) {
      throw new Error('SECURITY_ERROR: Production requires an explicit, secure JWT_SECRET environment variable.');
    }
    this.secretKey = secretKey;
  }

  /**
   * Crea y firma un token de sesión criptográfico (Base64Url Payload + HMAC-SHA256 Signature)
   */
  public createSessionToken(
    user: AuthenticatedUser,
    durationMs: number = 24 * 60 * 60 * 1000
  ): AuthTokenResult {
    const now = Date.now();
    const expiresAt = now + durationMs;

    const payload: AuthSessionPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      isAgeVerified: user.isAgeVerified,
      kycStatus: user.kycStatus,
      country: user.country,
      issuedAt: now,
      expiresAt,
    };

    const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signature = createHmac('sha256', this.secretKey)
      .update(payloadBase64)
      .digest('base64url');

    const token = `${payloadBase64}.${signature}`;

    return {
      token,
      user,
      expiresAt,
    };
  }

  /**
   * Verifica la integridad y vigencia de un token de sesión
   */
  public verifySessionToken(token: string): { valid: boolean; payload?: AuthSessionPayload; error?: string } {
    if (!token || typeof token !== 'string') {
      return { valid: false, error: 'Token no provisto' };
    }

    const parts = token.split('.');
    if (parts.length !== 2) {
      return { valid: false, error: 'Formato de token inválido' };
    }

    const [payloadBase64, signature] = parts;
    if (!payloadBase64 || !signature) {
      return { valid: false, error: 'Token malformado' };
    }

    const expectedSignature = createHmac('sha256', this.secretKey)
      .update(payloadBase64)
      .digest('base64url');

    if (signature !== expectedSignature) {
      return { valid: false, error: 'Firma criptográfica inválida' };
    }

    try {
      const payloadJson = Buffer.from(payloadBase64, 'base64url').toString('utf8');
      const payload: AuthSessionPayload = JSON.parse(payloadJson);

      if (Date.now() > payload.expiresAt) {
        return { valid: false, error: 'Token expirado' };
      }

      return { valid: true, payload };
    } catch {
      return { valid: false, error: 'Payload ilegible o corrupto' };
    }
  }

  /**
   * Evalúa si una sesión tiene el rol y permisos requeridos para un endpoint o acción
   */
  public evaluatePermission(
    session: AuthSessionPayload | null | undefined,
    requiredPermission: UserPermission
  ): GuardEvaluationResult {
    if (!session) {
      return {
        allowed: false,
        statusCode: 401,
        error: 'Autenticación requerida para acceder al recurso',
      };
    }

    // Regla de mayoría de edad universal (excepto para rutas anónimas no sensibles)
    if (!session.isAgeVerified) {
      return {
        allowed: false,
        statusCode: 403,
        error: 'Verificación de mayoría de edad obligatoria',
      };
    }

    const role = session.role;

    switch (requiredPermission) {
      case 'READ_CATALOG':
      case 'VIEW_PUBLIC_STREAM':
      case 'SEND_CHAT_MESSAGE':
        return { allowed: true, statusCode: 200 };

      case 'SEND_TIP':
      case 'REQUEST_PRIVATE':
        if (role === 'VIEWER' || role === 'ADMIN') {
          return { allowed: true, statusCode: 200 };
        }
        return {
          allowed: false,
          statusCode: 403,
          error: 'Solo los espectadores o administradores pueden realizar esta acción',
        };

      case 'START_STREAM':
      case 'ACCESS_STUDIO':
      case 'ACCESS_CREATOR_DASHBOARD':
        if (role === 'MODEL') {
          if (session.kycStatus === 'APPROVED') {
            return { allowed: true, statusCode: 200 };
          }
          return {
            allowed: false,
            statusCode: 403,
            error: 'Transmisión bloqueada: KYC en revisión o pendiente',
          };
        }
        if (role === 'ADMIN') {
          return { allowed: true, statusCode: 200 };
        }
        return {
          allowed: false,
          statusCode: 403,
          error: 'Acceso restringido exclusivamente a creadores autorizados',
        };

      case 'MANAGE_PLATFORM':
      case 'AUDIT_LEDGER':
        if (role === 'ADMIN') {
          return { allowed: true, statusCode: 200 };
        }
        return {
          allowed: false,
          statusCode: 403,
          error: 'Permiso restringido a administradores',
        };

      default:
        return {
          allowed: false,
          statusCode: 403,
          error: 'Permiso desconocido o no autorizado',
        };
    }
  }
}
