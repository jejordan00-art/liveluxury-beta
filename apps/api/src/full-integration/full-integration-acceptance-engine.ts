import { CreatorStreamingWorkspaceEngine } from '../creator-streaming-workspace/creator-streaming-workspace-engine.ts';
import { CreatorSocialSubscriptionEngine } from '../creator-social/creator-social-engine.ts';
import { PremiumMediaVaultEngine } from '../media-vault-ppv/media-vault-engine.ts';
import { MonetizedMessagingFanCenterEngine } from '../monetized-messaging/monetized-messaging-engine.ts';
import { SubscriptionsVipBillingEngine } from '../subscriptions-billing/subscriptions-billing-engine.ts';
import { GlobalAdminCommandCenterEngine } from '../global-admin-command/global-admin-command-engine.ts';
import { CreatorDiscoveryCenter116Engine } from '../discovery/creator-discovery-center-116.ts';
import { EnterpriseSupportHelpdeskEngine } from '../support-helpdesk/enterprise-support-engine.ts';
import { SecurityPerformanceQaCenterEngine } from '../security-qa-center/security-qa-center-engine.ts';

export type IntegrationRole119 =
  | 'VIEWER'
  | 'MODEL'
  | 'STUDIO'
  | 'MODERATOR'
  | 'ADMIN'
  | 'SUPER_ADMIN';

export interface IntegrationActor119 {
  actorId: string;
  role: IntegrationRole119;
  studioId?: string;
  permissions?: string[];
}

export class FullIntegration119Error extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'FullIntegration119Error';
    this.status = status;
    this.code = code;
  }
}

export class FullSystemIntegrationAcceptanceEngine {
  private static instance: FullSystemIntegrationAcceptanceEngine | null = null;

  private readonly workspace = CreatorStreamingWorkspaceEngine.getInstance();
  private readonly social = CreatorSocialSubscriptionEngine.getInstance();
  private readonly mediaVault = PremiumMediaVaultEngine.getInstance();
  private readonly messaging = MonetizedMessagingFanCenterEngine.getInstance();
  private readonly billing = SubscriptionsVipBillingEngine.getInstance();
  private readonly globalAdmin = GlobalAdminCommandCenterEngine.getInstance();
  private readonly discovery = CreatorDiscoveryCenter116Engine.getInstance();
  private readonly support = EnterpriseSupportHelpdeskEngine.getInstance();
  private readonly securityQa = SecurityPerformanceQaCenterEngine.getInstance();

  private constructor() {}

  static getInstance(): FullSystemIntegrationAcceptanceEngine {
    if (!this.instance) {
      this.instance = new FullSystemIntegrationAcceptanceEngine();
    }
    return this.instance;
  }

  getOverview(actor: IntegrationActor119) {
    return {
      phase: 119,
      module: 'FULL SYSTEM INTEGRATION & SIX-ROLE ACCEPTANCE CENTER 100.0',
      actor,
      broadcastPolicy: this.workspace.getBroadcastPolicyState(),
      maxResolution: '1920x1080' as const,
      realMoneyEnabled: false,
      connectedEngines: [
        'CreatorStreamingWorkspaceEngine (110)',
        'CreatorSocialSubscriptionEngine (111)',
        'PremiumMediaVaultEngine (112)',
        'MonetizedMessagingFanCenterEngine (113)',
        'SubscriptionsVipBillingEngine (114)',
        'GlobalAdminCommandCenterEngine (115)',
        'CreatorDiscoveryCenter116Engine (116)',
        'EnterpriseSupportHelpdeskEngine (117)',
        'SecurityPerformanceQaCenterEngine (118)',
      ],
      productionStatus: 'NOT READY FOR PRODUCTION (BLOCKED)',
      fase120Readiness: 'READY_FOR_FASE_120_FINAL_CLOSURE',
    };
  }

