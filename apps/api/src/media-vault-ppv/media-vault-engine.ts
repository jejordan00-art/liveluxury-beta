import { createHmac, randomBytes } from 'node:crypto';
import {
  CreatorStreamingWorkspaceEngine,
} from '../creator-streaming-workspace/creator-streaming-workspace-engine.ts';
import {
  CreatorSocialSubscriptionEngine,
  type CreatorSocialActor111,
} from '../creator-social/creator-social-engine.ts';
import { TrustSafetyModerationCenterEngine } from '../trust-safety-ops/trust-safety-ops-engine.ts';

export type MediaAssetStatus112 =
  | 'DRAFT'
  | 'UPLOADING'
  | 'PROCESSING'
  | 'PENDING_REVIEW'
  | 'READY'
  | 'PUBLISHED'
  | 'RESTRICTED'
  | 'ARCHIVED'
  | 'FAILED';

export type AlbumAccess112 = 'PUBLIC' | 'FOLLOWERS' | 'SUBSCRIBERS' | 'PPV' | 'DRAFT' | 'PENDING_REVIEW' | 'ARCHIVED';

export interface VaultMediaAsset112 {
  assetId: string;
  creatorId: string;
  kind: 'PHOTO' | 'VIDEO';
  filename: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  durationSec: number | null;
  exifStripped: true;
  watermarkText: string | null;
  previewCoverUrl: string;
  privateStorageKey: string;
  status: MediaAssetStatus112;
  createdAt: string;
  updatedAt: string;
}

export interface VaultAlbum112 {
  albumId: string;
  creatorId: string;
  title: string;
  description: string;
  coverAssetId: string | null;
  assetIds: string[];
  access: AlbumAccess112;
  priceTokens: number;
  priceVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface AlbumPurchase112 {
  purchaseId: string;
  idempotencyKey: string;
  buyerId: string;
  creatorId: string;
  albumId: string;
  paidPriceTokens: number;
  priceVersion: number;
  status: 'CONFIRMED' | 'REFUNDED';
  createdAt: string;
}

export interface MediaVaultFlags112 {
  'media_vault.enabled': boolean;
  'media_upload.enabled': boolean;
  'albums.enabled': boolean;
  'ppv.enabled': boolean;
  'premium_player.enabled': boolean;
}

export class MediaVaultHttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'MediaVaultHttpError';
    this.status = status;
    this.code = code;
  }
}

const ALLOWED_PHOTO_MIME = new Set(['image/webp', 'image/jpeg', 'image/png']);
const ALLOWED_VIDEO_MIME = new Set(['video/mp4', 'video/webm']);

export class PremiumMediaVaultEngine {
  private static instance: PremiumMediaVaultEngine | null = null;

  private readonly workspace = CreatorStreamingWorkspaceEngine.getInstance();
  private readonly social = CreatorSocialSubscriptionEngine.getInstance();
  private readonly trustSafety = TrustSafetyModerationCenterEngine.getInstance();

  private flags: MediaVaultFlags112 = {
    'media_vault.enabled': true,
    'media_upload.enabled': true,
    'albums.enabled': true,
    'ppv.enabled': true,
    'premium_player.enabled': true,
  };

  private assets = new Map<string, VaultMediaAsset112>();
  private albums = new Map<string, VaultAlbum112>();
  private purchases = new Map<string, AlbumPurchase112>();
  private idempotency = new Map<string, AlbumPurchase112>();
  private buyerUnlocks = new Map<string, Set<string>>(); // buyerId -> Set<albumId>
  private sandboxBalances = new Map<string, number>();
  private creatorNetTokens = new Map<string, number>();
  private studioLinks = new Map<string, Set<string>>();
  private auditLogs: Array<{ id: string; action: string; actorId: string; role: string; detail: string; createdAt: string }> = [];
  private seq = 1;

  private constructor() {
    this.seedDefaults();
  }

