/**
 * Core Access Control & Flow Validator - Fase 0.B
 * Reglas de negocio fundamentales:
 * 1. Colombia ('CO') es el único país habilitado inicialmente.
 * 2. Restricción estricta de edad 18+.
 * 3. Modelos requieren KYC aprobado antes de emitir o fijar tarifas.
 * 4. Manejo unificado de estados de error.
 */

export type Role = 'ANONYMOUS' | 'VIEWER' | 'MODEL' | 'ADMIN';

export type UserStatus = 'PENDING' | 'VERIFIED_ADULT' | 'REJECTED' | 'GEO_BLOCKED';

export type KYCStatus = 'NOT_SUBMITTED' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'SUSPENDED';

export interface AccessContext {
  countryCode: string;
  age?: number;
  role: Role;
  kycStatus?: KYCStatus;
  action: 'VIEW_LANDING' | 'ENTER_AGE_GATE' | 'ACCESS_CATALOG' | 'START_STREAM' | 'REQUEST_PRIVATE';
}

export type ErrorCode = 
  | 'ERR_GEO_BLOCKED' 
  | 'ERR_UNDERAGE_BLOCKED' 
  | 'ERR_AGE_VERIFICATION_REQUIRED'
  | 'ERR_KYC_REQUIRED'
  | 'ERR_UNAUTHORIZED_ROLE';

export interface AccessResult {
  allowed: boolean;
  errorCode?: ErrorCode;
  errorMessage?: string;
  userFacingMessage?: string;
  redirectRoute?: string;
}

const ALLOWED_COUNTRIES = new Set(['CO']);

export function evaluateAccessFlow(context: AccessContext): AccessResult {
  // 1. Landing neutra y age-gate están permitidas globalmente para informar o rechazar
  if (context.action === 'VIEW_LANDING') {
    return { allowed: true };
  }

  // 2. Control de país/región
  const normalizedCountry = context.countryCode.toUpperCase().trim();
  if (!ALLOWED_COUNTRIES.has(normalizedCountry)) {
    return {
      allowed: false,
      errorCode: 'ERR_GEO_BLOCKED',
      errorMessage: `Acceso restringido: País ${normalizedCountry} no habilitado legalmente en esta fase.`,
      userFacingMessage: 'El servicio aún no está disponible en su región.',
      redirectRoute: '/geo-blocked',
    };
  }

  if (context.action === 'ENTER_AGE_GATE') {
    return { allowed: true };
  }

  // 3. Verificación de edad 18+
  if (context.age === undefined) {
    return {
      allowed: false,
      errorCode: 'ERR_AGE_VERIFICATION_REQUIRED',
      errorMessage: 'Se requiere confirmación y verificación de mayoría de edad (18+).',
      userFacingMessage: 'Debe confirmar su mayoría de edad para continuar.',
      redirectRoute: '/age-check',
    };
  }

  if (context.age < 18) {
    return {
      allowed: false,
      errorCode: 'ERR_UNDERAGE_BLOCKED',
      errorMessage: 'Acceso denegado: El usuario es menor de edad.',
      userFacingMessage: 'Contenido exclusivo para mayores de 18 años.',
      redirectRoute: '/restricted',
    };
  }

  // 4. Verificación de roles y acciones protegidas
  if (context.action === 'ACCESS_CATALOG' || context.action === 'REQUEST_PRIVATE') {
    if (context.role === 'ANONYMOUS') {
      return {
        allowed: false,
        errorCode: 'ERR_UNAUTHORIZED_ROLE',
        errorMessage: 'Acción requiere registro previo como espectador o creador.',
        userFacingMessage: 'Inicie sesión o regístrese para continuar.',
        redirectRoute: '/auth/login',
      };
    }
  }

  if (context.action === 'START_STREAM') {
    if (context.role !== 'MODEL' && context.role !== 'ADMIN') {
      return {
        allowed: false,
        errorCode: 'ERR_UNAUTHORIZED_ROLE',
        errorMessage: 'Solo perfiles con rol MODEL o ADMIN pueden iniciar transmisiones.',
        userFacingMessage: 'Requiere una cuenta de creador para transmitir.',
        redirectRoute: '/creator/onboarding',
      };
    }

    if (context.role === 'MODEL' && context.kycStatus !== 'APPROVED') {
      return {
        allowed: false,
        errorCode: 'ERR_KYC_REQUIRED',
        errorMessage: 'El creador no tiene verificación de identidad (KYC) y consentimiento aprobados.',
        userFacingMessage: 'Su documentación de identidad está pendiente de revisión.',
        redirectRoute: '/creator/verification',
      };
    }
  }

  return { allowed: true };
}
