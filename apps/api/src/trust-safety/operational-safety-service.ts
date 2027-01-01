/**
 * apps/api/src/trust-safety/operational-safety-service.ts
 * Servicio de seguridad operativa: denuncias privadas, bloqueos/silencios en backend,
 * moderación proporcional, detección de actividad sospechosa sin sesgo y auditoría inmutable.
 */

import { randomUUID } from 'node:crypto';
import type { AuthSessionPayload } from '../auth/types.ts';

export type SafetyReportCategory =
  | 'HARASSMENT'
  | 'IMPERSONATION'
  | 'THREATS'
  | 'FRAUD'
  | 'PROHIBITED_CONTENT'
  | 'ABUSIVE_BEHAVIOR'
  | 'POLICY_VIOLATION'
  | 'PRIVACY_ISSUE'
  | 'SUSPICIOUS_ACTIVITY';

export type SafetyReportStatus = 'PENDING' | 'UNDER_REVIEW' | 'ESCALATED' | 'RESOLVED' | 'REJECTED';

export interface UserSafetyReport {
  reportId: string;
  reporterUserId: string;
  targetUserId: string;
  category: SafetyReportCategory;
  description: string;
  evidenceRef?: string;
  status: SafetyReportStatus;
  moderatorNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserRestriction {
  targetUserId: string;
  blockedByUserId: string;
  scope: 'BLOCK' | 'MUTE' | 'PRIVATE_ROOM_BAN';
  reason: string;
  createdAt: string;
}

export interface AdminAuditRecord {
  auditId: string;
  actorId: string;
  actorRole: string;
  action: string;
  resourceId: string;
  outcome: 'SUCCESS' | 'DENIED';
  reason?: string;
  createdAt: string;
}

export class OperationalSafetyService {
  private readonly reports = new Map<string, UserSafetyReport>();
  private readonly restrictions: UserRestriction[] = [];
  private readonly auditLog: AdminAuditRecord[] = [];
  private readonly failedAuthAttempts = new Map<string, number>();