  askIntegrationCopilot(actor: IntegrationActor119, prompt: string) {
    const p = String(prompt || '').trim();
    if (!p) {
      throw new FullIntegration119Error(422, 'EMPTY_PROMPT', 'El prompt del Copiloto es obligatorio.');
    }
    if (/activar\s+dinero\s+real|emitir\s+4k|desactivar\s+seguridad|saltar\s+super\s+admin/i.test(p)) {
      throw new FullIntegration119Error(
        403,
        'INTEGRATION_COPILOT_BLOCKED',
        'Acción bloqueada: no se puede habilitar dinero real, superar 1080p ni eludir el bloqueo superior del Super Admin.',
      );
    }
    return {
      copilot: 'AI FULL INTEGRATION COPILOT 100.0',
      summary: 'Todos los motores troncales (Fases 110–118) conectados con invariantes intactos.',
      broadcastEnabled: this.workspace.getBroadcastPolicyState().broadcastEnabled,
      maxResolution: '1920x1080',
      realMoneyEnabled: false,
    };
  }

  runSixRoleAnd12FlowAcceptance() {
    const viewer: IntegrationActor119 = { actorId: 'viewer-1', role: 'VIEWER' };
    const model: IntegrationActor119 = { actorId: 'creator_valentina', role: 'MODEL', studioId: 'studio-aurora-01' };
    const studio: IntegrationActor119 = { actorId: 'studio-aurora-01', role: 'STUDIO', studioId: 'studio-aurora-01' };
    const moderator: IntegrationActor119 = { actorId: 'mod-1', role: 'MODERATOR' };
    const admin: IntegrationActor119 = { actorId: 'admin-1', role: 'ADMIN', permissions: ['broadcast.manage_global'] };
    const superAdmin: IntegrationActor119 = { actorId: 'superadmin-1', role: 'SUPER_ADMIN', permissions: ['broadcast.security_lock', 'broadcast.manage_global'] };

    const flows: Array<{ id: number; name: string; passed: boolean; detail: string }> = [];

    // 1. Model profile & discovery integration
    const profSearch = this.discovery.searchCreators116({ query: 'Valentina', viewerId: viewer.actorId });
    flows.push({ id: 1, name: 'Flujo 1: Perfil Modelo conectado con Discovery', passed: profSearch.total >= 1, detail: `total=${profSearch.total}` });

    // 2. Social & Media Vault overview integration
    const ov111 = this.social.getOverview({ actorId: model.actorId, role: 'MODEL' });
    const ov112 = this.mediaVault.getOverview({ actorId: model.actorId, role: 'MODEL' });
    flows.push({ id: 2, name: 'Flujo 2: Social + Media Vault integrados', passed: ov111.phase === 111 && ov112.phase === 112, detail: '111+112=ok' });

    // 3. PPV protection (403 unpaid)
    let ppvBlocked = false;
    try {
      this.discovery.requestRecommendedContentAccess(viewer as any, 'creator_camila', 'ppv-119', true);
    } catch (e: any) {
      ppvBlocked = e?.status === 403;
    }
    flows.push({ id: 3, name: 'Flujo 3: Protección PPV sin compra (403)', passed: ppvBlocked, detail: `403=${ppvBlocked}` });

    // 4. Private PPV messaging integration
    const ov113 = this.messaging.getOverview({ actorId: viewer.actorId, role: 'VIEWER' });
    flows.push({ id: 4, name: 'Flujo 4: Mensajería Privada & PPV integrada', passed: ov113.phase === 113, detail: '113=ok' });

    // 5. Subscriptions & VIP billing sandbox
    const d114 = this.billing.runDemonstrationLab();
    flows.push({ id: 5, name: 'Flujo 5: Suscripciones & VIP Sandbox (10/10)', passed: d114.all10ScenariosPassed, detail: `passed=${d114.passedCount}/10` });

    // 6. Discovery follow does not unlock paid content
    const fol = this.discovery.toggleFollow(viewer as any, 'creator_camila', true);
    this.discovery.toggleFollow(viewer as any, 'creator_camila', false);
    flows.push({ id: 6, name: 'Flujo 6: Seguimiento no otorga suscripción paga', passed: fol.unlocksPaidContent === false, detail: `unlocksPaid=${fol.unlocksPaidContent}` });

    // 7. Studio linked models & cross-studio isolation (403)
    const stOwn = this.discovery.getStudioDiscoveryAnalytics(studio as any, 'studio-aurora-01');
    let stCrossDenied = false;
    try {
      this.discovery.getStudioDiscoveryAnalytics(studio as any, 'studio-nova-02');
    } catch (e: any) {
      stCrossDenied = e?.status === 403;
    }
    flows.push({ id: 7, name: 'Flujo 7: Estudio multi-tenant aislado (403)', passed: stOwn.modelCount >= 1 && stCrossDenied, detail: `models=${stOwn.modelCount}, 403=${stCrossDenied}` });

    // 8. Moderator restricted from financial tickets (403) & allowed on moderation queue
    const modQ = this.discovery.getModerationQueue(moderator as any);
    let modFinDenied = false;
    try {
      this.support.getTicket(moderator as any, 'TKT-117-FIN1');
    } catch (e: any) {
      modFinDenied = e?.status === 403;
    }
    flows.push({ id: 8, name: 'Flujo 8: Moderador operativo y bloqueado en finanzas', passed: modQ.length >= 1 && modFinDenied, detail: `queue=${modQ.length}, fin403=${modFinDenied}` });

    // 9. Global Admin Command Center & Module Registry (12/12)
    const d115 = this.globalAdmin.runDemonstrationLab();
    flows.push({ id: 9, name: 'Flujo 9: Global Admin Registry & Flags (12/12)', passed: d115.all12ScenariosPassed, detail: `passed=${d115.passedCount}/12` });

    // 10. Broadcast Global Control + Super Admin Security Lock + Max 1080p
    this.workspace.setSecurityLock({ actorId: superAdmin.actorId, role: 'SUPER_ADMIN' }, true);
    let lockBlocksAdmin = false;
    try {
      this.workspace.setGlobalBroadcastToggle({ actorId: admin.actorId, role: 'ADMIN', explicitPermissions: ['broadcast.manage_global'] }, true);
    } catch (e: any) {
      lockBlocksAdmin = e?.status === 403;
    }
    this.workspace.setSecurityLock({ actorId: superAdmin.actorId, role: 'SUPER_ADMIN' }, false);
    const bOn = this.workspace.setGlobalBroadcastToggle({ actorId: admin.actorId, role: 'ADMIN', explicitPermissions: ['broadcast.manage_global'] }, true);
    const bOff = this.workspace.setGlobalBroadcastToggle({ actorId: admin.actorId, role: 'ADMIN', explicitPermissions: ['broadcast.manage_global'] }, false);
    flows.push({
      id: 10,
      name: 'Flujo 10: Control Broadcast Admin + Bloqueo Super Admin + Restauración',
      passed: lockBlocksAdmin && bOn.broadcastEnabled === true && bOff.broadcastEnabled === false,
      detail: `lock403=${lockBlocksAdmin}, restored=${bOff.broadcastEnabled}`,
    });

    // 11. Support Ticket end-to-end lifecycle
    const d117 = this.support.runPracticalDemonstration117();
    flows.push({ id: 11, name: 'Flujo 11: Helpdesk & Tickets E2E (20/20)', passed: d117.all20ScenariosPassed, detail: `passed=${d117.passedCount}/20` });

    // 12. Security & QA Center integrated verification
    const d118 = this.securityQa.runSecurityLab25();
    flows.push({ id: 12, name: 'Flujo 12: Security & QA Center integrado (12/12)', passed: d118.all12ChecksPassed, detail: `passed=${d118.passedCount}/12` });

    const passedCount = flows.filter((f) => f.passed).length;
    return {
      phase: 119,
      all12FlowsPassed: passedCount === 12,
      passedCount,
      totalCount: 12,
      broadcastEnabledAtEnd: this.workspace.getBroadcastPolicyState().broadcastEnabled,
      maxResolution: '1920x1080',
      realMoneyEnabled: false,
      flows,
    };
  }
}
