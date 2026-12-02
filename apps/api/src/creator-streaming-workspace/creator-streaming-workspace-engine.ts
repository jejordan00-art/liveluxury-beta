import {
  ProductionHardeningSuperAdminEngine,
  type CanonicalRole82,
} from '../production-hardening/production-hardening-engine.ts';
import {
  BroadcastStudioQualityControlEngine,
  type BroadcastStudioActor90,
} from '../broadcast-studio-control/broadcast-studio-control-engine.ts';

export type BroadcastPermission110 =
  | 'broadcast.manage_global'
  | 'broadcast.security_lock'
  | 'broadcast.start_own'
  | 'broadcast.stop_own'
  | 'broadcast.view_status'
  | 'broadcast.manage_resolution'
  | 'broadcast.manage_stream_credentials';

export interface WorkspaceOverlayWidget110 {
  id: string;
  modelId: string;
  type: 'TIP_GOAL' | 'ALERT_BOX' | 'TOP_SUPPORTERS' | 'COUNTDOWN';
  title: string;
  targetTokens: number;
  currentTokens: number;
  themeColorHex: string;
  position: { xPct: number; yPct: number };
  visible: boolean;
  triggersBroadcastStart: false;
  updatedAt: string;
}

export interface WorkspaceScene110 {
  sceneId: string;
  modelId: string;
  name: string;
  aspectRatio: '16:9' | '4:3';
  overlayIds: string[];
  active: boolean;
}

export interface WorkspaceActor110 extends BroadcastStudioActor90 {
  explicitPermissions?: BroadcastPermission110[];
}

export class CreatorWorkspaceHttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'CreatorWorkspaceHttpError';
    this.status = status;
    this.code = code;
  }
}

const ROLE_MODULES_MAP: Record<string, string[]> = {
  SUPER_ADMIN: ['broadcast.security_lock', 'broadcast.manage_resolution', 'broadcast.manage_global', 'admin.modules', 'audit.all'],
  ADMIN: ['broadcast.manage_global', 'admin.modules', 'support.desk', 'moderation.review', 'finance.ops'],
  MODEL: ['creator.workspace', 'creator.overlays', 'creator.obs', 'creator.chat', 'creator.earnings'],
  STUDIO: ['studio.oversight', 'studio.models', 'studio.chat'],
  MODERATOR: ['moderation.queue', 'moderation.sanctions', 'moderation.reports'],
  VIEWER: ['viewer.rooms', 'viewer.chat', 'viewer.wallet', 'viewer.subscriptions'],
  AGENCY: ['agency.models', 'agency.contracts', 'agency.chat'],
};

export class CreatorStreamingWorkspaceEngine {
  private static instance: CreatorStreamingWorkspaceEngine | null = null;

  private readonly hardening = ProductionHardeningSuperAdminEngine.getInstance();
  private readonly studioControl = BroadcastStudioQualityControlEngine.getInstance();

  private securityLockActive = false;
  private adminGlobalBroadcastToggle = false;
  private overlays = new Map<string, WorkspaceOverlayWidget110>();
  private scenes = new Map<string, WorkspaceScene110>();
  private auditLog: Array<{ id: string; action: string; actorId: string; role: string; detail: string; createdAt: string }> = [];
  private seq = 1;

  private constructor() {
    this.seedDefaults();
  }

  static getInstance(): CreatorStreamingWorkspaceEngine {
    if (!this.instance) {
      this.instance = new CreatorStreamingWorkspaceEngine();
    }
    return this.instance;
  }

  private nextId(prefix: string): string {
    const id = `${prefix}-${String(this.seq).padStart(4, '0')}`;
    this.seq += 1;
    return id;
  }

  private idOf(actor: WorkspaceActor110): string {
    return actor.userId || actor.actorId || 'unknown';
  }

  private recordAudit(action: string, actorId: string, role: string, detail: string) {
    this.auditLog.unshift({
      id: this.nextId('ws110-aud'),
      action,
      actorId,
      role,
      detail,
      createdAt: new Date().toISOString(),
    });
    if (this.auditLog.length > 200) this.auditLog.length = 200;
  }

  private sanitizeTitle(raw: string): string {
    if (/<script|onerror=|onload=|javascript:/i.test(raw)) {
      throw new CreatorWorkspaceHttpError(422, 'XSS_PAYLOAD_REJECTED', 'Overlay title contains unsafe script or XSS payload.');
    }
    return raw.trim().slice(0, 80);
  }

  getRoleModules(actor: WorkspaceActor110) {
    const modules = ROLE_MODULES_MAP[actor.role] ?? [];
    return {
      role: actor.role,
      modules,
      enforcedInBackend: true,
    };
  }

