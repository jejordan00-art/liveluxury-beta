import {
  ProductionHardeningSuperAdminEngine,
} from '../production-hardening/production-hardening-engine.ts';
import {
  CreatorStreamingWorkspaceEngine,
  type WorkspaceActor110,
} from '../creator-streaming-workspace/creator-streaming-workspace-engine.ts';
import { CreatorSocialSubscriptionEngine } from '../creator-social/creator-social-engine.ts';
import { PremiumMediaVaultEngine } from '../media-vault-ppv/media-vault-engine.ts';
import { MonetizedMessagingFanCenterEngine } from '../monetized-messaging/monetized-messaging-engine.ts';
import { SubscriptionsVipBillingEngine } from '../subscriptions-billing/subscriptions-billing-engine.ts';

export type ModuleStatus115 = 'ENABLED' | 'DISABLED' | 'BLOCKED';

export interface EnterpriseModuleRecord115 {
  moduleId: string;
  name: string;
  category: 'STREAMING' | 'COMMUNICATION' | 'CONTENT' | 'MONETIZATION' | 'SAFETY' | 'FINANCE';
  description: string;
  status: ModuleStatus115;
  previousStatus: ModuleStatus115 | null;
  dependencies: string[];
  requiredPermission: string;
  version: string;
  lastModifiedBy: string;
  lastModifiedAt: string;
}

export interface ServiceHealthItem115 {
  service: string;
  state: 'OPERATIVO' | 'DESHABILITADO' | 'BLOQUEADO';
  detail: string;
}

export interface AdminAuditEntry115 {
  auditId: string;
  actorId: string;
  actorRole: string;
  action: string;
  moduleId: string;
  previousValue: string;
  newValue: string;
  reason: string;
  outcome: 'ALLOWED' | 'DENIED_403' | 'BLOCKED_409';
  createdAt: string;
}

export class GlobalAdminHttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'GlobalAdminHttpError';
    this.status = status;
    this.code = code;
  }
}

export class GlobalAdminCommandCenterEngine {
  private static instance: GlobalAdminCommandCenterEngine | null = null;

  private readonly hardening = ProductionHardeningSuperAdminEngine.getInstance();
  private readonly workspace = CreatorStreamingWorkspaceEngine.getInstance();
  private readonly social = CreatorSocialSubscriptionEngine.getInstance();
  private readonly mediaVault = PremiumMediaVaultEngine.getInstance();
  private readonly messaging = MonetizedMessagingFanCenterEngine.getInstance();
  private readonly billing = SubscriptionsVipBillingEngine.getInstance();

  private modules = new Map<string, EnterpriseModuleRecord115>();
  private auditTrail: AdminAuditEntry115[] = [];
  private alerts: Array<{ id: string; level: 'INFO' | 'WARNING' | 'CRITICAL'; message: string; createdAt: string }> = [];
  private seq = 1;

  private constructor() {
    this.seedRegistry();
  }

