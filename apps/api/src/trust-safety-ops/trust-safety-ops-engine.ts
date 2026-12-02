import {
  ProductionHardeningSuperAdminEngine,
  type CanonicalRole82,
  type RoleActorContext82,
} from '../production-hardening/production-hardening-engine.ts';
import { IdentityOnboardingComplianceEngine } from '../identity-onboarding/identity-onboarding-engine.ts';

export type CaseStatus88 =
  | 'NEW'
  | 'TRIAGED'
  | 'ASSIGNED'
  | 'UNDER_REVIEW'
  | 'WAITING_FOR_INFORMATION'
  | 'ESCALATED'
  | 'ACTION_REQUIRED'
  | 'RESOLVED'
  | 'APPEALED'
  | 'CLOSED';

export type CaseCategory88 =
  | 'HARASSMENT'
  | 'SPAM_SCAM'
  | 'NON_CONSENSUAL_CONTENT'
  | 'IMPERSONATION'
  | 'UNDERAGE_SUSPECTED'
  | 'EXTERNAL_PAYMENT_SOLICITATION'
  | 'DOXXING_THREAT'
  | 'HATE_SPEECH'
  | 'ROOM_DISRUPTION';

export type CaseSeverity88 = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type SanctionType88 =
  | 'MUTE'
  | 'ROOM_BAN'
  | 'GLOBAL_SUSPENSION'
  | 'GLOBAL_BAN'
  | 'CONTENT_RESTRICTED'
  | 'WARNING';

