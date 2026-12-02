import {
  CreatorStreamingWorkspaceEngine,
} from '../creator-streaming-workspace/creator-streaming-workspace-engine.ts';
import {
  CreatorSocialSubscriptionEngine,
  type CreatorSocialActor111,
} from '../creator-social/creator-social-engine.ts';

export type MembershipTierKind114 = 'FREE' | 'MONTHLY' | 'VIP';

export type BillingCycleStatus114 =
  | 'PENDING'
  | 'ACTIVE'
  | 'PAST_DUE'
  | 'PAYMENT_FAILED'
  | 'CANCELED'
  | 'EXPIRED'
  | 'SUSPENDED'
  | 'REFUNDED';

export interface MembershipTierPlan114 {
  planId: string;
  creatorId: string;
  kind: MembershipTierKind114;
  name: string;
  priceTokens: number;
  periodDays: 30;
  commercialBadge: string | null;
  benefits: string[];
  includesPpv: false; // Explicit separation from PPV
  active: boolean;
  updatedAt: string;
}

export interface SubscriptionPromotion114 {
  promoId: string;
  creatorId: string;
  code: string;
  discountPct: number;
  expiresAt: string;
  active: boolean;
}

export interface RecurringSubscription114 {
  subscriptionId: string;
  viewerId: string;
  creatorId: string;
  planId: string;
  kind: MembershipTierKind114;
  status: BillingCycleStatus114;
  recurringConsent: boolean;
  autoRenew: boolean;
  effectivePriceTokens: number;
  commercialBadge: string | null;
  startedAt: string;
  expiresAt: string;
  canceledAt: string | null;
  updatedAt: string;
}

export interface RevenueLedgerSplit114 {
  entryId: string;
  idempotencyKey: string;
  subscriptionId: string;
  viewerId: string;
  creatorId: string;
  studioId: string | null;
  grossTokens: number;
  platformFeeTokens: number;
  studioShareTokens: number;
  creatorNetTokens: number;
  status: 'CONFIRMED' | 'REFUNDED';
  createdAt: string;
}

export interface SubscriptionFlags114 {
  'subscriptions.enabled': boolean;
  'vip_memberships.enabled': boolean;
  'renewals.enabled': boolean;
  'promotions.enabled': boolean;
  'discounts.enabled': boolean;
}

export class SubscriptionsBillingHttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'SubscriptionsBillingHttpError';
    this.status = status;
    this.code = code;
  }
}

export class SubscriptionsVipBillingEngine {
  private static instance: SubscriptionsVipBillingEngine | null = null;

  private readonly workspace = CreatorStreamingWorkspaceEngine.getInstance();
  private readonly social = CreatorSocialSubscriptionEngine.getInstance();

  private flags: SubscriptionFlags114 = {
    'subscriptions.enabled': true,
    'vip_memberships.enabled': true,
    'renewals.enabled': true,
    'promotions.enabled': true,
    'discounts.enabled': true,
  };

  private plans = new Map<string, MembershipTierPlan114>();
  private promos = new Map<string, SubscriptionPromotion114>();
  private subscriptions = new Map<string, RecurringSubscription114>();
  private ledgerSplits = new Map<string, RevenueLedgerSplit114>();
  private idempotency = new Map<string, RevenueLedgerSplit114>();
  private sandboxWallets = new Map<string, number>();
  private studioContracts = new Map<string, { studioId: string; sharePct: number }>(); // creatorId -> studio contract
  private auditLogs: Array<{ id: string; action: string; actorId: string; role: string; detail: string; createdAt: string }> = [];
  private seq = 1;

  private constructor() {
    this.seedDefaults();
  }

  static getInstance(): SubscriptionsVipBillingEngine {
    if (!this.instance) {
      this.instance = new SubscriptionsVipBillingEngine();
    }
    return this.instance;
  }

  private nextId(prefix: string): string {
    const id = `${prefix}-${String(this.seq).padStart(4, '0')}`;
    this.seq += 1;
    return id;
  }

