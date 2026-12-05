import { createHash } from 'node:crypto';
import {
  CreatorBroadcastExperience125Engine,
  type BroadcastActor125,
  type BroadcastRole125,
} from '../creator-broadcast-125/creator-broadcast-125-engine.ts';
import { CreatorSocialSubscriptionEngine } from '../creator-social/creator-social-engine.ts';
import { SubscriptionsVipBillingEngine } from '../subscriptions-billing/subscriptions-billing-engine.ts';
import { PremiumMediaVaultEngine } from '../media-vault-ppv/media-vault-engine.ts';
import { GlobalAdminCommandCenterEngine } from '../global-admin-command/global-admin-command-engine.ts';

export class FanEngagement127Error extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.name = 'FanEngagement127Error';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export interface TokenGoal127 {
  goalId: string;
  modelId: string;
  title: string;
  description: string;
  targetTokens: number;
  currentTokens: number;
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED';
  source: 'BACKEND_CONFIRMED_LEDGER_ONLY';
  updatedAt: string;
}

export interface CreatorBenefit127 {
  benefitId: string;
  modelId: string;
  title: string;
  kind: 'EXCLUSIVE_CONTENT' | 'POSTS' | 'BADGE' | 'SUBSCRIPTION_PERK' | 'DIGITAL_REWARD';
  requiredTier: 'FOLLOWER' | 'SUBSCRIBER' | 'VIP';
  active: boolean;
}

export interface EngagementCampaign127 {
  campaignId: string;
  modelId: string;
  title: string;
  kind: 'TEMPORARY_PERK' | 'FEATURED_CONTENT' | 'AUTHORIZED_PROMO' | 'SCHEDULED_EVENT';
  description: string;
  status: 'ACTIVE' | 'PAUSED' | 'REJECTED';
  createdBy: string;
  updatedAt: string;
}

export interface ModerationCase127 {
  caseId: string;
  targetId: string;
  reason: string;
  reportedBy: string;
  status: 'OPEN' | 'RESTRICTED' | 'DISMISSED' | 'ESCALATED';
  note: string;
  updatedAt: string;
}

export class FanEngagementMonetization127Engine {
  private static instance: FanEngagementMonetization127Engine | null = null;

  private readonly broadcast125 = CreatorBroadcastExperience125Engine.getInstance();
  private readonly socialEngine = CreatorSocialSubscriptionEngine.getInstance();
  private readonly subsEngine = SubscriptionsVipBillingEngine.getInstance();
  private readonly vaultEngine = PremiumMediaVaultEngine.getInstance();
  private readonly adminCommand = GlobalAdminCommandCenterEngine.getInstance();

  private readonly goalsByModel = new Map<string, TokenGoal127[]>();
  private readonly benefitsByModel = new Map<string, CreatorBenefit127[]>();
  private readonly campaignsById = new Map<string, EngagementCampaign127>();
  private readonly confirmedTipTxIds = new Set<string>();
  private readonly tipsByModel = new Map<string, Array<{ txId: string; fromUserId: string; amountTokens: number; at: string }>>();
  private readonly viewerFollows = new Map<string, Set<string>>();
  private readonly viewerFavorites = new Map<string, Set<string>>();
  private readonly viewerSandboxPpv = new Map<string, Set<string>>();
  private readonly viewerNotifPrefs = new Map<string, { goalsEnabled: boolean; tipsEnabled: boolean; campaignsEnabled: boolean; liveAlertsEnabled: boolean }>();
  private readonly moderationCases = new Map<string, ModerationCase127>();
  private readonly antiFraudAlerts: Array<{ alertId: string; kind: string; detail: string; autoBalanceMutated: false; at: string }> = [];
  private readonly auditTrail: Array<{ id: string; actorId: string; role: BroadcastRole125; action: string; detail: string; at: string }> = [];

  private featureFlags = {
    fanEngagementEnabled: true,
    tokenGoalsEnabled: true,
    campaignsEnabled: true,
    antiFraudStrict: true,
  };

  private constructor() {
    this.seedModel('model-camila-125');
  }

  public static getInstance(): FanEngagementMonetization127Engine {
    if (!FanEngagementMonetization127Engine.instance) {
      FanEngagementMonetization127Engine.instance = new FanEngagementMonetization127Engine();
    }
    return FanEngagementMonetization127Engine.instance;
  }

  private nowIso(): string {
    return new Date().toISOString();
  }