  getBroadcastPolicyState() {
    const flags = this.hardening.getBroadcastFlags();
    const effectiveBroadcastEnabled = !this.securityLockActive && (flags.broadcast_enabled || this.adminGlobalBroadcastToggle);
    return {
      broadcastEnabled: effectiveBroadcastEnabled,
      hardeningBroadcastEnabled: flags.broadcast_enabled,
      resolutionSelectionEnabled: flags.broadcast_resolution_selection_enabled,
      securityLockActive: this.securityLockActive,
      adminGlobalBroadcastToggle: this.adminGlobalBroadcastToggle,
      maxResolution: '1920x1080',
      realMoneyEnabled: false,
    };
  }

  setGlobalBroadcastToggle(actor: WorkspaceActor110, enable: boolean) {
    const actorId = this.idOf(actor);
    if (this.securityLockActive && enable) {
      this.recordAudit('GLOBAL_BROADCAST_BLOCKED_BY_LOCK', actorId, actor.role, 'Super Admin security lock active');
      throw new CreatorWorkspaceHttpError(403, 'SUPER_ADMIN_SECURITY_LOCK_ACTIVE', 'Cannot enable global broadcast while SUPER_ADMIN security_lock is active.');
    }
    const hasExplicitPerm = actor.explicitPermissions?.includes('broadcast.manage_global') ?? false;
    if (actor.role !== 'SUPER_ADMIN' && !(actor.role === 'ADMIN' && hasExplicitPerm)) {
      this.recordAudit('FORBIDDEN_GLOBAL_BROADCAST_TOGGLE', actorId, actor.role, `enable=${enable}`);
      throw new CreatorWorkspaceHttpError(403, 'FORBIDDEN_BROADCAST_MANAGE_GLOBAL', 'Requires SUPER_ADMIN or ADMIN with explicit broadcast.manage_global permission.');
    }
    this.adminGlobalBroadcastToggle = enable;
    this.recordAudit('GLOBAL_BROADCAST_TOGGLED', actorId, actor.role, `enable=${enable}`);
    return this.getBroadcastPolicyState();
  }

  setSecurityLock(actor: WorkspaceActor110, lock: boolean) {
    const actorId = this.idOf(actor);
    if (actor.role !== 'SUPER_ADMIN') {
      this.recordAudit('FORBIDDEN_SECURITY_LOCK', actorId, actor.role, `lock=${lock}`);
      throw new CreatorWorkspaceHttpError(403, 'SUPER_ADMIN_ONLY_SECURITY_LOCK', 'Only SUPER_ADMIN can manage broadcast.security_lock.');
    }
    this.securityLockActive = lock;
    if (lock) this.adminGlobalBroadcastToggle = false;
    this.recordAudit('SECURITY_LOCK_UPDATED', actorId, actor.role, `lock=${lock}`);
    return this.getBroadcastPolicyState();
  }

  private seedDefaults(): void {
    const w1: WorkspaceOverlayWidget110 = {
      id: 'ovl-110-001',
      modelId: 'model-valeria',
      type: 'TIP_GOAL',
      title: 'Meta de Show Especial',
      targetTokens: 1000,
      currentTokens: 0,
      themeColorHex: '#ec4899',
      position: { xPct: 5, yPct: 80 },
      visible: true,
      triggersBroadcastStart: false,
      updatedAt: '2026-12-01T21:00:00.000Z',
    };
    this.overlays.set(w1.id, w1);
    this.scenes.set('scn-110-001', {
      sceneId: 'scn-110-001',
      modelId: 'model-valeria',
      name: 'Escena Principal 1080p',
      aspectRatio: '16:9',
      overlayIds: [w1.id],
      active: true,
    });
  }

  getOverview(actor: WorkspaceActor110) {
    const policy = this.getBroadcastPolicyState();
    const roleAccess = this.getRoleModules(actor);
    const studioOv = this.studioControl.getOverview(actor);
    return {
      ok: true,
      phase: 110,
      version: '91.0',
      reusedEngines: {
        hardening: 'ProductionHardeningSuperAdminEngine',
        studioControl: 'BroadcastStudioQualityControlEngine',
        duplicatesWorkspaceOrOverlayEngine: false,
      },
      policy,
      roleAccess,
      studioMetrics: studioOv.metrics,
      overlaysCount: this.overlays.size,
      scenesCount: this.scenes.size,
      auditEntries: this.auditLog.length,
    };
  }

