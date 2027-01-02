/**
 * apps/api/src/auth/rbac.ts
 * Motor de Control de Acceso Basado en Roles (RBAC) consolidado.
 * Reutiliza la fuente canónica de roles desde ./types.ts y aplica denegación por defecto.
 */

import {
  isAdminRole,
  normalizeUserRole,
  type KycStatus,
  type UserRole,
} from './types.ts';

export type { UserRole };

export type Resource =
  | 'STREAM_BROADCAST'
  | 'STREAM_PUBLIC_VIEW'
  | 'STREAM_PRIVATE_SESSION'
  | 'STUDIO_MANAGEMENT'
  | 'MONITOR_SUPERVISION'
  | 'SUPPORT_TICKET'
  | 'KYC_KYB_APPROVAL'
  | 'FINANCIAL_WITHDRAWAL'
  | 'FINANCIAL_RECHARGE'
  | 'ROOM_MODERATION'
  | 'DISCIPLINARY_ACTIONS'
  | 'DISBURSEMENT_PAYOUT';

export type Action = 'CREATE' | 'READ' | 'UPDATE' | 'DELETE' | 'EXECUTE';

export interface AuthContext {
  userId: string;
  role: UserRole;
  isAgeVerified: boolean;
  kycStatus?: KycStatus;
  studioId?: string;
  assignedModelIds?: string[];
}

export class RbacEnforcer {
  /**
   * Evalúa si un contexto de usuario tiene permiso para ejecutar una acción sobre un recurso.
   * Aplica denegación por defecto y aislamiento por entidad (studioId / ownerId / assignedModelIds).
   */
  public static can(context: AuthContext, resource: Resource, action: Action, targetEntityOwnerId?: string): boolean {
    const role = normalizeUserRole(context.role);

    // 1. Usuarios anónimos o menores de edad no pueden acceder a recursos protegidos
    if (role === 'ANONYMOUS') {
      return resource === 'STREAM_PUBLIC_VIEW' && action === 'READ' && context.isAgeVerified;
    }

    if (context.isAgeVerified !== true) {
      return false; // Principio inviolable de mayoría de edad (Leyes 679/2001 y 1336/2009)
    }

    // 2. ADMIN y SUPER_ADMIN tienen control administrativo completo
    if (isAdminRole(role)) {
      return true;
    }

    // 3. Rol MODEL (Creadora)
    if (role === 'MODEL') {
      if (resource === 'STREAM_BROADCAST' || resource === 'FINANCIAL_WITHDRAWAL') {
        return context.kycStatus === 'APPROVED';
      }
      if (resource === 'ROOM_MODERATION') {
        return targetEntityOwnerId ? targetEntityOwnerId === context.userId : true;
      }
      if (resource === 'STREAM_PUBLIC_VIEW' || resource === 'STREAM_PRIVATE_SESSION') {
        return true;
      }
      return false;
    }

    // 4. Rol STUDIO (incluye equivalencia documentada AGENCY)
    if (role === 'STUDIO') {
      if (resource === 'STUDIO_MANAGEMENT') {
        if (targetEntityOwnerId) {
          return Boolean(context.studioId && context.studioId === targetEntityOwnerId);
        }
        return true;
      }
      if (resource === 'STREAM_PUBLIC_VIEW' && action === 'READ') {
        return true;
      }
      return false;
    }

    // 5. Rol MONITOR (Supervisión técnica/operativa acotada a modelos asignadas)
    if (role === 'MONITOR') {
      if (resource === 'MONITOR_SUPERVISION') {
        if (!Array.isArray(context.assignedModelIds) || context.assignedModelIds.length === 0) {
          return false; // Denegación por defecto si no hay asignaciones explícitas
        }
        if (targetEntityOwnerId) {
          return context.assignedModelIds.includes(targetEntityOwnerId);
        }
        return action === 'READ';
      }
      if (resource === 'STREAM_PUBLIC_VIEW' && action === 'READ') {
        return true;
      }
      return false;
    }

    // 6. Rol MODERATOR (Trust & Safety y moderación de salas/acciones disciplinarias)
    if (role === 'MODERATOR') {
      if (resource === 'ROOM_MODERATION' || resource === 'DISCIPLINARY_ACTIONS') {
        return true;
      }
      if (resource === 'STREAM_PUBLIC_VIEW' && action === 'READ') {
        return true;
      }
      return false;
    }

    // 7. Rol SUPPORT (Atención a tickets sin privilegios administrativos ni financieros)
    if (role === 'SUPPORT') {
      if (resource === 'SUPPORT_TICKET') {
        return action === 'READ' || action === 'UPDATE' || action === 'CREATE';
      }
      return false;
    }

    // 8. Rol VIEWER (incluye alias legado USER)
    if (role === 'VIEWER') {
      if (resource === 'STREAM_PUBLIC_VIEW' || resource === 'STREAM_PRIVATE_SESSION' || resource === 'FINANCIAL_RECHARGE') {
        return true;
      }
      return false;
    }

    return false;
  }
}
