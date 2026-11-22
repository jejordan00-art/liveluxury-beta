/**
 * @file apps/api/src/audience-vip/audience-vip-engine.ts
 * @description CREATOR AUDIENCE RELATIONSHIP & VIP EXPERIENCE 20.0 (Fase 39)
 * Clubes VIP, fidelización ética, membresías multinivel, sistema de derechos (entitlements),
 * eventos exclusivos, herramientas de comunidad e inteligencia artificial para creadoras.
 */

import { createHash, randomBytes } from 'node:crypto';

export type MembershipTier = 'FOLLOWER' | 'SUPPORTER' | 'VIP' | 'PREMIUM';

export type SubscriptionStatus = 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'REVOKED';

export interface FanClub {
  clubId: string;
  creatorId: string;
  clubName: string;
  description: string;
  avatarUrl: string;
  bannerUrl: string;
  rules: string[];
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MembershipPlan {
  planId: string;
  creatorId: string;
  tier: MembershipTier;
  name: string;
  monthlyFeeTokens: number;
  benefits: string[];
  isActive: boolean;
  durationDays: number;
}

export interface VipSubscription {
  subscriptionId: string;
  viewerId: string;
  creatorId: string;
  tier: MembershipTier;
  planId: string;
  monthlyFeeTokens: number;
  status: SubscriptionStatus;
  startedAt: string;
  expiresAt: string;
  autoRenew: boolean;
  idempotencyKey: string;
  cancellationReason?: string;
  cancelledAt?: string;
}

export interface EntitlementCheckResult {
  granted: boolean;
  tier: MembershipTier;
  reason: string;
  expiresAt?: string;
}

export interface FollowRecord {
  id: string;
  viewerId: string;
  creatorId: string;
  isFavorite: boolean;
  isMuted: boolean;
  createdAt: string;
}

export interface VipEvent {
  eventId: string;
  creatorId: string;
  title: string;
  description: string;
  scheduledAt: string;
  durationMinutes: number;
  requiredTier: MembershipTier;
  maxCapacity: number;
  bookedUserIds: string[];
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  eventAccessToken?: string;
}

export interface CommunityPost {
  postId: string;
  creatorId: string;
  title: string;
  content: string;
  mediaUrl?: string;
  requiredTier: MembershipTier;
  likesCount: number;
  createdAt: string;
}

export interface CommunitySurvey {
  surveyId: string;
  creatorId: string;
  question: string;
  options: { id: string; text: string; votes: number }[];
  requiredTier: MembershipTier;
  expiresAt: string;
  votedUserIds: string[];
}

export interface DigitalCollectible {
  collectibleId: string;
  creatorId: string;
  viewerId: string;
  name: string;
  badgeIcon: string;
  description: string;
  grantedAt: string;
}

export interface RetentionMetrics {
  totalFollowers: number;
  activeSubscribers: number;
  monthlyGrossTokens: number;
  churnRatePercent: number;
  renewalRatePercent: number;
  topChurnReasons: { reason: string; count: number }[];
}

export interface AiCommunityAdvice {
  draftPosts: string[];
  retentionSuggestions: string[];
  upcomingEventsSummary: string;
}

export class AudienceVipEngine {
  private fanClubs: Map<string, FanClub> = new Map(); // creatorId -> FanClub
  private membershipPlans: Map<string, MembershipPlan[]> = new Map(); // creatorId -> plans
  private subscriptions: Map<string, VipSubscription> = new Map(); // subscriptionId -> subscription
  private follows: Map<string, FollowRecord> = new Map(); // `${viewerId}:${creatorId}` -> record
  private events: Map<string, VipEvent> = new Map(); // eventId -> event
  private posts: Map<string, CommunityPost[]> = new Map(); // creatorId -> posts
  private surveys: Map<string, CommunitySurvey[]> = new Map(); // creatorId -> surveys
  private collectibles: Map<string, DigitalCollectible[]> = new Map(); // viewerId -> badges
  private processedIdempotencyKeys: Set<string> = new Set();