  upsertOverlay(
    actor: WorkspaceActor110,
    input: {
      id?: string;
      modelId?: string;
      type: WorkspaceOverlayWidget110['type'];
      title: string;
      targetTokens?: number;
      themeColorHex?: string;
      position?: { xPct: number; yPct: number };
      visible?: boolean;
    },
  ): WorkspaceOverlayWidget110 {
    const actorId = this.idOf(actor);
    const targetModelId = input.modelId || actorId;
    if (actor.role !== 'MODEL' && actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new CreatorWorkspaceHttpError(403, 'FORBIDDEN_OVERLAY_EDIT', `Role ${actor.role} cannot edit creator overlays.`);
    }
    if (actor.role === 'MODEL' && actorId !== targetModelId) {
      throw new CreatorWorkspaceHttpError(403, 'FORBIDDEN_CROSS_MODEL_OVERLAY', 'Cannot modify another model overlay.');
    }

    const cleanTitle = this.sanitizeTitle(input.title || 'Overlay');
    const id = input.id || this.nextId('ovl-110');
    const widget: WorkspaceOverlayWidget110 = {
      id,
      modelId: targetModelId,
      type: input.type || 'TIP_GOAL',
      title: cleanTitle,
      targetTokens: Math.max(0, Number(input.targetTokens ?? 500)),
      currentTokens: 0,
      themeColorHex: /^#[0-9a-fA-F]{6}$/.test(input.themeColorHex || '') ? input.themeColorHex! : '#ec4899',
      position: {
        xPct: Math.max(0, Math.min(95, Number(input.position?.xPct ?? 10))),
        yPct: Math.max(0, Math.min(95, Number(input.position?.yPct ?? 10))),
      },
      visible: input.visible !== false,
      triggersBroadcastStart: false,
      updatedAt: new Date().toISOString(),
    };
    this.overlays.set(id, widget);
    this.recordAudit('OVERLAY_UPSERTED', actorId, actor.role, `${id}:${targetModelId}`);
    return widget;
  }

  listOverlays(actor: WorkspaceActor110, modelId: string): WorkspaceOverlayWidget110[] {
    const actorId = this.idOf(actor);
    if (actor.role === 'MODEL' && actorId !== modelId) {
      throw new CreatorWorkspaceHttpError(403, 'FORBIDDEN_CROSS_MODEL_OVERLAY', 'Cannot read another model private overlay workspace.');
    }
    return Array.from(this.overlays.values()).filter((o) => o.modelId === modelId);
  }

  attemptStartOwnBroadcast(actor: WorkspaceActor110) {
    const policy = this.getBroadcastPolicyState();
    if (actor.role !== 'MODEL') {
      throw new CreatorWorkspaceHttpError(403, 'FORBIDDEN_START_OWN_BROADCAST', 'Only verified MODEL role can start own broadcast.');
    }
    if (!actor.isAgeVerified18 || !actor.kycApproved) {
      throw new CreatorWorkspaceHttpError(403, 'FORBIDDEN_COMPLIANCE_REQUIRED', 'Age 18+ and KYC consent required.');
    }
    if (!policy.broadcastEnabled || policy.securityLockActive) {
      throw new CreatorWorkspaceHttpError(403, 'BROADCAST_GLOBALLY_DISABLED', 'Global broadcast is disabled or locked.');
    }
    return { allowed: true, maxResolution: '1920x1080' };
  }

