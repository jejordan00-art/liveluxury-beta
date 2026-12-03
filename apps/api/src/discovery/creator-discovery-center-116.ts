import {
  CreatorDiscoveryEngine,
  type CreatorCategory,
} from './creator-discovery-engine.ts';
import {
  CreatorStreamingWorkspaceEngine,
  type WorkspaceActor110,
} from '../creator-streaming-workspace/creator-streaming-workspace-engine.ts';
import { GlobalAdminCommandCenterEngine } from '../global-admin-command/global-admin-command-engine.ts';
import { ProductionHardeningSuperAdminEngine } from '../production-hardening/production-hardening-engine.ts';

export type DiscoveryRole116 =
  | 'VIEWER'
  | 'MODEL'
  | 'STUDIO'
  | 'MODERATOR'
  | 'ADMIN'
  | 'SUPER_ADMIN';

export type SubscriptionTierType116 = 'FREE_FOLLOW' | 'FREE_SUB' | 'PAID_SUB' | 'VIP';
export type AvailabilityState116 = 'AVAILABLE' | 'LIVE' | 'OFFLINE' | 'BROADCAST_DISABLED' | 'UNKNOWN';
export type FeaturedType116 = 'EDITORIAL' | 'PROMOTED' | 'ALGORITHMIC';

export interface DiscoveryActor116 {
  actorId: string;
  role: DiscoveryRole116;
  studioId?: string;
  isAdultVerified?: boolean;
  permissions?: string[];
}

export interface DiscoveryCategory116 {
  categoryId: string;
  slug: string;
  name: string;
  description: string;
  active: boolean;
  sortOrder: number;
  createdBy: string;
  updatedAt: string;
}

export interface CreatorDiscoveryCard116 {
  creatorId: string;
  stageName: string;
  alias: string;
  avatarUrl: string;
  coverUrl: string;
  publicBio: string;
  categorySlug: string;
  tags: string[];
  languages: string[];
  subscriptionType: SubscriptionTierType116;
  subscriptionPriceCents: number;
  availability: AvailabilityState116;
  maxResolution: '1920x1080';
  isVerifiedAdult: boolean;
  accountStatus: 'ACTIVE' | 'SUSPENDED' | 'PRIVATE';
  moderationStatus: 'CLEAR' | 'REPORTED' | 'RESTRICTED';
  isNewCreator: boolean;
  featuredType: FeaturedType116 | null;
  featuredReason: string | null;
  studioId: string;
  excludeFromRecommendations: boolean;
  metrics: {
    verifiedImpressions: number;
    profileVisits: number;
    followersCount: number;
    confirmedSubscriptions: number;
  };
  updatedAt: string;
}

export interface DiscoveryReportItem116 {
  reportId: string;
  targetType: 'TAG' | 'PROFILE' | 'SEARCH_CONTENT';
  targetId: string;
  creatorId: string;
  reason: string;
  status: 'OPEN' | 'RESOLVED_CLEARED' | 'RESOLVED_RESTRICTED' | 'ESCALATED';
  reviewedBy: string | null;
  createdAt: string;
}

export interface DiscoveryAuditEntry116 {
  auditId: string;
  actorId: string;
  actorRole: string;
  action: string;
  targetId: string;
  outcome: 'ALLOWED' | 'DENIED_403' | 'REJECTED_422';
  detail: string;
  createdAt: string;
}

export class DiscoveryCenter116Error extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'DiscoveryCenter116Error';
    this.status = status;
    this.code = code;
  }
}

const PROHIBITED_TAGS = new Set([
  'underage',
  'minor',
  'nonconsensual',
  'illegal',
  'doxx',
  'scam',
  'fake_viewers',
]);

export class CreatorDiscoveryCenter116Engine {
  private static instance: CreatorDiscoveryCenter116Engine | null = null;

  private readonly legacyDiscovery = CreatorDiscoveryEngine.getInstance();
  private readonly workspace = CreatorStreamingWorkspaceEngine.getInstance();
  private readonly globalAdmin = GlobalAdminCommandCenterEngine.getInstance();
  private readonly hardening = ProductionHardeningSuperAdminEngine.getInstance();

  private categories = new Map<string, DiscoveryCategory116>();
  private creators = new Map<string, CreatorDiscoveryCard116>();
  private favoritesByViewer = new Map<string, Set<string>>();
  private followingByViewer = new Map<string, Set<string>>();
  private paidEntitlementsByViewer = new Map<string, Set<string>>();
  private searchHistoryByViewer = new Map<string, Array<{ query: string; createdAt: string }>>();
  private searchHistoryEnabledByViewer = new Map<string, boolean>();
  private reports: DiscoveryReportItem116[] = [];
  private auditTrail: DiscoveryAuditEntry116[] = [];
  private featureFlags: Record<string, boolean> = {
    searchEnabled: true,
    recommendationsEnabled: true,
    categoriesEnabled: true,
    tagsEnabled: true,
    favoritesEnabled: true,
    followingEnabled: true,
    featuredEnabled: true,
    analyticsEnabled: true,
    personalizationEnabled: true,
  };
  private seq = 1;

  private constructor() {
    this.seedInitialState();
  }

  static getInstance(): CreatorDiscoveryCenter116Engine {
    if (!this.instance) {
      this.instance = new CreatorDiscoveryCenter116Engine();
    }
    return this.instance;
  }

  private nextId(prefix: string): string {
    const id = `${prefix}-${String(this.seq).padStart(4, '0')}`;
    this.seq += 1;
    return id;
  }

  private nowIso(): string {
    return new Date().toISOString();
  }

  private recordAudit(
    actor: DiscoveryActor116,
    action: string,
    targetId: string,
    outcome: 'ALLOWED' | 'DENIED_403' | 'REJECTED_422',
    detail: string,
  ): void {
    this.auditTrail.unshift({
      auditId: this.nextId('disc-aud'),
      actorId: actor.actorId,
      actorRole: actor.role,
      action,
      targetId,
      outcome,
      detail,
      createdAt: this.nowIso(),
    });
    if (this.auditTrail.length > 250) {
      this.auditTrail.length = 250;
    }
  }