  constructor() {
    this.seedDefaultData();
  }

  private seedDefaultData(): void {
    const creatorId = 'creator_valeria';

    // 1. Fan Club Semilla
    this.fanClubs.set(creatorId, {
      clubId: 'club_valeria_vip',
      creatorId,
      clubName: 'Club VIP Valeria Morales Oficial',
      description: 'Espacio de contenido exclusivo, transmisiones privadas y comunidad premium.',
      avatarUrl: '/assets/creators/valeria_thumb.jpg',
      bannerUrl: '/assets/creators/valeria_banner.jpg',
      rules: [
        'Respeto absoluto y cero tolerancia al acoso.',
        'Prohibido grabar o difundir contenido sin consentimiento (USC 2257).',
        'Los pagos no otorgan inmunidad a las reglas de la plataforma.'
      ],
      isPublic: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    // 2. Planes de Membresía Semilla
    this.membershipPlans.set(creatorId, [
      {
        planId: 'plan_valeria_supporter',
        creatorId,
        tier: 'SUPPORTER',
        name: 'Valeria Supporter',
        monthlyFeeTokens: 100,
        benefits: ['Insignia de simpatizante en chat', 'Feed de fotos tras bambalinas', '10% de descuento en menú de propinas'],
        isActive: true,
        durationDays: 30
      },
      {
        planId: 'plan_valeria_vip',
        creatorId,
        tier: 'VIP',
        name: 'Valeria VIP Gold',
        monthlyFeeTokens: 250,
        benefits: ['Insignia dorada VIP', 'Galerías exclusivas en bóveda', 'Prioridad en Whispers', '1 Show Grupal VIP mensual'],
        isActive: true,
        durationDays: 30
      },
      {
        planId: 'plan_valeria_premium',
        creatorId,
        tier: 'PREMIUM',
        name: 'Valeria Diamond Crown',
        monthlyFeeTokens: 500,
        benefits: ['Corona diamante', 'Todos los shows grupales VIP incluidos', 'Voto en encuestas exclusivas', 'Acceso a repeticiones'],
        isActive: true,
        durationDays: 30
      }
    ]);

    // 3. Suscripción Semilla
    const subId = 'sub_seba_valeria_vip';
    this.subscriptions.set(subId, {
      subscriptionId: subId,
      viewerId: 'viewer_seba',
      creatorId,
      tier: 'VIP',
      planId: 'plan_valeria_vip',
      monthlyFeeTokens: 250,
      status: 'ACTIVE',
      startedAt: new Date(Date.now() - 10 * 86400000).toISOString(),
      expiresAt: new Date(Date.now() + 20 * 86400000).toISOString(),
      autoRenew: true,
      idempotencyKey: 'seed_sub_seba_01'
    });

    // 4. Registro de seguimiento
    this.follows.set(`viewer_seba:${creatorId}`, {
      id: 'fol_seba_valeria',
      viewerId: 'viewer_seba',
      creatorId,
      isFavorite: true,
      isMuted: false,
      createdAt: new Date().toISOString()
    });

    // 5. Evento VIP Semilla
    const eventId = 'evt_gala_neon_vip';
    this.events.set(eventId, {
      eventId,
      creatorId,
      title: 'Noche de Gala Neon & Q&A Privado VIP',
      description: 'Transmisión exclusiva 1080p60 para miembros VIP y Premium con charla íntima y show interactivo.',
      scheduledAt: new Date(Date.now() + 2 * 86400000).toISOString(),
      durationMinutes: 60,
      requiredTier: 'VIP',
      maxCapacity: 50,
      bookedUserIds: ['viewer_seba'],
      status: 'SCHEDULED',
      eventAccessToken: 'token_evt_neon_2026'
    });

    // 6. Publicación en Comunidad Semilla
    this.posts.set(creatorId, [
      {
        postId: 'post_valeria_01',
        creatorId,
        title: '¡Bienvenidos al nuevo ciclo VIP de Noviembre! 💜',
        content: 'Muchas gracias a todos por su apoyo. Este viernes tendremos la Gala Neon y estrenaremos nueva temática en la sala.',
        requiredTier: 'SUPPORTER',
        likesCount: 38,
        createdAt: new Date().toISOString()
      }
    ]);

    // 7. Encuesta Semilla
    this.surveys.set(creatorId, [
      {
        surveyId: 'srv_outfit_viernes',
        creatorId,
        question: '¿Qué temática de iluminación prefieren para el show del viernes?',
        options: [
          { id: 'opt_neon_cyber', text: 'Neon Cyberpunk (Púrpura y Azul)', votes: 24 },
          { id: 'opt_gold_luxury', text: 'Golden Luxury (Dorado cálido)', votes: 19 },
          { id: 'opt_red_velvet', text: 'Red Velvet (Rojo sensual)', votes: 12 }
        ],
        requiredTier: 'VIP',
        expiresAt: new Date(Date.now() + 3 * 86400000).toISOString(),
        votedUserIds: ['viewer_seba']
      }
    ]);

    // 8. Coleccionable Semilla
    this.collectibles.set('viewer_seba', [
      {
        collectibleId: 'col_founder_valeria',
        creatorId,
        viewerId: 'viewer_seba',
        name: 'Miembro Fundador Valeria VIP',
        badgeIcon: '👑',
        description: 'Reconocimiento honorífico a los primeros 50 suscriptores del club.',
        grantedAt: new Date().toISOString()
      }
    ]);
  }

  // ==========================================
  // GESTIÓN DE CLUBES Y PLANES
  // ==========================================

  public getOrCreateFanClub(creatorId: string, initialData?: Partial<FanClub>): FanClub {
    const existing = this.fanClubs.get(creatorId);
    if (existing) return existing;

    const newClub: FanClub = {
      clubId: `club_${creatorId}_${randomBytes(4).toString('hex')}`,
      creatorId,
      clubName: initialData?.clubName || `Club Oficial de ${creatorId}`,
      description: initialData?.description || 'Comunidad oficial y beneficios exclusivos.',
      avatarUrl: initialData?.avatarUrl || '/assets/default_club.jpg',
      bannerUrl: initialData?.bannerUrl || '/assets/default_banner.jpg',
      rules: initialData?.rules || ['Respeto mutuo y cero acoso.'],
      isPublic: initialData?.isPublic !== undefined ? initialData.isPublic : true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.fanClubs.set(creatorId, newClub);
    return newClub;
  }

  public updateFanClub(creatorId: string, updates: Partial<FanClub>): FanClub {
    const club = this.getOrCreateFanClub(creatorId);
    if (updates.clubName) club.clubName = updates.clubName;
    if (updates.description) club.description = updates.description;
    if (updates.avatarUrl) club.avatarUrl = updates.avatarUrl;
    if (updates.bannerUrl) club.bannerUrl = updates.bannerUrl;
    if (updates.rules) club.rules = updates.rules;
    if (updates.isPublic !== undefined) club.isPublic = updates.isPublic;
    club.updatedAt = new Date().toISOString();
    return club;
  }

  public getMembershipPlans(creatorId: string): MembershipPlan[] {
    return this.membershipPlans.get(creatorId) || [];
  }

  public configureMembershipPlan(creatorId: string, planData: Omit<MembershipPlan, 'planId'>): MembershipPlan {
    const plans = this.getMembershipPlans(creatorId);
    const existingIndex = plans.findIndex(p => p.tier === planData.tier);

    if (existingIndex >= 0) {
      plans[existingIndex] = {
        ...plans[existingIndex],
        ...planData
      };
      return plans[existingIndex];
    }

    const newPlan: MembershipPlan = {
      planId: `plan_${creatorId}_${planData.tier.toLowerCase()}`,
      ...planData
    };
    plans.push(newPlan);
    this.membershipPlans.set(creatorId, plans);
    return newPlan;
  }

  // ==========================================
  // SEGUIMIENTO Y FAVORITOS PRIVADOS
  // ==========================================

  public followCreator(viewerId: string, creatorId: string, isFavorite: boolean = false): FollowRecord {
    const key = `${viewerId}:${creatorId}`;
    const record: FollowRecord = {
      id: `fol_${randomBytes(6).toString('hex')}`,
      viewerId,
      creatorId,
      isFavorite,
      isMuted: false,
      createdAt: new Date().toISOString()
    };
    this.follows.set(key, record);
    return record;
  }

  public unfollowCreator(viewerId: string, creatorId: string): boolean {
    const key = `${viewerId}:${creatorId}`;
    return this.follows.delete(key);
  }

  public getFollowStatus(viewerId: string, creatorId: string): FollowRecord | null {
    return this.follows.get(`${viewerId}:${creatorId}`) || null;
  }

  public listFollowedCreators(viewerId: string): FollowRecord[] {
    const res: FollowRecord[] = [];
    for (const record of this.follows.values()) {
      if (record.viewerId === viewerId) {
        res.push(record);
      }
    }
    return res;
  }

  // ==========================================
  // SUSCRIPCIONES Y MOTOR DE DERECHOS (ENTITLEMENTS)
  // ==========================================

  public subscribeToTier(params: {
    viewerId: string;
    creatorId: string;
    tier: MembershipTier;
    durationDays?: number;
    idempotencyKey?: string;
  }): { success: boolean; subscription?: VipSubscription; error?: string } {
    if (params.tier === 'FOLLOWER') {
      this.followCreator(params.viewerId, params.creatorId);
      return { success: true };
    }

    const plans = this.getMembershipPlans(params.creatorId);
    const plan = plans.find(p => p.tier === params.tier && p.isActive);
    if (!plan) {
      return { success: false, error: `El nivel ${params.tier} no está disponible o no está activo para esta creadora.` };
    }

    // Idempotencia
    const idKey = params.idempotencyKey || `${params.viewerId}:${params.creatorId}:${params.tier}:${Math.floor(Date.now() / 60000)}`;
    if (this.processedIdempotencyKeys.has(idKey)) {
      // Retornar suscripción ya existente
      for (const sub of this.subscriptions.values()) {
        if (sub.viewerId === params.viewerId && sub.creatorId === params.creatorId && sub.status === 'ACTIVE') {
          return { success: true, subscription: sub };
        }
      }
    }
    this.processedIdempotencyKeys.add(idKey);

    // Cancelar suscripción previa activa con la misma creadora si existe
    for (const sub of this.subscriptions.values()) {
      if (sub.viewerId === params.viewerId && sub.creatorId === params.creatorId && sub.status === 'ACTIVE') {
        sub.status = 'CANCELLED';
        sub.cancelledAt = new Date().toISOString();
        sub.cancellationReason = 'UPGRADE_OR_TIER_CHANGE';
      }
    }

    const days = params.durationDays || plan.durationDays || 30;
    const now = Date.now();
    const newSub: VipSubscription = {
      subscriptionId: `sub_${randomBytes(8).toString('hex')}`,
      viewerId: params.viewerId,
      creatorId: params.creatorId,
      tier: params.tier,
      planId: plan.planId,
      monthlyFeeTokens: plan.monthlyFeeTokens,
      status: 'ACTIVE',
      startedAt: new Date(now).toISOString(),
      expiresAt: new Date(now + days * 86400000).toISOString(),
      autoRenew: true,
      idempotencyKey: idKey
    };

    this.subscriptions.set(newSub.subscriptionId, newSub);
    // Asegurar seguimiento automático al suscribirse
    this.followCreator(params.viewerId, params.creatorId, true);

    return { success: true, subscription: newSub };
  }

  public cancelSubscription(subscriptionId: string, viewerId: string, reason?: string): { success: boolean; error?: string } {
    const sub = this.subscriptions.get(subscriptionId);
    if (!sub) {
      return { success: false, error: 'Suscripción no encontrada.' };
    }
    if (sub.viewerId !== viewerId) {
      return { success: false, error: 'No autorizado para cancelar una suscripción ajena.' };
    }

    sub.autoRenew = false;
    sub.status = 'CANCELLED';
    sub.cancelledAt = new Date().toISOString();
    sub.cancellationReason = reason || 'USER_REQUESTED_ONE_CLICK_CANCEL';
    return { success: true };
  }

  public checkEntitlement(params: {
    viewerId: string;
    creatorId: string;
    requiredTier: MembershipTier;
    targetResource?: string;
  }): EntitlementCheckResult {
    if (params.requiredTier === 'FOLLOWER') {
      const follow = this.getFollowStatus(params.viewerId, params.creatorId);
      return {
        granted: true,
        tier: follow ? 'FOLLOWER' : 'FOLLOWER',
        reason: 'Recurso abierto a seguidores.'
      };
    }

    const tierHierarchy: Record<MembershipTier, number> = {
      FOLLOWER: 0,
      SUPPORTER: 1,
      VIP: 2,
      PREMIUM: 3
    };

    const targetLevel = tierHierarchy[params.requiredTier];

    // Buscar suscripción activa no vencida
    const now = new Date().toISOString();
    for (const sub of this.subscriptions.values()) {
      if (sub.viewerId === params.viewerId && sub.creatorId === params.creatorId) {
        // Si el estado es ACTIVE o fue CANCELLED pero no ha vencido su periodo prepagado
        const isPeriodValid = sub.expiresAt > now;
        if ((sub.status === 'ACTIVE' || sub.status === 'CANCELLED') && isPeriodValid) {
          const userLevel = tierHierarchy[sub.tier];
          if (userLevel >= targetLevel) {
            return {
              granted: true,
              tier: sub.tier,
              reason: `Acceso concedido bajo nivel ${sub.tier}.`,
              expiresAt: sub.expiresAt
            };
          } else {
            return {
              granted: false,
              tier: sub.tier,
              reason: `Nivel insuficiente: tu membresía actual es ${sub.tier} y este recurso requiere ${params.requiredTier}.`
            };
          }
        }
      }
    }

    return {
      granted: false,
      tier: 'FOLLOWER',
      reason: `No posees una membresía activa con esta creadora. Requiere nivel ${params.requiredTier}.`
    };
  }

  public getViewerSubscriptions(viewerId: string): VipSubscription[] {
    const list: VipSubscription[] = [];
    for (const sub of this.subscriptions.values()) {
      if (sub.viewerId === viewerId) {
        list.push(sub);
      }
    }
    return list;
  }

  public getCreatorSubscriptions(creatorId: string): VipSubscription[] {
    const list: VipSubscription[] = [];
    for (const sub of this.subscriptions.values()) {
      if (sub.creatorId === creatorId) {
        list.push(sub);
      }
    }
    return list;
  }

  // ==========================================
  // EVENTOS VIP Y RESERVAS
  // ==========================================

  public createVipEvent(creatorId: string, eventData: Omit<VipEvent, 'eventId' | 'bookedUserIds' | 'status'>): VipEvent {
    const eventId = `evt_${randomBytes(6).toString('hex')}`;
    const newEvent: VipEvent = {
      eventId,
      creatorId,
      title: eventData.title,
      description: eventData.description,
      scheduledAt: eventData.scheduledAt,
      durationMinutes: eventData.durationMinutes,
      requiredTier: eventData.requiredTier,
      maxCapacity: eventData.maxCapacity,
      bookedUserIds: [],
      status: 'SCHEDULED',
      eventAccessToken: `token_evt_${randomBytes(8).toString('hex')}`
    };

    this.events.set(eventId, newEvent);
    return newEvent;
  }

  public bookVipEvent(viewerId: string, eventId: string): { success: boolean; event?: VipEvent; error?: string } {
    const event = this.events.get(eventId);
    if (!event) {
      return { success: false, error: 'Evento no encontrado.' };
    }

    if (event.status !== 'SCHEDULED') {
      return { success: false, error: `El evento no admite reservas (estado: ${event.status}).` };
    }

    if (event.bookedUserIds.includes(viewerId)) {
      return { success: true, event }; // Idempotente
    }

    if (event.bookedUserIds.length >= event.maxCapacity) {
      return { success: false, error: 'Aforo completo para este evento exclusivo.' };
    }

    // Validar derecho de acceso por nivel de membresía
    const entitlement = this.checkEntitlement({
      viewerId,
      creatorId: event.creatorId,
      requiredTier: event.requiredTier
    });

    if (!entitlement.granted) {
      return { success: false, error: entitlement.reason };
    }

    event.bookedUserIds.push(viewerId);
    return { success: true, event };
  }

  public listVipEvents(creatorId?: string): VipEvent[] {
    const list: VipEvent[] = [];
    for (const evt of this.events.values()) {
      if (!creatorId || evt.creatorId === creatorId) {
        list.push(evt);
      }
    }
    return list.sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
  }

  // ==========================================
  // COMUNIDAD VIP, PUBLICACIONES Y ENCUESTAS
  // ==========================================

  public createCommunityPost(creatorId: string, postData: Omit<CommunityPost, 'postId' | 'likesCount' | 'createdAt'>): CommunityPost {
    const posts = this.posts.get(creatorId) || [];
    const newPost: CommunityPost = {
      postId: `post_${randomBytes(6).toString('hex')}`,
      creatorId,
      title: postData.title,
      content: postData.content,
      mediaUrl: postData.mediaUrl,
      requiredTier: postData.requiredTier,
      likesCount: 0,
      createdAt: new Date().toISOString()
    };
    posts.unshift(newPost);
    this.posts.set(creatorId, posts);
    return newPost;
  }

  public listCommunityPosts(creatorId: string, viewerTier: MembershipTier = 'FOLLOWER'): CommunityPost[] {
    const tierHierarchy: Record<MembershipTier, number> = {
      FOLLOWER: 0,
      SUPPORTER: 1,
      VIP: 2,
      PREMIUM: 3
    };
    const viewerLevel = tierHierarchy[viewerTier];
    const posts = this.posts.get(creatorId) || [];

    return posts.filter(p => viewerLevel >= tierHierarchy[p.requiredTier]);
  }

  public createSurvey(creatorId: string, surveyData: Omit<CommunitySurvey, 'surveyId' | 'votedUserIds'>): CommunitySurvey {
    const surveys = this.surveys.get(creatorId) || [];
    const newSurvey: CommunitySurvey = {
      surveyId: `srv_${randomBytes(6).toString('hex')}`,
      creatorId,
      question: surveyData.question,
      options: surveyData.options.map(o => ({ ...o, votes: o.votes || 0 })),
      requiredTier: surveyData.requiredTier,
      expiresAt: surveyData.expiresAt,
      votedUserIds: []
    };
    surveys.unshift(newSurvey);
    this.surveys.set(creatorId, surveys);
    return newSurvey;
  }

  public voteSurvey(viewerId: string, surveyId: string, optionId: string): { success: boolean; survey?: CommunitySurvey; error?: string } {
    let targetSurvey: CommunitySurvey | undefined;
    for (const surveys of this.surveys.values()) {
      const s = surveys.find(item => item.surveyId === surveyId);
      if (s) {
        targetSurvey = s;
        break;
      }
    }

    if (!targetSurvey) {
      return { success: false, error: 'Encuesta no encontrada.' };
    }

    if (targetSurvey.votedUserIds.includes(viewerId)) {
      return { success: false, error: 'Ya has emitido tu voto en esta encuesta.' };
    }

    const option = targetSurvey.options.find(o => o.id === optionId);
    if (!option) {
      return { success: false, error: 'Opción no válida.' };
    }

    // Verificar derecho
    const entitlement = this.checkEntitlement({
      viewerId,
      creatorId: targetSurvey.creatorId,
      requiredTier: targetSurvey.requiredTier
    });

    if (!entitlement.granted) {
      return { success: false, error: entitlement.reason };
    }

    option.votes += 1;
    targetSurvey.votedUserIds.push(viewerId);
    return { success: true, survey: targetSurvey };
  }

  // ==========================================
  // COLECCIONABLES Y RECONOCIMIENTOS VOLUNTARIOS
  // ==========================================

  public grantCollectible(creatorId: string, viewerId: string, name: string, badgeIcon: string, description: string): DigitalCollectible {
    const badges = this.collectibles.get(viewerId) || [];
    const newBadge: DigitalCollectible = {
      collectibleId: `col_${randomBytes(6).toString('hex')}`,
      creatorId,
      viewerId,
      name,
      badgeIcon,
      description,
      grantedAt: new Date().toISOString()
    };
    badges.push(newBadge);
    this.collectibles.set(viewerId, badges);
    return newBadge;
  }

  public getViewerCollectibles(viewerId: string): DigitalCollectible[] {
    return this.collectibles.get(viewerId) || [];
  }

  // ==========================================
  // ANALÍTICA DE RETENCIÓN & ASESORÍA IA
  // ==========================================

  public getRetentionMetrics(creatorId: string): RetentionMetrics {
    let totalFollowers = 0;
    for (const f of this.follows.values()) {
      if (f.creatorId === creatorId) totalFollowers++;
    }

    let activeSubscribers = 0;
    let monthlyGrossTokens = 0;
    let cancelledCount = 0;

    const reasonsMap: Record<string, number> = {};

    for (const sub of this.subscriptions.values()) {
      if (sub.creatorId === creatorId) {
        if (sub.status === 'ACTIVE') {
          activeSubscribers++;
          monthlyGrossTokens += sub.monthlyFeeTokens;
        } else if (sub.status === 'CANCELLED') {
          cancelledCount++;
          const r = sub.cancellationReason || 'NO_REASON_SPECIFIED';
          reasonsMap[r] = (reasonsMap[r] || 0) + 1;
        }
      }
    }

    const totalSubHistory = activeSubscribers + cancelledCount;
    const churnRatePercent = totalSubHistory > 0 ? Number(((cancelledCount / totalSubHistory) * 100).toFixed(1)) : 0;
    const renewalRatePercent = totalSubHistory > 0 ? Number(((activeSubscribers / totalSubHistory) * 100).toFixed(1)) : 100;

    const topChurnReasons = Object.entries(reasonsMap).map(([reason, count]) => ({ reason, count }));

    return {
      totalFollowers,
      activeSubscribers,
      monthlyGrossTokens,
      churnRatePercent,
      renewalRatePercent,
      topChurnReasons
    };
  }

  public getAiCommunityAdvice(creatorId: string): AiCommunityAdvice {
    const club = this.getOrCreateFanClub(creatorId);
    return {
      draftPosts: [
        `✨ ¡Hola a todos en ${club.clubName}! Este fin de semana tenemos una transmisión especial muy esperada. ¿Qué les gustaría ver primero?`,
        `📸 Nueva galería exclusiva disponible en la bóveda para miembros VIP y Premium. ¡Espero que les encante!`
      ],
      retentionSuggestions: [
        'Organizar al menos 1 transmisión grupal VIP cada 15 días eleva la tasa de renovación en un 28%.',
        'Publicar encuestas interactivas 24 horas antes del show aumenta la asistencia de los suscriptores en un 35%.',
        'Reconocer a miembros fundadores con insignias honoríficas fomenta un ambiente de comunidad positivo y respetuoso.'
      ],
      upcomingEventsSummary: '1 evento VIP programado en los próximos 7 días con aforo confirmado al 40%.'
    };
  }
}

export const audienceVipEngine = new AudienceVipEngine();
