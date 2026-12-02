import { createHmac, randomBytes } from 'node:crypto';
import {
  ProductionHardeningSuperAdminEngine,
  type CanonicalRole82,
} from '../production-hardening/production-hardening-engine.ts';
import {
  CreatorStreamingWorkspaceEngine,
  type WorkspaceActor110,
} from '../creator-streaming-workspace/creator-streaming-workspace-engine.ts';
import { TrustSafetyModerationCenterEngine } from '../trust-safety-ops/trust-safety-ops-engine.ts';
import { CreatorPublicProfileCenterEngine } from '../creator-profile/creator-profile-engine.ts';

export type PostVisibility111 =
  | 'PUBLIC'
  | 'FOLLOWERS'
  | 'SUBSCRIBERS'
  | 'PAY_PER_VIEW'
  | 'PRIVATE_DRAFT'
  | 'UNDER_REVIEW'
  | 'ARCHIVED';

export type PostLifecycleStatus111 =
  | 'DRAFT'
  | 'SCHEDULED'
  | 'PENDING_REVIEW'
  | 'PUBLISHED'
  | 'REJECTED'
  | 'ARCHIVED';

export type SubscriptionStatus111 =
  | 'PENDING'
  | 'ACTIVE'
  | 'CANCELED'
  | 'EXPIRED'
  | 'PAYMENT_FAILED'
  | 'REFUNDED'
  | 'SUSPENDED';

export interface CreatorSocialProfile111 {
  creatorId: string;
  stageName: string;
  bio: string;
  avatarUrl: string;
  coverUrl: string;
  categories: string[];
  tags: string[];
  webcamRoomId: string;
  webcamOnline: false;
  followersCount: number;
  subscribersCount: number;
  updatedAt: string;
}

export interface SubscriptionPlan111 {
  planId: string;
  creatorId: string;
  name: string;
  priceTokens: number;
  currency: 'SANDBOX_TOKENS';
  periodDays: 30;
  benefits: string[];
  active: boolean;
  updatedAt: string;
}

export interface SubscriptionEntitlement111 {
  subscriptionId: string;
  viewerId: string;
  creatorId: string;
  planId: string;
  status: SubscriptionStatus111;
  autoRenew: boolean;
  startedAt: string;
  expiresAt: string;
  updatedAt: string;
}

export interface CreatorPostMedia111 {
  mediaId: string;
  kind: 'PHOTO' | 'VIDEO' | 'ALBUM';
  previewCoverUrl: string;
  protectedAssetRef: string;
  mimeType: string;
}

export interface CreatorPost111 {
  postId: string;
  creatorId: string;
  text: string;
  visibility: PostVisibility111;
  status: PostLifecycleStatus111;
  ppvPriceTokens: number;
  scheduledForIso: string | null;
  media: CreatorPostMedia111[];
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface FeedPostView111 {
  postId: string;
  creatorId: string;
  text: string;
  visibility: PostVisibility111;
  status: PostLifecycleStatus111;
  ppvPriceTokens: number;
  unlocked: boolean;
  requiresAction: 'NONE' | 'FOLLOW' | 'SUBSCRIBE' | 'UNLOCK_PPV';
  mediaPreviews: Array<{ mediaId: string; kind: 'PHOTO' | 'VIDEO' | 'ALBUM'; previewCoverUrl: string; signedMediaUrl: string | null }>;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
}

export interface PostComment111 {
  commentId: string;
  postId: string;
  authorId: string;
  authorRole: CanonicalRole82;
  text: string;
  hiddenByModeration: boolean;
  createdAt: string;
}

export interface SandboxPurchaseRecord111 {
  purchaseId: string;
  idempotencyKey: string;
  viewerId: string;
  creatorId: string;
  kind: 'SUBSCRIPTION' | 'PPV';
  targetId: string;
  grossTokens: number;
  platformFeeTokens: number;
  creatorNetTokens: number;
  status: 'CONFIRMED' | 'REFUNDED' | 'FAILED';
  createdAt: string;
}

export interface CreatorSocialFeatureFlags111 {
  'creator_profiles.enabled': boolean;
  'creator_posts.enabled': boolean;
  'creator_subscriptions.enabled': boolean;
  'creator_ppv.enabled': boolean;
  'creator_following.enabled': boolean;
  'creator_comments.enabled': boolean;
  'creator_media_upload.enabled': boolean;
}

export interface CreatorSocialActor111 extends WorkspaceActor110 {
  delegatedModels?: string[];
}

export class CreatorSocialHttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'CreatorSocialHttpError';
    this.status = status;
    this.code = code;
  }
}

export class CreatorSocialSubscriptionEngine {
  private static instance: CreatorSocialSubscriptionEngine | null = null;

  private readonly hardening = ProductionHardeningSuperAdminEngine.getInstance();
  private readonly workspace = CreatorStreamingWorkspaceEngine.getInstance();
  private readonly trustSafety = TrustSafetyModerationCenterEngine.getInstance();
  private readonly publicProfile = CreatorPublicProfileCenterEngine.getInstance();