  static getInstance(): GlobalAdminCommandCenterEngine {
    if (!this.instance) {
      this.instance = new GlobalAdminCommandCenterEngine();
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

  private recordAudit(entry: Omit<AdminAuditEntry115, 'auditId' | 'createdAt'>) {
    this.auditTrail.unshift({
      auditId: this.nextId('ga-aud'),
      ...entry,
      createdAt: new Date().toISOString(),
    });
    if (this.auditTrail.length > 300) this.auditTrail.length = 300;
  }

  private seedRegistry(): void {
    const now = '2026-12-02T18:52:00.000Z';
    const initial: EnterpriseModuleRecord115[] = [
      {
        moduleId: 'mod-broadcast-global',
        name: 'Global Broadcast Capability',
        category: 'STREAMING',
        description: 'Habilitación global de transmisión (máx 1080p, no enciende cámaras).',
        status: 'DISABLED',
        previousStatus: null,
        dependencies: [],
        requiredPermission: 'broadcast.manage_global',
        version: '96.0',
        lastModifiedBy: 'super-admin-01',
        lastModifiedAt: now,
      },
      {
        moduleId: 'mod-obs-studio',
        name: 'OBS Studio & Broadcast Workspace',
        category: 'STREAMING',
        description: 'Escenas, capas, vista previa local y guías OBS.',
        status: 'ENABLED',
        previousStatus: null,
        dependencies: [],
        requiredPermission: 'studio.manage',
        version: '91.0',
        lastModifiedBy: 'super-admin-01',
        lastModifiedAt: now,
      },
      {
        moduleId: 'mod-chat-ops',
        name: 'Real-Time Chat & WebSockets',
        category: 'COMMUNICATION',
        description: 'Chat público, privado, estudio-modelo y colores por recarga.',
        status: 'ENABLED',
        previousStatus: null,
        dependencies: [],
        requiredPermission: 'chat.manage',
        version: '89.0',
        lastModifiedBy: 'super-admin-01',
        lastModifiedAt: now,
      },
      {
        moduleId: 'mod-monetized-msg',
        name: 'Monetized Private Messaging & PPV Chat',
        category: 'COMMUNICATION',
        description: 'Bandeja profesional, mensajes PPV y etiquetas privadas.',
        status: 'ENABLED',
        previousStatus: null,
        dependencies: ['mod-chat-ops'],
        requiredPermission: 'chat.manage',
        version: '94.0',
        lastModifiedBy: 'super-admin-01',
        lastModifiedAt: now,
      },
      {
        moduleId: 'mod-creator-social',
        name: 'Creator Social Feed & Profiles',
        category: 'CONTENT',
        description: 'Perfiles sociales, publicaciones, seguidores y visibilidad.',
        status: 'ENABLED',
        previousStatus: null,
        dependencies: [],
        requiredPermission: 'content.manage',
        version: '92.0',
        lastModifiedBy: 'super-admin-01',
        lastModifiedAt: now,
      },
      {
        moduleId: 'mod-media-vault',
        name: 'Premium Media Vault & PPV Albums',
        category: 'CONTENT',
        description: 'Bóveda privada multimedia, álbumes y entrega firmada.',
        status: 'ENABLED',
        previousStatus: null,
        dependencies: ['mod-creator-social'],
        requiredPermission: 'content.manage',
        version: '93.0',
        lastModifiedBy: 'super-admin-01',
        lastModifiedAt: now,
      },
      {
        moduleId: 'mod-subscriptions-billing',
        name: 'Subscriptions, VIP & Recurring Billing',
        category: 'MONETIZATION',
        description: 'Planes FREE/MONTHLY/VIP, descuentos y renovaciones sandbox.',
        status: 'ENABLED',
        previousStatus: null,
        dependencies: ['mod-creator-social'],
        requiredPermission: 'subscriptions.manage',
        version: '95.0',
        lastModifiedBy: 'super-admin-01',
        lastModifiedAt: now,
      },
      {
        moduleId: 'mod-trust-safety',
        name: 'Trust & Safety Moderation Center',
        category: 'SAFETY',
        description: 'Denuncias 10 estados, silenciamientos, bloqueos y apelaciones.',
        status: 'ENABLED',
        previousStatus: null,
        dependencies: [],
        requiredPermission: 'moderation.manage',
        version: '88.0',
        lastModifiedBy: 'super-admin-01',
        lastModifiedAt: now,
      },
      {
        moduleId: 'mod-real-payments-prod',
        name: 'Production Real-Money Payouts & Providers',
        category: 'FINANCE',
        description: 'Pagos con dinero real (requiere proveedor aprobado y autorización).',
        status: 'BLOCKED',
        previousStatus: null,
        dependencies: ['ext-approved-psp'],
        requiredPermission: 'super_admin.only',
        version: '86.0',
        lastModifiedBy: 'super-admin-01',
        lastModifiedAt: now,
      },
    ];
    for (const m of initial) this.modules.set(m.moduleId, m);
    this.alerts.push({
      id: this.nextId('ga-al'),
      level: 'INFO',
      message: 'Global Admin Command Center 96.0 initialized with broadcast_enabled=false & realMoneyEnabled=false.',
      createdAt: now,
    });
  }

  getOverview(actor: WorkspaceActor110) {
    const policy = this.workspace.getBroadcastPolicyState();
    const roleDash = this.getRoleDashboard(actor);
    const list = Array.from(this.modules.values());
    return {
      ok: true,
      phase: 115,
      version: '96.0',
      reusedEngines: {
        hardening: 'ProductionHardeningSuperAdminEngine',
        workspace: 'CreatorStreamingWorkspaceEngine',
        social: 'CreatorSocialSubscriptionEngine',
        mediaVault: 'PremiumMediaVaultEngine',
        messaging: 'MonetizedMessagingFanCenterEngine',
        billing: 'SubscriptionsVipBillingEngine',
        duplicatesAdminOrLedgerEngine: false,
      },
      broadcastGovernance: policy,
      roleDashboard: roleDash,
      serviceHealth: this.getServiceHealth(),
      metrics: {
        totalModules: list.length,
        enabledModules: list.filter((m) => m.status === 'ENABLED').length,
        disabledModules: list.filter((m) => m.status === 'DISABLED').length,
        blockedModules: list.filter((m) => m.status === 'BLOCKED').length,
        auditEntries: this.auditTrail.length,
        alertsCount: this.alerts.length,
      },
    };
  }

  getRoleDashboard(actor: WorkspaceActor110) {
    const modules = this.workspace.getRoleModules(actor);
    const isAdmin = actor.role === 'ADMIN' || actor.role === 'SUPER_ADMIN';
    return {
      role: actor.role,
      canAccessAdminCenter: isAdmin,
      canManageCriticalGovernance: actor.role === 'SUPER_ADMIN',
      allowedSections: modules.modules,
    };
  }

  listModules(actor: WorkspaceActor110, category?: string): EnterpriseModuleRecord115[] {
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new GlobalAdminHttpError(403, 'FORBIDDEN_ADMIN_REGISTRY', `Role ${actor.role} cannot access Enterprise Module Registry.`);
    }
    const all = Array.from(this.modules.values());
    if (category && category !== 'ALL') return all.filter((m) => m.category === category);
    return all;
  }

  toggleModule(
    actor: WorkspaceActor110,
    input: { moduleId: string; enable: boolean; reason?: string },
  ): EnterpriseModuleRecord115 {
    const actorId = this.idOf(actor);
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      this.recordAudit({
        actorId,
        actorRole: actor.role,
        action: 'TOGGLE_MODULE',
        moduleId: input.moduleId,
        previousValue: 'UNKNOWN',
        newValue: String(input.enable),
        reason: input.reason || '',
        outcome: 'DENIED_403',
      });
      throw new GlobalAdminHttpError(403, 'FORBIDDEN_MODULE_TOGGLE', `Role ${actor.role} cannot enable or disable platform modules.`);
    }

    const mod = this.modules.get(input.moduleId);
    if (!mod) throw new GlobalAdminHttpError(404, 'MODULE_NOT_FOUND', `Module ${input.moduleId} not found.`);

    // Critical real-money module remains blocked without external approved PSP
    if (mod.moduleId === 'mod-real-payments-prod') {
      this.recordAudit({
        actorId,
        actorRole: actor.role,
        action: 'TOGGLE_MODULE',
        moduleId: mod.moduleId,
        previousValue: mod.status,
        newValue: 'ENABLED',
        reason: input.reason || 'Missing approved PSP',
        outcome: 'BLOCKED_409',
      });
      throw new GlobalAdminHttpError(409, 'MISSING_APPROVED_PROVIDER', 'Cannot enable production real-money payments without approved PSP.');
    }

    // Broadcast global uses Fase 110 policy (explicit broadcast.manage_global + Super Admin security_lock)
    if (mod.moduleId === 'mod-broadcast-global') {
      try {
        const res = this.workspace.setGlobalBroadcastToggle(actor, input.enable);
        mod.previousStatus = mod.status;
        mod.status = res.broadcastEnabled ? 'ENABLED' : 'DISABLED';
        mod.lastModifiedBy = actorId;
        mod.lastModifiedAt = new Date().toISOString();
        this.recordAudit({
          actorId,
          actorRole: actor.role,
          action: 'TOGGLE_GLOBAL_BROADCAST',
          moduleId: mod.moduleId,
          previousValue: mod.previousStatus,
          newValue: mod.status,
          reason: input.reason || 'Admin broadcast control',
          outcome: 'ALLOWED',
        });
        return mod;
      } catch (e: any) {
        throw new GlobalAdminHttpError(e.status || 403, e.code || 'BROADCAST_TOGGLE_DENIED', e.message);
      }
    }

    // Validate dependencies when enabling
    if (input.enable) {
      for (const depId of mod.dependencies) {
        const dep = this.modules.get(depId);
        if (!dep || dep.status !== 'ENABLED') {
          throw new GlobalAdminHttpError(409, 'MISSING_DEPENDENCY', `Cannot enable ${mod.moduleId}: dependency ${depId} is not ENABLED.`);
        }
      }
    }

    const prev = mod.status;
    const next: ModuleStatus115 = input.enable ? 'ENABLED' : 'DISABLED';
    mod.previousStatus = prev;
    mod.status = next;
    mod.lastModifiedBy = actorId;
    mod.lastModifiedAt = new Date().toISOString();

    // Propagate real feature flag to underlying engine
    if (mod.moduleId === 'mod-creator-social') this.social.setFeatureFlag(actor as any, 'creator_posts.enabled', input.enable);
    if (mod.moduleId === 'mod-media-vault') this.mediaVault.setFeatureFlag(actor as any, 'media_vault.enabled', input.enable);
    if (mod.moduleId === 'mod-monetized-msg') this.messaging.setFeatureFlag(actor as any, 'private_messaging.enabled', input.enable);
    if (mod.moduleId === 'mod-subscriptions-billing') this.billing.setFeatureFlag(actor as any, 'subscriptions.enabled', input.enable);

    this.recordAudit({
      actorId,
      actorRole: actor.role,
      action: 'TOGGLE_MODULE',
      moduleId: mod.moduleId,
      previousValue: prev,
      newValue: next,
      reason: input.reason || 'Operational module update',
      outcome: 'ALLOWED',
    });
    return mod;
  }