  private assertSafeText(text: string, field: string): void {
    if (/<script|javascript:|onerror=|onload=|eval\(/i.test(text)) {
      throw new FanEngagement127Error(422, 'UNSAFE_INPUT_FORBIDDEN', `Entrada insegura rechazada en ${field}.`);
    }
  }

  private seedModel(modelId: string): void {
    if (!this.goalsByModel.has(modelId)) {
      this.goalsByModel.set(modelId, [
        {
          goalId: 'goal-127-main',
          modelId,
          title: 'Show Especial 1080p Sandbox',
          description: 'Meta verificada únicamente con eventos confirmados del ledger.',
          targetTokens: 500,
          currentTokens: 0,
          status: 'ACTIVE',
          source: 'BACKEND_CONFIRMED_LEDGER_ONLY',
          updatedAt: this.nowIso(),
        },
      ]);
    }
    if (!this.benefitsByModel.has(modelId)) {
      this.benefitsByModel.set(modelId, [
        {
          benefitId: 'ben-127-badge',
          modelId,
          title: 'Insignia Fan Destacado',
          kind: 'BADGE',
          requiredTier: 'FOLLOWER',
          active: true,
        },
        {
          benefitId: 'ben-127-posts',
          modelId,
          title: 'Acceso a Publicaciones de Suscriptor',
          kind: 'SUBSCRIPTION_PERK',
          requiredTier: 'SUBSCRIBER',
          active: true,
        },
      ]);
    }
    if (!this.tipsByModel.has(modelId)) {
      this.tipsByModel.set(modelId, []);
    }
  }

  private recordAudit(actor: BroadcastActor125, action: string, detail: string): void {
    this.auditTrail.unshift({
      id: `eng127-${createHash('sha256').update(`${Date.now()}:${actor.userId}:${action}:${this.auditTrail.length}`).digest('hex').slice(0, 10)}`,
      actorId: actor.userId,
      role: actor.role,
      action,
      detail,
      at: this.nowIso(),
    });
    if (this.auditTrail.length > 150) this.auditTrail.length = 150;
  }

  private assertCreatorOrStudioAccess(actor: BroadcastActor125, modelId: string): void {
    if (actor.role === 'MODEL') {
      if ((actor.modelId ?? actor.userId) !== modelId) {
        throw new FanEngagement127Error(403, 'FORBIDDEN_CROSS_MODEL', 'Solo puedes gestionar tu propio perfil.');
      }
      return;
    }
    if (actor.role === 'STUDIO') {
      if (!(actor.assignedModelIds ?? []).includes(modelId)) {
        throw new FanEngagement127Error(403, 'FORBIDDEN_UNASSIGNED_MODEL', 'Estudio no vinculado a esta modelo.');
      }
      return;
    }
    if (actor.role === 'ADMIN' || actor.role === 'SUPER_ADMIN') {
      return;
    }
    throw new FanEngagement127Error(403, 'FORBIDDEN_ROLE', 'Rol sin permiso para gestionar engagement de creadora.');
  }

  public getOverview(actor: BroadcastActor125, modelId: string = 'model-camila-125') {
    this.seedModel(modelId);
    const goals = this.goalsByModel.get(modelId)!;
    const benefits = this.benefitsByModel.get(modelId)!;
    const tips = this.tipsByModel.get(modelId)!;
    const campaigns = Array.from(this.campaignsById.values()).filter((c) => c.modelId === modelId);
    const broadcastPolicy = this.broadcast125.getOverview({ userId: actor.userId, role: 'VIEWER' }, modelId);

    return {
      phase: 127,
      center: 'SMART_FAN_ENGAGEMENT_108_0',
      role: actor.role,
      modelId,
      featureFlags: { ...this.featureFlags },
      financialRules: {
        sandboxOnly: true,
        realMoneyEnabled: false,
        ledgerSourceOfTruth: true,
      },
      broadcastPolicy: 'publicStatus' in broadcastPolicy ? broadcastPolicy.publicStatus : null,
      goals: goals.map((g) => ({
        ...g,
        percent: Math.min(100, Math.round((g.currentTokens / Math.max(1, g.targetTokens)) * 100)),
      })),
      benefits,
      recentConfirmedTips: tips.slice(0, 10),
      campaigns,
      integrations: {
        socialReady: Boolean(this.socialEngine),
        subscriptionsReady: Boolean(this.subsEngine),
        mediaVaultReady: Boolean(this.vaultEngine),
        adminCommandReady: Boolean(this.adminCommand),
      },
    };
  }

  public createTokenGoal(
    actor: BroadcastActor125,
    modelId: string,
    input: { title: string; targetTokens: number; description?: string },
  ): TokenGoal127 {
    this.seedModel(modelId);
    this.assertCreatorOrStudioAccess(actor, modelId);
    const title = (input.title || '').trim();
    const description = (input.description || '').trim();
    if (!title) {
      throw new FanEngagement127Error(422, 'GOAL_TITLE_REQUIRED', 'El título de la meta es obligatorio.');
    }
    this.assertSafeText(title, 'goal.title');
    this.assertSafeText(description, 'goal.description');
    if (!Number.isFinite(input.targetTokens) || input.targetTokens < 10 || input.targetTokens > 100000) {
      throw new FanEngagement127Error(422, 'INVALID_TARGET_TOKENS', 'La meta debe estar entre 10 y 100,000 tokens.');
    }
    const goal: TokenGoal127 = {
      goalId: `goal-${createHash('sha256').update(`${modelId}:${title}:${Date.now()}`).digest('hex').slice(0, 8)}`,
      modelId,
      title,
      description: description || 'Meta verificada en sandbox.',
      targetTokens: Math.round(input.targetTokens),
      currentTokens: 0,
      status: 'ACTIVE',
      source: 'BACKEND_CONFIRMED_LEDGER_ONLY',
      updatedAt: this.nowIso(),
    };
    this.goalsByModel.get(modelId)!.push(goal);
    this.recordAudit(actor, 'CREATE_TOKEN_GOAL', `goalId=${goal.goalId}, target=${goal.targetTokens}`);
    return goal;
  }

  public updateTokenGoalState(
    actor: BroadcastActor125,
    modelId: string,
    goalId: string,
    input: { action: 'ACTIVATE' | 'PAUSE' | 'COMPLETE' | 'EDIT'; title?: string; targetTokens?: number; description?: string },
  ): TokenGoal127 {
    this.seedModel(modelId);
    this.assertCreatorOrStudioAccess(actor, modelId);
    const goal = this.goalsByModel.get(modelId)!.find((g) => g.goalId === goalId);
    if (!goal) {
      throw new FanEngagement127Error(404, 'GOAL_NOT_FOUND', `Meta '${goalId}' no encontrada.`);
    }
    if (input.title !== undefined) {
      this.assertSafeText(input.title, 'goal.title');
      goal.title = input.title.trim() || goal.title;
    }
    if (input.description !== undefined) {
      this.assertSafeText(input.description, 'goal.description');
      goal.description = input.description.trim();
    }
    if (input.targetTokens !== undefined) {
      if (input.targetTokens < 10 || input.targetTokens > 100000) {
        throw new FanEngagement127Error(422, 'INVALID_TARGET_TOKENS', 'La meta debe estar entre 10 y 100,000 tokens.');
      }
      goal.targetTokens = Math.round(input.targetTokens);
    }
    if (input.action === 'ACTIVATE') goal.status = 'ACTIVE';
    if (input.action === 'PAUSE') goal.status = 'PAUSED';
    if (input.action === 'COMPLETE') goal.status = 'COMPLETED';
    goal.updatedAt = this.nowIso();
    this.recordAudit(actor, 'UPDATE_TOKEN_GOAL', `goalId=${goalId}, status=${goal.status}`);
    return goal;
  }

  public recordConfirmedSandboxTip(
    actor: BroadcastActor125,
    modelId: string,
    input: { txId?: string; confirmed?: boolean; amountTokens?: number; goalId?: string },
  ) {
    this.seedModel(modelId);
    const txId = (input.txId ?? '').trim();
    if (!txId || input.confirmed !== true || !input.amountTokens || input.amountTokens <= 0) {
      this.antiFraudAlerts.unshift({
        alertId: `af-${Date.now()}`,
        kind: 'UNCONFIRMED_OR_FAKE_TIP',
        detail: `Rejected tip from ${actor.userId} (tx=${txId || 'empty'})`,
        autoBalanceMutated: false,
        at: this.nowIso(),
      });
      throw new FanEngagement127Error(
        422,
        'CONFIRMED_LEDGER_TX_REQUIRED',
        'Solo se aceptan propinas sandbox con transacción confirmada del ledger.',
      );
    }
    if (this.confirmedTipTxIds.has(txId)) {
      this.antiFraudAlerts.unshift({
        alertId: `af-dup-${Date.now()}`,
        kind: 'DUPLICATE_TIP_TX',
        detail: `Duplicate txId=${txId} blocked`,
        autoBalanceMutated: false,
        at: this.nowIso(),
      });
      throw new FanEngagement127Error(409, 'DUPLICATE_TIP_TRANSACTION', `Transacción duplicada '${txId}' bloqueada.`);
    }
    this.confirmedTipTxIds.add(txId);
    const amount = Math.round(input.amountTokens);
    const tips = this.tipsByModel.get(modelId)!;
    tips.unshift({ txId, fromUserId: actor.userId, amountTokens: amount, at: this.nowIso() });
    if (tips.length > 50) tips.length = 50;

    const goals = this.goalsByModel.get(modelId)!;
    const targetGoal = (input.goalId ? goals.find((g) => g.goalId === input.goalId) : goals.find((g) => g.status === 'ACTIVE')) ?? null;
    if (targetGoal && targetGoal.status === 'ACTIVE') {
      targetGoal.currentTokens += amount;
      if (targetGoal.currentTokens >= targetGoal.targetTokens) {
        targetGoal.status = 'COMPLETED';
      }
      targetGoal.updatedAt = this.nowIso();
    }

    // Sync with Studio 106/107 alert widget using a MODEL-scoped call
    this.broadcast125.triggerTokenAlertWidget(
      { userId: modelId, role: 'MODEL', modelId },
      modelId,
      { confirmedLedgerTxId: txId, confirmed: true, amountTokens: amount },
    );
    this.recordAudit(actor, 'CONFIRMED_SANDBOX_TIP', `tx=${txId}, tokens=${amount}`);
    return { txId, amountTokens: amount, goal: targetGoal, sandboxOnly: true };
  }

  public configureBenefit(
    actor: BroadcastActor125,
    modelId: string,
    input: { title: string; kind: CreatorBenefit127['kind']; requiredTier: CreatorBenefit127['requiredTier'] },
  ): CreatorBenefit127 {
    this.seedModel(modelId);
    this.assertCreatorOrStudioAccess(actor, modelId);
    const title = (input.title || '').trim();
    if (!title) {
      throw new FanEngagement127Error(422, 'BENEFIT_TITLE_REQUIRED', 'El título del beneficio es obligatorio.');
    }
    this.assertSafeText(title, 'benefit.title');
    if (/dinero real|cash|crypto payout|garantizado 100%/i.test(title)) {
      throw new FanEngagement127Error(422, 'MISLEADING_BENEFIT_FORBIDDEN', 'No se permiten beneficios engañosos o financieros reales.');
    }
    const benefit: CreatorBenefit127 = {
      benefitId: `ben-${createHash('sha256').update(`${modelId}:${title}:${Date.now()}`).digest('hex').slice(0, 8)}`,
      modelId,
      title,
      kind: input.kind,
      requiredTier: input.requiredTier,
      active: true,
    };
    this.benefitsByModel.get(modelId)!.push(benefit);
    this.recordAudit(actor, 'CONFIGURE_BENEFIT', `benefitId=${benefit.benefitId}`);
    return benefit;
  }

  public viewerToggleFollowFavorite(
    actor: BroadcastActor125,
    modelId: string,
    input: { follow?: boolean; favorite?: boolean },
  ) {
    if (!actor?.userId) throw new FanEngagement127Error(401, 'UNAUTHORIZED', 'Actor requerido.');
    if (!this.viewerFollows.has(actor.userId)) this.viewerFollows.set(actor.userId, new Set());
    if (!this.viewerFavorites.has(actor.userId)) this.viewerFavorites.set(actor.userId, new Set());
    if (input.follow !== undefined) {
      if (input.follow) this.viewerFollows.get(actor.userId)!.add(modelId);
      else this.viewerFollows.get(actor.userId)!.delete(modelId);
    }
    if (input.favorite !== undefined) {
      if (input.favorite) this.viewerFavorites.get(actor.userId)!.add(modelId);
      else this.viewerFavorites.get(actor.userId)!.delete(modelId);
    }
    return {
      viewerId: actor.userId,
      follows: Array.from(this.viewerFollows.get(actor.userId)!),
      favorites: Array.from(this.viewerFavorites.get(actor.userId)!),
    };
  }

  public accessPpvItem(actor: BroadcastActor125, itemId: string, grantPurchaseSandbox?: boolean) {
    if (!this.viewerSandboxPpv.has(actor.userId)) this.viewerSandboxPpv.set(actor.userId, new Set());
    const purchased = this.viewerSandboxPpv.get(actor.userId)!;
    if (grantPurchaseSandbox) {
      purchased.add(itemId);
      this.recordAudit(actor, 'SANDBOX_PPV_PURCHASE', `itemId=${itemId}`);
      return { itemId, unlocked: true, sandboxOnly: true };
    }
    if (!purchased.has(itemId)) {
      throw new FanEngagement127Error(403, 'PPV_NOT_AUTHORIZED', 'Contenido PPV bloqueado: requiere compra confirmada.');
    }
    return { itemId, unlocked: true, sandboxOnly: true };
  }

  public getViewerActivityCenter(actor: BroadcastActor125) {
    const follows = Array.from(this.viewerFollows.get(actor.userId) ?? []);
    const favorites = Array.from(this.viewerFavorites.get(actor.userId) ?? []);
    const ppvUnlocked = Array.from(this.viewerSandboxPpv.get(actor.userId) ?? []);
    const prefs = this.viewerNotifPrefs.get(actor.userId) ?? {
      goalsEnabled: true,
      tipsEnabled: true,
      campaignsEnabled: true,
      liveAlertsEnabled: true,
    };
    return {
      viewerId: actor.userId,
      follows,
      favorites,
      ppvUnlocked,
      notificationPreferences: prefs,
      sandboxOnly: true,
      realMoneyEnabled: false,
    };
  }

  public updateNotificationPreferences(
    actor: BroadcastActor125,
    prefs: Partial<{ goalsEnabled: boolean; tipsEnabled: boolean; campaignsEnabled: boolean; liveAlertsEnabled: boolean }>,
  ) {
    const current = this.viewerNotifPrefs.get(actor.userId) ?? {
      goalsEnabled: true,
      tipsEnabled: true,
      campaignsEnabled: true,
      liveAlertsEnabled: true,
    };
    const next = {
      goalsEnabled: prefs.goalsEnabled ?? current.goalsEnabled,
      tipsEnabled: prefs.tipsEnabled ?? current.tipsEnabled,
      campaignsEnabled: prefs.campaignsEnabled ?? current.campaignsEnabled,
      liveAlertsEnabled: prefs.liveAlertsEnabled ?? current.liveAlertsEnabled,
    };
    this.viewerNotifPrefs.set(actor.userId, next);
    return next;
  }

  public getCreatorAnalytics(actor: BroadcastActor125, modelId: string) {
    this.seedModel(modelId);
    this.assertCreatorOrStudioAccess(actor, modelId);
    const goals = this.goalsByModel.get(modelId)!;
    const tips = this.tipsByModel.get(modelId)!;
    const totalConfirmedTokens = tips.reduce((acc, t) => acc + t.amountTokens, 0);
    const followerCount = Array.from(this.viewerFollows.values()).filter((s) => s.has(modelId)).length;
    return {
      modelId,
      followerCount,
      goalsCount: goals.length,
      completedGoalsCount: goals.filter((g) => g.status === 'COMPLETED').length,
      confirmedTipsCount: tips.length,
      totalConfirmedTokens,
      antiFraudAlertsCount: this.antiFraudAlerts.length,
      inventedStats: false,
    };
  }

  public createCampaign(
    actor: BroadcastActor125,
    modelId: string,
    input: { title: string; kind: EngagementCampaign127['kind']; description: string; falseUrgency?: boolean },
  ): EngagementCampaign127 {
    this.seedModel(modelId);
    this.assertCreatorOrStudioAccess(actor, modelId);
    if (input.falseUrgency) {
      throw new FanEngagement127Error(422, 'FALSE_URGENCY_FORBIDDEN', 'Prohibido crear campañas con urgencia falsa o engañosa.');
    }
    const title = (input.title || '').trim();
    const description = (input.description || '').trim();
    if (!title) throw new FanEngagement127Error(422, 'CAMPAIGN_TITLE_REQUIRED', 'Título de campaña obligatorio.');
    this.assertSafeText(title, 'campaign.title');
    this.assertSafeText(description, 'campaign.description');
    const campaign: EngagementCampaign127 = {
      campaignId: `camp-${createHash('sha256').update(`${modelId}:${title}:${Date.now()}`).digest('hex').slice(0, 8)}`,
      modelId,
      title,
      kind: input.kind,
      description,
      status: 'ACTIVE',
      createdBy: actor.userId,
      updatedAt: this.nowIso(),
    };
    this.campaignsById.set(campaign.campaignId, campaign);
    this.recordAudit(actor, 'CREATE_CAMPAIGN', `campaignId=${campaign.campaignId}`);
    return campaign;
  }

  public adminManageCampaign(
    actor: BroadcastActor125,
    campaignId: string,
    input: { status: 'ACTIVE' | 'PAUSED' | 'REJECTED'; reason?: string },
  ) {
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new FanEngagement127Error(403, 'FORBIDDEN_ADMIN_CAMPAIGN', 'Solo ADMIN/SUPER_ADMIN puede supervisar campañas.');
    }
    const camp = this.campaignsById.get(campaignId);
    if (!camp) throw new FanEngagement127Error(404, 'CAMPAIGN_NOT_FOUND', 'Campaña no encontrada.');
    camp.status = input.status;
    camp.updatedAt = this.nowIso();
    this.recordAudit(actor, 'ADMIN_MANAGE_CAMPAIGN', `campaignId=${campaignId}, status=${input.status}`);
    return camp;
  }