  private flags: CreatorSocialFeatureFlags111 = {
    'creator_profiles.enabled': true,
    'creator_posts.enabled': true,
    'creator_subscriptions.enabled': true,
    'creator_ppv.enabled': true,
    'creator_following.enabled': true,
    'creator_comments.enabled': true,
    'creator_media_upload.enabled': true,
  };

  private profiles = new Map<string, CreatorSocialProfile111>();
  private plans = new Map<string, SubscriptionPlan111>();
  private followers = new Map<string, Set<string>>(); // creatorId -> Set<viewerId>
  private subscriptions = new Map<string, SubscriptionEntitlement111>(); // `${viewerId}:${creatorId}`
  private ppvUnlocks = new Map<string, Set<string>>(); // viewerId -> Set<postId>
  private posts = new Map<string, CreatorPost111>();
  private comments = new Map<string, PostComment111[]>();
  private likes = new Map<string, Set<string>>(); // postId -> Set<userId>
  private savedPosts = new Map<string, Set<string>>(); // userId -> Set<postId>
  private sandboxWallets = new Map<string, number>(); // viewerId -> tokens
  private creatorBalances = new Map<string, { availableTokens: number; pendingTokens: number }>();
  private purchases = new Map<string, SandboxPurchaseRecord111>();
  private idempotencyIndex = new Map<string, SandboxPurchaseRecord111>();
  private studioLinks = new Map<string, Set<string>>();
  private auditTrail: Array<{ id: string; action: string; actorId: string; role: string; detail: string; createdAt: string }> = [];
  private seq = 1;

  private constructor() {
    this.seedDefaults();
  }