  public submitReport(
    session: AuthSessionPayload | undefined,
    input: {
      targetUserId: string;
      category: SafetyReportCategory;
      description: string;
      evidenceRef?: string;
    },
  ): { status: number; report?: UserSafetyReport; error?: string } {
    if (!session?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (!input.targetUserId || !input.description || input.description.trim().length < 5) {
      return { status: 400, error: 'INVALID_REPORT_INPUT' };
    }
    const now = new Date().toISOString();
    const report: UserSafetyReport = {
      reportId: `rep_${randomUUID().slice(0, 10)}`,
      reporterUserId: session.userId,
      targetUserId: input.targetUserId,
      category: input.category,
      description: input.description.trim(),
      evidenceRef: input.evidenceRef,
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
    };
    this.reports.set(report.reportId, report);
    return { status: 201, report: { ...report } };
  }

  public getReport(
    session: AuthSessionPayload | undefined,
    reportId: string,
  ): { status: number; report?: UserSafetyReport; error?: string } {
    if (!session?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    const rep = this.reports.get(reportId);
    if (!rep) return { status: 404, error: 'REPORT_NOT_FOUND' };
    const canView =
      rep.reporterUserId === session.userId ||
      session.role === 'MODERATOR' ||
      session.role === 'ADMIN' ||
      session.role === 'SUPER_ADMIN';
    if (!canView) return { status: 403, error: 'FORBIDDEN_FOREIGN_REPORT' };
    return { status: 200, report: { ...rep } };
  }

  public moderateReport(
    actorSession: AuthSessionPayload | undefined,
    reportId: string,
    nextStatus: SafetyReportStatus,
    notes: string,
  ): { status: number; report?: UserSafetyReport; error?: string } {
    if (!actorSession?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (
      actorSession.role !== 'MODERATOR' &&
      actorSession.role !== 'ADMIN' &&
      actorSession.role !== 'SUPER_ADMIN'
    ) {
      return { status: 403, error: 'FORBIDDEN_MODERATION' };
    }
    const rep = this.reports.get(reportId);
    if (!rep) return { status: 404, error: 'REPORT_NOT_FOUND' };
    rep.status = nextStatus;
    rep.moderatorNotes = notes;
    rep.updatedAt = new Date().toISOString();
    this.recordAdminAudit(actorSession, `MODERATE_REPORT_${nextStatus}`, reportId, 'SUCCESS', notes);
    return { status: 200, report: { ...rep } };
  }

  public applyUserRestriction(
    actorSession: AuthSessionPayload | undefined,
    targetUserId: string,
    scope: UserRestriction['scope'],
    reason: string,
  ): { status: number; restriction?: UserRestriction; error?: string } {
    if (!actorSession?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (!targetUserId || targetUserId === actorSession.userId) {
      return { status: 400, error: 'INVALID_RESTRICTION_TARGET' };
    }
    const r: UserRestriction = {
      targetUserId,
      blockedByUserId: actorSession.userId,
      scope,
      reason: reason || 'Protección de usuario',
      createdAt: new Date().toISOString(),
    };
    this.restrictions.push(r);
    this.recordAdminAudit(actorSession, `APPLY_${scope}`, targetUserId, 'SUCCESS', reason);
    return { status: 201, restriction: { ...r } };
  }

  public removeUserRestriction(
    actorSession: AuthSessionPayload | undefined,
    targetUserId: string,
    scope: UserRestriction['scope'],
  ): { status: number; error?: string } {
    if (!actorSession?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    // Un usuario restringido nunca puede eliminar sus propias restricciones
    if (actorSession.userId === targetUserId) {
      return { status: 403, error: 'FORBIDDEN_SELF_UNBLOCK' };
    }
    const isAdminOrMod =
      actorSession.role === 'MODERATOR' ||
      actorSession.role === 'ADMIN' ||
      actorSession.role === 'SUPER_ADMIN';
    const idx = this.restrictions.findIndex(
      (r) =>
        r.targetUserId === targetUserId &&
        r.scope === scope &&
        (isAdminOrMod || r.blockedByUserId === actorSession.userId),
    );
    if (idx === -1) return { status: 403, error: 'FORBIDDEN_OR_NOT_FOUND' };
    this.restrictions.splice(idx, 1);
    this.recordAdminAudit(actorSession, `REMOVE_${scope}`, targetUserId, 'SUCCESS');
    return { status: 200 };
  }

  public canInteractOrEnterPrivateRoom(
    senderOrViewerId: string,
    ownerOrCreatorId: string,
  ): { allowed: boolean; reason?: string } {
    const blocked = this.restrictions.some(
      (r) =>
        r.targetUserId === senderOrViewerId &&
        r.blockedByUserId === ownerOrCreatorId &&
        (r.scope === 'BLOCK' || r.scope === 'PRIVATE_ROOM_BAN'),
    );
    return blocked ? { allowed: false, reason: 'USER_RESTRICTED_BY_OWNER' } : { allowed: true };
  }

  public recordAuthFailureAndDetectAnomaly(userId: string): {
    attempts: number;
    requiresStepUpChallenge: boolean;
  } {
    const next = (this.failedAuthAttempts.get(userId) ?? 0) + 1;
    this.failedAuthAttempts.set(userId, next);
    return { attempts: next, requiresStepUpChallenge: next >= 5 };
  }

  public deleteAuditEntry(actorSession: AuthSessionPayload | undefined): { status: number; error: string } {
    // Ningún administrador ni superadministrador puede borrar registros de auditoría
    this.recordAdminAudit(
      actorSession ?? {
        userId: 'anonymous',
        email: '',
        username: 'anonymous',
        role: 'VIEWER',
        isAgeVerified: false,
        country: 'CO',
        kycStatus: 'NOT_SUBMITTED',
        iat: 0,
        exp: 0,
      },
      'ATTEMPT_DELETE_AUDIT_LOG',
      'audit_log',
      'DENIED',
    );
    return { status: 403, error: 'IMMUTABLE_AUDIT_LOG' };
  }

  public getAuditLog(actorSession: AuthSessionPayload | undefined): { status: number; entries?: AdminAuditRecord[]; error?: string } {
    if (!actorSession?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (actorSession.role !== 'ADMIN' && actorSession.role !== 'SUPER_ADMIN') {
      return { status: 403, error: 'FORBIDDEN_ROLE' };
    }
    return { status: 200, entries: this.auditLog.map((e) => ({ ...e })) };
  }

  private recordAdminAudit(
    actor: AuthSessionPayload,
    action: string,
    resourceId: string,
    outcome: 'SUCCESS' | 'DENIED',
    reason?: string,
  ): void {
    this.auditLog.push({
      auditId: `aud_${randomUUID().slice(0, 10)}`,
      actorId: actor.userId,
      actorRole: actor.role,
      action,
      resourceId,
      outcome,
      reason,
      createdAt: new Date().toISOString(),
    });
  }
}
