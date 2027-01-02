/**
 * apps/api/src/auth/types.ts
 * Fuente canónica de contratos, roles y permisos para autenticación y RBAC backend.
 *
 * Equivalencias documentadas:
 * - 'USER' se normaliza al rol canónico 'VIEWER' (compatibilidad con payloads legados).
 * - 'AGENCY' se trata como equivalente organizacional de 'STUDIO' (gestión multi-modelo con aislamiento por studioId).
 * - 'SUPPORT' se modela como rol operativo acotado (tickets/lectura sin privilegios ADMIN ni financieros).
 */

export type CanonicalUserRole =
  | 'ANONYMOUS'
  | 'VIEWER'
  | 'MODEL'
  | 'STUDIO'
  | 'MONITOR'
  | 'MODERATOR'
  | 'SUPPORT'
  | 'ADMIN'
  | 'SUPER_ADMIN';

/** Compatibilidad retroactiva con identificadores legados ('USER', 'AGENCY'). */
export type UserRole = CanonicalUserRole | 'USER' | 'AGENCY';

export const PUBLIC_REGISTRATION_ROLES: ReadonlyArray<'VIEWER' | 'MODEL' | 'STUDIO'> = Object.freeze([
  'VIEWER',
  'MODEL',
  'STUDIO',
]);

export const PRIVILEGED_ROLES: ReadonlyArray<CanonicalUserRole> = Object.freeze([
  'MONITOR',
  'MODERATOR',
  'SUPPORT',
  'ADMIN',
  'SUPER_ADMIN',
]);

export function normalizeUserRole(role?: string | null): CanonicalUserRole {
  const upper = String(role ?? '').trim().toUpperCase();
  if (upper === 'USER') return 'VIEWER';
  if (upper === 'AGENCY') return 'STUDIO';
  if (
    upper === 'ANONYMOUS' ||
    upper === 'VIEWER' ||
    upper === 'MODEL' ||
    upper === 'STUDIO' ||
    upper === 'MONITOR' ||
    upper === 'MODERATOR' ||
    upper === 'SUPPORT' ||
    upper === 'ADMIN' ||
    upper === 'SUPER_ADMIN'
  ) {
    return upper;
  }
  return 'ANONYMOUS';
}

export function isAdminRole(role?: string | null): boolean {
  const canonical = normalizeUserRole(role);
  return canonical === 'ADMIN' || canonical === 'SUPER_ADMIN';
}

export type KycStatus =
  | 'NOT_SUBMITTED'
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'SUSPENDED';

export type UserPermission =
  | 'READ_CATALOG'
  | 'VIEW_PUBLIC_STREAM'
  | 'SEND_CHAT_MESSAGE'
  | 'SEND_TIP'
  | 'REQUEST_PRIVATE'
  | 'START_STREAM'
  | 'ACCESS_STUDIO'
  | 'ACCESS_CREATOR_DASHBOARD'
  | 'SUPERVISE_ASSIGNED_MODELS'
  | 'MODERATE_CONTENT'
  | 'MANAGE_SUPPORT_TICKETS'
  | 'MANAGE_PLATFORM'
  | 'AUDIT_LEDGER';

export interface AuthSessionPayload {
  userId: string;
  email: string;
  role: UserRole;
  isAgeVerified: boolean;
  kycStatus: KycStatus;
  country: string;
  studioId?: string;
  assignedModelIds?: string[];
  tokenVersion?: number;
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
  studioId?: string;
  assignedModelIds?: string[];
  suspended?: boolean;
  tokenVersion?: number;
  displayName?: string;
  legalConsentAcceptedAt?: string;
  acceptedLegalVersions?: {
    terms?: string;
    privacy?: string;
    community?: string;
  };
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