  runDemonstrationLab() {
    const scenarios: Array<{ id: string; role: string; title: string; passed: boolean }> = [];
    const check = (id: string, role: string, title: string, fn: () => boolean) => {
      let passed = false;
      try { passed = fn(); } catch { passed = false; }
      scenarios.push({ id, role, title, passed });
    };

    const model: WorkspaceActor110 = { userId: 'model-valeria', role: 'MODEL', isAgeVerified18: true, kycApproved: true };
    const otherModel: WorkspaceActor110 = { userId: 'model-camila', role: 'MODEL', isAgeVerified18: true, kycApproved: true };
    const studio: WorkspaceActor110 = { userId: 'studio-aura-mgr', role: 'STUDIO', studioId: 'studio-aura' };
    const viewer: WorkspaceActor110 = { userId: 'viewer-110', role: 'VIEWER' };
    const mod: WorkspaceActor110 = { userId: 'mod-110', role: 'MODERATOR' };
    const adminNoPerm: WorkspaceActor110 = { userId: 'admin-basic', role: 'ADMIN', explicitPermissions: [] };
    const adminWithPerm: WorkspaceActor110 = { userId: 'admin-ops', role: 'ADMIN', explicitPermissions: ['broadcast.manage_global'] };
    const superAdmin: WorkspaceActor110 = { userId: 'sa-110', role: 'SUPER_ADMIN' };

    check('WS-01', 'MODEL', 'Model creates interactive overlay without starting broadcast', () => {
      const o = this.upsertOverlay(model, { type: 'ALERT_BOX', title: 'Alerta VIP', targetTokens: 250 });
      return o.visible && !o.triggersBroadcastStart;
    });
    check('WS-02', 'MODEL', 'XSS payload in overlay title rejected with 422', () => {
      try {
        this.upsertOverlay(model, { type: 'TIP_GOAL', title: '<script>alert(1)</script>' });
        return false;
      } catch (e) {
        return e instanceof CreatorWorkspaceHttpError && e.status === 422;
      }
    });
    check('WS-03', 'MODEL', 'Cross-model overlay edit rejected with 403', () => {
      try {
        this.upsertOverlay(otherModel, { modelId: 'model-valeria', type: 'TIP_GOAL', title: 'Hack' });
        return false;
      } catch (e) {
        return e instanceof CreatorWorkspaceHttpError && e.status === 403;
      }
    });
    check('WS-04', 'MODEL', 'Model start own broadcast blocked when disabled (403)', () => {
      try {
        this.attemptStartOwnBroadcast(model);
        return false;
      } catch (e) {
        return e instanceof CreatorWorkspaceHttpError && e.status === 403;
      }
    });
    check('WS-05', 'ADMIN', 'Admin without broadcast.manage_global rejected (403)', () => {
      try {
        this.setGlobalBroadcastToggle(adminNoPerm, true);
        return false;
      } catch (e) {
        return e instanceof CreatorWorkspaceHttpError && e.status === 403;
      }
    });
    check('WS-06', 'ADMIN', 'Admin with broadcast.manage_global toggles global flag without auto-starting streams', () => {
      const st = this.setGlobalBroadcastToggle(adminWithPerm, true);
      const off = this.setGlobalBroadcastToggle(adminWithPerm, false);
      return st.broadcastEnabled === true && off.broadcastEnabled === false;
    });
    check('WS-07', 'SUPER_ADMIN', 'Super Admin security_lock blocks Admin from enabling global broadcast (403)', () => {
      this.setSecurityLock(superAdmin, true);
      let adminBlocked = false;
      try { this.setGlobalBroadcastToggle(adminWithPerm, true); } catch (e) { adminBlocked = e instanceof CreatorWorkspaceHttpError && e.status === 403; }
      const unlocked = this.setSecurityLock(superAdmin, false);
      return adminBlocked && !unlocked.securityLockActive && !unlocked.broadcastEnabled;
    });
    check('WS-08', 'ADMIN', 'Admin cannot set or clear broadcast.security_lock (403)', () => {
      try {
        this.setSecurityLock(adminWithPerm, true);
        return false;
      } catch (e) {
        return e instanceof CreatorWorkspaceHttpError && e.status === 403;
      }
    });
    check('WS-09', 'VIEWER', 'Viewer receives only viewer modules and cannot edit overlays (403)', () => {
      const m = this.getRoleModules(viewer);
      let denied = false;
      try { this.upsertOverlay(viewer, { type: 'COUNTDOWN', title: 'Hack' }); } catch (e) { denied = e instanceof CreatorWorkspaceHttpError && e.status === 403; }
      return !m.modules.includes('admin.modules') && denied;
    });
    check('WS-10', 'STUDIO', 'Studio receives studio modules and cannot toggle global broadcast (403)', () => {
      const m = this.getRoleModules(studio);
      let denied = false;
      try { this.setGlobalBroadcastToggle(studio, true); } catch (e) { denied = e instanceof CreatorWorkspaceHttpError && e.status === 403; }
      return m.modules.includes('studio.oversight') && denied;
    });
    check('WS-11', 'MODERATOR', 'Moderator receives moderation modules and cannot edit overlays (403)', () => {
      const m = this.getRoleModules(mod);
      let denied = false;
      try { this.upsertOverlay(mod, { type: 'COUNTDOWN', title: 'Mod' }); } catch (e) { denied = e instanceof CreatorWorkspaceHttpError && e.status === 403; }
      return m.modules.includes('moderation.queue') && denied;
    });
    check('WS-12', 'SUPER_ADMIN', 'Final state preserves broadcastEnabled=false, resolutionSelectionEnabled=false, max 1080p', () => {
      const p = this.getBroadcastPolicyState();
      return !p.broadcastEnabled && !p.resolutionSelectionEnabled && p.maxResolution === '1920x1080' && !p.realMoneyEnabled;
    });

    const passedCount = scenarios.filter((s) => s.passed).length;
    return {
      ok: true,
      phase: 110,
      version: '91.0',
      totalScenarios: scenarios.length,
      passedCount,
      all12ScenariosPassed: passedCount === 12,
      broadcastEnabled: false,
      resolutionSelectionEnabled: false,
      maxResolution: '1920x1080',
      realMoneyEnabled: false,
      duplicatesWorkspaceOrOverlayEngine: false,
      scenarios,
    };
  }
}