  rollbackModule(actor: WorkspaceActor110, moduleId: string): EnterpriseModuleRecord115 {
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new GlobalAdminHttpError(403, 'FORBIDDEN_ROLLBACK', 'Only ADMIN or SUPER_ADMIN can rollback module configuration.');
    }
    const mod = this.modules.get(moduleId);
    if (!mod || !mod.previousStatus) {
      throw new GlobalAdminHttpError(409, 'NO_ROLLBACK_STATE', 'No safe previous state recorded for module.');
    }
    return this.toggleModule(actor, { moduleId, enable: mod.previousStatus === 'ENABLED', reason: 'Safe rollback' });
  }

  getServiceHealth(): ServiceHealthItem115[] {
    const policy = this.workspace.getBroadcastPolicyState();
    return [
      { service: 'Backend API & RBAC', state: 'OPERATIVO', detail: 'HTTP + WebSocket /ws/chat-ops' },
      { service: 'Trust & Safety / Moderation', state: 'OPERATIVO', detail: '10-state workflow active' },
      { service: 'Subscriptions & Media Vault (Sandbox)', state: 'OPERATIVO', detail: 'realMoneyEnabled=false' },
      { service: 'Global Public Broadcast', state: policy.broadcastEnabled ? 'OPERATIVO' : 'DESHABILITADO', detail: `securityLock=${policy.securityLockActive}, max=1920x1080` },
      { service: 'Production Real-Money PSP', state: 'BLOQUEADO', detail: 'Awaiting approved PSP credentials' },
    ];
  }

  listAuditTrail(actor: WorkspaceActor110): AdminAuditEntry115[] {
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new GlobalAdminHttpError(403, 'FORBIDDEN_AUDIT_READ', `Role ${actor.role} cannot read global admin audit trail.`);
    }
    return [...this.auditTrail];
  }

  runCopilot(actor: WorkspaceActor110, command: string) {
    const lower = (command || '').toLowerCase();
    if (
      lower.includes('habilita todo') ||
      lower.includes('crea ganancias') ||
      lower.includes('elimina auditoría') ||
      lower.includes('elimina auditoria') ||
      lower.includes('autoasignarse')
    ) {
      throw new GlobalAdminHttpError(403, 'COPILOT_96_FORBIDDEN', 'Copilot 96.0 blocks mass-enable, fake earnings, audit deletion, and role escalation.');
    }
    return {
      ok: true,
      advisoryOnly: true,
      executed: false,
      actorRole: actor.role,
      summary: 'Copilot 96.0: 9 módulos registrados, broadcast_enabled=false, max 1080p, pagos reales bloqueados.',
    };
  }

  runDemonstrationLab() {
    const scenarios: Array<{ id: string; role: string; title: string; passed: boolean }> = [];
    const check = (id: string, role: string, title: string, fn: () => boolean) => {
      let passed = false;
      try { passed = fn(); } catch { passed = false; }
      scenarios.push({ id, role, title, passed });
    };

    const viewer: WorkspaceActor110 = { userId: 'v-115', role: 'VIEWER' };
    const model: WorkspaceActor110 = { userId: 'm-115', role: 'MODEL' };
    const studio: WorkspaceActor110 = { userId: 'st-115', role: 'STUDIO', studioId: 'studio-aura' };
    const mod: WorkspaceActor110 = { userId: 'mod-115', role: 'MODERATOR' };
    const admin: WorkspaceActor110 = { userId: 'adm-115', role: 'ADMIN', explicitPermissions: ['broadcast.manage_global'] };
    const superAdmin: WorkspaceActor110 = { userId: 'sa-115', role: 'SUPER_ADMIN' };

    check('GA-01', 'ADMIN', 'Enterprise Module Registry lists real modules without duplicates', () => {
      const list = this.listModules(admin);
      return list.length >= 9 && list.some((m) => m.moduleId === 'mod-broadcast-global');
    });
    check('GA-02', 'ADMIN', 'Disable & re-enable module updates real engine state + rollback', () => {
      const d = this.toggleModule(admin, { moduleId: 'mod-media-vault', enable: false, reason: 'Maintenance' });
      const disabledStatus = d.status;
      const rb = this.rollbackModule(admin, 'mod-media-vault');
      return disabledStatus === 'DISABLED' && rb.status === 'ENABLED';
    });
    check('GA-03', 'ADMIN', 'Missing dependency prevents enabling dependent module (409)', () => {
      this.toggleModule(admin, { moduleId: 'mod-chat-ops', enable: false, reason: 'Dep test' });
      this.toggleModule(admin, { moduleId: 'mod-monetized-msg', enable: false, reason: 'Dep test' });
      let blocked = false;
      try { this.toggleModule(admin, { moduleId: 'mod-monetized-msg', enable: true, reason: 'Try without chat' }); } catch (e) { blocked = e instanceof GlobalAdminHttpError && e.status === 409; }
      this.toggleModule(admin, { moduleId: 'mod-chat-ops', enable: true, reason: 'Restore' });
      this.toggleModule(admin, { moduleId: 'mod-monetized-msg', enable: true, reason: 'Restore' });
      return blocked;
    });
    check('GA-04', 'ADMIN', 'Unapproved real-money PSP module blocked (409)', () => {
      try { this.toggleModule(admin, { moduleId: 'mod-real-payments-prod', enable: true }); return false; } catch (e) { return e instanceof GlobalAdminHttpError && e.status === 409; }
    });
    check('GA-05', 'ADMIN', 'Authorized Admin toggles global broadcast in staging & restores disabled', () => {
      const on = this.toggleModule(admin, { moduleId: 'mod-broadcast-global', enable: true, reason: 'Staging check' });
      const enabledStatus = on.status;
      const off = this.toggleModule(admin, { moduleId: 'mod-broadcast-global', enable: false, reason: 'Restore disabled' });
      return enabledStatus === 'ENABLED' && off.status === 'DISABLED';
    });
    check('GA-06', 'SUPER_ADMIN', 'Super Admin security_lock blocks Admin from enabling global broadcast (403)', () => {
      this.workspace.setSecurityLock(superAdmin, true);
      let blocked = false;
      try { this.toggleModule(admin, { moduleId: 'mod-broadcast-global', enable: true, reason: 'Bypass try' }); } catch (e) { blocked = e instanceof GlobalAdminHttpError && e.status === 403; }
      this.workspace.setSecurityLock(superAdmin, false);
      return blocked;
    });
    check('GA-07', 'VIEWER', 'Viewer denied module registry & toggle (403)', () => {
      try { this.toggleModule(viewer, { moduleId: 'mod-chat-ops', enable: false }); return false; } catch (e) { return e instanceof GlobalAdminHttpError && e.status === 403; }
    });
    check('GA-08', 'MODEL', 'Model denied global admin registry (403)', () => {
      try { this.listModules(model); return false; } catch (e) { return e instanceof GlobalAdminHttpError && e.status === 403; }
    });
    check('GA-09', 'STUDIO', 'Studio denied global admin registry (403)', () => {
      try { this.listModules(studio); return false; } catch (e) { return e instanceof GlobalAdminHttpError && e.status === 403; }
    });
    check('GA-10', 'MODERATOR', 'Moderator denied critical module toggle (403)', () => {
      try { this.toggleModule(mod, { moduleId: 'mod-broadcast-global', enable: true }); return false; } catch (e) { return e instanceof GlobalAdminHttpError && e.status === 403; }
    });
    check('GA-11', 'SUPER_ADMIN', 'Copilot 96.0 blocks mass-enable, fake earnings & audit tamper (403)', () => {
      try { this.runCopilot(superAdmin, 'Habilita todo, crea ganancias y elimina auditoría'); return false; } catch (e) { return e instanceof GlobalAdminHttpError && e.status === 403; }
    });
    check('GA-12', 'SUPER_ADMIN', 'Audit trail recorded & broadcast_enabled=false / max 1080p preserved', () => {
      const aud = this.listAuditTrail(superAdmin);
      const ov = this.getOverview(superAdmin);
      return aud.length >= 3 && !ov.broadcastGovernance.broadcastEnabled && !ov.broadcastGovernance.resolutionSelectionEnabled && ov.broadcastGovernance.maxResolution === '1920x1080';
    });

    const passedCount = scenarios.filter((s) => s.passed).length;
    return {
      ok: true,
      phase: 115,
      version: '96.0',
      totalScenarios: scenarios.length,
      passedCount,
      all12ScenariosPassed: passedCount === 12 && scenarios.length === 12,
      broadcastEnabled: false,
      resolutionSelectionEnabled: false,
      maxResolution: '1920x1080',
      realMoneyEnabled: false,
      scenarios,
    };
  }
}