  public reportAndModerate(
    actor: BroadcastActor125,
    input: { mode: 'REPORT' | 'MODERATE'; caseId?: string; targetId?: string; reason?: string; action?: 'RESTRICT' | 'DISMISS' | 'ESCALATE'; note?: string },
  ) {
    if (input.mode === 'REPORT') {
      const targetId = (input.targetId || '').trim();
      const reason = (input.reason || '').trim();
      if (!targetId || !reason) throw new FanEngagement127Error(422, 'REPORT_FIELDS_REQUIRED', 'targetId y reason son obligatorios.');
      this.assertSafeText(reason, 'report.reason');
      const entry: ModerationCase127 = {
        caseId: `case-${createHash('sha256').update(`${targetId}:${Date.now()}`).digest('hex').slice(0, 8)}`,
        targetId,
        reason,
        reportedBy: actor.userId,
        status: 'OPEN',
        note: '',
        updatedAt: this.nowIso(),
      };
      this.moderationCases.set(entry.caseId, entry);
      this.recordAudit(actor, 'REPORT_ENGAGEMENT', `caseId=${entry.caseId}`);
      return entry;
    }
    if (actor.role !== 'MODERATOR' && actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new FanEngagement127Error(403, 'FORBIDDEN_MODERATOR', 'Solo MODERATOR/ADMIN/SUPER_ADMIN puede resolver casos.');
    }
    const c = this.moderationCases.get(input.caseId || '');
    if (!c) throw new FanEngagement127Error(404, 'CASE_NOT_FOUND', 'Caso no encontrado.');
    if (input.action === 'RESTRICT') c.status = 'RESTRICTED';
    if (input.action === 'DISMISS') c.status = 'DISMISSED';
    if (input.action === 'ESCALATE') c.status = 'ESCALATED';
    c.note = input.note || '';
    c.updatedAt = this.nowIso();
    this.recordAudit(actor, 'MODERATE_CASE', `caseId=${c.caseId}, status=${c.status}`);
    return c;
  }

