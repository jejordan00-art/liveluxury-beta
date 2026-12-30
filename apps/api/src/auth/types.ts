/**
 * apps/api/src/auth/types.ts
 * Contratos y tipos de datos para autenticación y RBAC backend - Fase 9.A
 */

export type UserRole =
  | 'ANONYMOUS'
  | 'USER'
  | 'VIEWER'
  | 'MODEL'
  | 'STUDIO'
  | 'MONITOR'
  | 'MODERATOR'
  | 'ADMIN'
  | 'SUPER_ADMIN';

export type KycStatus = 'NOT_SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';

export type UserPermission =
  | 'READ_CATALOG'
  | 'VIEW_PUBLIC_STREAM'
  | 'SEND_CHAT_MESSAGE'
  | 'SEND_TIP'
  | 'REQUEST_PRIVATE'
  | 'START_STREAM'
  | 'ACCESS_STUDIO'
  | 'ACCESS_CREATOR_DASHBOARD'
  | 'MANAGE_PLATFORM'
  | 'AUDIT_LEDGER';

export interface AuthSessionPayload {
  userId: string;
  email: string;
  role: UserRole;
  isAgeVerified: boolean;
  kycStatus: KycStatus;
  country: string;
  issuedAt: number;
  expiresAt: number;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  isAgeVerified: boolean;
  kycStatus: KycStatus;
  country: string;
}

export interface AuthTokenResult {
  token: string;
  user: AuthenticatedUser;
  expiresAt: number;
}

export interface GuardEvaluationResult {
  allowed: boolean;
  statusCode?: 200 | 401 | 403;
  error?: string;
}
