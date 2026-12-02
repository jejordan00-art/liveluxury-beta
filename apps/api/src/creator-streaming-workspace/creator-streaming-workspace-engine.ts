import { createHmac, randomBytes } from 'node:crypto';
import {
  ProductionHardeningSuperAdminEngine,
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

export interface WorkspaceLayer110 {
  layerId: string;
  modelId: string;
  sceneId: string;
  type: 'TEXT' | 'IMAGE' | 'LOGO' | 'FRAME' | 'COUNTER' | 'TIP_GOAL' | 'ALERT_BOX' | 'TOP_SUPPORTERS' | 'COUNTDOWN' | 'CHAT_WIDGET';
  title: string;
  targetTokens: number;
  themeColorHex: string;
  opacity: number;
  xPct: number;
  yPct: number;
  widthPct: number;
  heightPct: number;
  zIndex: number;
  locked: boolean;
  visible: boolean;
  animation: 'FADE' | 'SLIDE' | 'SCALE' | 'NONE';
  triggersBroadcastStart: false;
  updatedAt: string;
}

export interface WorkspaceScene110 {
  sceneId: string;
  modelId: string;
  name: string;
  aspectRatio: '16:9' | '4:3';
  templateId: string;
  active: boolean;
  updatedAt: string;
}

export interface WorkspaceTemplate110 {
  templateId: string;
  name: string;
  accentHex: string;
  surfaceHex: string;
  animation: 'FADE' | 'SLIDE' | 'SCALE' | 'NONE';
}

export interface WorkspaceVersionSnapshot110 {
  versionId: string;
  modelId: string;
  note: string;
  scenes: WorkspaceScene110[];
  layers: WorkspaceLayer110[];
  savedAt: string;
}

export interface BrowserSourceToken110 {
  modelId: string;
  tokenId: string;
  protectedUrl: string;
  revoked: boolean;
  maxResolution: '1920x1080';
  createdAt: string;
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
  MODEL: ['creator.workspace', 'creator.scenes', 'creator.layers', 'creator.overlays', 'creator.obs', 'creator.chat', 'creator.earnings'],
  STUDIO: ['studio.oversight', 'studio.models', 'studio.chat'],
  MODERATOR: ['moderation.queue', 'moderation.sanctions', 'moderation.reports'],
  VIEWER: ['viewer.rooms', 'viewer.chat', 'viewer.wallet', 'viewer.subscriptions'],
  AGENCY: ['agency.models', 'agency.contracts', 'agency.chat'],
};

const DESIGN_SYSTEM_TOKENS_2026 = {
  backgroundGraphite: '#0b0d13',
  surfaceElevated: '#131722',
  surfaceMuted: '#1a2030',
  accentViolet: '#7c3aed',
  accentIndigo: '#6366f1',
  warmNeutral: '#f59e0b',
  textPrimary: '#f8fafc',
  textSecondary: '#94a3b8',
  borderSubtle: 'rgba(148, 163, 184, 0.16)',
  reducedMotionSupported: true,
};

const INITIAL_TEMPLATES_110: WorkspaceTemplate110[] = [
  { templateId: 'tpl-minimal', name: 'Elegante minimalista', accentHex: '#6366f1', surfaceHex: '#131722', animation: 'FADE' },
  { templateId: 'tpl-nocturno', name: 'Nocturno premium', accentHex: '#7c3aed', surfaceHex: '#0b0d13', animation: 'FADE' },
  { templateId: 'tpl-violeta', name: 'Moderno violeta', accentHex: '#8b5cf6', surfaceHex: '#161326', animation: 'SLIDE' },
  { templateId: 'tpl-calido', name: 'Natural y cálido', accentHex: '#d97706', surfaceHex: '#1c1714', animation: 'FADE' },
  { templateId: 'tpl-editorial', name: 'Editorial cinematográfico', accentHex: '#e2e8f0', surfaceHex: '#0f1117', animation: 'SCALE' },
  { templateId: 'tpl-neon-discreto', name: 'Neón discreto', accentHex: '#38bdf8', surfaceHex: '#0d1320', animation: 'SLIDE' },
  { templateId: 'tpl-estudio-pro', name: 'Estudio profesional', accentHex: '#10b981', surfaceHex: '#111827', animation: 'NONE' },
  { templateId: 'tpl-blank', name: 'Personalizable desde cero', accentHex: '#7c3aed', surfaceHex: '#0b0d13', animation: 'NONE' },
];

export class CreatorStreamingWorkspaceEngine {
  private static instance: CreatorStreamingWorkspaceEngine | null = null;

  private readonly hardening = ProductionHardeningSuperAdminEngine.getInstance();
  private readonly studioControl = BroadcastStudioQualityControlEngine.getInstance();

  private securityLockActive = false;
  private adminGlobalBroadcastToggle = false;
  private scenes = new Map<string, WorkspaceScene110>();
  private layers = new Map<string, WorkspaceLayer110>();
  private snapshots = new Map<string, WorkspaceVersionSnapshot110[]>();
  private browserSources = new Map<string, BrowserSourceToken110>();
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
    if (this.auditLog.length > 250) this.auditLog.length = 250;
  }

  private sanitizeTitle(raw: string): string {
    if (/<script|onerror=|onload=|javascript:/i.test(raw)) {
      throw new CreatorWorkspaceHttpError(422, 'XSS_PAYLOAD_REJECTED', 'Title contains unsafe script or XSS payload.');
    }
    return raw.trim().slice(0, 80);
  }

  private assertModelWorkspaceAuth(actor: WorkspaceActor110, targetModelId: string): void {
    const actorId = this.idOf(actor);
    if (actor.role !== 'MODEL' && actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new CreatorWorkspaceHttpError(403, 'FORBIDDEN_WORKSPACE_EDIT', `Role ${actor.role} cannot modify creator workspace.`);
    }
    if (actor.role === 'MODEL' && actorId !== targetModelId) {
      throw new CreatorWorkspaceHttpError(403, 'FORBIDDEN_CROSS_MODEL_WORKSPACE', 'Cannot modify another model private workspace.');
    }
  }

  private seedDefaults(): void {
    const now = '2026-12-01T21:00:00.000Z';
    const sc: WorkspaceScene110 = {
      sceneId: 'scn-110-001',
      modelId: 'model-valeria',
      name: 'Escena Principal 1080p',
      aspectRatio: '16:9',
      templateId: 'tpl-nocturno',
      active: true,
      updatedAt: now,
    };
    this.scenes.set(sc.sceneId, sc);

    const l1: WorkspaceLayer110 = {
      layerId: 'ovl-110-001',
      modelId: 'model-valeria',
      sceneId: sc.sceneId,
      type: 'TIP_GOAL',
      title: 'Meta de Show Especial',
      targetTokens: 1000,
      themeColorHex: '#7c3aed',
      opacity: 0.95,
      xPct: 5,
      yPct: 78,
      widthPct: 38,
      heightPct: 14,
      zIndex: 1,
      locked: false,
      visible: true,
      animation: 'FADE',
      triggersBroadcastStart: false,
      updatedAt: now,
    };
    this.layers.set(l1.layerId, l1);
  }

  getDesignSystemTokens() {
    return DESIGN_SYSTEM_TOKENS_2026;
  }

  listTemplates(): WorkspaceTemplate110[] {
    return [...INITIAL_TEMPLATES_110];
  }

  getRoleModules(actor: WorkspaceActor110) {
    return {
      role: actor.role,
      modules: ROLE_MODULES_MAP[actor.role] ?? [],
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
      throw new CreatorWorkspaceHttpError(403, 'SUPER_ADMIN_SECURITY_LOCK_ACTIVE', 'Cannot enable global broadcast while SUPER_ADMIN security_lock is active.');
    }
    const hasExplicitPerm = actor.explicitPermissions?.includes('broadcast.manage_global') ?? false;
    if (actor.role !== 'SUPER_ADMIN' && !(actor.role === 'ADMIN' && hasExplicitPerm)) {
      throw new CreatorWorkspaceHttpError(403, 'FORBIDDEN_BROADCAST_MANAGE_GLOBAL', 'Requires SUPER_ADMIN or ADMIN with explicit broadcast.manage_global permission.');
    }
    this.adminGlobalBroadcastToggle = enable;
    this.recordAudit('GLOBAL_BROADCAST_TOGGLED', actorId, actor.role, `enable=${enable}`);
    return this.getBroadcastPolicyState();
  }

  setSecurityLock(actor: WorkspaceActor110, lock: boolean) {
    const actorId = this.idOf(actor);
    if (actor.role !== 'SUPER_ADMIN') {
      throw new CreatorWorkspaceHttpError(403, 'SUPER_ADMIN_ONLY_SECURITY_LOCK', 'Only SUPER_ADMIN can manage broadcast.security_lock.');
    }
    this.securityLockActive = lock;
    if (lock) this.adminGlobalBroadcastToggle = false;
    this.recordAudit('SECURITY_LOCK_UPDATED', actorId, actor.role, `lock=${lock}`);
    return this.getBroadcastPolicyState();
  }

  // Scene Manager
  listScenes(actor: WorkspaceActor110, modelId: string): WorkspaceScene110[] {
    if (actor.role === 'MODEL' && this.idOf(actor) !== modelId) {
      throw new CreatorWorkspaceHttpError(403, 'FORBIDDEN_CROSS_MODEL_WORKSPACE', 'Cannot read another model scenes.');
    }
    return Array.from(this.scenes.values()).filter((s) => s.modelId === modelId);
  }

  createScene(actor: WorkspaceActor110, input: { modelId?: string; name: string; templateId?: string }): WorkspaceScene110 {
    const modelId = input.modelId || this.idOf(actor);
    this.assertModelWorkspaceAuth(actor, modelId);
    const sc: WorkspaceScene110 = {
      sceneId: this.nextId('scn-110'),
      modelId,
      name: this.sanitizeTitle(input.name || 'Nueva Escena'),
      aspectRatio: '16:9',
      templateId: input.templateId || 'tpl-nocturno',
      active: false,
      updatedAt: new Date().toISOString(),
    };
    this.scenes.set(sc.sceneId, sc);
    this.recordAudit('SCENE_CREATED', this.idOf(actor), actor.role, sc.sceneId);
    return sc;
  }

  renameScene(actor: WorkspaceActor110, sceneId: string, name: string): WorkspaceScene110 {
    const sc = this.scenes.get(sceneId);
    if (!sc) throw new CreatorWorkspaceHttpError(404, 'SCENE_NOT_FOUND', 'Scene not found.');
    this.assertModelWorkspaceAuth(actor, sc.modelId);
    sc.name = this.sanitizeTitle(name);
    sc.updatedAt = new Date().toISOString();
    return sc;
  }

  duplicateScene(actor: WorkspaceActor110, sceneId: string): WorkspaceScene110 {
    const sc = this.scenes.get(sceneId);
    if (!sc) throw new CreatorWorkspaceHttpError(404, 'SCENE_NOT_FOUND', 'Scene not found.');
    this.assertModelWorkspaceAuth(actor, sc.modelId);
    const copy: WorkspaceScene110 = {
      ...sc,
      sceneId: this.nextId('scn-110'),
      name: `${sc.name} (Copia)`,
      active: false,
      updatedAt: new Date().toISOString(),
    };
    this.scenes.set(copy.sceneId, copy);
    for (const l of this.layers.values()) {
      if (l.sceneId === sceneId) {
        const lCopy: WorkspaceLayer110 = { ...l, layerId: this.nextId('ovl-110'), sceneId: copy.sceneId, updatedAt: copy.updatedAt };
        this.layers.set(lCopy.layerId, lCopy);
      }
    }
    return copy;
  }

  deleteScene(actor: WorkspaceActor110, sceneId: string): { deleted: true; sceneId: string } {
    const sc = this.scenes.get(sceneId);
    if (!sc) throw new CreatorWorkspaceHttpError(404, 'SCENE_NOT_FOUND', 'Scene not found.');
    this.assertModelWorkspaceAuth(actor, sc.modelId);
    this.scenes.delete(sceneId);
    for (const [lid, l] of this.layers.entries()) {
      if (l.sceneId === sceneId) this.layers.delete(lid);
    }
    return { deleted: true, sceneId };
  }

  // Layer / Overlay Editor
  upsertOverlay(
    actor: WorkspaceActor110,
    input: Partial<WorkspaceLayer110> & { modelId?: string; title: string },
  ): WorkspaceLayer110 {
    const targetModelId = input.modelId || this.idOf(actor);
    this.assertModelWorkspaceAuth(actor, targetModelId);
    const id = input.layerId || (input as any).id || this.nextId('ovl-110');
    const existing = this.layers.get(id);
    if (existing && existing.locked && input.locked !== false) {
      throw new CreatorWorkspaceHttpError(409, 'LAYER_LOCKED', 'Unlock layer before modifying position or size.');
    }
    const widget: WorkspaceLayer110 = {
      layerId: id,
      modelId: targetModelId,
      sceneId: input.sceneId || existing?.sceneId || 'scn-110-001',
      type: input.type || existing?.type || 'TIP_GOAL',
      title: this.sanitizeTitle(input.title || existing?.title || 'Overlay'),
      targetTokens: Math.max(0, Number(input.targetTokens ?? existing?.targetTokens ?? 500)),
      themeColorHex: /^#[0-9a-fA-F]{6}$/.test(input.themeColorHex || '') ? input.themeColorHex! : (existing?.themeColorHex || '#7c3aed'),
      opacity: Math.max(0.1, Math.min(1, Number(input.opacity ?? existing?.opacity ?? 1))),
      xPct: Math.max(0, Math.min(95, Number(input.xPct ?? (input as any).position?.xPct ?? existing?.xPct ?? 10))),
      yPct: Math.max(0, Math.min(95, Number(input.yPct ?? (input as any).position?.yPct ?? existing?.yPct ?? 10))),
      widthPct: Math.max(10, Math.min(100, Number(input.widthPct ?? existing?.widthPct ?? 35))),
      heightPct: Math.max(8, Math.min(100, Number(input.heightPct ?? existing?.heightPct ?? 15))),
      zIndex: Math.max(1, Number(input.zIndex ?? existing?.zIndex ?? (this.layers.size + 1))),
      locked: input.locked ?? existing?.locked ?? false,
      visible: input.visible ?? existing?.visible ?? true,
      animation: input.animation ?? existing?.animation ?? 'FADE',
      triggersBroadcastStart: false,
      updatedAt: new Date().toISOString(),
    };
    this.layers.set(id, widget);
    this.recordAudit('LAYER_UPSERTED', this.idOf(actor), actor.role, `${id}:${targetModelId}`);
    return widget;
  }

  listOverlays(actor: WorkspaceActor110, modelId: string): WorkspaceLayer110[] {
    if (actor.role === 'MODEL' && this.idOf(actor) !== modelId) {
      throw new CreatorWorkspaceHttpError(403, 'FORBIDDEN_CROSS_MODEL_WORKSPACE', 'Cannot read another model overlays.');
    }
    return Array.from(this.layers.values())
      .filter((o) => o.modelId === modelId)
      .sort((a, b) => a.zIndex - b.zIndex);
  }

  // Protected OBS Browser Source URL
  generateBrowserSource(actor: WorkspaceActor110, modelId: string): BrowserSourceToken110 {
    this.assertModelWorkspaceAuth(actor, modelId);
    const tokenId = this.nextId('bs-tok');
    const sig = createHmac('sha256', process.env.APP_SECRET || 'dev_ws_110').update(`${modelId}:${tokenId}:${randomBytes(6).toString('hex')}`).digest('hex').slice(0, 24);
    const rec: BrowserSourceToken110 = {
      modelId,
      tokenId,
      protectedUrl: `/overlay-source/${encodeURIComponent(modelId)}?token=${sig}&max=1080p`,
      revoked: false,
      maxResolution: '1920x1080',
      createdAt: new Date().toISOString(),
    };
    this.browserSources.set(modelId, rec);
    return rec;
  }

  revokeBrowserSource(actor: WorkspaceActor110, modelId: string): BrowserSourceToken110 {
    this.assertModelWorkspaceAuth(actor, modelId);
    const cur = this.browserSources.get(modelId);
    if (!cur) throw new CreatorWorkspaceHttpError(404, 'BROWSER_SOURCE_NOT_FOUND', 'No active browser source.');
    cur.revoked = true;
    return cur;
  }

  // Snapshots / Auto-save & Recovery
  saveSnapshot(actor: WorkspaceActor110, modelId: string, note = 'Manual save'): WorkspaceVersionSnapshot110 {
    this.assertModelWorkspaceAuth(actor, modelId);
    const list = this.snapshots.get(modelId) ?? [];
    const snap: WorkspaceVersionSnapshot110 = {
      versionId: this.nextId('ver'),
      modelId,
      note,
      scenes: this.listScenes(actor, modelId).map((s) => ({ ...s })),
      layers: this.listOverlays(actor, modelId).map((l) => ({ ...l })),
      savedAt: new Date().toISOString(),
    };
    list.unshift(snap);
    if (list.length > 10) list.length = 10;
    this.snapshots.set(modelId, list);
    return snap;
  }

  restoreSnapshot(actor: WorkspaceActor110, modelId: string, versionId: string): WorkspaceVersionSnapshot110 {
    this.assertModelWorkspaceAuth(actor, modelId);
    const snap = (this.snapshots.get(modelId) ?? []).find((v) => v.versionId === versionId);
    if (!snap) throw new CreatorWorkspaceHttpError(404, 'SNAPSHOT_NOT_FOUND', 'Snapshot not found.');
    for (const s of snap.scenes) this.scenes.set(s.sceneId, { ...s });
    for (const l of snap.layers) this.layers.set(l.layerId, { ...l });
    return snap;
  }

  getOverview(actor: WorkspaceActor110) {
    const policy = this.getBroadcastPolicyState();
    const roleAccess = this.getRoleModules(actor);
    const studioOv = this.studioControl.getOverview(actor);
    return {
      ok: true,
      phase: 110,
      version: '91.0',
      designSystem: DESIGN_SYSTEM_TOKENS_2026,
      templatesCount: INITIAL_TEMPLATES_110.length,
      reusedEngines: {
        hardening: 'ProductionHardeningSuperAdminEngine',
        studioControl: 'BroadcastStudioQualityControlEngine',
        duplicatesWorkspaceOrOverlayEngine: false,
      },
      policy,
      roleAccess,
      studioMetrics: studioOv.metrics,
      overlaysCount: this.layers.size,
      scenesCount: this.scenes.size,
      auditEntries: this.auditLog.length,
    };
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

    let tempSceneId = '';
    let tempLayerId = '';
    let snapId = '';

    check('WS-01', 'MODEL', 'Model creates, renames and duplicates persistent scene', () => {
      const s = this.createScene(model, { name: 'Escena Noche', templateId: 'tpl-violeta' });
      this.renameScene(model, s.sceneId, 'Escena VIP');
      const dup = this.duplicateScene(model, s.sceneId);
      tempSceneId = dup.sceneId;
      return dup.name.includes('(Copia)');
    });
    check('WS-02', 'MODEL', 'Layer editor supports add, lock (409), unlock, resize & opacity', () => {
      const l = this.upsertOverlay(model, { sceneId: tempSceneId, type: 'ALERT_BOX', title: 'Alerta VIP', opacity: 0.8, locked: true });
      tempLayerId = l.layerId;
      let lockBlocked = false;
      try { this.upsertOverlay(model, { layerId: tempLayerId, title: 'Move', xPct: 40 }); } catch (e) { lockBlocked = e instanceof CreatorWorkspaceHttpError && e.status === 409; }
      const unlocked = this.upsertOverlay(model, { layerId: tempLayerId, title: 'Alerta VIP', locked: false, xPct: 45, widthPct: 42 });
      return lockBlocked && unlocked.xPct === 45 && unlocked.widthPct === 42;
    });
    check('WS-03', 'MODEL', 'XSS payload in layer/scene rejected with 422', () => {
      try {
        this.upsertOverlay(model, { type: 'TIP_GOAL', title: '<script>alert(1)</script>' });
        return false;
      } catch (e) {
        return e instanceof CreatorWorkspaceHttpError && e.status === 422;
      }
    });
    check('WS-04', 'MODEL', 'Cross-model workspace edit rejected with 403', () => {
      try {
        this.upsertOverlay(otherModel, { modelId: 'model-valeria', type: 'TIP_GOAL', title: 'Hack' });
        return false;
      } catch (e) {
        return e instanceof CreatorWorkspaceHttpError && e.status === 403;
      }
    });
    check('WS-05', 'MODEL', 'Protected OBS Browser Source generated & revocable', () => {
      const bs = this.generateBrowserSource(model, model.userId!);
      const rev = this.revokeBrowserSource(model, model.userId!);
      return bs.maxResolution === '1920x1080' && rev.revoked;
    });
    check('WS-06', 'MODEL', 'Snapshot save and restore works', () => {
      const snap = this.saveSnapshot(model, model.userId!, 'Checkpoint 91.0');
      snapId = snap.versionId;
      const restored = this.restoreSnapshot(model, model.userId!, snapId);
      this.deleteScene(model, tempSceneId);
      return restored.versionId === snapId;
    });
    check('WS-07', 'MODEL', 'Model start own broadcast blocked when disabled (403)', () => {
      try { this.attemptStartOwnBroadcast(model); return false; } catch (e) { return e instanceof CreatorWorkspaceHttpError && e.status === 403; }
    });
    check('WS-08', 'ADMIN', 'Admin without broadcast.manage_global rejected (403)', () => {
      try { this.setGlobalBroadcastToggle(adminNoPerm, true); return false; } catch (e) { return e instanceof CreatorWorkspaceHttpError && e.status === 403; }
    });
    check('WS-09', 'ADMIN', 'Admin with broadcast.manage_global toggles global flag & restores disabled', () => {
      const st = this.setGlobalBroadcastToggle(adminWithPerm, true);
      const off = this.setGlobalBroadcastToggle(adminWithPerm, false);
      return st.broadcastEnabled === true && off.broadcastEnabled === false;
    });
    check('WS-10', 'SUPER_ADMIN', 'Super Admin security_lock blocks Admin from enabling broadcast (403)', () => {
      this.setSecurityLock(superAdmin, true);
      let blocked = false;
      try { this.setGlobalBroadcastToggle(adminWithPerm, true); } catch (e) { blocked = e instanceof CreatorWorkspaceHttpError && e.status === 403; }
      const unlocked = this.setSecurityLock(superAdmin, false);
      return blocked && !unlocked.securityLockActive && !unlocked.broadcastEnabled;
    });
    check('WS-11', 'ADMIN', 'Admin cannot set broadcast.security_lock (403)', () => {
      try { this.setSecurityLock(adminWithPerm, true); return false; } catch (e) { return e instanceof CreatorWorkspaceHttpError && e.status === 403; }
    });
    check('WS-12', 'VIEWER', 'Viewer receives only viewer modules and cannot edit workspace (403)', () => {
      const m = this.getRoleModules(viewer);
      let denied = false;
      try { this.upsertOverlay(viewer, { type: 'COUNTDOWN', title: 'Hack' }); } catch (e) { denied = e instanceof CreatorWorkspaceHttpError && e.status === 403; }
      return !m.modules.includes('admin.modules') && denied;
    });
    check('WS-13', 'STUDIO', 'Studio receives studio modules and cannot toggle global broadcast (403)', () => {
      const m = this.getRoleModules(studio);
      let denied = false;
      try { this.setGlobalBroadcastToggle(studio, true); } catch (e) { denied = e instanceof CreatorWorkspaceHttpError && e.status === 403; }
      return m.modules.includes('studio.oversight') && denied;
    });
    check('WS-14', 'MODERATOR', 'Moderator receives moderation modules and cannot edit workspace (403)', () => {
      const m = this.getRoleModules(mod);
      let denied = false;
      try { this.upsertOverlay(mod, { type: 'COUNTDOWN', title: 'Mod' }); } catch (e) { denied = e instanceof CreatorWorkspaceHttpError && e.status === 403; }
      return m.modules.includes('moderation.queue') && denied;
    });
    check('WS-15', 'SUPER_ADMIN', '8 original templates and 2026 Design System tokens available', () => {
      return this.listTemplates().length === 8 && this.getDesignSystemTokens().reducedMotionSupported;
    });
    check('WS-16', 'SUPER_ADMIN', 'Final state preserves broadcastEnabled=false, resolutionSelectionEnabled=false, max 1080p', () => {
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
      all16ScenariosPassed: passedCount === 16 && scenarios.length === 16,
      all12ScenariosPassed: passedCount === 16,
      broadcastEnabled: false,
      resolutionSelectionEnabled: false,
      maxResolution: '1920x1080',
      realMoneyEnabled: false,
      duplicatesWorkspaceOrOverlayEngine: false,
      scenarios,
    };
  }
}