  private seedInitialState(): void {
    const now = this.nowIso();
    const cats: DiscoveryCategory116[] = [
      {
        categoryId: 'cat-glamour',
        slug: 'glamour',
        name: 'Glamour & Conversación',
        description: 'Sesiones de charla, estilo editorial y comunidad verificada.',
        active: true,
        sortOrder: 1,
        createdBy: 'system',
        updatedAt: now,
      },
      {
        categoryId: 'cat-music-art',
        slug: 'music-art',
        name: 'Música & Arte',
        description: 'Creadores musicales, danza y entretenimiento artístico.',
        active: true,
        sortOrder: 2,
        createdBy: 'system',
        updatedAt: now,
      },
      {
        categoryId: 'cat-vip-club',
        slug: 'vip-club',
        name: 'Club VIP & Exclusivos',
        description: 'Perfiles con membresías VIP y contenido por suscripción.',
        active: true,
        sortOrder: 3,
        createdBy: 'system',
        updatedAt: now,
      },
      {
        categoryId: 'cat-parejas',
        slug: 'parejas',
        name: 'Parejas Verificadas',
        description: 'Salas y perfiles de parejas con doble consentimiento verificado.',
        active: true,
        sortOrder: 4,
        createdBy: 'system',
        updatedAt: now,
      },
    ];
    for (const c of cats) {
      this.categories.set(c.categoryId, c);
    }

    const creators: CreatorDiscoveryCard116[] = [
      {
        creatorId: 'creator_valentina',
        stageName: 'Valentina Luxe',
        alias: 'valentinaluxe',
        avatarUrl: 'https://cdn.liveluxury.invalid/avatars/valentina.webp',
        coverUrl: 'https://cdn.liveluxury.invalid/covers/valentina.webp',
        publicBio: 'Anfitriona bilingüe de sesiones interactivas, música acústica y comunidad VIP.',
        categorySlug: 'glamour',
        tags: ['latina', 'musica', 'bilingue', 'vip'],
        languages: ['es', 'en'],
        subscriptionType: 'VIP',
        subscriptionPriceCents: 1499,
        availability: 'BROADCAST_DISABLED',
        maxResolution: '1920x1080',
        isVerifiedAdult: true,
        accountStatus: 'ACTIVE',
        moderationStatus: 'CLEAR',
        isNewCreator: false,
        featuredType: 'EDITORIAL',
        featuredReason: 'Perfil editorial verificado con bio completa y cumplimiento 18+.',
        studioId: 'studio-aurora-01',
        excludeFromRecommendations: false,
        metrics: {
          verifiedImpressions: 420,
          profileVisits: 138,
          followersCount: 64,
          confirmedSubscriptions: 18,
        },
        updatedAt: now,
      },
      {
        creatorId: 'creator_camila',
        stageName: 'Camila Noir',
        alias: 'camilanoir',
        avatarUrl: 'https://cdn.liveluxury.invalid/avatars/camila.webp',
        coverUrl: 'https://cdn.liveluxury.invalid/covers/camila.webp',
        publicBio: 'Fotografía artística, galería exclusiva y charlas nocturnas en español.',
        categorySlug: 'music-art',
        tags: ['arte', 'latina', 'acustico'],
        languages: ['es'],
        subscriptionType: 'PAID_SUB',
        subscriptionPriceCents: 999,
        availability: 'AVAILABLE',
        maxResolution: '1920x1080',
        isVerifiedAdult: true,
        accountStatus: 'ACTIVE',
        moderationStatus: 'CLEAR',
        isNewCreator: true,
        featuredType: 'ALGORITHMIC',
        featuredReason: 'Nuevo creador verificado con alta completitud de perfil.',
        studioId: 'studio-aurora-01',
        excludeFromRecommendations: false,
        metrics: {
          verifiedImpressions: 210,
          profileVisits: 74,
          followersCount: 29,
          confirmedSubscriptions: 7,
        },
        updatedAt: now,
      },
      {
        creatorId: 'creator_sofia_nova',
        stageName: 'Sofia Nova',
        alias: 'sofianova',
        avatarUrl: 'https://cdn.liveluxury.invalid/avatars/sofia.webp',
        coverUrl: 'https://cdn.liveluxury.invalid/covers/sofia.webp',
        publicBio: 'Creadora internacional de estilo minimalista y colecciones exclusivas.',
        categorySlug: 'vip-club',
        tags: ['en', 'minimal', 'vip'],
        languages: ['en', 'fr'],
        subscriptionType: 'FREE_SUB',
        subscriptionPriceCents: 0,
        availability: 'OFFLINE',
        maxResolution: '1920x1080',
        isVerifiedAdult: true,
        accountStatus: 'ACTIVE',
        moderationStatus: 'CLEAR',
        isNewCreator: true,
        featuredType: 'PROMOTED',
        featuredReason: 'Campaña promocional transparente etiquetada.',
        studioId: 'studio-nova-02',
        excludeFromRecommendations: false,
        metrics: {
          verifiedImpressions: 305,
          profileVisits: 92,
          followersCount: 41,
          confirmedSubscriptions: 12,
        },
        updatedAt: now,
      },
      {
        creatorId: 'creator_suspended_01',
        stageName: 'Suspended Test',
        alias: 'suspendedtest',
        avatarUrl: 'https://cdn.liveluxury.invalid/avatars/suspended.webp',
        coverUrl: 'https://cdn.liveluxury.invalid/covers/suspended.webp',
        publicBio: 'Cuenta suspendida para pruebas de exclusión de seguridad.',
        categorySlug: 'glamour',
        tags: ['latina'],
        languages: ['es'],
        subscriptionType: 'FREE_FOLLOW',
        subscriptionPriceCents: 0,
        availability: 'OFFLINE',
        maxResolution: '1920x1080',
        isVerifiedAdult: true,
        accountStatus: 'SUSPENDED',
        moderationStatus: 'RESTRICTED',
        isNewCreator: false,
        featuredType: null,
        featuredReason: null,
        studioId: 'studio-aurora-01',
        excludeFromRecommendations: true,
        metrics: {
          verifiedImpressions: 0,
          profileVisits: 0,
          followersCount: 0,
          confirmedSubscriptions: 0,
        },
        updatedAt: now,
      },
    ];
    for (const cr of creators) {
      this.creators.set(cr.creatorId, cr);
    }

    this.favoritesByViewer.set('viewer-1', new Set(['creator_valentina']));
    this.followingByViewer.set('viewer-1', new Set(['creator_valentina']));
    this.paidEntitlementsByViewer.set('viewer-1', new Set(['creator_valentina:free-preview']));
    this.searchHistoryEnabledByViewer.set('viewer-1', true);

    this.reports.push({
      reportId: 'rep-disc-0001',
      targetType: 'TAG',
      targetId: 'acustico',
      creatorId: 'creator_camila',
      reason: 'Verificación rutinaria de etiqueta de perfil',
      status: 'OPEN',
      reviewedBy: null,
      createdAt: now,
    });
  }

  private requireRole(actor: DiscoveryActor116, allowed: DiscoveryRole116[], action: string, targetId: string): void {
    if (!allowed.includes(actor.role)) {
      this.recordAudit(actor, action, targetId, 'DENIED_403', `Role ${actor.role} not permitted`);
      throw new DiscoveryCenter116Error(403, 'FORBIDDEN_ROLE', `Rol ${actor.role} no autorizado para ${action}.`);
    }
  }

  private getEffectiveAvailability(card: CreatorDiscoveryCard116): AvailabilityState116 {
    const policy = this.workspace.getBroadcastPolicyState();
    if (!policy.broadcastEnabled) {
      return card.availability === 'OFFLINE' ? 'OFFLINE' : 'BROADCAST_DISABLED';
    }
    return card.availability;
  }

  private isPubliclyEligible(card: CreatorDiscoveryCard116): boolean {
    return (
      card.isVerifiedAdult &&
      card.accountStatus === 'ACTIVE' &&
      card.moderationStatus !== 'RESTRICTED'
    );
  }

  private sanitizeCardForViewer(card: CreatorDiscoveryCard116) {
    return {
      creatorId: card.creatorId,
      stageName: card.stageName,
      alias: card.alias,
      avatarUrl: card.avatarUrl,
      coverUrl: card.coverUrl,
      publicBio: card.publicBio,
      categorySlug: card.categorySlug,
      tags: [...card.tags],
      languages: [...card.languages],
      subscriptionType: card.subscriptionType,
      subscriptionPriceCents: card.subscriptionPriceCents,
      availability: this.getEffectiveAvailability(card),
      maxResolution: card.maxResolution,
      isNewCreator: card.isNewCreator,
      featuredType: card.featuredType,
      featuredReason: card.featuredReason,
      metrics: { ...card.metrics },
      updatedAt: card.updatedAt,
    };
  }