  public setFeatureFlags(actor: BroadcastActor125, flags: Partial<typeof this.featureFlags>) {
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new FanEngagement127Error(403, 'FORBIDDEN_FEATURE_FLAGS', 'Solo ADMIN/SUPER_ADMIN puede gestionar feature flags.');
    }
    this.featureFlags = {
      fanEngagementEnabled: flags.fanEngagementEnabled ?? this.featureFlags.fanEngagementEnabled,
      tokenGoalsEnabled: flags.tokenGoalsEnabled ?? this.featureFlags.tokenGoalsEnabled,
      campaignsEnabled: flags.campaignsEnabled ?? this.featureFlags.campaignsEnabled,
      antiFraudStrict: flags.antiFraudStrict ?? this.featureFlags.antiFraudStrict,
    };
    this.recordAudit(actor, 'SET_FEATURE_FLAGS', JSON.stringify(this.featureFlags));
    return { ...this.featureFlags };
  }

  public getAuditAndAntiFraud(actor: BroadcastActor125) {
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN' && actor.role !== 'MODERATOR') {
      throw new FanEngagement127Error(403, 'FORBIDDEN_AUDIT', 'Acceso restringido a auditoría.');
    }
    return {
      auditTrail: this.auditTrail.slice(0, 30),
      antiFraudAlerts: this.antiFraudAlerts.slice(0, 20),
    };
  }
}