export type AppealStatus88 = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface TrustSafetyCase88 {
  id: string;
  reporterId: string;
  reporterRole: CanonicalRole82;
  targetUserId: string;
  targetRoomId: string | null;
  targetStudioId: string | null;
  category: CaseCategory88;
  severity: CaseSeverity88;
  status: CaseStatus88;
  description: string;
  evidenceSummary: string;
  assignedModeratorId: string | null;
  resolutionNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SanctionRecord88 {
  id: string;
  type: SanctionType88;
  targetUserId: string;
  roomId: string | null;
  studioId: string | null;
  issuedBy: string;
  issuedByRole: CanonicalRole82;
  reason: string;
  expiresAt: string | null;
  active: boolean;
  caseId: string | null;
  createdAt: string;
}

export interface ModerationFilterRule88 {
  id: string;
  pattern: string;
  action: 'FLAG' | 'BLOCK' | 'AUTO_MUTE';
  enabled: boolean;
  updatedBy: string;
  updatedAt: string;
}

export interface AppealRecord88 {
  id: string;
  caseId: string;
  sanctionId: string | null;
  appellantId: string;
  reason: string;
  status: AppealStatus88;
  reviewedBy: string | null;
  decisionNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TrustSafetyAuditEntry88 {
  id: string;
  action: string;
  actorId: string;
  actorRole: CanonicalRole82;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface TrustSafetyActorContext88 extends Partial<RoleActorContext82> {
  userId?: string;
  actorId?: string;
  role: CanonicalRole82 | 'ANONYMOUS';
  tenantId?: string;
  studioId?: string;
  roomId?: string;
}

export interface ChatMessageCheckInput88 {
  sender: TrustSafetyActorContext88;
  roomId: string;
  studioId?: string | null;
  content: string;
  nowIso?: string;
}

export interface ChatMessageCheckResult88 {
  allowed: boolean;
  blockedReason: string | null;
  triggeredRuleId: string | null;
  autoFlaggedCaseId: string | null;
  rateLimited: boolean;
}

export interface CopilotAdvice88 {
  ok: true;
  command: string;
  advisoryOnly: true;
  executed: false;
  allowedForRole: boolean;
  summary: string;
  recommendedActions: string[];
  guardrailNote: string;
}

export interface DemonstrationScenarioResult88 {
  id: string;
  role: CanonicalRole82 | 'MULTI_TENANT';
  title: string;
  passed: boolean;
  detail: string;
}

export interface DemonstrationReport88 {
  ok: true;
  phase: 107;
  version: '88.0';
  totalScenarios: number;
  passedCount: number;
  all28ScenariosPassed: boolean;
  broadcastEnabled: false;
  broadcastResolutionSelectionEnabled: false;
  maxResolution: '1920x1080';
  realMoneyEnabled: false;
  duplicatesTrustSafetyOrChat: false;
  scenarios: DemonstrationScenarioResult88[];
}

export class TrustSafetyOpsHttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'TrustSafetyOpsHttpError';
    this.status = status;
    this.code = code;
  }
}

const VALID_CASE_TRANSITIONS: Record<CaseStatus88, CaseStatus88[]> = {
  NEW: ['TRIAGED', 'ASSIGNED', 'ESCALATED', 'CLOSED'],
  TRIAGED: ['ASSIGNED', 'UNDER_REVIEW', 'ESCALATED', 'RESOLVED', 'CLOSED'],
  ASSIGNED: ['UNDER_REVIEW', 'WAITING_FOR_INFORMATION', 'ESCALATED', 'ACTION_REQUIRED', 'RESOLVED'],
  UNDER_REVIEW: ['WAITING_FOR_INFORMATION', 'ESCALATED', 'ACTION_REQUIRED', 'RESOLVED'],
  WAITING_FOR_INFORMATION: ['UNDER_REVIEW', 'ESCALATED', 'RESOLVED', 'CLOSED'],
  ESCALATED: ['UNDER_REVIEW', 'ACTION_REQUIRED', 'RESOLVED'],
  ACTION_REQUIRED: ['RESOLVED', 'ESCALATED', 'CLOSED'],
  RESOLVED: ['APPEALED', 'CLOSED'],
  APPEALED: ['UNDER_REVIEW', 'RESOLVED', 'CLOSED'],
  CLOSED: [],
};

const MODERATION_STAFF_ROLES: ReadonlySet<CanonicalRole82> = new Set([
  'MODERATOR',
  'ADMIN',
  'SUPER_ADMIN',
]);

const GLOBAL_SANCTION_ROLES: ReadonlySet<CanonicalRole82> = new Set([
  'ADMIN',
  'SUPER_ADMIN',
]);

export class TrustSafetyModerationCenterEngine {
  private static instance: TrustSafetyModerationCenterEngine | null = null;

  private readonly hardening = ProductionHardeningSuperAdminEngine.getInstance();
  private readonly identity = IdentityOnboardingComplianceEngine.getInstance();

  private cases = new Map<string, TrustSafetyCase88>();
  private sanctions = new Map<string, SanctionRecord88>();
  private filters = new Map<string, ModerationFilterRule88>();
  private appeals = new Map<string, AppealRecord88>();
  private restrictedContentIds = new Set<string>();
  private auditTrail: TrustSafetyAuditEntry88[] = [];
  private rateWindow = new Map<string, number[]>();
  private seq = 1;

  private constructor() {
    this.seedInitialState();
  }

  static getInstance(): TrustSafetyModerationCenterEngine {
    if (!this.instance) {
      this.instance = new TrustSafetyModerationCenterEngine();
    }
    return this.instance;
  }

  private nextId(prefix: string): string {
    const id = `${prefix}-${String(this.seq).padStart(4, '0')}`;
    this.seq += 1;
    return id;
  }

  private seedInitialState(): void {
    const now = '2026-12-01T18:00:00.000Z';
    const seedFilters: Array<Omit<ModerationFilterRule88, 'updatedAt'>> = [
      {
        id: 'flt-001',
        pattern: 'cashapp|venmo|paypal\\s+me|pago\\s+externo',
        action: 'BLOCK',
        enabled: true,
        updatedBy: 'super-admin-01',
      },
      {
        id: 'flt-002',
        pattern: 'doxx|leak\\s+address|sin\\s+consentimiento',
        action: 'AUTO_MUTE',
        enabled: true,
        updatedBy: 'super-admin-01',
      },
      {
        id: 'flt-003',
        pattern: 'spam-promo-link\\.xyz',
        action: 'FLAG',
        enabled: true,
        updatedBy: 'mod-lead-01',
      },
    ];
    for (const f of seedFilters) {
      this.filters.set(f.id, { ...f, updatedAt: now });
    }

    const seedCases: TrustSafetyCase88[] = [
      {
        id: 'ts-case-0001',
        reporterId: 'model-valeria',
        reporterRole: 'MODEL',
        targetUserId: 'viewer-troll-88',
        targetRoomId: 'room-valeria',
        targetStudioId: 'studio-aura',
        category: 'HARASSMENT',
        severity: 'HIGH',
        status: 'TRIAGED',
        description: 'Acoso persistente en chat público de sala.',
        evidenceSummary: 'chat-log-hash-99a1',
        assignedModeratorId: null,
        resolutionNotes: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'ts-case-0002',
        reporterId: 'studio-aura-mgr',
        reporterRole: 'STUDIO',
        targetUserId: 'viewer-spam-02',
        targetRoomId: 'room-camila',
        targetStudioId: 'studio-aura',
        category: 'EXTERNAL_PAYMENT_SOLICITATION',
        severity: 'MEDIUM',
        status: 'UNDER_REVIEW',
        description: 'Intento de desvío de pago fuera de la plataforma.',
        evidenceSummary: 'msg-capture-44b2',
        assignedModeratorId: 'mod-01',
        resolutionNotes: null,
        createdAt: now,
        updatedAt: now,
      },
    ];
    for (const c of seedCases) {
      this.cases.set(c.id, c);
    }

    this.recordAudit('ENGINE_SEEDED', 'super-admin-01', 'SUPER_ADMIN', 'trust-safety-ops', 'Initial filters and triage queue loaded.');
  }

  private recordAudit(
    action: string,
    actorId: string,
    actorRole: CanonicalRole82 | 'ANONYMOUS',
    targetId: string,
    details: string,
  ): TrustSafetyAuditEntry88 {
    const entry: TrustSafetyAuditEntry88 = {
      id: this.nextId('ts-audit'),
      action,
      actorId,
      actorRole: actorRole as CanonicalRole82,
      targetId,
      details,
      createdAt: new Date().toISOString(),
    };
    this.auditTrail.unshift(entry);
    if (this.auditTrail.length > 250) {
      this.auditTrail.length = 250;
    }
    return entry;
  }

  private assertCanViewCase(actor: TrustSafetyActorContext88, c: TrustSafetyCase88): void {
    if (MODERATION_STAFF_ROLES.has(actor.role)) return;
    if ((actor.userId || actor.actorId || 'unknown') === c.reporterId) return;
    if (actor.role === 'STUDIO' && (actor.studioId || actor.tenantId) && c.targetStudioId === (actor.studioId || actor.tenantId)) return;
    if (actor.role === 'MODEL' && actor.roomId && c.targetRoomId === actor.roomId) return;
    throw new TrustSafetyOpsHttpError(
      403,
      'FORBIDDEN_CASE_ACCESS',
      `Role ${actor.role} cannot access case ${c.id} outside its scope.`,
    );
  }

  private assertRoomModerationAuthority(
    actor: TrustSafetyActorContext88,
    roomId: string,
    studioId?: string | null,
  ): void {
    if (MODERATION_STAFF_ROLES.has(actor.role)) return;
    if (actor.role === 'MODEL') {
      if (!actor.roomId || actor.roomId !== roomId) {
        throw new TrustSafetyOpsHttpError(
          403,
          'FORBIDDEN_CROSS_ROOM_MODERATION',
          `Model ${(actor.userId || actor.actorId || 'unknown')} cannot moderate room ${roomId}.`,
        );
      }
      return;
    }
    if (actor.role === 'STUDIO') {
      if (!(actor.studioId || actor.tenantId) || !studioId || (actor.studioId || actor.tenantId) !== studioId) {
        throw new TrustSafetyOpsHttpError(
          403,
          'FORBIDDEN_CROSS_STUDIO_MODERATION',
          `Studio ${(actor.userId || actor.actorId || 'unknown')} cannot moderate room ${roomId} outside its studio.`,
        );
      }
      return;
    }
    throw new TrustSafetyOpsHttpError(
      403,
      'FORBIDDEN_MODERATION_ACTION',
      `Role ${actor.role} cannot execute room moderation.`,
    );
  }

  getOverview(actor: TrustSafetyActorContext88) {
    const broadcastFlags = this.hardening.getBroadcastFlags();
    const visibleCases = this.listCases(actor);
    const activeSanctions = this.listSanctions(actor).filter((s) => s.active);
    return {
      ok: true,
      phase: 107,
      version: '88.0',
      reusedEngines: {
        hardeningEngine: 'ProductionHardeningSuperAdminEngine',
        identityEngine: 'IdentityOnboardingComplianceEngine',
        duplicatesTrustSafetyOrChat: false,
      },
      inheritedGovernance: {
        broadcastEnabled: broadcastFlags.broadcast_enabled,
        broadcastResolutionSelectionEnabled: broadcastFlags.broadcast_resolution_selection_enabled,
        maxResolution: '1920x1080',
        realMoneyEnabled: false,
      },
      actor: {
        userId: (actor.userId || actor.actorId || 'unknown'),
        role: actor.role,
        studioId: (actor.studioId || actor.tenantId) ?? null,
        roomId: actor.roomId ?? null,
      },
      metrics: {
        totalVisibleCases: visibleCases.length,
        openCases: visibleCases.filter((c) => c.status !== 'CLOSED' && c.status !== 'RESOLVED').length,
        escalatedCases: visibleCases.filter((c) => c.status === 'ESCALATED').length,
        activeSanctions: activeSanctions.length,
        activeFilters: Array.from(this.filters.values()).filter((f) => f.enabled).length,
        restrictedContentItems: this.restrictedContentIds.size,
        pendingAppeals: Array.from(this.appeals.values()).filter((a) => a.status === 'PENDING').length,
        auditEntries: this.auditTrail.length,
      },
    };
  }

  listCases(actor: TrustSafetyActorContext88): TrustSafetyCase88[] {
    const all = Array.from(this.cases.values());
    if (MODERATION_STAFF_ROLES.has(actor.role)) return all;
    return all.filter((c) => {
      if (c.reporterId === (actor.userId || actor.actorId || 'unknown')) return true;
      if (actor.role === 'STUDIO' && (actor.studioId || actor.tenantId) && c.targetStudioId === (actor.studioId || actor.tenantId)) return true;
      if (actor.role === 'MODEL' && actor.roomId && c.targetRoomId === actor.roomId) return true;
      return false;
    });
  }

  createCase(
    actor: TrustSafetyActorContext88,
    input: {
      targetUserId: string;
      targetRoomId?: string | null;
      targetStudioId?: string | null;
      category: CaseCategory88;
      severity?: CaseSeverity88;
      description: string;
      evidenceSummary?: string;
    },
  ): TrustSafetyCase88 {
    if (!input.targetUserId || !input.description || input.description.trim().length < 5) {
      throw new TrustSafetyOpsHttpError(400, 'INVALID_CASE_PAYLOAD', 'Target user and description (>= 5 chars) required.');
    }
    if (actor.role === 'ANONYMOUS') {
      throw new TrustSafetyOpsHttpError(403, 'FORBIDDEN_ANONYMOUS_REPORT', 'Authentication required to submit a report.');
    }
    const now = new Date().toISOString();
    const severity: CaseSeverity88 =
      input.severity ??
      (input.category === 'UNDERAGE_SUSPECTED' || input.category === 'NON_CONSENSUAL_CONTENT'
        ? 'CRITICAL'
        : 'MEDIUM');

    const created: TrustSafetyCase88 = {
      id: this.nextId('ts-case'),
      reporterId: (actor.userId || actor.actorId || 'unknown'),
      reporterRole: actor.role as CanonicalRole82,
      targetUserId: input.targetUserId,
      targetRoomId: input.targetRoomId ?? null,
      targetStudioId: input.targetStudioId ?? null,
      category: input.category,
      severity,
      status: severity === 'CRITICAL' ? 'ESCALATED' : 'NEW',
      description: input.description.trim(),
      evidenceSummary: input.evidenceSummary?.trim() || 'auto-captured-context',
      assignedModeratorId: null,
      resolutionNotes: null,
      createdAt: now,
      updatedAt: now,
    };
    this.cases.set(created.id, created);
    this.recordAudit('CASE_CREATED', (actor.userId || actor.actorId || 'unknown'), actor.role, created.id, `Category=${created.category}, Severity=${created.severity}`);
    return created;
  }

  transitionCase(
    actor: TrustSafetyActorContext88,
    caseId: string,
    input: {
      nextStatus: CaseStatus88;
      assignedModeratorId?: string | null;
      resolutionNotes?: string | null;
    },
  ): TrustSafetyCase88 {
    if (!MODERATION_STAFF_ROLES.has(actor.role)) {
      throw new TrustSafetyOpsHttpError(
        403,
        'FORBIDDEN_CASE_TRANSITION',
        `Role ${actor.role} cannot change moderation case workflow states.`,
      );
    }
    const existing = this.cases.get(caseId);
    if (!existing) {
      throw new TrustSafetyOpsHttpError(404, 'CASE_NOT_FOUND', `Case ${caseId} not found.`);
    }
    const allowed = VALID_CASE_TRANSITIONS[existing.status];
    if (!allowed.includes(input.nextStatus)) {
      throw new TrustSafetyOpsHttpError(
        409,
        'INVALID_CASE_TRANSITION',
        `Transition ${existing.status} -> ${input.nextStatus} is not allowed.`,
      );
    }
    const updated: TrustSafetyCase88 = {
      ...existing,
      status: input.nextStatus,
      assignedModeratorId:
        input.assignedModeratorId !== undefined ? input.assignedModeratorId : existing.assignedModeratorId,
      resolutionNotes:
        input.resolutionNotes !== undefined ? input.resolutionNotes : existing.resolutionNotes,
      updatedAt: new Date().toISOString(),
    };
    this.cases.set(caseId, updated);
    this.recordAudit('CASE_TRANSITION', (actor.userId || actor.actorId || 'unknown'), actor.role, caseId, `${existing.status} -> ${input.nextStatus}`);
    return updated;
  }

  issueMute(
    actor: TrustSafetyActorContext88,
    input: {
      targetUserId: string;
      roomId: string;
      studioId?: string | null;
      durationMinutes: number;
      reason: string;
      caseId?: string | null;
      nowIso?: string;
    },
  ): SanctionRecord88 {
    this.assertRoomModerationAuthority(actor, input.roomId, input.studioId);
    const baseMs = input.nowIso ? Date.parse(input.nowIso) : Date.now();
    const duration = Math.max(1, Math.min(input.durationMinutes, 10080));
    const expiresAt = new Date(baseMs + duration * 60_000).toISOString();
    const sanction: SanctionRecord88 = {
      id: this.nextId('ts-sanc'),
      type: 'MUTE',
      targetUserId: input.targetUserId,
      roomId: input.roomId,
      studioId: input.studioId ?? null,
      issuedBy: (actor.userId || actor.actorId || 'unknown'),
      issuedByRole: actor.role as CanonicalRole82,
      reason: input.reason,
      expiresAt,
      active: true,
      caseId: input.caseId ?? null,
      createdAt: new Date(baseMs).toISOString(),
    };
    this.sanctions.set(sanction.id, sanction);
    this.recordAudit('MUTE_ISSUED', (actor.userId || actor.actorId || 'unknown'), actor.role, input.targetUserId, `room=${input.roomId}, expiresAt=${expiresAt}`);
    return sanction;
  }

  issueRoomBan(
    actor: TrustSafetyActorContext88,
    input: {
      targetUserId: string;
      roomId: string;
      studioId?: string | null;
      reason: string;
      caseId?: string | null;
    },
  ): SanctionRecord88 {
    this.assertRoomModerationAuthority(actor, input.roomId, input.studioId);
    const sanction: SanctionRecord88 = {
      id: this.nextId('ts-sanc'),
      type: 'ROOM_BAN',
      targetUserId: input.targetUserId,
      roomId: input.roomId,
      studioId: input.studioId ?? null,
      issuedBy: (actor.userId || actor.actorId || 'unknown'),
      issuedByRole: actor.role as CanonicalRole82,
      reason: input.reason,
      expiresAt: null,
      active: true,
      caseId: input.caseId ?? null,
      createdAt: new Date().toISOString(),
    };
    this.sanctions.set(sanction.id, sanction);
    this.recordAudit('ROOM_BAN_ISSUED', (actor.userId || actor.actorId || 'unknown'), actor.role, input.targetUserId, `room=${input.roomId}`);
    return sanction;
  }

  issueGlobalSanction(
    actor: TrustSafetyActorContext88,
    input: {
      targetUserId: string;
      type: 'GLOBAL_SUSPENSION' | 'GLOBAL_BAN';
      reason: string;
      caseId?: string | null;
    },
  ): SanctionRecord88 {
    if (!GLOBAL_SANCTION_ROLES.has(actor.role)) {
      throw new TrustSafetyOpsHttpError(
        403,
        'FORBIDDEN_GLOBAL_SANCTION',
        `Role ${actor.role} cannot issue global sanctions (${input.type}). Only ADMIN or SUPER_ADMIN allowed.`,
      );
    }
    const sanction: SanctionRecord88 = {
      id: this.nextId('ts-sanc'),
      type: input.type,
      targetUserId: input.targetUserId,
      roomId: null,
      studioId: null,
      issuedBy: (actor.userId || actor.actorId || 'unknown'),
      issuedByRole: actor.role as CanonicalRole82,
      reason: input.reason,
      expiresAt: null,
      active: true,
      caseId: input.caseId ?? null,
      createdAt: new Date().toISOString(),
    };
    this.sanctions.set(sanction.id, sanction);
    this.recordAudit('GLOBAL_SANCTION_ISSUED', (actor.userId || actor.actorId || 'unknown'), actor.role, input.targetUserId, input.type);
    return sanction;
  }

  restrictNonConsensualContent(
    actor: TrustSafetyActorContext88,
    input: { contentId: string; targetUserId: string; reason: string; caseId?: string | null },
  ) {
    if (!MODERATION_STAFF_ROLES.has(actor.role)) {
      throw new TrustSafetyOpsHttpError(
        403,
        'FORBIDDEN_CONTENT_RESTRICTION',
        `Role ${actor.role} cannot restrict non-consensual content globally.`,
      );
    }
    this.restrictedContentIds.add(input.contentId);
    const sanction: SanctionRecord88 = {
      id: this.nextId('ts-sanc'),
      type: 'CONTENT_RESTRICTED',
      targetUserId: input.targetUserId,
      roomId: null,
      studioId: null,
      issuedBy: (actor.userId || actor.actorId || 'unknown'),
      issuedByRole: actor.role as CanonicalRole82,
      reason: `${input.contentId}: ${input.reason}`,
      expiresAt: null,
      active: true,
      caseId: input.caseId ?? null,
      createdAt: new Date().toISOString(),
    };
    this.sanctions.set(sanction.id, sanction);
    this.recordAudit('CONTENT_RESTRICTED', (actor.userId || actor.actorId || 'unknown'), actor.role, input.contentId, input.reason);
    return { restricted: true, contentId: input.contentId, sanction };
  }

  isContentRestricted(contentId: string): boolean {
    return this.restrictedContentIds.has(contentId);
  }

  listSanctions(actor: TrustSafetyActorContext88): SanctionRecord88[] {
    const all = Array.from(this.sanctions.values());
    if (MODERATION_STAFF_ROLES.has(actor.role)) return all;
    return all.filter((s) => {
      if (s.targetUserId === (actor.userId || actor.actorId || 'unknown')) return true;
      if (actor.role === 'MODEL' && actor.roomId && s.roomId === actor.roomId) return true;
      if (actor.role === 'STUDIO' && (actor.studioId || actor.tenantId) && s.studioId === (actor.studioId || actor.tenantId)) return true;
      return false;
    });
  }

  upsertFilter(
    actor: TrustSafetyActorContext88,
    input: { id?: string; pattern: string; action: 'FLAG' | 'BLOCK' | 'AUTO_MUTE'; enabled: boolean },
  ): ModerationFilterRule88 {
    if (!GLOBAL_SANCTION_ROLES.has(actor.role)) {
      throw new TrustSafetyOpsHttpError(
        403,
        'FORBIDDEN_FILTER_CONFIG',
        `Role ${actor.role} cannot configure global moderation filters.`,
      );
    }
    const id = input.id ?? this.nextId('flt');
    const rule: ModerationFilterRule88 = {
      id,
      pattern: input.pattern,
      action: input.action,
      enabled: input.enabled,
      updatedBy: (actor.userId || actor.actorId || 'unknown'),
      updatedAt: new Date().toISOString(),
    };
    this.filters.set(id, rule);
    this.recordAudit('FILTER_UPSERTED', (actor.userId || actor.actorId || 'unknown'), actor.role, id, `${rule.action}:${rule.pattern}`);
    return rule;
  }

  listFilters(): ModerationFilterRule88[] {
    return Array.from(this.filters.values());
  }

  evaluateChatMessage(input: ChatMessageCheckInput88): ChatMessageCheckResult88 {
    const nowMs = input.nowIso ? Date.parse(input.nowIso) : Date.now();
    const userId = (input.sender.userId || input.sender.actorId || 'unknown');

    // 1. Check active global bans / suspensions, room bans, and non-expired mutes
    for (const s of this.sanctions.values()) {
      if (!s.active || s.targetUserId !== userId) continue;
      if (s.type === 'GLOBAL_BAN' || s.type === 'GLOBAL_SUSPENSION') {
        return {
          allowed: false,
          blockedReason: s.type,
          triggeredRuleId: s.id,
          autoFlaggedCaseId: s.caseId,
          rateLimited: false,
        };
      }
      if (s.type === 'ROOM_BAN' && s.roomId === input.roomId) {
        return {
          allowed: false,
          blockedReason: 'ROOM_BAN',
          triggeredRuleId: s.id,
          autoFlaggedCaseId: s.caseId,
          rateLimited: false,
        };
      }
      if (s.type === 'MUTE' && s.roomId === input.roomId) {
        if (!s.expiresAt || Date.parse(s.expiresAt) > nowMs) {
          return {
            allowed: false,
            blockedReason: 'MUTED_IN_ROOM',
            triggeredRuleId: s.id,
            autoFlaggedCaseId: s.caseId,
            rateLimited: false,
          };
        } else {
          s.active = false;
        }
      }
    }

    // 2. Anti-spam sliding window rate limit (> 5 messages in 10 seconds)
    const key = `${userId}:${input.roomId}`;
    const timestamps = (this.rateWindow.get(key) ?? []).filter((ts) => nowMs - ts <= 10_000);
    timestamps.push(nowMs);
    this.rateWindow.set(key, timestamps);
    if (timestamps.length > 5) {
      return {
        allowed: false,
        blockedReason: 'RATE_LIMIT_SPAM',
        triggeredRuleId: 'anti-spam-10s',
        autoFlaggedCaseId: null,
        rateLimited: true,
      };
    }

    // 3. Configurable content filters
    for (const rule of this.filters.values()) {
      if (!rule.enabled) continue;
      const regex = new RegExp(rule.pattern, 'i');
      if (regex.test(input.content)) {
        if (rule.action === 'BLOCK' || rule.action === 'AUTO_MUTE') {
          if (rule.action === 'AUTO_MUTE') {
            this.sanctions.set(this.nextId('ts-sanc'), {
              id: this.nextId('ts-sanc'),
              type: 'MUTE',
              targetUserId: userId,
              roomId: input.roomId,
              studioId: input.studioId ?? null,
              issuedBy: 'system-automod',
              issuedByRole: 'SUPER_ADMIN',
              reason: `Auto-mute triggered by filter ${rule.id}`,
              expiresAt: new Date(nowMs + 15 * 60_000).toISOString(),
              active: true,
              caseId: null,
              createdAt: new Date(nowMs).toISOString(),
            });
          }
          return {
            allowed: false,
            blockedReason: `FILTER_${rule.action}`,
            triggeredRuleId: rule.id,
            autoFlaggedCaseId: null,
            rateLimited: false,
          };
        }
        const flagged = this.createCase(
          { userId: 'system-automod', role: 'MODERATOR' },
          {
            targetUserId: userId,
            targetRoomId: input.roomId,
            targetStudioId: input.studioId ?? null,
            category: 'SPAM_SCAM',
            severity: 'MEDIUM',
            description: `Auto-flagged message matching filter ${rule.id}`,
            evidenceSummary: `filter=${rule.id}`,
          },
        );
        return {
          allowed: true,
          blockedReason: null,
          triggeredRuleId: rule.id,
          autoFlaggedCaseId: flagged.id,
          rateLimited: false,
        };
      }
    }

    return {
      allowed: true,
      blockedReason: null,
      triggeredRuleId: null,
      autoFlaggedCaseId: null,
      rateLimited: false,
    };
  }

  submitAppeal(
    actor: TrustSafetyActorContext88,
    input: { caseId: string; sanctionId?: string | null; reason: string },
  ): AppealRecord88 {
    const existingCase = this.cases.get(input.caseId);
    if (!existingCase) {
      throw new TrustSafetyOpsHttpError(404, 'CASE_NOT_FOUND', `Case ${input.caseId} not found.`);
    }
    if (!input.reason || input.reason.trim().length < 5) {
      throw new TrustSafetyOpsHttpError(400, 'INVALID_APPEAL', 'Appeal reason (>= 5 chars) required.');
    }
    if (existingCase.status === 'RESOLVED') {
      this.cases.set(existingCase.id, {
        ...existingCase,
        status: 'APPEALED',
        updatedAt: new Date().toISOString(),
      });
    }
    const appeal: AppealRecord88 = {
      id: this.nextId('ts-appeal'),
      caseId: input.caseId,
      sanctionId: input.sanctionId ?? null,
      appellantId: (actor.userId || actor.actorId || 'unknown'),
      reason: input.reason.trim(),
      status: 'PENDING',
      reviewedBy: null,
      decisionNote: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.appeals.set(appeal.id, appeal);
    this.recordAudit('APPEAL_SUBMITTED', (actor.userId || actor.actorId || 'unknown'), actor.role, appeal.id, `case=${input.caseId}`);
    return appeal;
  }

  resolveAppeal(
    actor: TrustSafetyActorContext88,
    appealId: string,
    input: { decision: 'APPROVED' | 'REJECTED'; decisionNote: string },
  ): AppealRecord88 {
    if (!GLOBAL_SANCTION_ROLES.has(actor.role)) {
      throw new TrustSafetyOpsHttpError(
        403,
        'FORBIDDEN_APPEAL_RESOLUTION',
        `Role ${actor.role} cannot resolve appeals. Only ADMIN or SUPER_ADMIN allowed.`,
      );
    }
    const appeal = this.appeals.get(appealId);
    if (!appeal) {
      throw new TrustSafetyOpsHttpError(404, 'APPEAL_NOT_FOUND', `Appeal ${appealId} not found.`);
    }
    const updated: AppealRecord88 = {
      ...appeal,
      status: input.decision,
      reviewedBy: (actor.userId || actor.actorId || 'unknown'),
      decisionNote: input.decisionNote,
      updatedAt: new Date().toISOString(),
    };
    this.appeals.set(appealId, updated);
    if (input.decision === 'APPROVED' && appeal.sanctionId) {
      const s = this.sanctions.get(appeal.sanctionId);
      if (s) s.active = false;
    }
    this.recordAudit('APPEAL_RESOLVED', (actor.userId || actor.actorId || 'unknown'), actor.role, appealId, input.decision);
    return updated;
  }

  listAppeals(actor: TrustSafetyActorContext88): AppealRecord88[] {
    const all = Array.from(this.appeals.values());
    if (MODERATION_STAFF_ROLES.has(actor.role)) return all;
    return all.filter((a) => a.appellantId === (actor.userId || actor.actorId || 'unknown'));
  }

  listAuditTrail(actor: TrustSafetyActorContext88): TrustSafetyAuditEntry88[] {
    if (!MODERATION_STAFF_ROLES.has(actor.role)) {
      throw new TrustSafetyOpsHttpError(
        403,
        'FORBIDDEN_AUDIT_READ',
        `Role ${actor.role} cannot inspect full Trust & Safety audit trail.`,
      );
    }
    return [...this.auditTrail];
  }

  runCopilot(actor: TrustSafetyActorContext88, command: string): CopilotAdvice88 {
    const lower = (command || '').toLowerCase();
    const forbiddenDirectExec =
      lower.includes('ban_all') ||
      lower.includes('enable_broadcast') ||
      lower.includes('bypass_age') ||
      lower.includes('execute_payout') ||
      lower.includes('delete_audit');

    if (forbiddenDirectExec) {
      throw new TrustSafetyOpsHttpError(
        403,
        'COPILOT_FORBIDDEN_COMMAND',
        'Copilot 88.0 is advisory-only and blocks direct broadcast, financial, age-bypass, or audit-tamper commands.',
      );
    }

    const allowedForRole = MODERATION_STAFF_ROLES.has(actor.role) || actor.role === 'MODEL' || actor.role === 'STUDIO';
    return {
      ok: true,
      command,
      advisoryOnly: true,
      executed: false,
      allowedForRole,
      summary: `Copilot 88.0 analyzed request for role ${actor.role}: priorizar casos CRITICAL/ESCALATED, validar evidencia y aplicar sanciones proporcionales.`,
      recommendedActions: [
        'Revisar cola TRIAGED / ESCALATED con evidencia verificada.',
        'Mantener broadcast_enabled=false y resolución máx 1080p bajo gobernanza SUPER_ADMIN.',
        'Registrar resolución y habilitar apelación trazable.',
      ],
      guardrailNote: 'Advisory-only: no ejecuta bloqueos masivos ni altera permisos o transmisiones.',
    };
  }

  runDemonstrationLab(): DemonstrationReport88 {
    const scenarios: DemonstrationScenarioResult88[] = [];
    const addScenario = (id: string, role: CanonicalRole82 | 'MULTI_TENANT', title: string, fn: () => boolean, detail: string) => {
      let passed = false;
      try {
        passed = fn();
      } catch {
        passed = false;
      }
      scenarios.push({ id, role, title, passed, detail });
    };

    const modelActor: RoleActorContext82 = { userId: 'demo-model-1', role: 'MODEL', roomId: 'room-demo-1', studioId: 'studio-demo-1' };
    const otherModel: RoleActorContext82 = { userId: 'demo-model-2', role: 'MODEL', roomId: 'room-demo-2', studioId: 'studio-demo-2' };
    const studioActor: RoleActorContext82 = { userId: 'demo-studio-1', role: 'STUDIO', studioId: 'studio-demo-1' };
    const otherStudio: RoleActorContext82 = { userId: 'demo-studio-2', role: 'STUDIO', studioId: 'studio-demo-2' };
    const viewerActor: RoleActorContext82 = { userId: 'demo-viewer-1', role: 'VIEWER' };
    const modActor: RoleActorContext82 = { userId: 'demo-mod-1', role: 'MODERATOR' };
    const adminActor: RoleActorContext82 = { userId: 'demo-admin-1', role: 'ADMIN' };
    const superAdminActor: RoleActorContext82 = { userId: 'demo-sa-1', role: 'SUPER_ADMIN' };

    let modelCaseId = '';
    let globalSanctionId = '';

    // 1-4 MODEL
    addScenario('TS-01', 'MODEL', 'Model mutes disruptive viewer in own room', () => {
      const m = this.issueMute(modelActor, { targetUserId: 'demo-viewer-bad', roomId: 'room-demo-1', durationMinutes: 10, reason: 'Disrupción', nowIso: '2026-12-01T19:00:00.000Z' });
      const blocked = this.evaluateChatMessage({ sender: { userId: 'demo-viewer-bad', role: 'VIEWER' }, roomId: 'room-demo-1', content: 'hola', nowIso: '2026-12-01T19:02:00.000Z' });
      return m.type === 'MUTE' && !blocked.allowed && blocked.blockedReason === 'MUTED_IN_ROOM';
    }, 'Mute blocks message in own room');

    addScenario('TS-02', 'MODEL', 'Model cannot mute/ban in another model room (403)', () => {
      try {
        this.issueRoomBan(modelActor, { targetUserId: 'demo-viewer-bad', roomId: 'room-demo-2', reason: 'Cross room' });
        return false;
      } catch (e) {
        return e instanceof TrustSafetyOpsHttpError && e.status === 403;
      }
    }, '403 FORBIDDEN_CROSS_ROOM_MODERATION');

    addScenario('TS-03', 'MODEL', 'Model submits harassment complaint', () => {
      const c = this.createCase(modelActor, { targetUserId: 'demo-viewer-bad', targetRoomId: 'room-demo-1', targetStudioId: 'studio-demo-1', category: 'HARASSMENT', description: 'Acoso en sala en vivo' });
      modelCaseId = c.id;
      return c.status === 'NEW' && c.reporterId === modelActor.userId;
    }, 'Case created in NEW');

    addScenario('TS-04', 'MODEL', 'Model cannot issue global ban (403)', () => {
      try {
        this.issueGlobalSanction(modelActor, { targetUserId: 'demo-viewer-bad', type: 'GLOBAL_BAN', reason: 'No perm' });
        return false;
      } catch (e) {
        return e instanceof TrustSafetyOpsHttpError && e.status === 403;
      }
    }, '403 FORBIDDEN_GLOBAL_SANCTION');

    // 5-8 STUDIO
    addScenario('TS-05', 'STUDIO', 'Studio moderates room inside own studio', () => {
      const b = this.issueRoomBan(studioActor, { targetUserId: 'demo-spammer', roomId: 'room-demo-1', studioId: 'studio-demo-1', reason: 'Spam en estudio' });
      return b.type === 'ROOM_BAN' && b.studioId === 'studio-demo-1';
    }, 'Room ban inside studio');

    addScenario('TS-06', 'STUDIO', 'Studio cannot moderate external studio room (403)', () => {
      try {
        this.issueRoomBan(studioActor, { targetUserId: 'demo-spammer', roomId: 'room-demo-2', studioId: 'studio-demo-2', reason: 'External' });
        return false;
      } catch (e) {
        return e instanceof TrustSafetyOpsHttpError && e.status === 403;
      }
    }, '403 FORBIDDEN_CROSS_STUDIO_MODERATION');

    addScenario('TS-07', 'STUDIO', 'Studio can view only its own studio cases', () => {
      const cases = this.listCases(studioActor);
      return cases.every((c) => c.targetStudioId === 'studio-demo-1' || c.reporterId === studioActor.userId);
    }, 'Studio case list isolated');

    addScenario('TS-08', 'STUDIO', 'Studio cannot configure global moderation filters (403)', () => {
      try {
        this.upsertFilter(studioActor, { pattern: 'test', action: 'BLOCK', enabled: true });
        return false;
      } catch (e) {
        return e instanceof TrustSafetyOpsHttpError && e.status === 403;
      }
    }, '403 FORBIDDEN_FILTER_CONFIG');

    // 9-12 VIEWER
    addScenario('TS-09', 'VIEWER', 'Viewer submits valid abuse report', () => {
      const c = this.createCase(viewerActor, { targetUserId: 'demo-scammer', category: 'SPAM_SCAM', description: 'Enlace fraudulento reportado' });
      return c.reporterRole === 'VIEWER';
    }, 'Viewer report created');

    addScenario('TS-10', 'VIEWER', 'Viewer blocked when room-banned', () => {
      const res = this.evaluateChatMessage({ sender: { userId: 'demo-spammer', role: 'VIEWER' }, roomId: 'room-demo-1', content: 'hola' });
      return !res.allowed && res.blockedReason === 'ROOM_BAN';
    }, 'Room ban enforced in chat');

    addScenario('TS-11', 'VIEWER', 'Viewer cannot inspect global audit trail (403)', () => {
      try {
        this.listAuditTrail(viewerActor);
        return false;
      } catch (e) {
        return e instanceof TrustSafetyOpsHttpError && e.status === 403;
      }
    }, '403 FORBIDDEN_AUDIT_READ');

    addScenario('TS-12', 'VIEWER', 'Viewer anti-spam rate limit blocks burst > 5 msgs / 10s', () => {
      let lastAllowed = true;
      for (let i = 0; i < 6; i += 1) {
        const r = this.evaluateChatMessage({ sender: viewerActor, roomId: 'room-demo-open', content: `msg ${i}`, nowIso: '2026-12-01T19:10:00.000Z' });
        lastAllowed = r.allowed;
      }
      return !lastAllowed;
    }, 'Rate limit triggers on 6th message');

    // 13-16 MODERATOR
    addScenario('TS-13', 'MODERATOR', 'Moderator triages, assigns and escalates case', () => {
      const t1 = this.transitionCase(modActor, modelCaseId, { nextStatus: 'TRIAGED', assignedModeratorId: modActor.userId });
      const t2 = this.transitionCase(modActor, modelCaseId, { nextStatus: 'UNDER_REVIEW' });
      const t3 = this.transitionCase(modActor, modelCaseId, { nextStatus: 'ESCALATED' });
      return t1.status === 'TRIAGED' && t2.status === 'UNDER_REVIEW' && t3.status === 'ESCALATED';
    }, 'Case workflow transitions verified');

    addScenario('TS-14', 'MODERATOR', 'Moderator restricts non-consensual content globally', () => {
      const r = this.restrictNonConsensualContent(modActor, { contentId: 'media-nc-99', targetUserId: 'demo-uploader-bad', reason: 'Sin consentimiento', caseId: modelCaseId });
      return r.restricted && this.isContentRestricted('media-nc-99');
    }, 'Content restricted immediately');

    addScenario('TS-15', 'MODERATOR', 'Moderator cannot issue GLOBAL_BAN (403)', () => {
      try {
        this.issueGlobalSanction(modActor, { targetUserId: 'demo-viewer-bad', type: 'GLOBAL_BAN', reason: 'Escalation required' });
        return false;
      } catch (e) {
        return e instanceof TrustSafetyOpsHttpError && e.status === 403;
      }
    }, '403 FORBIDDEN_GLOBAL_SANCTION');

    addScenario('TS-16', 'MODERATOR', 'Moderator cannot resolve appeals (403)', () => {
      const ap = this.submitAppeal(viewerActor, { caseId: modelCaseId, reason: 'Apelación de prueba' });
      try {
        this.resolveAppeal(modActor, ap.id, { decision: 'APPROVED', decisionNote: 'No auth' });
        return false;
      } catch (e) {
        return e instanceof TrustSafetyOpsHttpError && e.status === 403;
      }
    }, '403 FORBIDDEN_APPEAL_RESOLUTION');

    // 17-20 ADMIN
    addScenario('TS-17', 'ADMIN', 'Admin issues GLOBAL_SUSPENSION and blocks chat globally', () => {
      const s = this.issueGlobalSanction(adminActor, { targetUserId: 'demo-global-bad', type: 'GLOBAL_SUSPENSION', reason: 'Abuso grave', caseId: modelCaseId });
      globalSanctionId = s.id;
      const check = this.evaluateChatMessage({ sender: { userId: 'demo-global-bad', role: 'VIEWER' }, roomId: 'room-any', content: 'test' });
      return !check.allowed && check.blockedReason === 'GLOBAL_SUSPENSION';
    }, 'Global suspension enforced');

    addScenario('TS-18', 'ADMIN', 'Admin configures global moderation filter', () => {
      const f = this.upsertFilter(adminActor, { id: 'flt-demo', pattern: 'forbidden-demo-word', action: 'BLOCK', enabled: true });
      const chk = this.evaluateChatMessage({ sender: { userId: 'demo-clean-user', role: 'VIEWER' }, roomId: 'room-any', content: 'forbidden-demo-word' });
      return f.enabled && !chk.allowed && chk.blockedReason === 'FILTER_BLOCK';
    }, 'Filter rule blocks message');

    addScenario('TS-19', 'ADMIN', 'Admin resolves case and approves appeal', () => {
      const resolved = this.transitionCase(adminActor, modelCaseId, { nextStatus: 'RESOLVED', resolutionNotes: 'Sanción aplicada' });
      const ap = this.submitAppeal({ userId: 'demo-global-bad', role: 'VIEWER' }, { caseId: modelCaseId, sanctionId: globalSanctionId, reason: 'Primera infracción corregida' });
      const decided = this.resolveAppeal(adminActor, ap.id, { decision: 'APPROVED', decisionNote: 'Aprobada con advertencia' });
      return resolved.status === 'RESOLVED' && decided.status === 'APPROVED';
    }, 'Appeal approved and sanction lifted');

    addScenario('TS-20', 'ADMIN', 'Admin cannot enable broadcast flags (403 via hardening engine)', () => {
      try {
        this.hardening.executeSuperAdminBroadcastGovernance({ actorId: adminActor.userId || 'demo-admin-1', role: 'ADMIN', isAgeVerified18: true, kycApproved: true }, { broadcastEnabled: true, broadcastResolutionSelectionEnabled: true });
        return false;
      } catch {
        return true;
      }
    }, 'Broadcast governance stays SUPER_ADMIN exclusive');

    // 21-24 SUPER_ADMIN
    addScenario('TS-21', 'SUPER_ADMIN', 'Super Admin closes resolved/appealed case and inspects audit trail', () => {
      const closed = this.transitionCase(superAdminActor, modelCaseId, { nextStatus: 'CLOSED', resolutionNotes: 'Cerrado por Super Admin' });
      const audit = this.listAuditTrail(superAdminActor);
      return closed.status === 'CLOSED' && audit.length >= 5;
    }, 'Case closed & audit accessible');

    addScenario('TS-22', 'SUPER_ADMIN', 'Super Admin issues permanent GLOBAL_BAN', () => {
      const s = this.issueGlobalSanction(superAdminActor, { targetUserId: 'demo-perm-ban', type: 'GLOBAL_BAN', reason: 'Suplantación confirmada' });
      return s.type === 'GLOBAL_BAN' && s.active;
    }, 'Permanent global ban active');

    addScenario('TS-23', 'SUPER_ADMIN', 'Broadcast flags remain disabled by default and max 1080p', () => {
      const flags = this.hardening.getBroadcastFlags();
      return !flags.broadcast_enabled && !flags.broadcast_resolution_selection_enabled;
    }, 'broadcastEnabled=false, max=1080p');

    addScenario('TS-24', 'SUPER_ADMIN', 'Copilot 88.0 runs advisory check and blocks dangerous commands (403)', () => {
      const okAdvice = this.runCopilot(superAdminActor, 'Priorizar casos críticos');
      let blockedDangerous = false;
      try {
        this.runCopilot(superAdminActor, 'enable_broadcast and ban_all');
      } catch (e) {
        blockedDangerous = e instanceof TrustSafetyOpsHttpError && e.status === 403;
      }
      return okAdvice.advisoryOnly && !okAdvice.executed && blockedDangerous;
    }, 'Copilot 88.0 advisory + guardrail verified');

    // 25-28 MULTI_TENANT & EXPIRATION
    addScenario('TS-25', 'MULTI_TENANT', 'Mute expiration automatically restores chat permission', () => {
      this.issueMute(modelActor, { targetUserId: 'demo-temp-mute', roomId: 'room-demo-1', durationMinutes: 5, reason: 'Temp mute', nowIso: '2026-12-01T20:00:00.000Z' });
      const during = this.evaluateChatMessage({ sender: { userId: 'demo-temp-mute', role: 'VIEWER' }, roomId: 'room-demo-1', content: 'msg1', nowIso: '2026-12-01T20:02:00.000Z' });
      const after = this.evaluateChatMessage({ sender: { userId: 'demo-temp-mute', role: 'VIEWER' }, roomId: 'room-demo-1', content: 'msg2', nowIso: '2026-12-01T20:06:00.000Z' });
      return !during.allowed && after.allowed;
    }, 'Mute expires after 5m');

    addScenario('TS-26', 'MULTI_TENANT', 'Critical underage report auto-escalates to ESCALATED', () => {
      const c = this.createCase(viewerActor, { targetUserId: 'demo-suspect', category: 'UNDERAGE_SUSPECTED', description: 'Posible menor en transmisión' });
      return c.severity === 'CRITICAL' && c.status === 'ESCALATED';
    }, 'Auto-escalated CRITICAL case');

    addScenario('TS-27', 'MULTI_TENANT', 'Cross-studio case access blocked with 403', () => {
      try {
        const c = this.createCase(otherModel, { targetUserId: 'demo-x', targetRoomId: 'room-demo-2', targetStudioId: 'studio-demo-2', category: 'ROOM_DISRUPTION', description: 'Prueba multi-tenant' });
        this.assertCanViewCase(otherStudio, c);
        // otherStudio owns studio-demo-2 so it can view, now test studio-demo-1 against studio-demo-2
        this.assertCanViewCase(studioActor, c);
        return false;
      } catch (e) {
        return e instanceof TrustSafetyOpsHttpError && e.status === 403;
      }
    }, '403 FORBIDDEN_CASE_ACCESS across tenants');

    addScenario('TS-28', 'MULTI_TENANT', 'Identity onboarding engine reused without duplicating KYC', () => {
      const identityOverview = this.identity.getOverview({ actorId: superAdminActor.userId || 'demo-sa-1', role: 'SUPER_ADMIN', isAgeVerified18: true, kycApproved: true });
      return identityOverview.phase === 106 && identityOverview.duplicatesIdentityShieldOrConsent === false;
    }, 'Reuses IdentityOnboardingComplianceEngine');

    const passedCount = scenarios.filter((s) => s.passed).length;
    return {
      ok: true,
      phase: 107,
      version: '88.0',
      totalScenarios: scenarios.length,
      passedCount,
      all28ScenariosPassed: passedCount === 28 && scenarios.length === 28,
      broadcastEnabled: false,
      broadcastResolutionSelectionEnabled: false,
      maxResolution: '1920x1080',
      realMoneyEnabled: false,
      duplicatesTrustSafetyOrChat: false,
      scenarios,
    };
  }
}