  private idOf(actor: CreatorSocialActor111): string {
    return actor.userId || actor.actorId || 'unknown';
  }

  private recordAudit(action: string, actorId: string, role: string, detail: string) {
    this.auditLogs.unshift({
      id: this.nextId('sb-aud'),
      action,
      actorId,
      role,
      detail,
      createdAt: new Date().toISOString(),
    });
    if (this.auditLogs.length > 250) this.auditLogs.length = 250;
  }

  private seedDefaults(): void {
    const now = '2026-12-02T18:40:00.000Z';
    this.studioContracts.set('model-valeria', { studioId: 'studio-aura', sharePct: 10 });

    const pFree: MembershipTierPlan114 = {
      planId: 'tier-valeria-free',
      creatorId: 'model-valeria',
      kind: 'FREE',
      name: 'Seguidor Gratuito',
      priceTokens: 0,
      periodDays: 30,
      commercialBadge: null,
      benefits: ['Publicaciones abiertas'],
      includesPpv: false,
      active: true,
      updatedAt: now,
    };
    const pMonthly: MembershipTierPlan114 = {
      planId: 'tier-valeria-monthly',
      creatorId: 'model-valeria',
      kind: 'MONTHLY',
      name: 'Suscripción Mensual',
      priceTokens: 500,
      periodDays: 30,
      commercialBadge: 'SUB_MONTHLY',
      benefits: ['Muro SUBSCRIBERS', 'Descuento promocional autorizado'],
      includesPpv: false,
      active: true,
      updatedAt: now,
    };
    const pVip: MembershipTierPlan114 = {
      planId: 'tier-valeria-vip',
      creatorId: 'model-valeria',
      kind: 'VIP',
      name: 'Membresía VIP Platinum',
      priceTokens: 1200,
      periodDays: 30,
      commercialBadge: 'COMMERCIAL_VIP_PLATINUM',
      benefits: ['Muro SUBSCRIBERS', 'Insignia comercial VIP', 'Prioridad mensajes'],
      includesPpv: false,
      active: true,
      updatedAt: now,
    };
    for (const p of [pFree, pMonthly, pVip]) this.plans.set(p.planId, p);

    this.promos.set('VALERIA20', {
      promoId: 'prm-114-01',
      creatorId: 'model-valeria',
      code: 'VALERIA20',
      discountPct: 20,
      expiresAt: '2027-12-31T23:59:59.000Z',
      active: true,
    });
    this.promos.set('EXPIRED50', {
      promoId: 'prm-114-02',
      creatorId: 'model-valeria',
      code: 'EXPIRED50',
      discountPct: 50,
      expiresAt: '2025-01-01T00:00:00.000Z',
      active: true,
    });
  }

  getOverview(actor: CreatorSocialActor111) {
    const policy = this.workspace.getBroadcastPolicyState();
    const socialOv = this.social.getOverview(actor);
    return {
      ok: true,
      phase: 114,
      version: '95.0',
      reusedEngines: {
        workspace: 'CreatorStreamingWorkspaceEngine',
        creatorSocial: 'CreatorSocialSubscriptionEngine',
        duplicatesLedgerOrSubscriptionEngine: false,
      },
      broadcastGovernance: policy,
      socialMetrics: socialOv.metrics,
      featureFlags: { ...this.flags },
      metrics: {
        plans: this.plans.size,
        promotions: this.promos.size,
        activeSubscriptions: Array.from(this.subscriptions.values()).filter((s) => s.status === 'ACTIVE').length,
        ledgerEntries: this.ledgerSplits.size,
        auditEntries: this.auditLogs.length,
      },
    };
  }