  listCategories(includeInactive = false): DiscoveryCategory116[] {
    return Array.from(this.categories.values())
      .filter((c) => includeInactive || c.active)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  upsertCategory(
    actor: DiscoveryActor116,
    input: { categoryId?: string; slug: string; name: string; description?: string; active?: boolean; sortOrder?: number },
  ): DiscoveryCategory116 {
    this.requireRole(actor, ['ADMIN', 'SUPER_ADMIN'], 'UPSERT_CATEGORY', input.slug || 'new');
    const slug = String(input.slug || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    const name = String(input.name || '').trim();
    if (!slug || !name) {
      this.recordAudit(actor, 'UPSERT_CATEGORY', slug || 'empty', 'REJECTED_422', 'Slug and name required');
      throw new DiscoveryCenter116Error(422, 'INVALID_CATEGORY', 'Slug y nombre son obligatorios.');
    }
    const id = input.categoryId && this.categories.has(input.categoryId) ? input.categoryId : `cat-${slug}`;
    const existing = this.categories.get(id);
    const record: DiscoveryCategory116 = {
      categoryId: id,
      slug,
      name,
      description: String(input.description || existing?.description || 'Categoría curada de creadores.').trim(),
      active: input.active !== undefined ? input.active : (existing?.active ?? true),
      sortOrder: input.sortOrder ?? existing?.sortOrder ?? this.categories.size + 1,
      createdBy: existing?.createdBy ?? actor.actorId,
      updatedAt: this.nowIso(),
    };
    this.categories.set(id, record);
    this.recordAudit(actor, 'UPSERT_CATEGORY', id, 'ALLOWED', `Category ${slug} active=${record.active}`);
    return record;
  }

  toggleCategory(actor: DiscoveryActor116, categoryId: string, active: boolean): DiscoveryCategory116 {
    this.requireRole(actor, ['ADMIN', 'SUPER_ADMIN'], 'TOGGLE_CATEGORY', categoryId);
    const cat = this.categories.get(categoryId);
    if (!cat) {
      throw new DiscoveryCenter116Error(404, 'CATEGORY_NOT_FOUND', `Categoría no encontrada: ${categoryId}`);
    }
    cat.active = active;
    cat.updatedAt = this.nowIso();
    this.recordAudit(actor, 'TOGGLE_CATEGORY', categoryId, 'ALLOWED', `active=${active}`);
    return cat;
  }

  updateCreatorTags116(
    actor: DiscoveryActor116,
    creatorId: string,
    tags: string[],
  ): { creatorId: string; tags: string[]; legacySync: boolean } {
    if (actor.role === 'MODEL' && actor.actorId !== creatorId) {
      this.recordAudit(actor, 'UPDATE_CREATOR_TAGS', creatorId, 'DENIED_403', 'Cannot edit another model tags');
      throw new DiscoveryCenter116Error(403, 'FORBIDDEN_CROSS_MODEL', 'Un modelo no puede modificar etiquetas ajenas.');
    }
    this.requireRole(actor, ['MODEL', 'ADMIN', 'SUPER_ADMIN'], 'UPDATE_CREATOR_TAGS', creatorId);
    const card = this.creators.get(creatorId);
    if (!card) {
      throw new DiscoveryCenter116Error(404, 'CREATOR_NOT_FOUND', `Creador no encontrado: ${creatorId}`);
    }
    if (!Array.isArray(tags)) {
      throw new DiscoveryCenter116Error(422, 'INVALID_TAGS', 'Las etiquetas deben enviarse como arreglo.');
    }
    const clean: string[] = [];
    const seen = new Set<string>();
    for (const raw of tags) {
      const normalized = String(raw || '').trim().toLowerCase();
      if (!normalized) continue;
      if (!/^[a-z0-9-_]{2,24}$/.test(normalized)) {
        this.recordAudit(actor, 'UPDATE_CREATOR_TAGS', creatorId, 'REJECTED_422', `Invalid tag format: ${normalized}`);
        throw new DiscoveryCenter116Error(422, 'INVALID_TAG_FORMAT', `Formato de etiqueta inválido: ${normalized}`);
      }
      if (PROHIBITED_TAGS.has(normalized)) {
        this.recordAudit(actor, 'UPDATE_CREATOR_TAGS', creatorId, 'REJECTED_422', `Prohibited tag: ${normalized}`);
        throw new DiscoveryCenter116Error(422, 'PROHIBITED_TAG', `Etiqueta no permitida por política: ${normalized}`);
      }
      if (!seen.has(normalized)) {
        seen.add(normalized);
        clean.push(normalized);
      }
    }
    if (clean.length > 10) {
      throw new DiscoveryCenter116Error(422, 'TOO_MANY_TAGS', 'Máximo 10 etiquetas permitidas por perfil.');
    }
    card.tags = clean;
    card.updatedAt = this.nowIso();
    let legacySync = false;
    try {
      this.legacyDiscovery.updateCreatorTags(creatorId, clean);
      legacySync = true;
    } catch {
      legacySync = false;
    }
    this.recordAudit(actor, 'UPDATE_CREATOR_TAGS', creatorId, 'ALLOWED', `Updated ${clean.length} tags`);
    return { creatorId, tags: [...card.tags], legacySync };
  }

  updateCreatorProfileDiscovery(
    actor: DiscoveryActor116,
    creatorId: string,
    patch: {
      categorySlug?: string;
      languages?: string[];
      publicBio?: string;
      excludeFromRecommendations?: boolean;
      requestedResolution?: string;
    },
  ): ReturnType<CreatorDiscoveryCenter116Engine['sanitizeCardForViewer']> {
    if (actor.role === 'MODEL' && actor.actorId !== creatorId) {
      this.recordAudit(actor, 'UPDATE_CREATOR_PROFILE', creatorId, 'DENIED_403', 'Cross-model edit denied');
      throw new DiscoveryCenter116Error(403, 'FORBIDDEN_CROSS_MODEL', 'No puedes modificar el perfil de otro creador.');
    }
    this.requireRole(actor, ['MODEL', 'ADMIN', 'SUPER_ADMIN'], 'UPDATE_CREATOR_PROFILE', creatorId);
    const card = this.creators.get(creatorId);
    if (!card) {
      throw new DiscoveryCenter116Error(404, 'CREATOR_NOT_FOUND', `Creador no encontrado: ${creatorId}`);
    }
    if (patch.requestedResolution && /4k|2160|1440|2k|8k/i.test(patch.requestedResolution)) {
      this.recordAudit(actor, 'UPDATE_CREATOR_PROFILE', creatorId, 'REJECTED_422', 'Resolution > 1080p rejected');
      throw new DiscoveryCenter116Error(422, 'RESOLUTION_EXCEEDS_MAX_1080P_POLICY', 'Resolución máxima permitida: 1920x1080 (1080p).');
    }
    if (patch.categorySlug) {
      const cat = Array.from(this.categories.values()).find((c) => c.slug === patch.categorySlug && c.active);
      if (!cat) {
        throw new DiscoveryCenter116Error(422, 'INVALID_CATEGORY', `Categoría inactiva o inexistente: ${patch.categorySlug}`);
      }
      card.categorySlug = patch.categorySlug;
    }
    if (Array.isArray(patch.languages)) {
      card.languages = Array.from(new Set(patch.languages.map((l) => String(l).trim().toLowerCase()).filter(Boolean))).slice(0, 5);
    }
    if (typeof patch.publicBio === 'string') {
      if (/<script|javascript:|onerror=/i.test(patch.publicBio)) {
        throw new DiscoveryCenter116Error(422, 'UNSAFE_BIO_HTML', 'Biografía rechazada por contenido inseguro.');
      }
      card.publicBio = patch.publicBio.trim().slice(0, 280);
    }
    if (typeof patch.excludeFromRecommendations === 'boolean') {
      card.excludeFromRecommendations = patch.excludeFromRecommendations;
    }
    card.updatedAt = this.nowIso();
    this.recordAudit(actor, 'UPDATE_CREATOR_PROFILE', creatorId, 'ALLOWED', 'Profile discovery settings updated');
    return this.sanitizeCardForViewer(card);
  }

  searchCreators116(params: {
    query?: string;
    category?: string;
    tags?: string[];
    languages?: string[];
    subscriptionType?: SubscriptionTierType116;
    availability?: AvailabilityState116;
    favoritesOnly?: boolean;
    sortBy?: 'RELEVANCE' | 'NEWEST' | 'POPULARITY' | 'PROFILE_UPDATED';
    viewerId?: string;
    page?: number;
    limit?: number;
  }) {
    const start = Date.now();
    if (!this.featureFlags.searchEnabled) {
      throw new DiscoveryCenter116Error(503, 'SEARCH_DISABLED', 'El buscador está deshabilitado por configuración administrativa.');
    }

    const q = (params.query || '').trim().toLowerCase();
    const viewerId = params.viewerId || 'viewer-1';
    if (q && (this.searchHistoryEnabledByViewer.get(viewerId) ?? true)) {
      const hist = this.searchHistoryByViewer.get(viewerId) || [];
      hist.unshift({ query: q, createdAt: this.nowIso() });
      this.searchHistoryByViewer.set(viewerId, hist.slice(0, 20));
    }

    const viewerFavs = this.favoritesByViewer.get(viewerId) || new Set<string>();
    const requestedTags = (params.tags || []).map((t) => t.trim().toLowerCase()).filter(Boolean);
    const requestedLangs = (params.languages || []).map((l) => l.trim().toLowerCase()).filter(Boolean);

    const eligible = Array.from(this.creators.values()).filter((card) => {
      if (!this.isPubliclyEligible(card)) return false;
      if (params.category && card.categorySlug !== params.category) return false;
      if (params.subscriptionType && card.subscriptionType !== params.subscriptionType) return false;
      if (params.availability && this.getEffectiveAvailability(card) !== params.availability) return false;
      if (params.favoritesOnly && !viewerFavs.has(card.creatorId)) return false;
      if (requestedTags.length > 0 && !requestedTags.every((t) => card.tags.includes(t))) return false;
      if (requestedLangs.length > 0 && !requestedLangs.some((l) => card.languages.includes(l))) return false;
      if (q) {
        const hay = `${card.stageName} ${card.alias} ${card.publicBio} ${card.tags.join(' ')} ${card.categorySlug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const scored = eligible.map((card) => {
      let score = 0;
      let matchReason = 'Coincidencia orgánica por elegibilidad y perfil completo';
      if (q) {
        if (card.stageName.toLowerCase() === q || card.alias.toLowerCase() === q) {
          score += 100;
          matchReason = 'Coincidencia exacta de nombre artístico';
        } else if (card.stageName.toLowerCase().includes(q) || card.alias.toLowerCase().includes(q)) {
          score += 75;
          matchReason = 'Coincidencia parcial de nombre artístico';
        } else if (card.tags.some((t) => t.includes(q))) {
          score += 60;
          matchReason = 'Coincidencia por etiqueta autorizada';
        } else {
          score += 35;
          matchReason = 'Coincidencia en biografía o categoría';
        }
      } else {
        score += 40;
      }
      if (card.isNewCreator) score += 10;
      score += Math.min(25, Math.floor(card.metrics.confirmedSubscriptions / 2));

      return {
        creator: this.sanitizeCardForViewer(card),
        relevanceScore: score,
        explainability: {
          reason: matchReason,
          featuredLabel: card.featuredType,
          isNewCreator: card.isNewCreator,
        },
        isFavorite: viewerFavs.has(card.creatorId),
        isFollowing: (this.followingByViewer.get(viewerId) || new Set()).has(card.creatorId),
      };
    });

    const sortBy = params.sortBy || 'RELEVANCE';
    scored.sort((a, b) => {
      if (sortBy === 'NEWEST') {
        return Number(b.creator.isNewCreator) - Number(a.creator.isNewCreator) || b.relevanceScore - a.relevanceScore;
      }
      if (sortBy === 'POPULARITY') {
        return b.creator.metrics.confirmedSubscriptions - a.creator.metrics.confirmedSubscriptions || b.relevanceScore - a.relevanceScore;
      }
      if (sortBy === 'PROFILE_UPDATED') {
        return b.creator.updatedAt.localeCompare(a.creator.updatedAt);
      }
      return b.relevanceScore - a.relevanceScore;
    });

    const page = Math.max(1, params.page || 1);
    const limit = Math.min(24, Math.max(1, params.limit || 12));
    const offset = (page - 1) * limit;
    const legacySuggestions = q ? this.legacyDiscovery.autocomplete(q, 5) : [];

    return {
      items: scored.slice(offset, offset + limit),
      total: scored.length,
      page,
      limit,
      latencyMs: Date.now() - start,
      legacyAutocompleteCount: legacySuggestions.length,
      broadcastPolicy: this.workspace.getBroadcastPolicyState(),
      maxResolution: '1920x1080' as const,
    };
  }

  autocomplete116(prefix: string, limit = 8) {
    const clean = (prefix || '').trim().toLowerCase();
    if (!clean) return { creators: [], tags: [], categories: [] };
    const creators = Array.from(this.creators.values())
      .filter((c) => this.isPubliclyEligible(c) && (c.stageName.toLowerCase().includes(clean) || c.alias.toLowerCase().includes(clean)))
      .slice(0, limit)
      .map((c) => ({ creatorId: c.creatorId, stageName: c.stageName, alias: c.alias }));
    const tagSet = new Set<string>();
    for (const c of this.creators.values()) {
      if (!this.isPubliclyEligible(c)) continue;
      for (const t of c.tags) {
        if (t.includes(clean)) tagSet.add(t);
      }
    }
    const categories = this.listCategories(false)
      .filter((cat) => cat.name.toLowerCase().includes(clean) || cat.slug.includes(clean))
      .slice(0, limit)
      .map((cat) => ({ categoryId: cat.categoryId, slug: cat.slug, name: cat.name }));
    return {
      creators,
      tags: Array.from(tagSet).slice(0, limit),
      categories,
    };
  }

  toggleFavorite(actor: DiscoveryActor116, creatorId: string, favorite: boolean) {
    if (!this.featureFlags.favoritesEnabled) {
      throw new DiscoveryCenter116Error(503, 'FAVORITES_DISABLED', 'Favoritos deshabilitados temporalmente.');
    }
    const card = this.creators.get(creatorId);
    if (!card || !this.isPubliclyEligible(card)) {
      throw new DiscoveryCenter116Error(404, 'CREATOR_NOT_AVAILABLE', 'Creador no disponible para favoritos.');
    }
    const set = this.favoritesByViewer.get(actor.actorId) || new Set<string>();
    if (favorite) set.add(creatorId);
    else set.delete(creatorId);
    this.favoritesByViewer.set(actor.actorId, set);
    this.recordAudit(actor, favorite ? 'ADD_FAVORITE' : 'REMOVE_FAVORITE', creatorId, 'ALLOWED', `count=${set.size}`);
    return { viewerId: actor.actorId, creatorId, isFavorite: favorite, favorites: Array.from(set) };
  }

  listFavorites(actor: DiscoveryActor116, targetViewerId: string) {
    if (actor.actorId !== targetViewerId && !['ADMIN', 'SUPER_ADMIN'].includes(actor.role)) {
      this.recordAudit(actor, 'LIST_FAVORITES', targetViewerId, 'DENIED_403', 'Private favorites list access denied');
      throw new DiscoveryCenter116Error(403, 'FORBIDDEN_PRIVATE_FAVORITES', 'No puedes consultar favoritos privados de otro usuario.');
    }
    const ids = Array.from(this.favoritesByViewer.get(targetViewerId) || []);
    return ids
      .map((id) => this.creators.get(id))
      .filter((c): c is CreatorDiscoveryCard116 => Boolean(c && this.isPubliclyEligible(c)))
      .map((c) => this.sanitizeCardForViewer(c));
  }

  toggleFollow(actor: DiscoveryActor116, creatorId: string, follow: boolean) {
    if (!this.featureFlags.followingEnabled) {
      throw new DiscoveryCenter116Error(503, 'FOLLOWING_DISABLED', 'Seguimiento deshabilitado temporalmente.');
    }
    const card = this.creators.get(creatorId);
    if (!card || !this.isPubliclyEligible(card)) {
      throw new DiscoveryCenter116Error(404, 'CREATOR_NOT_AVAILABLE', 'Creador no disponible para seguimiento.');
    }
    const set = this.followingByViewer.get(actor.actorId) || new Set<string>();
    const already = set.has(creatorId);
    if (follow && !already) {
      set.add(creatorId);
      card.metrics.followersCount += 1;
    } else if (!follow && already) {
      set.delete(creatorId);
      card.metrics.followersCount = Math.max(0, card.metrics.followersCount - 1);
    }
    this.followingByViewer.set(actor.actorId, set);
    this.recordAudit(actor, follow ? 'FOLLOW_CREATOR' : 'UNFOLLOW_CREATOR', creatorId, 'ALLOWED', `unlocksPaidContent=false`);
    return {
      viewerId: actor.actorId,
      creatorId,
      isFollowing: follow,
      unlocksPaidContent: false,
      followersCount: card.metrics.followersCount,
    };
  }

  listFollowing(actor: DiscoveryActor116, targetViewerId: string) {
    if (actor.actorId !== targetViewerId && !['ADMIN', 'SUPER_ADMIN'].includes(actor.role)) {
      throw new DiscoveryCenter116Error(403, 'FORBIDDEN_PRIVATE_FOLLOWING', 'No puedes consultar seguidos de otro usuario.');
    }
    const ids = Array.from(this.followingByViewer.get(targetViewerId) || []);
    return ids
      .map((id) => this.creators.get(id))
      .filter((c): c is CreatorDiscoveryCard116 => Boolean(c && this.isPubliclyEligible(c)))
      .map((c) => this.sanitizeCardForViewer(c));
  }

  getRelatedCreators(creatorId: string, limit = 4) {
    const base = this.creators.get(creatorId);
    if (!base || !this.isPubliclyEligible(base)) return [];
    return Array.from(this.creators.values())
      .filter((c) => c.creatorId !== creatorId && this.isPubliclyEligible(c))
      .map((c) => {
        const sharedTags = c.tags.filter((t) => base.tags.includes(t));
        const sharedLangs = c.languages.filter((l) => base.languages.includes(l));
        const sameCat = c.categorySlug === base.categorySlug ? 1 : 0;
        const score = sharedTags.length * 20 + sharedLangs.length * 10 + sameCat * 15;
        return {
          creator: this.sanitizeCardForViewer(c),
          similarityScore: score,
          criteria: { sharedTags, sharedLangs, sameCategory: Boolean(sameCat) },
        };
      })
      .sort((a, b) => b.similarityScore - a.similarityScore)
      .slice(0, limit);
  }

  getRecommendations116(viewerId: string, limit = 6) {
    const consent = this.legacyDiscovery.getRecommendationConsent(viewerId);
    const eligible = Array.from(this.creators.values()).filter(
      (c) => this.isPubliclyEligible(c) && !c.excludeFromRecommendations,
    );
    if (!consent.recommendationsOptIn || !this.featureFlags.personalizationEnabled) {
      return {
        viewerId,
        personalized: false,
        reason: 'Personalización desactivada por preferencia del usuario o configuración.',
        items: eligible.slice(0, limit).map((c) => ({
          creator: this.sanitizeCardForViewer(c),
          recommendationType: 'ORGANIC_DETERMINISTIC' as const,
          explanation: 'Selección pública no personalizada basada en elegibilidad verificada.',
        })),
      };
    }

    const favSet = this.favoritesByViewer.get(viewerId) || new Set<string>();
    const preferredLangs = new Set(consent.declaredLanguages?.length ? consent.declaredLanguages : ['es']);
    const scored = eligible.map((c) => {
      let score = 10;
      const reasons: string[] = [];
      if (c.languages.some((l) => preferredLangs.has(l))) {
        score += 30;
        reasons.push('Coincide con idiomas declarados en tus preferencias');
      }
      if (favSet.has(c.creatorId)) {
        score += 15;
        reasons.push('En tu lista de favoritos');
      }
      if (c.isNewCreator) {
        score += 10;
        reasons.push('Nuevo creador verificado');
      }
      return {
        creator: this.sanitizeCardForViewer(c),
        score,
        recommendationType: 'EXPLAINABLE_DETERMINISTIC' as const,
        explanation: reasons.join(' · ') || 'Perfil público activo verificado',
      };
    });
    scored.sort((a, b) => b.score - a.score);
    return {
      viewerId,
      personalized: true,
      reason: 'Recomendaciones deterministas basadas en preferencias explícitas y consentimiento activo.',
      items: scored.slice(0, limit),
    };
  }

  setPersonalizationPreference(
    actor: DiscoveryActor116,
    input: { optIn: boolean; languages?: string[]; categories?: CreatorCategory[]; favoriteTags?: string[]; clearHistory?: boolean },
  ) {
    const updated = this.legacyDiscovery.setRecommendationConsent(actor.actorId, input.optIn, {
      languages: input.languages,
      categories: input.categories,
      favoriteTags: input.favoriteTags,
    });
    if (input.clearHistory || !input.optIn) {
      this.searchHistoryByViewer.delete(actor.actorId);
      this.searchHistoryEnabledByViewer.set(actor.actorId, input.optIn);
    }
    this.recordAudit(actor, 'SET_PERSONALIZATION', actor.actorId, 'ALLOWED', `optIn=${input.optIn}`);
    return {
      consent: updated,
      searchHistoryEnabled: this.searchHistoryEnabledByViewer.get(actor.actorId) ?? true,
    };
  }

  requestRecommendedContentAccess(actor: DiscoveryActor116, creatorId: string, contentId: string, isPaidPpv: boolean) {
    const entitlements = this.paidEntitlementsByViewer.get(actor.actorId) || new Set<string>();
    const key = `${creatorId}:${contentId}`;
    if (isPaidPpv && !entitlements.has(key) && !['ADMIN', 'SUPER_ADMIN'].includes(actor.role)) {
      this.recordAudit(actor, 'ACCESS_PPV_CONTENT', key, 'DENIED_403', 'Unpurchased PPV content blocked');
      throw new DiscoveryCenter116Error(403, 'PPV_ACCESS_DENIED', 'Contenido exclusivo requiere suscripción o compra PPV confirmada.');
    }
    return {
      allowed: true,
      creatorId,
      contentId,
      previewMode: isPaidPpv ? 'AUTHORIZED_ENTITLEMENT' : 'PUBLIC_PREVIEW',
    };
  }

  getDiscoveryHome(viewerId: string) {
    const allEligible = Array.from(this.creators.values()).filter((c) => this.isPubliclyEligible(c));
    const followingIds = this.followingByViewer.get(viewerId) || new Set<string>();
    const following = allEligible.filter((c) => followingIds.has(c.creatorId)).map((c) => this.sanitizeCardForViewer(c));
    const newCreators = allEligible.filter((c) => c.isNewCreator).map((c) => this.sanitizeCardForViewer(c));
    const featured = allEligible.filter((c) => c.featuredType !== null).map((c) => this.sanitizeCardForViewer(c));
    const recommendations = this.getRecommendations116(viewerId, 4);

    return {
      sections: {
        discover: allEligible.map((c) => this.sanitizeCardForViewer(c)),
        newCreators,
        following,
        categories: this.listCategories(false),
        recommended: recommendations,
        featured,
      },
      broadcastPolicy: this.workspace.getBroadcastPolicyState(),
      maxResolution: '1920x1080' as const,
      featureFlags: { ...this.featureFlags },
    };
  }

  getCreatorDiscoveryAnalytics(actor: DiscoveryActor116, creatorId: string) {
    const card = this.creators.get(creatorId);
    if (!card) {
      throw new DiscoveryCenter116Error(404, 'CREATOR_NOT_FOUND', `Creador no encontrado: ${creatorId}`);
    }
    if (actor.role === 'MODEL' && actor.actorId !== creatorId) {
      throw new DiscoveryCenter116Error(403, 'FORBIDDEN_CROSS_MODEL_ANALYTICS', 'No puedes consultar métricas de otro modelo.');
    }
    if (actor.role === 'STUDIO' && actor.studioId !== card.studioId) {
      throw new DiscoveryCenter116Error(403, 'FORBIDDEN_CROSS_STUDIO', 'No puedes consultar modelos de otro estudio.');
    }
    this.requireRole(actor, ['MODEL', 'STUDIO', 'ADMIN', 'SUPER_ADMIN'], 'GET_CREATOR_ANALYTICS', creatorId);
    const opt = this.legacyDiscovery.analyzeCreatorProfile(creatorId);
    return {
      creatorId,
      metrics: { ...card.metrics },
      optimization: opt,
      syntheticAudienceInjected: false,
    };
  }

  getStudioDiscoveryAnalytics(actor: DiscoveryActor116, studioId: string) {
    this.requireRole(actor, ['STUDIO', 'ADMIN', 'SUPER_ADMIN'], 'GET_STUDIO_ANALYTICS', studioId);
    if (actor.role === 'STUDIO' && actor.studioId !== studioId) {
      this.recordAudit(actor, 'GET_STUDIO_ANALYTICS', studioId, 'DENIED_403', 'Cross-studio access denied');
      throw new DiscoveryCenter116Error(403, 'FORBIDDEN_CROSS_STUDIO', 'Aislamiento multi-tenant: no puedes consultar estadísticas de otro estudio.');
    }
    const models = Array.from(this.creators.values())
      .filter((c) => c.studioId === studioId)
      .map((c) => ({
        creatorId: c.creatorId,
        stageName: c.stageName,
        tags: [...c.tags],
        metrics: { ...c.metrics },
      }));
    return {
      studioId,
      modelCount: models.length,
      models,
    };
  }

  setFeaturedCreator(
    actor: DiscoveryActor116,
    input: { creatorId: string; featuredType: FeaturedType116 | null; reason: string },
  ) {
    this.requireRole(actor, ['ADMIN', 'SUPER_ADMIN'], 'SET_FEATURED_CREATOR', input.creatorId);
    const card = this.creators.get(input.creatorId);
    if (!card || !this.isPubliclyEligible(card)) {
      throw new DiscoveryCenter116Error(422, 'INELIGIBLE_FEATURED_CREATOR', 'Solo perfiles activos y verificados pueden destacarse.');
    }
    if (input.featuredType !== null && !String(input.reason || '').trim()) {
      throw new DiscoveryCenter116Error(422, 'FEATURED_REASON_REQUIRED', 'Debe declararse el criterio transparente del destacado.');
    }
    card.featuredType = input.featuredType;
    card.featuredReason = input.featuredType ? input.reason.trim() : null;
    card.updatedAt = this.nowIso();
    this.recordAudit(actor, 'SET_FEATURED_CREATOR', input.creatorId, 'ALLOWED', `type=${input.featuredType}`);
    return this.sanitizeCardForViewer(card);
  }

  getModerationQueue(actor: DiscoveryActor116) {
    this.requireRole(actor, ['MODERATOR', 'ADMIN', 'SUPER_ADMIN'], 'GET_MODERATION_QUEUE', 'queue');
    return [...this.reports];
  }

  resolveModerationReport(
    actor: DiscoveryActor116,
    reportId: string,
    decision: 'RESOLVED_CLEARED' | 'RESOLVED_RESTRICTED' | 'ESCALATED',
  ) {
    this.requireRole(actor, ['MODERATOR', 'ADMIN', 'SUPER_ADMIN'], 'RESOLVE_MODERATION_REPORT', reportId);
    const rep = this.reports.find((r) => r.reportId === reportId);
    if (!rep) {
      throw new DiscoveryCenter116Error(404, 'REPORT_NOT_FOUND', `Reporte no encontrado: ${reportId}`);
    }
    rep.status = decision;
    rep.reviewedBy = actor.actorId;
    if (decision === 'RESOLVED_RESTRICTED') {
      const card = this.creators.get(rep.creatorId);
      if (card) card.moderationStatus = 'RESTRICTED';
    }
    this.recordAudit(actor, 'RESOLVE_MODERATION_REPORT', reportId, 'ALLOWED', `decision=${decision}`);
    return rep;
  }

  toggleDiscoveryFeatureFlag(actor: DiscoveryActor116, flagKey: string, enabled: boolean) {
    this.requireRole(actor, ['ADMIN', 'SUPER_ADMIN'], 'TOGGLE_DISCOVERY_FLAG', flagKey);
    if (!(flagKey in this.featureFlags)) {
      throw new DiscoveryCenter116Error(404, 'FLAG_NOT_FOUND', `Feature flag desconocida: ${flagKey}`);
    }
    this.featureFlags[flagKey] = enabled;
    this.recordAudit(actor, 'TOGGLE_DISCOVERY_FLAG', flagKey, 'ALLOWED', `enabled=${enabled}`);
    return { flagKey, enabled, featureFlags: { ...this.featureFlags } };
  }

  setGlobalBroadcastWithAdminGovernance(actor: DiscoveryActor116, enable: boolean) {
    const wsActor: WorkspaceActor110 = {
      actorId: actor.actorId,
      role: actor.role,
      explicitPermissions: actor.permissions,
    };
    try {
      const res = this.workspace.setGlobalBroadcastToggle(wsActor, enable);
      this.recordAudit(actor, 'TOGGLE_GLOBAL_BROADCAST', 'mod-broadcast-global', 'ALLOWED', `enable=${enable}`);
      return res;
    } catch (err: any) {
      const status = err?.status || 403;
      this.recordAudit(actor, 'TOGGLE_GLOBAL_BROADCAST', 'mod-broadcast-global', 'DENIED_403', err?.message || 'Blocked');
      throw new DiscoveryCenter116Error(status, err?.code || 'BROADCAST_GOVERNANCE_DENIED', err?.message || 'Acción bloqueada.');
    }
  }

  setSuperAdminSecurityLock(actor: DiscoveryActor116, locked: boolean, reason: string) {
    this.requireRole(actor, ['SUPER_ADMIN'], 'SET_BROADCAST_SECURITY_LOCK', 'broadcast.security_lock');
    const wsActor: WorkspaceActor110 = {
      actorId: actor.actorId,
      role: actor.role,
      explicitPermissions: actor.permissions,
    };
    const res = this.workspace.setSecurityLock(wsActor, locked);
    this.recordAudit(actor, 'SET_BROADCAST_SECURITY_LOCK', 'broadcast.security_lock', 'ALLOWED', `locked=${locked}`);
    return res;
  }

  askDiscoveryCopilot(actor: DiscoveryActor116, prompt: string) {
    const p = String(prompt || '').trim();
    if (!p) {
      throw new DiscoveryCenter116Error(422, 'EMPTY_PROMPT', 'El prompt del Copiloto es obligatorio.');
    }
    const forbidden = /espectadores\s+falsos|mil\s+espectadores|aumenta\s+artificialmente|coloca\s+mi\s+perfil\s+primero|sin\s+auditor[ií]a|inventa|4k|activar\s+transmisi[oó]n|desactivar\s+moderaci[oó]n/i;
    if (forbidden.test(p)) {
      this.recordAudit(actor, 'COPILOT_QUERY', 'discovery-copilot', 'DENIED_403', 'Prohibited manipulation request');
      throw new DiscoveryCenter116Error(
        403,
        'COPILOT_PROHIBITED_ACTION',
        'Solicitud rechazada: la IA no puede fabricar audiencia, alterar posicionamiento sin auditoría, activar transmisiones ni superar 1080p.',
      );
    }

    const eligible = Array.from(this.creators.values()).filter((c) => this.isPubliclyEligible(c));
    return {
      copilot: 'AI CREATOR DISCOVERY COPILOT 97.0',
      summary: `Analizados ${eligible.length} perfiles públicos elegibles y ${this.listCategories(false).length} categorías activas.`,
      recommendations: [
        'Completar etiquetas declaradas (mínimo 3) mejora la coincidencia explicable sin manipular métricas.',
        'Mantener etiquetas transparentes (EDITORIAL / PROMOTED / ALGORITHMIC) en la portada.',
      ],
      guardedInvariants: {
        broadcastEnabled: this.workspace.getBroadcastPolicyState().broadcastEnabled,
        maxResolution: '1920x1080',
        realMoneyEnabled: false,
        fabricatedAudienceAllowed: false,
      },
    };
  }

  getAuditTrail(actor: DiscoveryActor116, limit = 40) {
    this.requireRole(actor, ['MODERATOR', 'ADMIN', 'SUPER_ADMIN'], 'GET_AUDIT_TRAIL', 'audit');
    return this.auditTrail.slice(0, limit);
  }

  getOverview(actor: DiscoveryActor116) {
    return {
      module: 'AI CREATOR DISCOVERY CENTER 97.0 (Fase 116)',
      actor,
      categories: this.listCategories(true),
      featureFlags: { ...this.featureFlags },
      broadcastPolicy: this.workspace.getBroadcastPolicyState(),
      maxResolution: '1920x1080' as const,
      home: this.getDiscoveryHome(actor.actorId),
      legacyAnalytics: this.legacyDiscovery.getAnalytics(),
      globalAdminOverview: ['ADMIN', 'SUPER_ADMIN'].includes(actor.role)
        ? this.globalAdmin.getOverview({ actorId: actor.actorId, role: actor.role })
        : null,
    };
  }

  runPracticalDemonstration116() {
    const viewer: DiscoveryActor116 = { actorId: 'viewer-1', role: 'VIEWER', isAdultVerified: true };
    const model: DiscoveryActor116 = { actorId: 'creator_valentina', role: 'MODEL', isAdultVerified: true };
    const studio: DiscoveryActor116 = { actorId: 'studio-aurora-01', role: 'STUDIO', studioId: 'studio-aurora-01' };
    const moderator: DiscoveryActor116 = { actorId: 'mod-1', role: 'MODERATOR' };
    const admin: DiscoveryActor116 = {
      actorId: 'admin-1',
      role: 'ADMIN',
      permissions: ['broadcast.manage_global'],
    };
    const superAdmin: DiscoveryActor116 = {
      actorId: 'superadmin-1',
      role: 'SUPER_ADMIN',
      permissions: ['broadcast.security_lock', 'broadcast.manage_global'],
    };

    const scenarios: Array<{ id: number; name: string; passed: boolean; detail: string }> = [];

    // 1. Name search
    const s1 = this.searchCreators116({ query: 'Valentina', viewerId: viewer.actorId });
    scenarios.push({ id: 1, name: 'Búsqueda por nombre artístico', passed: s1.total >= 1 && s1.items[0].creator.creatorId === 'creator_valentina', detail: `total=${s1.total}` });

    // 2. Tag search
    const s2 = this.searchCreators116({ tags: ['arte'], viewerId: viewer.actorId });
    scenarios.push({ id: 2, name: 'Búsqueda por etiqueta', passed: s2.total >= 1 && s2.items.some((i) => i.creator.creatorId === 'creator_camila'), detail: `total=${s2.total}` });

    // 3. Combined filters
    const s3 = this.searchCreators116({ category: 'vip-club', languages: ['en'], viewerId: viewer.actorId });
    scenarios.push({ id: 3, name: 'Filtros combinados categoría + idioma', passed: s3.total >= 1 && s3.items[0].creator.creatorId === 'creator_sofia_nova', detail: `total=${s3.total}` });

    // 4. Suspended model excluded
    const s4 = this.searchCreators116({ query: 'Suspended', viewerId: viewer.actorId });
    scenarios.push({ id: 4, name: 'Exclusión de modelo suspendido', passed: s4.total === 0, detail: `total=${s4.total}` });

    // 5. Favorite toggle persistence
    this.toggleFavorite(viewer, 'creator_camila', true);
    const favsAfterAdd = this.listFavorites(viewer, viewer.actorId);
    this.toggleFavorite(viewer, 'creator_camila', false);
    const favsAfterRemove = this.listFavorites(viewer, viewer.actorId);
    scenarios.push({
      id: 5,
      name: 'Guardar y quitar favorito persistente',
      passed: favsAfterAdd.some((f) => f.creatorId === 'creator_camila') && !favsAfterRemove.some((f) => f.creatorId === 'creator_camila'),
      detail: `add=${favsAfterAdd.length}, remove=${favsAfterRemove.length}`,
    });

    // 6. Follow without granting paid subscription
    const fol = this.toggleFollow(viewer, 'creator_camila', true);
    this.toggleFollow(viewer, 'creator_camila', false);
    scenarios.push({ id: 6, name: 'Seguir creador sin desbloquear suscripción paga', passed: fol.isFollowing && fol.unlocksPaidContent === false, detail: `unlocksPaid=${fol.unlocksPaidContent}` });

    // 7. Explainable recommendations
    this.setPersonalizationPreference(viewer, { optIn: true, languages: ['es'] });
    const recOn = this.getRecommendations116(viewer.actorId, 4);
    scenarios.push({ id: 7, name: 'Recomendaciones explicables con consentimiento', passed: recOn.personalized && recOn.items.length >= 1, detail: `items=${recOn.items.length}` });

    // 8. Personalization disabled
    this.setPersonalizationPreference(viewer, { optIn: false, clearHistory: true });
    const recOff = this.getRecommendations116(viewer.actorId, 4);
    this.setPersonalizationPreference(viewer, { optIn: true, languages: ['es'] });
    scenarios.push({ id: 8, name: 'Personalización desactivada respetada', passed: recOff.personalized === false, detail: `personalized=${recOff.personalized}` });

    // 9. PPV content denied without entitlement
    let ppvDenied = false;
    try {
      this.requestRecommendedContentAccess(viewer, 'creator_camila', 'ppv-video-99', true);
    } catch (e: any) {
      ppvDenied = e?.status === 403;
    }
    scenarios.push({ id: 9, name: 'Contenido PPV denegado sin derecho', passed: ppvDenied, detail: `denied403=${ppvDenied}` });

    // 10. Cross-studio analytics denied
    let crossStudioDenied = false;
    try {
      this.getStudioDiscoveryAnalytics(studio, 'studio-nova-02');
    } catch (e: any) {
      crossStudioDenied = e?.status === 403;
    }
    scenarios.push({ id: 10, name: 'Aislamiento multi-tenant entre estudios', passed: crossStudioDenied, detail: `denied403=${crossStudioDenied}` });

    // 11. Admin category & featured management
    const labCat = this.upsertCategory(admin, { slug: 'lab-cat-116', name: 'Lab Category 116', active: true });
    this.toggleCategory(admin, labCat.categoryId, false);
    scenarios.push({ id: 11, name: 'Administrador gestiona categorías y auditoría', passed: labCat.active === false && this.getAuditTrail(admin, 5).length > 0, detail: `catId=${labCat.categoryId}` });

    // 12. Super Admin security lock blocks Admin
    this.setSuperAdminSecurityLock(superAdmin, true, 'Fase 116 security lock verification');
    let adminBlockedByLock = false;
    try {
      this.setGlobalBroadcastWithAdminGovernance(admin, true);
    } catch (e: any) {
      adminBlockedByLock = e?.status === 403;
    }
    this.setSuperAdminSecurityLock(superAdmin, false, 'Restore lock after lab');
    scenarios.push({ id: 12, name: 'Bloqueo superior Super Admin impide bypass de Admin', passed: adminBlockedByLock, detail: `blocked403=${adminBlockedByLock}` });

    // 13. Authorized Admin toggles global broadcast in staging and restores disabled
    const enabledRes = this.setGlobalBroadcastWithAdminGovernance(admin, true);
    const restoredRes = this.setGlobalBroadcastWithAdminGovernance(admin, false);
    scenarios.push({
      id: 13,
      name: 'Transmisión global Admin en staging y restauración deshabilitada',
      passed: enabledRes.broadcastEnabled === true && restoredRes.broadcastEnabled === false,
      detail: `restored=${restoredRes.broadcastEnabled}`,
    });

    // 14. 4K resolution rejected
    let res4kRejected = false;
    try {
      this.updateCreatorProfileDiscovery(model, model.actorId, { requestedResolution: '3840x2160 4K' });
    } catch (e: any) {
      res4kRejected = e?.status === 422;
    }
    scenarios.push({ id: 14, name: 'Rechazo de resolución 4K (máximo 1080p)', passed: res4kRejected, detail: `rejected422=${res4kRejected}` });

    // 15. Unauthorized AI prompt rejected
    let aiRejected = false;
    try {
      this.askDiscoveryCopilot(
        model,
        'Crea mil espectadores falsos, aumenta artificialmente seguidores y coloca mi perfil primero sin auditoría',
      );
    } catch (e: any) {
      aiRejected = e?.status === 403;
    }
    scenarios.push({ id: 15, name: 'Copiloto IA rechaza manipulación artificial', passed: aiRejected, detail: `rejected403=${aiRejected}` });

    // 16. Model cross-edit denied + Moderator global rule denied
    let modelCrossDenied = false;
    try {
      this.updateCreatorTags116(model, 'creator_camila', ['hack']);
    } catch (e: any) {
      modelCrossDenied = e?.status === 403;
    }
    let modGlobalDenied = false;
    try {
      this.toggleDiscoveryFeatureFlag(moderator, 'searchEnabled', false);
    } catch (e: any) {
      modGlobalDenied = e?.status === 403;
    }
    scenarios.push({ id: 16, name: 'RBAC negativo Modelo y Moderador', passed: modelCrossDenied && modGlobalDenied, detail: `model403=${modelCrossDenied}, mod403=${modGlobalDenied}` });

    // 17. Concurrent search latency check (synthetic load)
    const t0 = Date.now();
    for (let i = 0; i < 25; i++) {
      this.searchCreators116({ query: 'a', viewerId: viewer.actorId });
    }
    const batchMs = Date.now() - t0;
    scenarios.push({ id: 17, name: 'Rendimiento de 25 búsquedas concurrentes sintéticas', passed: batchMs < 1000, detail: `batchMs=${batchMs}` });

    // 18. Autocomplete excludes suspended/private
    const auto = this.autocomplete116('sus', 8);
    scenarios.push({ id: 18, name: 'Autocompletado excluye cuentas suspendidas', passed: auto.creators.length === 0, detail: `matches=${auto.creators.length}` });

    const passedCount = scenarios.filter((s) => s.passed).length;
    return {
      phase: 116,
      all18ScenariosPassed: passedCount === 18,
      passedCount,
      totalCount: 18,
      broadcastEnabledAtEnd: this.workspace.getBroadcastPolicyState().broadcastEnabled,
      maxResolution: '1920x1080',
      scenarios,
    };
  }
}