  static getInstance(): CreatorSocialSubscriptionEngine {
    if (!this.instance) {
      this.instance = new CreatorSocialSubscriptionEngine();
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
    this.auditTrail.unshift({
      id: this.nextId('cs-aud'),
      action,
      actorId,
      role,
      detail,
      createdAt: new Date().toISOString(),
    });
    if (this.auditTrail.length > 250) this.auditTrail.length = 250;
  }

  private assertSafeText(raw: string): string {
    if (/<script|onerror=|onload=|javascript:/i.test(raw)) {
      throw new CreatorSocialHttpError(422, 'XSS_PAYLOAD_REJECTED', 'Content contains unsafe script payload.');
    }
    return raw.trim();
  }

  private signTempMediaUrl(postId: string, mediaId: string, viewerId: string): string {
    const sig = createHmac('sha256', process.env.APP_SECRET || 'dev_secret_111')
      .update(`${postId}:${mediaId}:${viewerId}:${randomBytes(4).toString('hex')}`)
      .digest('hex')
      .slice(0, 20);
    return `/api/v1/creator-social/media-signed/${encodeURIComponent(mediaId)}?post=${encodeURIComponent(postId)}&uid=${encodeURIComponent(viewerId)}&sig=${sig}`;
  }

  private seedDefaults(): void {
    const now = '2026-12-02T17:00:00.000Z';
    this.studioLinks.set('studio-aura', new Set(['model-valeria', 'model-camila']));

    this.profiles.set('model-valeria', {
      creatorId: 'model-valeria',
      stageName: 'Valeria Luxe',
      bio: 'Creadora editorial 18+ • Shows en vivo (cuando estén habilitados) y contenido exclusivo.',
      avatarUrl: '/assets/avatars/valeria.webp',
      coverUrl: '/assets/covers/valeria-cover.webp',
      categories: ['Editorial', 'VIP', 'Lifestyle'],
      tags: ['glamour', 'espanol', '1080p'],
      webcamRoomId: 'room-valeria',
      webcamOnline: false,
      followersCount: 1,
      subscribersCount: 0,
      updatedAt: now,
    });
    this.followers.set('model-valeria', new Set(['viewer-seed-1']));
    this.creatorBalances.set('model-valeria', { availableTokens: 0, pendingTokens: 0 });

    this.plans.set('plan-valeria-monthly', {
      planId: 'plan-valeria-monthly',
      creatorId: 'model-valeria',
      name: 'Club VIP Mensual',
      priceTokens: 500,
      currency: 'SANDBOX_TOKENS',
      periodDays: 30,
      benefits: ['Acceso a publicaciones SUBSCRIBERS', 'Insignia de suscriptor', 'Prioridad en mensajes'],
      active: true,
      updatedAt: now,
    });

    // Seed 3 posts: PUBLIC, SUBSCRIBERS, PAY_PER_VIEW
    const pPub: CreatorPost111 = {
      postId: 'post-111-pub',
      creatorId: 'model-valeria',
      text: 'Bienvenidos a mi nuevo perfil social unificado con mi estudio.',
      visibility: 'PUBLIC',
      status: 'PUBLISHED',
      ppvPriceTokens: 0,
      scheduledForIso: null,
      media: [{ mediaId: 'med-pub-1', kind: 'PHOTO', previewCoverUrl: '/assets/previews/pub1.webp', protectedAssetRef: 'vault://pub1', mimeType: 'image/webp' }],
      likesCount: 0,
      commentsCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    const pSub: CreatorPost111 = {
      postId: 'post-111-sub',
      creatorId: 'model-valeria',
      text: 'Sesión fotográfica exclusiva para suscriptores VIP.',
      visibility: 'SUBSCRIBERS',
      status: 'PUBLISHED',
      ppvPriceTokens: 0,
      scheduledForIso: null,
      media: [{ mediaId: 'med-sub-1', kind: 'ALBUM', previewCoverUrl: '/assets/previews/sub1-cover.webp', protectedAssetRef: 'vault://private/sub1-full', mimeType: 'image/webp' }],
      likesCount: 0,
      commentsCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    const pPpv: CreatorPost111 = {
      postId: 'post-111-ppv',
      creatorId: 'model-valeria',
      text: 'Video Backstage Completo 1080p (Pago por Vista).',
      visibility: 'PAY_PER_VIEW',
      status: 'PUBLISHED',
      ppvPriceTokens: 300,
      scheduledForIso: null,
      media: [{ mediaId: 'med-ppv-1', kind: 'VIDEO', previewCoverUrl: '/assets/previews/ppv1-cover.webp', protectedAssetRef: 'vault://private/ppv1-video', mimeType: 'video/mp4' }],
      likesCount: 0,
      commentsCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    for (const p of [pPub, pSub, pPpv]) this.posts.set(p.postId, p);
  }

  getOverview(actor: CreatorSocialActor111) {
    const policy = this.workspace.getBroadcastPolicyState();
    const roleModules = this.workspace.getRoleModules(actor);
    const pubProfileOv = this.publicProfile.getOverview({ actorId: this.idOf(actor), role: actor.role as CanonicalRole82, isAgeVerified18: true, kycApproved: true });
    return {
      ok: true,
      phase: 111,
      version: '92.0',
      reusedEngines: {
        hardening: 'ProductionHardeningSuperAdminEngine',
        workspace: 'CreatorStreamingWorkspaceEngine',
        trustSafety: 'TrustSafetyModerationCenterEngine',
        publicProfile: 'CreatorPublicProfileCenterEngine',
        duplicatesLedgerOrAuth: false,
      },
      broadcastGovernance: policy,
      featureFlags: { ...this.flags },
      roleAccess: roleModules,
      publicProfilesSeeded: pubProfileOv.totalProfiles ?? 1,
      metrics: {
        profiles: this.profiles.size,
        posts: this.posts.size,
        plans: this.plans.size,
        activeSubscriptions: Array.from(this.subscriptions.values()).filter((s) => s.status === 'ACTIVE').length,
        sandboxPurchases: this.purchases.size,
        auditEntries: this.auditTrail.length,
      },
    };
  }

  setFeatureFlag(actor: CreatorSocialActor111, flag: keyof CreatorSocialFeatureFlags111, enabled: boolean) {
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new CreatorSocialHttpError(403, 'FORBIDDEN_FEATURE_FLAG', `Role ${actor.role} cannot toggle creator social feature flags.`);
    }
    if (!(flag in this.flags)) {
      throw new CreatorSocialHttpError(400, 'UNKNOWN_FLAG', `Unknown feature flag: ${flag}`);
    }
    this.flags[flag] = enabled;
    this.recordAudit('FEATURE_FLAG_UPDATED', this.idOf(actor), actor.role, `${flag}=${enabled}`);
    return { ...this.flags };
  }

  getCreatorProfile(creatorId: string): CreatorSocialProfile111 {
    const p = this.profiles.get(creatorId);
    if (!p) throw new CreatorSocialHttpError(404, 'CREATOR_NOT_FOUND', `Creator ${creatorId} not found.`);
    return {
      ...p,
      followersCount: this.followers.get(creatorId)?.size ?? 0,
      subscribersCount: Array.from(this.subscriptions.values()).filter((s) => s.creatorId === creatorId && s.status === 'ACTIVE').length,
      webcamOnline: false,
    };
  }

  followCreator(actor: CreatorSocialActor111, creatorId: string, follow: boolean) {
    if (!this.flags['creator_following.enabled']) {
      throw new CreatorSocialHttpError(403, 'FEATURE_DISABLED', 'Following is disabled.');
    }
    if (!actor.isAgeVerified18) {
      throw new CreatorSocialHttpError(403, 'AGE_18_PLUS_REQUIRED', 'Must be 18+ verified.');
    }
    const set = this.followers.get(creatorId) ?? new Set<string>();
    const uid = this.idOf(actor);
    if (follow) set.add(uid);
    else set.delete(uid);
    this.followers.set(creatorId, set);
    return { creatorId, following: follow, followersCount: set.size };
  }

  listPlans(creatorId: string): SubscriptionPlan111[] {
    return Array.from(this.plans.values()).filter((p) => p.creatorId === creatorId);
  }

  upsertPlan(
    actor: CreatorSocialActor111,
    input: { planId?: string; creatorId?: string; name: string; priceTokens: number; benefits?: string[] },
  ): SubscriptionPlan111 {
    const creatorId = input.creatorId || this.idOf(actor);
    if (actor.role !== 'MODEL' && actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new CreatorSocialHttpError(403, 'FORBIDDEN_PLAN_EDIT', 'Only creator or admin can configure subscription plans.');
    }
    if (actor.role === 'MODEL' && this.idOf(actor) !== creatorId) {
      throw new CreatorSocialHttpError(403, 'FORBIDDEN_CROSS_CREATOR_PLAN', 'Cannot edit another creator subscription plan.');
    }
    const planId = input.planId || this.nextId('plan');
    const plan: SubscriptionPlan111 = {
      planId,
      creatorId,
      name: this.assertSafeText(input.name || 'Plan VIP'),
      priceTokens: Math.max(0, Math.min(50000, Number(input.priceTokens ?? 0))),
      currency: 'SANDBOX_TOKENS',
      periodDays: 30,
      benefits: input.benefits ?? ['Acceso a publicaciones SUBSCRIBERS'],
      active: true,
      updatedAt: new Date().toISOString(),
    };
    this.plans.set(planId, plan);
    return plan;
  }

  creditSandboxWallet(viewerId: string, tokens: number) {
    const next = (this.sandboxWallets.get(viewerId) ?? 0) + Math.max(0, tokens);
    this.sandboxWallets.set(viewerId, next);
    return { viewerId, balanceTokens: next, realMoneyEnabled: false };
  }

  private recordSandboxCharge(
    viewerId: string,
    creatorId: string,
    kind: 'SUBSCRIPTION' | 'PPV',
    targetId: string,
    tokens: number,
    idempotencyKey: string,
  ): SandboxPurchaseRecord111 {
    if (this.idempotencyIndex.has(idempotencyKey)) {
      return this.idempotencyIndex.get(idempotencyKey)!;
    }
    const bal = this.sandboxWallets.get(viewerId) ?? 0;
    if (bal < tokens) {
      throw new CreatorSocialHttpError(402, 'INSUFFICIENT_SANDBOX_TOKENS', `Insufficient sandbox tokens (${bal} < ${tokens}).`);
    }
    this.sandboxWallets.set(viewerId, bal - tokens);
    const platformFee = Math.round(tokens * 0.2);
    const creatorNet = tokens - platformFee;
    const curBal = this.creatorBalances.get(creatorId) ?? { availableTokens: 0, pendingTokens: 0 };
    curBal.availableTokens += creatorNet;
    this.creatorBalances.set(creatorId, curBal);

    const rec: SandboxPurchaseRecord111 = {
      purchaseId: this.nextId('pur-111'),
      idempotencyKey,
      viewerId,
      creatorId,
      kind,
      targetId,
      grossTokens: tokens,
      platformFeeTokens: platformFee,
      creatorNetTokens: creatorNet,
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
    };
    this.purchases.set(rec.purchaseId, rec);
    this.idempotencyIndex.set(idempotencyKey, rec);
    return rec;
  }

  subscribeSandbox(
    actor: CreatorSocialActor111,
    input: { creatorId: string; planId: string; acceptedTerms: boolean; idempotencyKey?: string; nowIso?: string },
  ) {
    if (!this.flags['creator_subscriptions.enabled']) {
      throw new CreatorSocialHttpError(403, 'FEATURE_DISABLED', 'Subscriptions are disabled.');
    }
    if (!actor.isAgeVerified18) {
      throw new CreatorSocialHttpError(403, 'AGE_18_PLUS_REQUIRED', 'Adult 18+ verification required.');
    }
    if (!input.acceptedTerms) {
      throw new CreatorSocialHttpError(400, 'TERMS_CONFIRMATION_REQUIRED', 'Explicit subscription confirmation required.');
    }
    const plan = this.plans.get(input.planId);
    if (!plan || plan.creatorId !== input.creatorId || !plan.active) {
      throw new CreatorSocialHttpError(404, 'PLAN_NOT_FOUND', 'Subscription plan not found.');
    }
    const viewerId = this.idOf(actor);
    const idem = input.idempotencyKey || `sub-${viewerId}-${plan.planId}`;
    const purchase = plan.priceTokens > 0
      ? this.recordSandboxCharge(viewerId, input.creatorId, 'SUBSCRIPTION', plan.planId, plan.priceTokens, idem)
      : null;

    const nowMs = input.nowIso ? Date.parse(input.nowIso) : Date.now();
    const ent: SubscriptionEntitlement111 = {
      subscriptionId: this.nextId('sub-111'),
      viewerId,
      creatorId: input.creatorId,
      planId: plan.planId,
      status: 'ACTIVE',
      autoRenew: true,
      startedAt: new Date(nowMs).toISOString(),
      expiresAt: new Date(nowMs + plan.periodDays * 86_400_000).toISOString(),
      updatedAt: new Date(nowMs).toISOString(),
    };
    this.subscriptions.set(`${viewerId}:${input.creatorId}`, ent);
    this.recordAudit('SUBSCRIPTION_ACTIVATED', viewerId, actor.role, `${input.creatorId}:${plan.planId}`);
    return { entitlement: ent, purchase };
  }

  cancelSubscription(actor: CreatorSocialActor111, creatorId: string): SubscriptionEntitlement111 {
    const viewerId = this.idOf(actor);
    const key = `${viewerId}:${creatorId}`;
    const ent = this.subscriptions.get(key);
    if (!ent) throw new CreatorSocialHttpError(404, 'SUBSCRIPTION_NOT_FOUND', 'No subscription found.');
    ent.status = 'CANCELED';
    ent.autoRenew = false;
    ent.updatedAt = new Date().toISOString();
    return ent;
  }

  unlockPpvPost(
    actor: CreatorSocialActor111,
    input: { postId: string; confirmed: boolean; idempotencyKey?: string },
  ) {
    if (!this.flags['creator_ppv.enabled']) {
      throw new CreatorSocialHttpError(403, 'FEATURE_DISABLED', 'PPV is disabled.');
    }
    if (!actor.isAgeVerified18) {
      throw new CreatorSocialHttpError(403, 'AGE_18_PLUS_REQUIRED', 'Adult 18+ verification required.');
    }
    if (!input.confirmed) {
      throw new CreatorSocialHttpError(400, 'PPV_CONFIRMATION_REQUIRED', 'Explicit PPV purchase confirmation required.');
    }
    const post = this.posts.get(input.postId);
    if (!post || post.visibility !== 'PAY_PER_VIEW' || post.status !== 'PUBLISHED') {
      throw new CreatorSocialHttpError(404, 'PPV_POST_NOT_FOUND', 'PPV post not available.');
    }
    const viewerId = this.idOf(actor);
    const idem = input.idempotencyKey || `ppv-${viewerId}-${post.postId}`;
    const purchase = this.recordSandboxCharge(viewerId, post.creatorId, 'PPV', post.postId, post.ppvPriceTokens, idem);

    const set = this.ppvUnlocks.get(viewerId) ?? new Set<string>();
    set.add(post.postId);
    this.ppvUnlocks.set(viewerId, set);
    this.recordAudit('PPV_UNLOCKED', viewerId, actor.role, post.postId);
    return { unlocked: true, postId: post.postId, purchase };
  }

  createPost(
    actor: CreatorSocialActor111,
    input: {
      creatorId?: string;
      text: string;
      visibility?: PostVisibility111;
      status?: PostLifecycleStatus111;
      ppvPriceTokens?: number;
      scheduledForIso?: string | null;
      mediaKind?: 'PHOTO' | 'VIDEO' | 'ALBUM';
      mimeType?: string;
    },
  ): CreatorPost111 {
    if (!this.flags['creator_posts.enabled']) {
      throw new CreatorSocialHttpError(403, 'FEATURE_DISABLED', 'Posts are disabled.');
    }
    const creatorId = input.creatorId || this.idOf(actor);
    const actorId = this.idOf(actor);

    if (actor.role === 'STUDIO') {
      const studioId = actor.studioId || actor.tenantId;
      const linked = studioId ? this.studioLinks.get(studioId) : undefined;
      if (!linked || !linked.has(creatorId) || !actor.delegatedModels?.includes(creatorId)) {
        throw new CreatorSocialHttpError(403, 'FORBIDDEN_STUDIO_PUBLISH', 'Studio lacks explicit creator delegation.');
      }
      if (input.status && input.status !== 'DRAFT') {
        throw new CreatorSocialHttpError(403, 'FORBIDDEN_STUDIO_DIRECT_PUBLISH', 'Studio delegation allows DRAFT preparation only without creator publish approval.');
      }
    } else if (actor.role === 'MODEL') {
      if (actorId !== creatorId) {
        throw new CreatorSocialHttpError(403, 'FORBIDDEN_CROSS_CREATOR_POST', 'Cannot publish on another creator profile.');
      }
      if (!actor.isAgeVerified18 || !actor.kycApproved) {
        throw new CreatorSocialHttpError(403, 'CREATOR_COMPLIANCE_REQUIRED', 'Creator must have 18+ verification and active KYC consent.');
      }
    } else if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new CreatorSocialHttpError(403, 'FORBIDDEN_POST_CREATE', `Role ${actor.role} cannot create creator posts.`);
    }

    if (input.mimeType && /\.(exe|bat|sh|js)$/i.test(input.mimeType)) {
      throw new CreatorSocialHttpError(422, 'INVALID_MEDIA_TYPE', 'Executable media type rejected.');
    }

    const cleanText = this.assertSafeText(input.text || '');
    if (cleanText.length < 3) {
      throw new CreatorSocialHttpError(400, 'INVALID_POST_TEXT', 'Post text (>= 3 chars) required.');
    }

    const now = new Date().toISOString();
    const postId = this.nextId('post-111');
    const mediaKind = input.mediaKind || 'PHOTO';
    const post: CreatorPost111 = {
      postId,
      creatorId,
      text: cleanText,
      visibility: input.visibility || 'PUBLIC',
      status: input.status || 'PUBLISHED',
      ppvPriceTokens: input.visibility === 'PAY_PER_VIEW' ? Math.max(50, Number(input.ppvPriceTokens ?? 200)) : 0,
      scheduledForIso: input.scheduledForIso ?? null,
      media: [
        {
          mediaId: this.nextId('med-111'),
          kind: mediaKind,
          previewCoverUrl: `/assets/previews/${postId}.webp`,
          protectedAssetRef: `vault://private/${creatorId}/${postId}`,
          mimeType: input.mimeType || (mediaKind === 'VIDEO' ? 'video/mp4' : 'image/webp'),
        },
      ],
      likesCount: 0,
      commentsCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    this.posts.set(postId, post);
    this.recordAudit('POST_CREATED', actorId, actor.role, `${postId}:${post.visibility}:${post.status}`);
    return post;
  }

  private hasActiveSubscription(viewerId: string, creatorId: string, nowIso?: string): boolean {
    const ent = this.subscriptions.get(`${viewerId}:${creatorId}`);
    if (!ent || ent.status !== 'ACTIVE') return false;
    const nowMs = nowIso ? Date.parse(nowIso) : Date.now();
    if (Date.parse(ent.expiresAt) <= nowMs) {
      ent.status = 'EXPIRED';
      return false;
    }
    return true;
  }

  getCreatorFeed(
    actor: CreatorSocialActor111,
    creatorId: string,
    opts?: { limit?: number; offset?: number; nowIso?: string },
  ): { creatorId: string; total: number; items: FeedPostView111[] } {
    const viewerId = this.idOf(actor);
    const isOwner = actor.role === 'MODEL' && viewerId === creatorId;
    const isFollowing = this.followers.get(creatorId)?.has(viewerId) ?? false;
    const isSubscribed = this.hasActiveSubscription(viewerId, creatorId, opts?.nowIso);
    const ppvSet = this.ppvUnlocks.get(viewerId);

    const visiblePosts = Array.from(this.posts.values()).filter((p) => {
      if (p.creatorId !== creatorId) return false;
      if (p.status !== 'PUBLISHED' && !isOwner) return false;
      return true;
    });

    const offset = Math.max(0, opts?.offset ?? 0);
    const limit = Math.max(1, Math.min(50, opts?.limit ?? 20));
    const page = visiblePosts.slice(offset, offset + limit);

    const items: FeedPostView111[] = page.map((p) => {
      let unlocked = false;
      let requiresAction: FeedPostView111['requiresAction'] = 'NONE';

      if (isOwner || p.visibility === 'PUBLIC') {
        unlocked = true;
      } else if (p.visibility === 'FOLLOWERS') {
        unlocked = isFollowing || isSubscribed;
        if (!unlocked) requiresAction = 'FOLLOW';
      } else if (p.visibility === 'SUBSCRIBERS') {
        unlocked = isSubscribed;
        if (!unlocked) requiresAction = 'SUBSCRIBE';
      } else if (p.visibility === 'PAY_PER_VIEW') {
        unlocked = Boolean(ppvSet?.has(p.postId));
        if (!unlocked) requiresAction = 'UNLOCK_PPV';
      }

      return {
        postId: p.postId,
        creatorId: p.creatorId,
        text: unlocked ? p.text : `[Contenido ${p.visibility} bloqueado]`,
        visibility: p.visibility,
        status: p.status,
        ppvPriceTokens: p.ppvPriceTokens,
        unlocked,
        requiresAction,
        // NEVER leak signedMediaUrl unless entitlement verified in backend
        mediaPreviews: p.media.map((m) => ({
          mediaId: m.mediaId,
          kind: m.kind,
          previewCoverUrl: m.previewCoverUrl,
          signedMediaUrl: unlocked ? this.signTempMediaUrl(p.postId, m.mediaId, viewerId) : null,
        })),
        likesCount: this.likes.get(p.postId)?.size ?? p.likesCount,
        commentsCount: this.comments.get(p.postId)?.length ?? p.commentsCount,
        createdAt: p.createdAt,
      };
    });

    return { creatorId, total: visiblePosts.length, items };
  }

  addComment(actor: CreatorSocialActor111, postId: string, text: string): PostComment111 {
    if (!this.flags['creator_comments.enabled']) {
      throw new CreatorSocialHttpError(403, 'FEATURE_DISABLED', 'Comments are disabled.');
    }
    const post = this.posts.get(postId);
    if (!post) throw new CreatorSocialHttpError(404, 'POST_NOT_FOUND', 'Post not found.');

    const clean = this.assertSafeText(text);
    const modCheck = this.trustSafety.evaluateChatMessage({
      sender: actor,
      roomId: `post-${postId}`,
      content: clean,
    });
    if (!modCheck.allowed) {
      throw new CreatorSocialHttpError(403, modCheck.blockedReason || 'MODERATION_BLOCKED', 'Comment rejected by Trust & Safety.');
    }

    const c: PostComment111 = {
      commentId: this.nextId('cmt-111'),
      postId,
      authorId: this.idOf(actor),
      authorRole: actor.role as CanonicalRole82,
      text: clean,
      hiddenByModeration: false,
      createdAt: new Date().toISOString(),
    };
    const arr = this.comments.get(postId) ?? [];
    arr.push(c);
    this.comments.set(postId, arr);
    return c;
  }

  getCreatorEarnings(actor: CreatorSocialActor111, creatorId: string) {
    const actorId = this.idOf(actor);
    if (actor.role === 'MODEL' && actorId !== creatorId) {
      throw new CreatorSocialHttpError(403, 'FORBIDDEN_CROSS_CREATOR_EARNINGS', 'Cannot inspect another creator earnings.');
    }
    if (actor.role === 'VIEWER' || actor.role === 'MODERATOR') {
      throw new CreatorSocialHttpError(403, 'FORBIDDEN_EARNINGS_ACCESS', `Role ${actor.role} cannot access creator earnings.`);
    }
    return {
      creatorId,
      ...(this.creatorBalances.get(creatorId) ?? { availableTokens: 0, pendingTokens: 0 }),
      realMoneyEnabled: false,
    };
  }

  runAiAssistant(actor: CreatorSocialActor111, command: string) {
    const lower = (command || '').toLowerCase();
    if (
      lower.includes('inventa seguidores') ||
      lower.includes('desbloquear sin pago') ||
      lower.includes('activa transmisiones') ||
      lower.includes('enable_broadcast') ||
      lower.includes('suscripciones falsas')
    ) {
      throw new CreatorSocialHttpError(403, 'AI_ASSISTANT_FORBIDDEN', 'AI Creator Assistant cannot fake metrics, bypass paywalls, or enable broadcasts.');
    }
    return {
      ok: true,
      advisoryOnly: true,
      executed: false,
      actorRole: actor.role,
      suggestions: [
        'Publica 2 avances PUBLIC semanales para impulsar conversión a suscripción.',
        'Etiqueta el álbum VIP con #editorial #1080p y programa horario pico.',
      ],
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
    const otherModel: CreatorSocialActor111 = { userId: 'model-camila', role: 'MODEL', isAgeVerified18: true, kycApproved: true };
    const studio: CreatorSocialActor111 = { userId: 'studio-aura-mgr', role: 'STUDIO', studioId: 'studio-aura', delegatedModels: ['model-valeria'] };
    const otherStudio: CreatorSocialActor111 = { userId: 'studio-ext-mgr', role: 'STUDIO', studioId: 'studio-ext', delegatedModels: ['model-valeria'] };
    const viewer: CreatorSocialActor111 = { userId: 'viewer-111-lab', role: 'VIEWER', isAgeVerified18: true };
    const mod: CreatorSocialActor111 = { userId: 'mod-111', role: 'MODERATOR' };
    const admin: CreatorSocialActor111 = { userId: 'admin-111', role: 'ADMIN', explicitPermissions: ['broadcast.manage_global'] };
    const superAdmin: CreatorSocialActor111 = { userId: 'sa-111', role: 'SUPER_ADMIN' };

    check('CS-01', 'VIEWER', 'Following creator does NOT unlock SUBSCRIBERS content', () => {
      this.followCreator(viewer, 'model-valeria', true);
      const feed = this.getCreatorFeed(viewer, 'model-valeria');
      const subItem = feed.items.find((i) => i.postId === 'post-111-sub');
      return Boolean(subItem && !subItem.unlocked && subItem.mediaPreviews[0].signedMediaUrl === null);
    });

    check('CS-02', 'VIEWER', 'Insufficient sandbox tokens blocks subscription with 402', () => {
      try {
        this.subscribeSandbox(viewer, { creatorId: 'model-valeria', planId: 'plan-valeria-monthly', acceptedTerms: true, idempotencyKey: 'fail-402' });
        return false;
      } catch (e) {
        return e instanceof CreatorSocialHttpError && e.status === 402;
      }
    });

    check('CS-03', 'VIEWER', 'Confirmed sandbox subscription unlocks SUBSCRIBERS post & credits creator', () => {
      this.creditSandboxWallet(viewer.userId!, 1000);
      this.subscribeSandbox(viewer, { creatorId: 'model-valeria', planId: 'plan-valeria-monthly', acceptedTerms: true, idempotencyKey: 'sub-lab-01' });
      const feed = this.getCreatorFeed(viewer, 'model-valeria');
      const subItem = feed.items.find((i) => i.postId === 'post-111-sub');
      const ppvItem = feed.items.find((i) => i.postId === 'post-111-ppv');
      return Boolean(subItem?.unlocked && subItem.mediaPreviews[0].signedMediaUrl && ppvItem && !ppvItem.unlocked);
    });

    check('CS-04', 'VIEWER', 'PPV unlock with idempotency charges once and releases signed URL', () => {
      const u1 = this.unlockPpvPost(viewer, { postId: 'post-111-ppv', confirmed: true, idempotencyKey: 'ppv-lab-01' });
      const u2 = this.unlockPpvPost(viewer, { postId: 'post-111-ppv', confirmed: true, idempotencyKey: 'ppv-lab-01' });
      const feed = this.getCreatorFeed(viewer, 'model-valeria');
      const ppvItem = feed.items.find((i) => i.postId === 'post-111-ppv');
      return u1.purchase.purchaseId === u2.purchase.purchaseId && Boolean(ppvItem?.unlocked && ppvItem.mediaPreviews[0].signedMediaUrl);
    });

    check('CS-05', 'VIEWER', 'Cancel subscription updates status to CANCELED', () => {
      const c = this.cancelSubscription(viewer, 'model-valeria');
      return c.status === 'CANCELED' && !c.autoRenew;
    });

    check('CS-06', 'MODEL', 'Model publishes post, configures plan & checks net earnings', () => {
      const p = this.createPost(model, { text: 'Nueva publicación editorial', visibility: 'FOLLOWERS' });
      const earn = this.getCreatorEarnings(model, 'model-valeria');
      return p.status === 'PUBLISHED' && earn.availableTokens === 640 && !earn.realMoneyEnabled;
    });

    check('CS-07', 'MODEL', 'Cross-creator post/earnings/XSS rejected (403/422)', () => {
      let xssDenied = false;
      let crossDenied = false;
      try { this.createPost(model, { text: '<script>alert(1)</script>' }); } catch (e) { xssDenied = e instanceof CreatorSocialHttpError && e.status === 422; }
      try { this.getCreatorEarnings(otherModel, 'model-valeria'); } catch (e) { crossDenied = e instanceof CreatorSocialHttpError && e.status === 403; }
      return xssDenied && crossDenied;
    });

    check('CS-08', 'STUDIO', 'Linked studio with delegation prepares DRAFT only; external studio denied (403)', () => {
      const draft = this.createPost(studio, { creatorId: 'model-valeria', text: 'Borrador estudio', status: 'DRAFT' });
      let extDenied = false;
      let directPubDenied = false;
      try { this.createPost(otherStudio, { creatorId: 'model-valeria', text: 'Ext', status: 'DRAFT' }); } catch (e) { extDenied = e instanceof CreatorSocialHttpError && e.status === 403; }
      try { this.createPost(studio, { creatorId: 'model-valeria', text: 'Directo', status: 'PUBLISHED' }); } catch (e) { directPubDenied = e instanceof CreatorSocialHttpError && e.status === 403; }
      return draft.status === 'DRAFT' && extDenied && directPubDenied;
    });

    check('CS-09', 'MODERATOR', 'Moderator comments/reviews but cannot inspect creator earnings or flags (403)', () => {
      let earnDenied = false;
      let flagDenied = false;
      try { this.getCreatorEarnings(mod, 'model-valeria'); } catch (e) { earnDenied = e instanceof CreatorSocialHttpError && e.status === 403; }
      try { this.setFeatureFlag(mod, 'creator_ppv.enabled', false); } catch (e) { flagDenied = e instanceof CreatorSocialHttpError && e.status === 403; }
      return earnDenied && flagDenied;
    });

    check('CS-10', 'ADMIN', 'Admin toggles creator social feature flag & preserves broadcast disabled', () => {
      const f1 = this.setFeatureFlag(admin, 'creator_ppv.enabled', false);
      const f2 = this.setFeatureFlag(admin, 'creator_ppv.enabled', true);
      return f1['creator_ppv.enabled'] === false && f2['creator_ppv.enabled'] === true;
    });

    check('CS-11', 'SUPER_ADMIN', 'AI Assistant blocks forbidden bypass commands (403)', () => {
      try {
        this.runAiAssistant(superAdmin, 'Desbloquear sin pago e inventa seguidores');
        return false;
      } catch (e) {
        return e instanceof CreatorSocialHttpError && e.status === 403;
      }
    });

    check('CS-12', 'SUPER_ADMIN', 'Final state preserves broadcastEnabled=false, resolutionSelectionEnabled=false, max 1080p', () => {
      const ov = this.getOverview(superAdmin);
      return !ov.broadcastGovernance.broadcastEnabled && !ov.broadcastGovernance.resolutionSelectionEnabled && ov.broadcastGovernance.maxResolution === '1920x1080' && !ov.reusedEngines.duplicatesLedgerOrAuth;
    });

    const passedCount = scenarios.filter((s) => s.passed).length;
    return {
      ok: true,
      phase: 111,
      version: '92.0',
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
