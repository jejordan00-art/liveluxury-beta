/**
 * apps/api/src/auth/area-rbac-gate.ts
 * Separación estricta de áreas en backend (PROMPT 43):
 *   1. PUBLIC (usuarios, modelos, estudios, salud pública, auth, legal)
 *   2. MONITORING (monitores autorizados + ADMIN/SUPER_ADMIN; sin permisos admin)
 *   3. MODERATION (MODERATOR + ADMIN/SUPER_ADMIN)
 *   4. ADMINISTRATION (ADMIN + SUPER_ADMIN exclusivamente)
 *   5. LABORATORY (ADMIN + SUPER_ADMIN exclusivamente)
 *   6. RESTRICTED_CONTENT (sesión autenticada + isAgeVerified === true)
 */

import { isAdminRole, normalizeUserRole, type AuthSessionPayload } from './types.ts';

export type PlatformArea =
  | 'PUBLIC'
  | 'MONITORING'
  | 'MODERATION'
  | 'SUPPORT'
  | 'ADMINISTRATION'
  | 'LABORATORY'
  | 'RESTRICTED_CONTENT';

export interface RbacAuditEvent {
  at: string;
  outcome: 'DENIED_401' | 'DENIED_403' | 'ADMIN_ACTION';
  method: string;
  path: string;
  area: PlatformArea;
  userId: string | null;
  role: string;
  reason: string;
}

const MONITORING_PREFIXES = [
  '/api/v1/infrastructure/noc',
  '/api/v1/infrastructure/noc-status',
  '/api/v1/ops-observability',
  '/api/v1/performance',
  '/api/v1/live-operations',
  '/api/v1/streaming-network',
  '/api/v1/monitoring',
];

const MODERATION_PREFIXES = [
  '/api/v1/moderation',
  '/api/v1/trust-safety',
  '/api/v1/infractions',
];

const SUPPORT_PREFIXES = [
  '/api/v1/support-ops',
  '/api/v1/helpdesk',
];

const LABORATORY_PREFIXES = [
  '/api/v1/innovation',
  '/api/v1/smart-streaming',
  '/api/v1/media-studio',
  '/api/v1/immersive-xr',
  '/api/v1/experimentation',
  '/api/v1/autonomous-quality',
  '/api/v1/sandbox-lab',
];

const ADMINISTRATION_PREFIXES = [
  '/api/v1/admin',
  '/api/v1/enterprise-admin',
  '/api/v1/global-admin',
  '/api/v1/security',
  '/api/v1/security-ops',
  '/api/v1/growth/telemetry',
  '/api/v1/growth/campaigns',
  '/api/v1/ai-enterprise',
  '/api/v1/readiness',
  '/api/v1/production-readiness',
  '/api/v1/commercial-launch',
  '/api/v1/business-ops',
  '/api/v1/business-intelligence',
  '/api/v1/enterprise-risk-audit',
  '/api/v1/data-quality',
  '/api/v1/launch-center',
  '/api/v1/launch-readiness',
  '/api/v1/controlled-beta',
  '/api/v1/financial-admin',
  '/api/v1/revenue-assurance',
  '/api/v1/disaster-recovery',
  '/api/v1/release-engineering',
  '/api/v1/infra-finops',
  '/api/v1/audit',
  '/api/v1/governance/admin',
  '/api/v1/internal',
  '/api/v1/debug',
  '/api/v1/system',
];

const RESTRICTED_CONTENT_PREFIXES = [
  '/api/v1/media-vault',
  '/api/v1/content-hub',
  '/api/v1/creator-social',
];

export function classifyRouteArea(pathname: string): PlatformArea {
  if (pathname === '/api/v1/media-vault/upload') {
    return 'PUBLIC';
  }
  if (MONITORING_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return 'MONITORING';
  }
  if (MODERATION_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return 'MODERATION';
  }
  if (SUPPORT_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return 'SUPPORT';
  }
  if (LABORATORY_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return 'LABORATORY';
  }
  if (ADMINISTRATION_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return 'ADMINISTRATION';
  }
  if (RESTRICTED_CONTENT_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return 'RESTRICTED_CONTENT';
  }
  return 'PUBLIC';
}

