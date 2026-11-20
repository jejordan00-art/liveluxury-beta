/**
 * apps/api/src/auth/rbac.ts
 * Motor de Control de Acceso Basado en Roles (RBAC) - Fase 2
 * Define y valida formalmente los permisos de los 5 roles del ecosistema
 */

export type UserRole = 'VIEWER' | 'MODEL' | 'STUDIO' | 'MONITOR' | 'ADMIN' | 'ANONYMOUS';

export type Resource =
  | 'STREAM_BROADCAST'
  | 'STREAM_PUBLIC_VIEW'
  | 'STREAM_PRIVATE_SESSION'
  | 'STUDIO_MANAGEMENT'
  | 'MONITOR_SUPERVISION'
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
  kycStatus?: 'NOT_SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  studioId?: string;
  assignedModelIds?: string[];
}

export class RbacEnforcer {
  /**
   * Evalúa si un contexto de usuario tiene permiso para ejecutar una acción sobre un recurso.
   */
  public static can(context: AuthContext, resource: Resource, action: Action, targetEntityOwnerId?: string): boolean {
    // 1. Usuarios anónimos o menores de edad no pueden acceder a recursos protegidos
    if (context.role === 'ANONYMOUS') {
      return resource === 'STREAM_PUBLIC_VIEW' && action === 'READ' && context.isAgeVerified;
    }

    if (!context.isAgeVerified) {
      return false; // Principio inviolable de mayoría de edad (Leyes 679/2001 y 1336/2009)
    }

    // 2. Administrador tiene control total sobre operaciones y autorizaciones legales
    if (context.role === 'ADMIN') {
      return true;
    }

    // 3. Rol MODEL (Creadora)
    if (context.role === 'MODEL') {
      // Debe tener KYC aprobado para transmitir o cobrar
      if (resource === 'STREAM_BROADCAST' || resource === 'FINANCIAL_WITHDRAWAL') {
        return context.kycStatus === 'APPROVED';
      }
      if (resource === 'ROOM_MODERATION') {
        // Puede moderar su propia sala
        return targetEntityOwnerId ? targetEntityOwnerId === context.userId : true;
      }
      if (resource === 'STREAM_PUBLIC_VIEW' || resource === 'STREAM_PRIVATE_SESSION') {
        return true;
      }
      // Una modelo no puede gestionar estudios, monitorear a otros ni ejecutar desembolsos globales
      return false;
    }

    // 4. Rol STUDIO (Dueño / Administrador de Estudio Webcam)
    if (context.role === 'STUDIO') {
      if (resource === 'STUDIO_MANAGEMENT') {
        return true; // Invitar modelos, acordar split, ver estadísticas agregadas de su estudio
      }
      if (resource === 'STREAM_PUBLIC_VIEW') {
        return true;
      }
      // Un estudio NUNCA puede:
      // - Aprobar KYC de sus modelos (lo hace Sumsub / ADMIN)
      // - Ver shows privados de modelos sin permiso expreso
      // - Transmitir directamente como modelo (requiere cuenta personal verificada)
      // - Extraer contraseñas o modificar datos biométricos
      return false;
    }

    // 5. Rol MONITOR (Personal de Supervisión y Asistencia)
    if (context.role === 'MONITOR') {
      if (resource === 'MONITOR_SUPERVISION') {
        // Solo puede supervisar si la modelo pertenece a su lista asignada
        if (targetEntityOwnerId && context.assignedModelIds) {
          return context.assignedModelIds.includes(targetEntityOwnerId);
        }
        return true;
      }
      if (resource === 'STREAM_PUBLIC_VIEW') {
        return true;
      }
      // Un monitor NUNCA puede:
      // - Modificar saldos o retirar dinero
      // - Alterar comisiones de estudio
      // - Acceder a contraseñas
      // - Aprobar verificaciones de identidad
      return false;
    }

    // 6. Rol VIEWER (Espectador)
    if (context.role === 'VIEWER') {
      if (resource === 'STREAM_PUBLIC_VIEW' || resource === 'STREAM_PRIVATE_SESSION' || resource === 'FINANCIAL_RECHARGE') {
        return true;
      }
      // No puede transmitir como modelo hasta completar el flujo "Quiero ser modelo"
      return false;
    }

    return false;
  }
}