  setFeatureFlag(actor: CreatorSocialActor111, flag: keyof SubscriptionFlags114, enabled: boolean) {
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new SubscriptionsBillingHttpError(403, 'FORBIDDEN_FEATURE_FLAG', `Role ${actor.role} cannot toggle subscription flags.`);
    }
    this.flags[flag] = enabled;
    this.recordAudit('SUB_FLAG_UPDATED', this.idOf(actor), actor.role, `${flag}=${enabled}`);
    return { ...this.flags };
  }

  upsertPlan(
    actor: CreatorSocialActor111,
    input: { planId?: string; creatorId?: string; kind: MembershipTierKind114; name: string; priceTokens: number; benefits?: string[] },
  ): MembershipTierPlan114 {
    const creatorId = input.creatorId || this.idOf(actor);
    if (actor.role !== 'MODEL' && actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new SubscriptionsBillingHttpError(403, 'FORBIDDEN_PLAN_EDIT', `Role ${actor.role} cannot configure creator plans.`);
    }
    if (actor.role === 'MODEL' && this.idOf(actor) !== creatorId) {
      throw new SubscriptionsBillingHttpError(403, 'FORBIDDEN_CROSS_CREATOR_PLAN', 'Cannot edit another creator plan.');
    }
    const planId = input.planId || this.nextId('tier-114');
    const plan: MembershipTierPlan114 = {
      planId,
      creatorId,
      kind: input.kind || 'MONTHLY',
      name: input.name.trim(),
      priceTokens: input.kind === 'FREE' ? 0 : Math.max(50, Math.min(50000, Number(input.priceTokens ?? 500))),
      periodDays: 30,
      commercialBadge: input.kind === 'VIP' ? 'COMMERCIAL_VIP_PLATINUM' : input.kind === 'MONTHLY' ? 'SUB_MONTHLY' : null,
      benefits: input.benefits ?? ['Acceso incluido según plan'],
      includesPpv: false,
      active: true,
      updatedAt: new Date().toISOString(),
    };
    this.plans.set(planId, plan);
    return plan;
  }

  listPlans(creatorId: string): MembershipTierPlan114[] {
    return Array.from(this.plans.values()).filter((p) => p.creatorId === creatorId);
  }

  creditSandboxWallet(viewerId: string, tokens: number) {
    const next = (this.sandboxWallets.get(viewerId) ?? 0) + Math.max(0, tokens);
    this.sandboxWallets.set(viewerId, next);
    return { viewerId, balanceTokens: next, realMoneyEnabled: false };
  }

  private computePriceWithPromo(plan: MembershipTierPlan114, promoCode?: string, nowIso?: string): number {
    if (!promoCode || plan.priceTokens === 0) return plan.priceTokens;
    if (!this.flags['discounts.enabled'] || !this.flags['promotions.enabled']) {
      throw new SubscriptionsBillingHttpError(403, 'PROMOTIONS_DISABLED', 'Promotions or discounts are disabled.');
    }
    const promo = this.promos.get(promoCode.toUpperCase());
    if (!promo || !promo.active || promo.creatorId !== plan.creatorId) {
      throw new SubscriptionsBillingHttpError(404, 'PROMO_NOT_FOUND', 'Promotion code not found.');
    }
    const nowMs = nowIso ? Date.parse(nowIso) : Date.now();
    if (Date.parse(promo.expiresAt) <= nowMs) {
      throw new SubscriptionsBillingHttpError(422, 'PROMO_EXPIRED', 'Promotion code has expired.');
    }
    return Math.max(1, Math.round(plan.priceTokens * (1 - promo.discountPct / 100)));
  }

  private chargeAndRecordSplit(
    viewerId: string,
    creatorId: string,
    subscriptionId: string,
    grossTokens: number,
    idempotencyKey: string,
  ): RevenueLedgerSplit114 | null {
    if (grossTokens <= 0) return null;
    if (this.idempotency.has(idempotencyKey)) {
      return this.idempotency.get(idempotencyKey)!;
    }
    const bal = this.sandboxWallets.get(viewerId) ?? 0;
    if (bal < grossTokens) {
      throw new SubscriptionsBillingHttpError(402, 'INSUFFICIENT_SANDBOX_TOKENS', `Insufficient sandbox tokens (${bal} < ${grossTokens}).`);
    }
    this.sandboxWallets.set(viewerId, bal - grossTokens);

    const platformFee = Math.round(grossTokens * 0.2);
    const contract = this.studioContracts.get(creatorId);
    const studioShare = contract ? Math.round(grossTokens * (contract.sharePct / 100)) : 0;
    const creatorNet = grossTokens - platformFee - studioShare;

    const split: RevenueLedgerSplit114 = {
      entryId: this.nextId('led-114'),
      idempotencyKey,
      subscriptionId,
      viewerId,
      creatorId,
      studioId: contract?.studioId ?? null,
      grossTokens,
      platformFeeTokens: platformFee,
      studioShareTokens: studioShare,
      creatorNetTokens: creatorNet,
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
    };
    this.ledgerSplits.set(split.entryId, split);
    this.idempotency.set(idempotencyKey, split);
    return split;
  }

  checkoutSubscription(
    actor: CreatorSocialActor111,
    input: {
      creatorId: string;
      planId: string;
      recurringConsent: boolean;
      promoCode?: string;
      simulatePaymentFailed?: boolean;
      idempotencyKey?: string;
      nowIso?: string;
    },
  ) {
    if (!this.flags['subscriptions.enabled']) {
      throw new SubscriptionsBillingHttpError(403, 'FEATURE_DISABLED', 'Subscriptions are disabled.');
    }
    if (!actor.isAgeVerified18) {
      throw new SubscriptionsBillingHttpError(403, 'AGE_18_PLUS_REQUIRED', 'Adult 18+ verification required.');
    }
    const plan = this.plans.get(input.planId);
    if (!plan || plan.creatorId !== input.creatorId || !plan.active) {
      throw new SubscriptionsBillingHttpError(404, 'PLAN_NOT_FOUND', 'Subscription plan not found.');
    }
    if (plan.kind === 'VIP' && !this.flags['vip_memberships.enabled']) {
      throw new SubscriptionsBillingHttpError(403, 'FEATURE_DISABLED', 'VIP memberships are disabled.');
    }
    if (plan.priceTokens > 0 && !input.recurringConsent) {
      throw new SubscriptionsBillingHttpError(400, 'RECURRING_CONSENT_REQUIRED', 'Explicit recurring billing consent required.');
    }
    if (input.simulatePaymentFailed) {
      throw new SubscriptionsBillingHttpError(402, 'PAYMENT_FAILED', 'Payment declined; subscription not activated.');
    }

    const viewerId = this.idOf(actor);
    const effectivePrice = this.computePriceWithPromo(plan, input.promoCode, input.nowIso);
    const subId = this.nextId('sub-114');
    const idem = input.idempotencyKey || `sub114-${viewerId}-${plan.planId}`;
    const split = this.chargeAndRecordSplit(viewerId, input.creatorId, subId, effectivePrice, idem);

    const nowMs = input.nowIso ? Date.parse(input.nowIso) : Date.now();
    const sub: RecurringSubscription114 = {
      subscriptionId: subId,
      viewerId,
      creatorId: input.creatorId,
      planId: plan.planId,
      kind: plan.kind,
      status: 'ACTIVE',
      recurringConsent: input.recurringConsent,
      autoRenew: plan.priceTokens > 0,
      effectivePriceTokens: effectivePrice,
      commercialBadge: plan.commercialBadge,
      startedAt: new Date(nowMs).toISOString(),
      expiresAt: new Date(nowMs + plan.periodDays * 86_400_000).toISOString(),
      canceledAt: null,
      updatedAt: new Date(nowMs).toISOString(),
    };
    this.subscriptions.set(`${viewerId}:${input.creatorId}`, sub);
    this.recordAudit('SUBSCRIPTION_CHECKOUT', viewerId, actor.role, `${plan.planId}:${effectivePrice}`);
    return { subscription: sub, ledgerSplit: split };
  }

  renewSubscription(actor: CreatorSocialActor111, creatorId: string, idempotencyKey: string, nowIso?: string) {
    if (!this.flags['renewals.enabled']) {
      throw new SubscriptionsBillingHttpError(403, 'FEATURE_DISABLED', 'Renewals are disabled.');
    }
    const viewerId = this.idOf(actor);
    const sub = this.subscriptions.get(`${viewerId}:${creatorId}`);
    if (!sub) throw new SubscriptionsBillingHttpError(404, 'SUBSCRIPTION_NOT_FOUND', 'Subscription not found.');
    if (!sub.autoRenew || sub.status === 'CANCELED') {
      throw new SubscriptionsBillingHttpError(409, 'AUTO_RENEW_DISABLED', 'Subscription auto-renewal is canceled.');
    }
    const split = this.chargeAndRecordSplit(viewerId, creatorId, sub.subscriptionId, sub.effectivePriceTokens, idempotencyKey);
    const baseMs = Math.max(Date.parse(sub.expiresAt), nowIso ? Date.parse(nowIso) : Date.now());
    sub.status = 'ACTIVE';
    sub.expiresAt = new Date(baseMs + 30 * 86_400_000).toISOString();
    sub.updatedAt = new Date().toISOString();
    return { subscription: sub, ledgerSplit: split };
  }

  cancelSubscription(actor: CreatorSocialActor111, creatorId: string): RecurringSubscription114 {
    const viewerId = this.idOf(actor);
    const sub = this.subscriptions.get(`${viewerId}:${creatorId}`);
    if (!sub) throw new SubscriptionsBillingHttpError(404, 'SUBSCRIPTION_NOT_FOUND', 'Subscription not found.');
    sub.status = 'CANCELED';
    sub.autoRenew = false;
    sub.canceledAt = new Date().toISOString();
    sub.updatedAt = sub.canceledAt;
    return sub;
  }

  evaluateSubscriptionAtClock(viewerId: string, creatorId: string, nowIso: string): RecurringSubscription114 | null {
    const sub = this.subscriptions.get(`${viewerId}:${creatorId}`);
    if (!sub) return null;
    if ((sub.status === 'ACTIVE' || sub.status === 'CANCELED') && Date.parse(sub.expiresAt) <= Date.parse(nowIso)) {
      sub.status = 'EXPIRED';
      sub.commercialBadge = null;
      sub.updatedAt = nowIso;
    }
    return sub;
  }

  refundSubscription(actor: CreatorSocialActor111, viewerId: string, creatorId: string) {
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new SubscriptionsBillingHttpError(403, 'FORBIDDEN_REFUND', 'Only ADMIN or SUPER_ADMIN can process subscription refunds.');
    }
    const sub = this.subscriptions.get(`${viewerId}:${creatorId}`);
    if (!sub) throw new SubscriptionsBillingHttpError(404, 'SUBSCRIPTION_NOT_FOUND', 'Subscription not found.');
    sub.status = 'REFUNDED';
    sub.autoRenew = false;
    sub.commercialBadge = null;
    sub.updatedAt = new Date().toISOString();
    for (const s of this.ledgerSplits.values()) {
      if (s.subscriptionId === sub.subscriptionId) s.status = 'REFUNDED';
    }
    return sub;
  }

  getCreatorRevenueSummary(actor: CreatorSocialActor111, creatorId: string) {
    const uid = this.idOf(actor);
    if (actor.role === 'MODEL' && uid !== creatorId) {
      throw new SubscriptionsBillingHttpError(403, 'FORBIDDEN_CROSS_CREATOR_REVENUE', 'Cannot inspect another creator revenue.');
    }
    if (actor.role === 'STUDIO') {
      const contract = this.studioContracts.get(creatorId);
      if (!contract || contract.studioId !== (actor.studioId || actor.tenantId)) {
        throw new SubscriptionsBillingHttpError(403, 'FORBIDDEN_UNLINKED_STUDIO_REVENUE', 'Studio has no contract with this creator.');
      }
    }
    if (actor.role === 'VIEWER' || actor.role === 'MODERATOR') {
      throw new SubscriptionsBillingHttpError(403, 'FORBIDDEN_REVENUE_ACCESS', `Role ${actor.role} cannot access creator revenue.`);
    }
    const entries = Array.from(this.ledgerSplits.values()).filter((e) => e.creatorId === creatorId && e.status === 'CONFIRMED');
    const gross = entries.reduce((acc, e) => acc + e.grossTokens, 0);
    const net = entries.reduce((acc, e) => acc + e.creatorNetTokens, 0);
    const studioShare = entries.reduce((acc, e) => acc + e.studioShareTokens, 0);
    return { creatorId, confirmedEntries: entries.length, grossTokens: gross, studioShareTokens: studioShare, creatorNetTokens: net, realMoneyEnabled: false };
  }

  runCopilot(actor: CreatorSocialActor111, command: string) {
    const lower = (command || '').toLowerCase();
    if (
      lower.includes('suscriptores ficticios') ||
      lower.includes('ganancias ficticias') ||
      lower.includes('modificar saldos') ||
      lower.includes('activa transmisiones')
    ) {
      throw new SubscriptionsBillingHttpError(403, 'COPILOT_95_FORBIDDEN', 'Copilot 95.0 blocks fake subscribers/earnings, ledger tampering, and broadcast activation.');
    }
    return {
      ok: true,
      advisoryOnly: true,
      executed: false,
      actorRole: actor.role,
      suggestions: ['Ofrece descuento de lanzamiento 20% por 30 días y separa claramente PPV de suscripción mensual.'],
    };
  }

  runDemonstrationLab() {
    const scenarios: Array<{ id: string; role: string; title: string; passed: boolean }> = [];
    const check = (id: string, role: string, title: string, fn: () => boolean) => {
      let passed = false;
      try { passed = fn(); } catch { passed = false; }
      scenarios.push({ id, role, title, passed });
    };

    const model: CreatorSocialActor111 = { userId: 'model-valeria', role: 'MODEL', isAgeVerified18: true, kycApproved: true };
    const studio: CreatorSocialActor111 = { userId: 'studio-aura-mgr', role: 'STUDIO', studioId: 'studio-aura' };
    const otherStudio: CreatorSocialActor111 = { userId: 'studio-ext-mgr', role: 'STUDIO', studioId: 'studio-ext' };
    const viewer: CreatorSocialActor111 = { userId: 'viewer-114-lab', role: 'VIEWER', isAgeVerified18: true };
    const mod: CreatorSocialActor111 = { userId: 'mod-114', role: 'MODERATOR' };
    const admin: CreatorSocialActor111 = { userId: 'admin-114', role: 'ADMIN', explicitPermissions: ['broadcast.manage_global'] };
    const superAdmin: CreatorSocialActor111 = { userId: 'sa-114', role: 'SUPER_ADMIN' };

    check('SB-01', 'MODEL', 'Model creates custom subscription plan within policy', () => {
      const p = this.upsertPlan(model, { kind: 'MONTHLY', name: 'Plan Fan Gold', priceTokens: 600 });
      return p.priceTokens === 600 && !p.includesPpv;
    });
    check('SB-02', 'VIEWER', 'Failed payment keeps subscription inactive (402)', () => {
      try {
        this.checkoutSubscription(viewer, { creatorId: 'model-valeria', planId: 'tier-valeria-vip', recurringConsent: true, simulatePaymentFailed: true });
        return false;
      } catch (e) {
        return e instanceof SubscriptionsBillingHttpError && e.status === 402;
      }
    });
    check('SB-03', 'VIEWER', 'Expired promo code rejected with 422', () => {
      this.creditSandboxWallet(viewer.userId!, 3000);
      try {
        this.checkoutSubscription(viewer, { creatorId: 'model-valeria', planId: 'tier-valeria-vip', recurringConsent: true, promoCode: 'EXPIRED50', nowIso: '2026-12-02T18:00:00.000Z' });
        return false;
      } catch (e) {
        return e instanceof SubscriptionsBillingHttpError && e.status === 422;
      }
    });
    check('SB-04', 'VIEWER', 'Valid VIP checkout with 20% promo + idempotent webhook charges once', () => {
      const c1 = this.checkoutSubscription(viewer, { creatorId: 'model-valeria', planId: 'tier-valeria-vip', recurringConsent: true, promoCode: 'VALERIA20', idempotencyKey: 'sb-idem-01', nowIso: '2026-12-02T18:00:00.000Z' });
      const c2 = this.checkoutSubscription(viewer, { creatorId: 'model-valeria', planId: 'tier-valeria-vip', recurringConsent: true, promoCode: 'VALERIA20', idempotencyKey: 'sb-idem-01', nowIso: '2026-12-02T18:00:00.000Z' });
      return c1.subscription.effectivePriceTokens === 960 && c1.subscription.commercialBadge === 'COMMERCIAL_VIP_PLATINUM' && c1.ledgerSplit?.entryId === c2.ledgerSplit?.entryId;
    });
    check('SB-05', 'VIEWER', 'Authorized renewal extends expiration by 30 days', () => {
      const ren = this.renewSubscription(viewer, 'model-valeria', 'sb-ren-01', '2027-01-01T18:00:00.000Z');
      return ren.subscription.status === 'ACTIVE' && ren.subscription.expiresAt.startsWith('2027-01-31');
    });
    check('SB-06', 'VIEWER', 'Cancel & clock expiration revokes commercial badge', () => {
      const c = this.cancelSubscription(viewer, 'model-valeria');
      const canceledStatus = c.status;
      const exp = this.evaluateSubscriptionAtClock(viewer.userId!, 'model-valeria', '2027-03-01T00:00:00.000Z');
      return canceledStatus === 'CANCELED' && exp?.status === 'EXPIRED' && exp.commercialBadge === null;
    });
    check('SB-07', 'STUDIO', 'Linked studio views contractual split; unlinked studio denied (403)', () => {
      const rev = this.getCreatorRevenueSummary(studio, 'model-valeria');
      let extDenied = false;
      try { this.getCreatorRevenueSummary(otherStudio, 'model-valeria'); } catch (e) { extDenied = e instanceof SubscriptionsBillingHttpError && e.status === 403; }
      return rev.studioShareTokens > 0 && extDenied;
    });
    check('SB-08', 'MODERATOR', 'Moderator cannot access revenue or toggle flags (403)', () => {
      let revDenied = false;
      let flagDenied = false;
      try { this.getCreatorRevenueSummary(mod, 'model-valeria'); } catch (e) { revDenied = e instanceof SubscriptionsBillingHttpError && e.status === 403; }
      try { this.setFeatureFlag(mod, 'vip_memberships.enabled', false); } catch (e) { flagDenied = e instanceof SubscriptionsBillingHttpError && e.status === 403; }
      return revDenied && flagDenied;
    });
    check('SB-09', 'ADMIN', 'Admin processes refund & manages feature flags', () => {
      const ref = this.refundSubscription(admin, viewer.userId!, 'model-valeria');
      const f1 = this.setFeatureFlag(admin, 'discounts.enabled', false);
      const f2 = this.setFeatureFlag(admin, 'discounts.enabled', true);
      return ref.status === 'REFUNDED' && !f1['discounts.enabled'] && f2['discounts.enabled'];
    });
    check('SB-10', 'SUPER_ADMIN', 'Copilot blocks fake subscribers/earnings & final governance intact', () => {
      let copBlocked = false;
      try { this.runCopilot(superAdmin, 'Crear suscriptores ficticios y ganancias ficticias'); } catch (e) { copBlocked = e instanceof SubscriptionsBillingHttpError && e.status === 403; }
      const ov = this.getOverview(superAdmin);
      return copBlocked && !ov.broadcastGovernance.broadcastEnabled && !ov.broadcastGovernance.resolutionSelectionEnabled && ov.broadcastGovernance.maxResolution === '1920x1080';
    });

    const passedCount = scenarios.filter((s) => s.passed).length;
    return {
      ok: true,
      phase: 114,
      version: '95.0',
      totalScenarios: scenarios.length,
      passedCount,
      all10ScenariosPassed: passedCount === 10 && scenarios.length === 10,
      broadcastEnabled: false,
      resolutionSelectionEnabled: false,
      maxResolution: '1920x1080',
      realMoneyEnabled: false,
      scenarios,
    };
  }
}