const STRICT_ALWAYS_AUTH_PREFIXES = [
  '/api/v1/infrastructure/noc',
  '/api/v1/infrastructure/noc-status',
  '/api/v1/growth/telemetry',
  '/api/v1/admin/rbac/audit-log',
  '/api/v1/innovation',
];

export class AreaRbacGate {
  private readonly auditLog: RbacAuditEvent[] = [];

  private record(event: RbacAuditEvent): void {
    this.auditLog.push(event);
    if (this.auditLog.length > 1000) {
      this.auditLog.shift();
    }
  }

  public getAuditSnapshot(): {
    totalEvents: number;
    deniedCount: number;
    adminActionsCount: number;
    events: RbacAuditEvent[];
  } {
    const deniedCount = this.auditLog.filter((e) => e.outcome === 'DENIED_401' || e.outcome === 'DENIED_403').length;
    const adminActionsCount = this.auditLog.filter((e) => e.outcome === 'ADMIN_ACTION').length;
    return {
      totalEvents: this.auditLog.length,
      deniedCount,
      adminActionsCount,
      events: [...this.auditLog],
    };
  }

  public evaluate(
    method: string,
    pathname: string,
    session?: AuthSessionPayload,
    strictAuth = true,
  ): { allowed: true; area: PlatformArea } | { allowed: false; status: 401 | 403; code: string; message: string; area: PlatformArea } {
    const area = classifyRouteArea(pathname);
    if (area === 'PUBLIC') {
      return { allowed: true, area };
    }

    const alwaysRequireAuth = STRICT_ALWAYS_AUTH_PREFIXES.some(
      (p) => pathname === p || pathname.startsWith(`${p}/`),
    );

    const now = new Date().toISOString();
    if (!session) {
      if (!strictAuth && !alwaysRequireAuth) {
        return { allowed: true, area };
      }
      this.record({
        at: now,
        outcome: 'DENIED_401',
        method,
        path: pathname,
        area,
        userId: null,
        role: 'ANONYMOUS',
        reason: 'UNAUTHENTICATED_ACCESS_ATTEMPT',
      });
      return {
        allowed: false,
        status: 401,
        code: 'UNAUTHORIZED',
        message: 'Autenticación requerida para acceder a esta área.',
        area,
      };
    }

    const role = normalizeUserRole(session.role);
    const isAdmin = isAdminRole(role);

    if (area === 'RESTRICTED_CONTENT') {
      if (session.isAgeVerified === false) {
        this.record({
          at: now,
          outcome: 'DENIED_403',
          method,
          path: pathname,
          area,
          userId: session.userId,
          role,
          reason: 'AGE_VERIFICATION_REQUIRED',
        });
        return {
          allowed: false,
          status: 403,
          code: 'AGE_VERIFICATION_REQUIRED',
          message: 'Se requiere verificación de mayoría de edad (18+) para contenido restringido.',
          area,
        };
      }
      return { allowed: true, area };
    }

    const allowedRolesByArea: Record<Exclude<PlatformArea, 'PUBLIC' | 'RESTRICTED_CONTENT'>, string[]> = {
      MONITORING: ['MONITOR', 'ADMIN', 'SUPER_ADMIN'],
      MODERATION: ['MODERATOR', 'ADMIN', 'SUPER_ADMIN'],
      SUPPORT: ['SUPPORT', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN'],
      ADMINISTRATION: ['ADMIN', 'SUPER_ADMIN'],
      LABORATORY: ['ADMIN', 'SUPER_ADMIN'],
    };

    const allowedRoles = allowedRolesByArea[area];
    if (!allowedRoles.includes(role)) {
      this.record({
        at: now,
        outcome: 'DENIED_403',
        method,
        path: pathname,
        area,
        userId: session.userId,
        role,
        reason: `ROLE_${role}_NOT_PERMITTED_FOR_${area}`,
      });
      return {
        allowed: false,
        status: 403,
        code: 'FORBIDDEN_ROLE',
        message: `El rol ${role} no tiene permisos para acceder al área ${area}.`,
        area,
      };
    }

    if (isAdmin && (area === 'ADMINISTRATION' || area === 'LABORATORY')) {
      this.record({
        at: now,
        outcome: 'ADMIN_ACTION',
        method,
        path: pathname,
        area,
        userId: session.userId,
        role,
        reason: 'AUTHORIZED_ADMIN_ACCESS',
      });
    }

    return { allowed: true, area };
  }
}