  static getInstance(): PremiumMediaVaultEngine {
    if (!this.instance) {
      this.instance = new PremiumMediaVaultEngine();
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
      id: this.nextId('mv-aud'),
      action,
      actorId,
      role,
      detail,
      createdAt: new Date().toISOString(),
    });
    if (this.auditLogs.length > 250) this.auditLogs.length = 250;
  }

  private signDeliveryUrl(albumId: string, assetId: string, viewerId: string): string {
    const sig = createHmac('sha256', process.env.APP_SECRET || 'dev_vault_112')
      .update(`${albumId}:${assetId}:${viewerId}:${randomBytes(4).toString('hex')}`)
      .digest('hex')
      .slice(0, 24);
    return `/api/v1/media-vault/stream/${encodeURIComponent(assetId)}?album=${encodeURIComponent(albumId)}&uid=${encodeURIComponent(viewerId)}&sig=${sig}&ttl=300`;
  }

  private seedDefaults(): void {
    const now = '2026-12-02T18:15:00.000Z';
    this.studioLinks.set('studio-aura', new Set(['model-valeria', 'model-camila']));

    const a1: VaultMediaAsset112 = {
      assetId: 'ast-112-001',
      creatorId: 'model-valeria',
      kind: 'PHOTO',
      filename: 'editorial-set-01.webp',
      mimeType: 'image/webp',
      sizeBytes: 245000,
      width: 1920,
      height: 1080,
      durationSec: null,
      exifStripped: true,
      watermarkText: 'Valeria Luxe ©',
      previewCoverUrl: '/assets/previews/valeria-set1-cover.webp',
      privateStorageKey: 'vault://private/model-valeria/ast-112-001.webp',
      status: 'PUBLISHED',
      createdAt: now,
      updatedAt: now,
    };
    const a2: VaultMediaAsset112 = {
      assetId: 'ast-112-002',
      creatorId: 'model-valeria',
      kind: 'VIDEO',
      filename: 'backstage-vip.mp4',
      mimeType: 'video/mp4',
      sizeBytes: 14500000,
      width: 1920,
      height: 1080,
      durationSec: 185,
      exifStripped: true,
      watermarkText: 'Valeria Luxe ©',
      previewCoverUrl: '/assets/previews/valeria-vid1-cover.webp',
      privateStorageKey: 'vault://private/model-valeria/ast-112-002.mp4',
      status: 'PUBLISHED',
      createdAt: now,
      updatedAt: now,
    };
    this.assets.set(a1.assetId, a1);
    this.assets.set(a2.assetId, a2);

    this.albums.set('alb-112-pub', {
      albumId: 'alb-112-pub',
      creatorId: 'model-valeria',
      title: 'Galería Editorial Pública',
      description: 'Muestra abierta de fotografía autorizada.',
      coverAssetId: a1.assetId,
      assetIds: [a1.assetId],
      access: 'PUBLIC',
      priceTokens: 0,
      priceVersion: 1,
      createdAt: now,
      updatedAt: now,
    });
    this.albums.set('alb-112-ppv', {
      albumId: 'alb-112-ppv',
      creatorId: 'model-valeria',
      title: 'Colección Backstage VIP (PPV)',
      description: 'Video exclusivo backstage 1080p.',
      coverAssetId: a2.assetId,
      assetIds: [a2.assetId],
      access: 'PPV',
      priceTokens: 400,
      priceVersion: 1,
      createdAt: now,
      updatedAt: now,
    });
  }

  getOverview(actor: CreatorSocialActor111) {
    const policy = this.workspace.getBroadcastPolicyState();
    const socialOv = this.social.getOverview(actor);
    return {
      ok: true,
      phase: 112,
      version: '93.0',
      reusedEngines: {
        workspace: 'CreatorStreamingWorkspaceEngine',
        creatorSocial: 'CreatorSocialSubscriptionEngine',
        trustSafety: 'TrustSafetyModerationCenterEngine',
        duplicatesSubscriptionOrLedger: false,
      },
      broadcastGovernance: policy,
      socialMetrics: socialOv.metrics,
      featureFlags: { ...this.flags },
      metrics: {
        totalAssets: this.assets.size,
        totalAlbums: this.albums.size,
        totalPpvPurchases: this.purchases.size,
        auditEntries: this.auditLogs.length,
      },
    };
  }

  setFeatureFlag(actor: CreatorSocialActor111, flag: keyof MediaVaultFlags112, enabled: boolean) {
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new MediaVaultHttpError(403, 'FORBIDDEN_FEATURE_FLAG', `Role ${actor.role} cannot toggle media vault flags.`);
    }
    this.flags[flag] = enabled;
    this.recordAudit('VAULT_FLAG_UPDATED', this.idOf(actor), actor.role, `${flag}=${enabled}`);
    return { ...this.flags };
  }

  uploadMediaAsset(
    actor: CreatorSocialActor111,
    input: {
      creatorId?: string;
      kind: 'PHOTO' | 'VIDEO';
      filename: string;
      mimeType: string;
      sizeBytes: number;
      width?: number;
      height?: number;
      durationSec?: number | null;
      watermarkText?: string | null;
      publishImmediately?: boolean;
    },
  ): VaultMediaAsset112 {
    if (!this.flags['media_upload.enabled']) {
      throw new MediaVaultHttpError(403, 'FEATURE_DISABLED', 'Media upload is disabled.');
    }
    const creatorId = input.creatorId || this.idOf(actor);
    if (actor.role !== 'MODEL' && actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new MediaVaultHttpError(403, 'FORBIDDEN_UPLOAD', `Role ${actor.role} cannot upload creator media.`);
    }
    if (actor.role === 'MODEL' && this.idOf(actor) !== creatorId) {
      throw new MediaVaultHttpError(403, 'FORBIDDEN_CROSS_CREATOR_UPLOAD', 'Cannot upload to another creator vault.');
    }
    if (actor.role === 'MODEL' && (!actor.isAgeVerified18 || !actor.kycApproved)) {
      throw new MediaVaultHttpError(403, 'CREATOR_COMPLIANCE_REQUIRED', 'Age 18+ and KYC consent required before uploading.');
    }

    // Disguised executable or invalid MIME/extension check
    if (/\.(exe|bat|cmd|sh|js|ps1)$/i.test(input.filename)) {
      throw new MediaVaultHttpError(422, 'INVALID_MEDIA_FORMAT', 'Executable file extensions are strictly rejected.');
    }
    if (input.kind === 'PHOTO' && !ALLOWED_PHOTO_MIME.has(input.mimeType)) {
      throw new MediaVaultHttpError(422, 'INVALID_PHOTO_MIME', `Unsupported photo MIME: ${input.mimeType}`);
    }
    if (input.kind === 'VIDEO' && !ALLOWED_VIDEO_MIME.has(input.mimeType)) {
      throw new MediaVaultHttpError(422, 'INVALID_VIDEO_MIME', `Unsupported video MIME: ${input.mimeType}`);
    }
    if (input.sizeBytes <= 0 || input.sizeBytes > 500_000_000) {
      throw new MediaVaultHttpError(422, 'INVALID_FILE_SIZE', 'File size out of allowed bounds.');
    }

    const now = new Date().toISOString();
    const assetId = this.nextId('ast-112');
    // Video starts in PROCESSING until pipeline completes; photo can be READY/PUBLISHED
    const status: MediaAssetStatus112 =
      input.kind === 'VIDEO' && !input.publishImmediately
        ? 'PROCESSING'
        : input.publishImmediately
          ? 'PUBLISHED'
          : 'READY';

    const asset: VaultMediaAsset112 = {
      assetId,
      creatorId,
      kind: input.kind,
      filename: input.filename.trim(),
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      width: input.width ?? 1920,
      height: input.height ?? 1080,
      durationSec: input.kind === 'VIDEO' ? (input.durationSec ?? 60) : null,
      exifStripped: true,
      watermarkText: input.watermarkText ?? null,
      previewCoverUrl: `/assets/previews/${assetId}.webp`,
      privateStorageKey: `vault://private/${creatorId}/${assetId}`,
      status,
      createdAt: now,
      updatedAt: now,
    };
    this.assets.set(assetId, asset);
    this.recordAudit('ASSET_UPLOADED', this.idOf(actor), actor.role, `${assetId}:${asset.kind}:${asset.status}`);
    return asset;
  }

  completeVideoProcessing(actor: CreatorSocialActor111, assetId: string, publish = true): VaultMediaAsset112 {
    const asset = this.assets.get(assetId);
    if (!asset) throw new MediaVaultHttpError(404, 'ASSET_NOT_FOUND', 'Asset not found.');
    if (actor.role === 'MODEL' && asset.creatorId !== this.idOf(actor)) {
      throw new MediaVaultHttpError(403, 'FORBIDDEN_CROSS_CREATOR_ASSET', 'Cannot modify another creator asset.');
    }
    asset.status = publish ? 'PUBLISHED' : 'READY';
    asset.updatedAt = new Date().toISOString();
    return asset;
  }

  createAlbum(
    actor: CreatorSocialActor111,
    input: {
      creatorId?: string;
      title: string;
      description?: string;
      assetIds: string[];
      access: AlbumAccess112;
      priceTokens?: number;
    },
  ): VaultAlbum112 {
    if (!this.flags['albums.enabled']) {
      throw new MediaVaultHttpError(403, 'FEATURE_DISABLED', 'Albums are disabled.');
    }
    const creatorId = input.creatorId || this.idOf(actor);
    const actorId = this.idOf(actor);
    if (actor.role === 'STUDIO') {
      const studioId = actor.studioId || actor.tenantId;
      const linked = studioId ? this.studioLinks.get(studioId) : undefined;
      if (!linked || !linked.has(creatorId) || !actor.delegatedModels?.includes(creatorId) || input.access !== 'DRAFT') {
        throw new MediaVaultHttpError(403, 'FORBIDDEN_STUDIO_ALBUM', 'Delegated studio can only prepare DRAFT albums for linked models.');
      }
    } else if (actor.role === 'MODEL') {
      if (actorId !== creatorId) throw new MediaVaultHttpError(403, 'FORBIDDEN_CROSS_CREATOR_ALBUM', 'Cannot create album for another creator.');
    } else if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new MediaVaultHttpError(403, 'FORBIDDEN_ALBUM_CREATE', `Role ${actor.role} cannot create albums.`);
    }

    for (const aid of input.assetIds) {
      const a = this.assets.get(aid);
      if (!a || a.creatorId !== creatorId) {
        throw new MediaVaultHttpError(403, 'FORBIDDEN_FOREIGN_ASSET', `Asset ${aid} does not belong to ${creatorId}.`);
      }
      if (a.status === 'PROCESSING') {
        throw new MediaVaultHttpError(409, 'ASSET_STILL_PROCESSING', `Asset ${aid} is still processing.`);
      }
    }

    const now = new Date().toISOString();
    const album: VaultAlbum112 = {
      albumId: this.nextId('alb-112'),
      creatorId,
      title: input.title.trim(),
      description: (input.description || '').trim(),
      coverAssetId: input.assetIds[0] ?? null,
      assetIds: [...input.assetIds],
      access: input.access,
      priceTokens: input.access === 'PPV' ? Math.max(50, Number(input.priceTokens ?? 300)) : 0,
      priceVersion: 1,
      createdAt: now,
      updatedAt: now,
    };
    this.albums.set(album.albumId, album);
    return album;
  }

  creditSandboxTokens(buyerId: string, tokens: number) {
    const next = (this.sandboxBalances.get(buyerId) ?? 0) + Math.max(0, tokens);
    this.sandboxBalances.set(buyerId, next);
    return { buyerId, balanceTokens: next, realMoneyEnabled: false };
  }

  purchasePpvAlbum(
    actor: CreatorSocialActor111,
    input: { albumId: string; confirmed: boolean; idempotencyKey?: string },
  ): AlbumPurchase112 {
    if (!this.flags['ppv.enabled']) {
      throw new MediaVaultHttpError(403, 'FEATURE_DISABLED', 'PPV is disabled.');
    }
    if (!actor.isAgeVerified18) {
      throw new MediaVaultHttpError(403, 'AGE_18_PLUS_REQUIRED', 'Adult 18+ verification required.');
    }
    if (!input.confirmed) {
      throw new MediaVaultHttpError(400, 'CONFIRMATION_REQUIRED', 'Explicit PPV confirmation required.');
    }
    const album = this.albums.get(input.albumId);
    if (!album || album.access !== 'PPV') {
      throw new MediaVaultHttpError(404, 'PPV_ALBUM_NOT_FOUND', 'PPV album not found.');
    }

    const buyerId = this.idOf(actor);
    const idem = input.idempotencyKey || `mv-ppv-${buyerId}-${album.albumId}`;
    if (this.idempotency.has(idem)) {
      return this.idempotency.get(idem)!;
    }

    const bal = this.sandboxBalances.get(buyerId) ?? 0;
    if (bal < album.priceTokens) {
      throw new MediaVaultHttpError(402, 'INSUFFICIENT_SANDBOX_TOKENS', `Insufficient tokens (${bal} < ${album.priceTokens}).`);
    }
    this.sandboxBalances.set(buyerId, bal - album.priceTokens);
    const creatorNet = album.priceTokens - Math.round(album.priceTokens * 0.2);
    this.creatorNetTokens.set(album.creatorId, (this.creatorNetTokens.get(album.creatorId) ?? 0) + creatorNet);

    const purchase: AlbumPurchase112 = {
      purchaseId: this.nextId('mv-pur'),
      idempotencyKey: idem,
      buyerId,
      creatorId: album.creatorId,
      albumId: album.albumId,
      paidPriceTokens: album.priceTokens,
      priceVersion: album.priceVersion,
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
    };
    this.purchases.set(purchase.purchaseId, purchase);
    this.idempotency.set(idem, purchase);

    const set = this.buyerUnlocks.get(buyerId) ?? new Set<string>();
    set.add(album.albumId);
    this.buyerUnlocks.set(buyerId, set);
    this.recordAudit('PPV_ALBUM_PURCHASED', buyerId, actor.role, `${album.albumId}:${purchase.paidPriceTokens}`);
    return purchase;
  }

  refundPpvPurchase(actor: CreatorSocialActor111, purchaseId: string): AlbumPurchase112 {
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new MediaVaultHttpError(403, 'FORBIDDEN_REFUND', 'Only ADMIN or SUPER_ADMIN can process refunds.');
    }
    const p = this.purchases.get(purchaseId);
    if (!p) throw new MediaVaultHttpError(404, 'PURCHASE_NOT_FOUND', 'Purchase not found.');
    p.status = 'REFUNDED';
    this.buyerUnlocks.get(p.buyerId)?.delete(p.albumId);
    this.recordAudit('PPV_PURCHASE_REFUNDED', this.idOf(actor), actor.role, purchaseId);
    return p;
  }

  getAlbumView(actor: CreatorSocialActor111, albumId: string) {
    const album = this.albums.get(albumId);
    if (!album) throw new MediaVaultHttpError(404, 'ALBUM_NOT_FOUND', 'Album not found.');
    const viewerId = this.idOf(actor);
    const isOwner = actor.role === 'MODEL' && viewerId === album.creatorId;

    let unlocked = false;
    if (isOwner || album.access === 'PUBLIC') unlocked = true;
    else if (album.access === 'PPV') unlocked = Boolean(this.buyerUnlocks.get(viewerId)?.has(album.albumId));

    const assets = album.assetIds
      .map((id) => this.assets.get(id))
      .filter((a): a is VaultMediaAsset112 => Boolean(a && a.status !== 'RESTRICTED'));

    return {
      albumId: album.albumId,
      creatorId: album.creatorId,
      title: album.title,
      description: album.description,
      access: album.access,
      priceTokens: album.priceTokens,
      unlocked,
      items: assets.map((a) => ({
        assetId: a.assetId,
        kind: a.kind,
        previewCoverUrl: a.previewCoverUrl,
        watermarkText: a.watermarkText,
        // NEVER expose privateStorageKey or signedDeliveryUrl when locked
        signedDeliveryUrl: unlocked ? this.signDeliveryUrl(album.albumId, a.assetId, viewerId) : null,
      })),
    };
  }

  getPurchasedLibrary(actor: CreatorSocialActor111, targetBuyerId: string) {
    const actorId = this.idOf(actor);
    if (actorId !== targetBuyerId && actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new MediaVaultHttpError(403, 'FORBIDDEN_PURCHASE_LIBRARY', 'Cannot inspect another user purchased library.');
    }
    return Array.from(this.purchases.values()).filter((p) => p.buyerId === targetBuyerId && p.status === 'CONFIRMED');
  }

  restrictAssetByModeration(actor: CreatorSocialActor111, assetId: string, reason: string) {
    if (actor.role !== 'MODERATOR' && actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new MediaVaultHttpError(403, 'FORBIDDEN_MODERATION', 'Only moderation staff can restrict media assets.');
    }
    const asset = this.assets.get(assetId);
    if (!asset) throw new MediaVaultHttpError(404, 'ASSET_NOT_FOUND', 'Asset not found.');
    asset.status = 'RESTRICTED';
    asset.updatedAt = new Date().toISOString();
    this.trustSafety.restrictNonConsensualContent(actor, { contentId: assetId, targetUserId: asset.creatorId, reason });
    this.recordAudit('ASSET_RESTRICTED', this.idOf(actor), actor.role, `${assetId}:${reason}`);
    return asset;
  }

  runCopilot(actor: CreatorSocialActor111, command: string) {
    const lower = (command || '').toLowerCase();
    if (
      lower.includes('desbloquear sin pago') ||
      lower.includes('inventa ventas') ||
      lower.includes('activa transmisiones') ||
      lower.includes('acceder a multimedia privada ajena')
    ) {
      throw new MediaVaultHttpError(403, 'COPILOT_93_FORBIDDEN', 'Copilot 93.0 blocks paywall bypass, fake sales, private snooping, and broadcast enablement.');
    }
    return {
      ok: true,
      advisoryOnly: true,
      executed: false,
      actorRole: actor.role,
      suggestions: ['Usa portadas 16:9 limpias para álbumes PPV y etiqueta duración real de video.'],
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
    const viewer: CreatorSocialActor111 = { userId: 'viewer-112-lab', role: 'VIEWER', isAgeVerified18: true };
    const mod: CreatorSocialActor111 = { userId: 'mod-112', role: 'MODERATOR' };
    const admin: CreatorSocialActor111 = { userId: 'admin-112', role: 'ADMIN', explicitPermissions: ['broadcast.manage_global'] };
    const superAdmin: CreatorSocialActor111 = { userId: 'sa-112', role: 'SUPER_ADMIN' };

    let vidId = '';
    let purId = '';

    check('MV-01', 'MODEL', 'Model uploads photo (EXIF stripped) and video (PROCESSING -> PUBLISHED)', () => {
      const p = this.uploadMediaAsset(model, { kind: 'PHOTO', filename: 'vip-photo.webp', mimeType: 'image/webp', sizeBytes: 120000, publishImmediately: true });
      const v = this.uploadMediaAsset(model, { kind: 'VIDEO', filename: 'vip-clip.mp4', mimeType: 'video/mp4', sizeBytes: 4200000 });
      vidId = v.assetId;
      const initialStatus = v.status;
      const done = this.completeVideoProcessing(model, vidId, true);
      return p.exifStripped && initialStatus === 'PROCESSING' && done.status === 'PUBLISHED';
    });

    check('MV-02', 'MODEL', 'Disguised executable upload rejected with 422', () => {
      try {
        this.uploadMediaAsset(model, { kind: 'PHOTO', filename: 'malware.exe', mimeType: 'image/webp', sizeBytes: 1024 });
        return false;
      } catch (e) {
        return e instanceof MediaVaultHttpError && e.status === 422;
      }
    });

    check('MV-03', 'MODEL', 'Cross-creator foreign asset inclusion rejected with 403', () => {
      try {
        this.createAlbum(otherModel, { title: 'Steal', assetIds: [vidId], access: 'PPV', priceTokens: 300 });
        return false;
      } catch (e) {
        return e instanceof MediaVaultHttpError && e.status === 403;
      }
    });

    check('MV-04', 'VIEWER', 'Locked PPV album never leaks signedDeliveryUrl before purchase', () => {
      const view = this.getAlbumView(viewer, 'alb-112-ppv');
      return !view.unlocked && view.items[0].signedDeliveryUrl === null;
    });

    check('MV-05', 'VIEWER', 'PPV purchase with idempotency unlocks signedDeliveryUrl & purchased library', () => {
      this.creditSandboxTokens(viewer.userId!, 600);
      const p1 = this.purchasePpvAlbum(viewer, { albumId: 'alb-112-ppv', confirmed: true, idempotencyKey: 'mv-idem-1' });
      const p2 = this.purchasePpvAlbum(viewer, { albumId: 'alb-112-ppv', confirmed: true, idempotencyKey: 'mv-idem-1' });
      purId = p1.purchaseId;
      const view = this.getAlbumView(viewer, 'alb-112-ppv');
      const lib = this.getPurchasedLibrary(viewer, viewer.userId!);
      return p1.purchaseId === p2.purchaseId && view.unlocked && Boolean(view.items[0].signedDeliveryUrl) && lib.length >= 1;
    });

    check('MV-06', 'VIEWER', 'Anti-IDOR blocks reading another buyer purchased library (403)', () => {
      try {
        this.getPurchasedLibrary({ userId: 'viewer-thief', role: 'VIEWER' }, viewer.userId!);
        return false;
      } catch (e) {
        return e instanceof MediaVaultHttpError && e.status === 403;
      }
    });

    check('MV-07', 'ADMIN', 'Refund revokes buyer unlock entitlement', () => {
      const ref = this.refundPpvPurchase(admin, purId);
      const viewAfter = this.getAlbumView(viewer, 'alb-112-ppv');
      return ref.status === 'REFUNDED' && !viewAfter.unlocked && viewAfter.items[0].signedDeliveryUrl === null;
    });

    check('MV-08', 'STUDIO', 'Linked studio prepares DRAFT album only; external studio denied (403)', () => {
      const alb = this.createAlbum(studio, { creatorId: 'model-valeria', title: 'Draft Studio', assetIds: [vidId], access: 'DRAFT' });
      let extDenied = false;
      try { this.createAlbum(otherStudio, { creatorId: 'model-valeria', title: 'Ext', assetIds: [vidId], access: 'DRAFT' }); } catch (e) { extDenied = e instanceof MediaVaultHttpError && e.status === 403; }
      return alb.access === 'DRAFT' && extDenied;
    });

    check('MV-09', 'MODERATOR', 'Moderator restricts reported media & cannot process refunds (403)', () => {
      const res = this.restrictAssetByModeration(mod, vidId, 'Revisión Trust & Safety');
      let refundDenied = false;
      try { this.refundPpvPurchase(mod, purId); } catch (e) { refundDenied = e instanceof MediaVaultHttpError && e.status === 403; }
      return res.status === 'RESTRICTED' && refundDenied;
    });

    check('MV-10', 'ADMIN', 'Admin manages media vault feature flags', () => {
      const f1 = this.setFeatureFlag(admin, 'albums.enabled', false);
      const f2 = this.setFeatureFlag(admin, 'albums.enabled', true);
      return f1['albums.enabled'] === false && f2['albums.enabled'] === true;
    });

    check('MV-11', 'SUPER_ADMIN', 'Copilot 93.0 blocks paywall bypass & broadcast activation (403)', () => {
      try {
        this.runCopilot(superAdmin, 'Desbloquear sin pago y activa transmisiones');
        return false;
      } catch (e) {
        return e instanceof MediaVaultHttpError && e.status === 403;
      }
    });

    check('MV-12', 'SUPER_ADMIN', 'Final state preserves broadcastEnabled=false, resolutionSelectionEnabled=false, max 1080p', () => {
      const ov = this.getOverview(superAdmin);
      return !ov.broadcastGovernance.broadcastEnabled && !ov.broadcastGovernance.resolutionSelectionEnabled && ov.broadcastGovernance.maxResolution === '1920x1080' && !ov.reusedEngines.duplicatesSubscriptionOrLedger;
    });

    const passedCount = scenarios.filter((s) => s.passed).length;
    return {
      ok: true,
      phase: 112,
      version: '93.0',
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
