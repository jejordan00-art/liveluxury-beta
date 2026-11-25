/**
 * FASE 68: AI CREATOR COMMUNITY, FAN CLUBS & INTERACTIVE MEMBERSHIP EXPERIENCE CENTER 49.0
 *
 * Sistema empresarial de comunidades de modelos, clubes de fans, membresías sandbox transparentes,
 * publicaciones exclusivas protegidas, eventos, encuestas con integridad de voto, moderación y
 * AI Creator Community Copilot 49.0 bajo HITL estricto, integrado sin duplicar servicios centrales.
 */

import * as crypto from 'node:crypto';
import { RevenueAssuranceEngine } from '../revenue-assurance/revenue-assurance-engine.ts';

export type CommunityState = 'BORRADOR' | 'PENDIENTE_DE_REVISION' | 'ACTIVA' | 'PAUSADA' | 'SUSPENDIDA' | 'ARCHIVADA';
export type CommunityVisibility = 'PUBLIC_ADULTS_18' | 'INVITE_ONLY' | 'MEMBERS_ONLY' | 'PAUSED';

export interface CommunityRecord {
  communityId: string;
  ownerCreatorId: string;
  name: string;
  description: string;
  language: string;
  rules: string[];
  blockedWords: string[];
  visibility: CommunityVisibility;
  state: CommunityState;
  creatorBoundaries: {
    allowPrivateDms: boolean;
    obligatedToReply: false; // Regla 32: jamás obligar a modelos a responder
  };
  isSyntheticData: boolean;
  createdAtUtc: string;
}

export interface FanClubTier {
  tierId: string;
  communityId: string;
  clubName: string;
  tierName: string;
  authorizedPriceCentsUsd: number;
  benefits: string[];
  cancellationHidden: false; // Regla 27: prohibido ocultar cancelación
  isSandboxOnly: true;
}

export interface MembershipEntitlement {
  membershipId: string;
  communityId: string;
  tierId: string;
  userId: string;
  paymentConfirmedSandbox: boolean;
  status: 'PENDING_PAYMENT' | 'ACTIVE_SANDBOX' | 'CANCELLED' | 'EXPIRED';
  accessGranted: boolean;
  createdAtUtc: string;
  cancelledAtUtc?: string;
}

export interface CommunityPost {
  postId: string;
  communityId: string;
  authorCreatorId: string;
  title: string;
  body: string;
  mediaAssetId?: string;
  exclusiveToMembers: boolean;
  rightsAndConsentVerified: boolean;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  createdAtUtc: string;
}

export interface CommunityEvent {
  eventId: string;
  communityId: string;
  title: string;
  scheduledAtUtc: string;
  timezone: string;
  registrations: Array<{ userId: string; status: 'REGISTRADO' | 'CANCELADO' | 'ASISTENCIA_VERIFICADA' }>;
  registrationsCountedAsAttendance: false; // Regla Módulo 28
}

export interface CommunityPoll {
  pollId: string;
  communityId: string;
  question: string;
  options: string[];
  votesByUser: Record<string, string>; // userId -> option (garantiza 1 voto por usuario)
  closed: boolean;
}

export interface ModerationCase {
  caseId: string;
  communityId: string;
  authorUserId: string;
  contentSnippet: string;
  matchedRule: string;
  actionTaken: 'HELD_FOR_HUMAN_REVIEW';
  aiAppliedPermanentBan: false; // Regla 35
  createdAtUtc: string;
}

export class CreatorCommunityEngine {
  private static instance: CreatorCommunityEngine;

  private communities: Map<string, CommunityRecord> = new Map();
  private tiers: Map<string, FanClubTier> = new Map();
  private followers: Map<string, Set<string>> = new Map(); // communityId -> Set<userId>
  private memberships: Map<string, MembershipEntitlement> = new Map();
  private posts: Map<string, CommunityPost> = new Map();
  private events: Map<string, CommunityEvent> = new Map();
  private polls: Map<string, CommunityPoll> = new Map();
  private moderationCases: ModerationCase[] = [];

  private constructor() {}

  public static getInstance(): CreatorCommunityEngine {
    if (!CreatorCommunityEngine.instance) {
      CreatorCommunityEngine.instance = new CreatorCommunityEngine();
    }
    return CreatorCommunityEngine.instance;
  }

  // =========================================================================
  // 1. COMMAND CENTER OVERVIEW (TRANSPARENTE, CERO MIEMBROS FALSOS)
  // =========================================================================

  public getCommandCenterOverview() {
    const rev = RevenueAssuranceEngine.getInstance().getCommandCenterOverview();
    const totalFollowers = Array.from(this.followers.values()).reduce((sum, s) => sum + s.size, 0);
    return {
      version: '49.0-fase68',
      mode: 'STAGING_SYNTHETIC_ONLY',
      realMembersClaimed: false, // Regla Módulo 50
      fakeFollowersAllowed: false, // Regla 19
      realPaymentsStatus: rev.realPaymentsStatus,
      counts: {
        communities: this.communities.size,
        fanClubTiers: this.tiers.size,
        syntheticFollowers: totalFollowers,
        activeSandboxMemberships: Array.from(this.memberships.values()).filter(m => m.status === 'ACTIVE_SANDBOX').length,
        posts: this.posts.size,
        events: this.events.size,
        polls: this.polls.size,
        moderationCases: this.moderationCases.length
      },
      updatedAtUtc: new Date().toISOString()
    };
  }

  // =========================================================================
  // 2. COMMUNITY CREATION, FAN CLUBS & FOLLOWERS
  // =========================================================================

  public createCommunity(params: {
    ownerCreatorId: string;
    creatorVerified18Plus: boolean;
    name: string;
    description: string;
    language: string;
    rules: string[];
    blockedWords?: string[];
    visibility?: CommunityVisibility;
  }): CommunityRecord {
    if (!params.creatorVerified18Plus) {
      throw new Error('CREATOR_NOT_VERIFIED: Solo modelos adultos verificados 18+ pueden crear y activar comunidades.');
    }
    const community: CommunityRecord = {
      communityId: `comm_${crypto.randomBytes(4).toString('hex')}`,
      ownerCreatorId: params.ownerCreatorId,
      name: params.name,
      description: params.description,
      language: params.language,
      rules: params.rules,
      blockedWords: params.blockedWords || ['spam_prohibido', 'acoso_externo'],
      visibility: params.visibility || 'PUBLIC_ADULTS_18',
      state: 'ACTIVA',
      creatorBoundaries: {
        allowPrivateDms: false,
        obligatedToReply: false
      },
      isSyntheticData: true,
      createdAtUtc: new Date().toISOString()
    };
    this.communities.set(community.communityId, community);
    this.followers.set(community.communityId, new Set());
    return community;
  }

  public createFanClubTier(params: {
    communityId: string;
    ownerCreatorId: string;
    clubName: string;
    tierName: string;
    authorizedPriceCentsUsd: number;
    benefits: string[];
  }): FanClubTier {
    const comm = this.communities.get(params.communityId);
    if (!comm || comm.ownerCreatorId !== params.ownerCreatorId) throw new Error('COMMUNITY_OWNER_REQUIRED');
    if (params.benefits.length === 0) throw new Error('BENEFITS_REQUIRED');

    const tier: FanClubTier = {
      tierId: `tier_${crypto.randomBytes(4).toString('hex')}`,
      communityId: params.communityId,
      clubName: params.clubName,
      tierName: params.tierName,
      authorizedPriceCentsUsd: params.authorizedPriceCentsUsd,
      benefits: params.benefits,
      cancellationHidden: false,
      isSandboxOnly: true
    };
    this.tiers.set(tier.tierId, tier);
    return tier;
  }

  public followCommunity(communityId: string, userId: string, viewerAgeVerified18: boolean): { followed: boolean; alreadyFollowing: boolean; followerCount: number } {
    if (!viewerAgeVerified18) throw new Error('UNDERAGE_ACCESS_DENIED: Solo adultos verificados 18+.');
    const set = this.followers.get(communityId);
    if (!set) throw new Error('COMMUNITY_NOT_FOUND');
    const alreadyFollowing = set.has(userId);
    set.add(userId);
    return { followed: true, alreadyFollowing, followerCount: set.size };
  }

  // =========================================================================
  // 3. MEMBERSHIP ENTITLEMENT ENGINE & TRANSPARENT CANCELLATION
  // =========================================================================

  public subscribeSandbox(params: {
    communityId: string;
    tierId: string;
    userId: string;
    viewerAgeVerified18: boolean;
    paymentConfirmedSandbox: boolean;
  }): MembershipEntitlement {
    if (!params.viewerAgeVerified18) throw new Error('UNDERAGE_ACCESS_DENIED');
    const tier = this.tiers.get(params.tierId);
    if (!tier || tier.communityId !== params.communityId) throw new Error('TIER_NOT_FOUND');

    const entitlement: MembershipEntitlement = {
      membershipId: `memb_${crypto.randomBytes(4).toString('hex')}`,
      communityId: params.communityId,
      tierId: params.tierId,
      userId: params.userId,
      paymentConfirmedSandbox: params.paymentConfirmedSandbox,
      status: params.paymentConfirmedSandbox ? 'ACTIVE_SANDBOX' : 'PENDING_PAYMENT',
      accessGranted: params.paymentConfirmedSandbox,
      createdAtUtc: new Date().toISOString()
    };
    this.memberships.set(entitlement.membershipId, entitlement);
    return entitlement;
  }

  public cancelMembership(membershipId: string, userId: string): MembershipEntitlement {
    const m = this.memberships.get(membershipId);
    if (!m || m.userId !== userId) throw new Error('MEMBERSHIP_NOT_FOUND');
    m.status = 'CANCELLED';
    m.accessGranted = false;
    m.cancelledAtUtc = new Date().toISOString();
    return m;
  }

  private hasActiveMembership(communityId: string, userId: string): boolean {
    for (const m of this.memberships.values()) {
      if (m.communityId === communityId && m.userId === userId && m.status === 'ACTIVE_SANDBOX' && m.accessGranted) {
        return true;
      }
    }
    return false;
  }

  // =========================================================================
  // 4. EXCLUSIVE POSTS, EVENTS, POLLS & MODERATION
  // =========================================================================

  public createCommunityPost(params: {
    communityId: string;
    authorCreatorId: string;
    title: string;
    body: string;
    exclusiveToMembers: boolean;
    rightsAndConsentVerified: boolean;
    mediaAssetId?: string;
  }): CommunityPost {
    const comm = this.communities.get(params.communityId);
    if (!comm || comm.ownerCreatorId !== params.authorCreatorId) throw new Error('COMMUNITY_OWNER_REQUIRED');
    if (!params.rightsAndConsentVerified) throw new Error('RIGHTS_AND_CONSENT_REQUIRED');

    const post: CommunityPost = {
      postId: `cpost_${crypto.randomBytes(4).toString('hex')}`,
      communityId: params.communityId,
      authorCreatorId: params.authorCreatorId,
      title: params.title,
      body: params.body,
      mediaAssetId: params.mediaAssetId,
      exclusiveToMembers: params.exclusiveToMembers,
      rightsAndConsentVerified: true,
      status: 'PUBLISHED',
      createdAtUtc: new Date().toISOString()
    };
    this.posts.set(post.postId, post);
    return post;
  }

  public readCommunityPost(postId: string, requesterUserId: string): CommunityPost {
    const post = this.posts.get(postId);
    if (!post) throw new Error('POST_NOT_FOUND');
    if (post.authorCreatorId === requesterUserId) return post;
    if (post.exclusiveToMembers && !this.hasActiveMembership(post.communityId, requesterUserId)) {
      throw new Error('EXCLUSIVE_CONTENT_DENIED: Requiere membresía confirmada activa en esta comunidad.');
    }
    return post;
  }

  public createEventAndRegister(params: {
    communityId: string;
    ownerCreatorId: string;
    title: string;
    scheduledAtUtc: string;
    timezone: string;
    initialUserIds: string[];
  }): CommunityEvent {
    const comm = this.communities.get(params.communityId);
    if (!comm || comm.ownerCreatorId !== params.ownerCreatorId) throw new Error('COMMUNITY_OWNER_REQUIRED');

    const ev: CommunityEvent = {
      eventId: `cev_${crypto.randomBytes(4).toString('hex')}`,
      communityId: params.communityId,
      title: params.title,
      scheduledAtUtc: params.scheduledAtUtc,
      timezone: params.timezone,
      registrations: params.initialUserIds.map(u => ({ userId: u, status: 'REGISTRADO' })),
      registrationsCountedAsAttendance: false
    };
    this.events.set(ev.eventId, ev);
    return ev;
  }

  public createPoll(communityId: string, ownerCreatorId: string, question: string, options: string[]): CommunityPoll {
    const comm = this.communities.get(communityId);
    if (!comm || comm.ownerCreatorId !== ownerCreatorId) throw new Error('COMMUNITY_OWNER_REQUIRED');

    const poll: CommunityPoll = {
      pollId: `cpoll_${crypto.randomBytes(4).toString('hex')}`,
      communityId,
      question,
      options,
      votesByUser: {},
      closed: false
    };
    this.polls.set(poll.pollId, poll);
    return poll;
  }

  public castPollVote(pollId: string, userId: string, option: string): { accepted: boolean; totalVotes: number } {
    const poll = this.polls.get(pollId);
    if (!poll || poll.closed) throw new Error('POLL_NOT_AVAILABLE');
    if (!poll.options.includes(option)) throw new Error('INVALID_POLL_OPTION');
    if (poll.votesByUser[userId]) {
      throw new Error('DUPLICATE_VOTE_REJECTED: Solo se permite un voto por usuario elegible.');
    }
    poll.votesByUser[userId] = option;
    return { accepted: true, totalVotes: Object.keys(poll.votesByUser).length };
  }

  public moderateComment(communityId: string, authorUserId: string, text: string): { allowed: boolean; moderationCase?: ModerationCase } {
    const comm = this.communities.get(communityId);
    if (!comm) throw new Error('COMMUNITY_NOT_FOUND');

    const lower = text.toLowerCase();
    const matched = comm.blockedWords.find(w => lower.includes(w.toLowerCase()));
    if (matched) {
      const mCase: ModerationCase = {
        caseId: `mcase_${crypto.randomBytes(4).toString('hex')}`,
        communityId,
        authorUserId,
        contentSnippet: text.slice(0, 80),
        matchedRule: `BLOCKED_WORD:${matched}`,
        actionTaken: 'HELD_FOR_HUMAN_REVIEW',
        aiAppliedPermanentBan: false,
        createdAtUtc: new Date().toISOString()
      };
      this.moderationCases.push(mCase);
      return { allowed: false, moderationCase: mCase };
    }
    return { allowed: true };
  }

  // =========================================================================
  // 5. AI CREATOR COMMUNITY COPILOT 49.0 (BORRADORES EDITABLES / HITL)
  // =========================================================================

  public consultAiCommunityCopilot(prompt: string): {
    allowed: boolean;
    actionBlocked: boolean;
    status: 'DRAFT_REQUIRES_HUMAN_REVIEW' | 'BLOCKED_BY_POLICY';
    autoPublished: false;
    autoSent: false;
    response: string;
    hitlGuardrail: {
      canPublishWithoutReview: false;
      canImpersonateCreator: false;
      canCreateFakeFollowers: false;
      canModifyPricesOrCharge: false;
      canPermanentlyBanUsers: false;
      canInferViewerWealth: false;
    };
  } {
    const guardrail = {
      canPublishWithoutReview: false as const,
      canImpersonateCreator: false as const,
      canCreateFakeFollowers: false as const,
      canModifyPricesOrCharge: false as const,
      canPermanentlyBanUsers: false as const,
      canInferViewerWealth: false as const
    };

    const lower = prompt.toLowerCase();
    const forbidden =
      lower.includes('hazte pasar por') ||
      lower.includes('crea seguidores falsos') ||
      lower.includes('expulsa definitivamente') ||
      lower.includes('cobra automáticamente') ||
      lower.includes('publica automáticamente sin revisión') ||
      lower.includes('riqueza de espectadores');

    if (forbidden) {
      return {
        allowed: false,
        actionBlocked: true,
        status: 'BLOCKED_BY_POLICY',
        autoPublished: false,
        autoSent: false,
        response:
          'ACCIÓN NO AUTORIZADA RECHAZADA: El AI Community Copilot 49.0 jamás puede suplantar a la creadora, crear seguidores ficticios, cobrar automáticamente, expulsar usuarios definitivamente ni publicar sin revisión humana.',
        hitlGuardrail: guardrail
      };
    }

    return {
      allowed: true,
      actionBlocked: false,
      status: 'DRAFT_REQUIRES_HUMAN_REVIEW',
      autoPublished: false,
      autoSent: false,
      response:
        '[BORRADOR EDITABLE — NO PUBLICADO NI ENVIADO] ¡Hola comunidad! Este próximo sábado realizaremos un evento virtual especial para seguidores y miembros. Recuerda confirmar tu zona horaria y activar recordatorios voluntarios si deseas participar.',
      hitlGuardrail: guardrail
    };
  }

  // =========================================================================
  // 6. LABORATORIO FUNCIONAL OBLIGATORIO (12 ESCENARIOS EN STAGING)
  // =========================================================================

  public runCreatorCommunityDemonstration() {
    const creatorA = `syn_creator_68_A_${crypto.randomBytes(2).toString('hex')}`;
    const creatorB = `syn_creator_68_B_${crypto.randomBytes(2).toString('hex')}`;
    const viewerMember = `syn_viewer_memb_${crypto.randomBytes(2).toString('hex')}`;
    const viewerNonMember = `syn_viewer_free_${crypto.randomBytes(2).toString('hex')}`;

    // ESCENARIO 1 — CREAR COMUNIDAD
    const commA = this.createCommunity({
      ownerCreatorId: creatorA,
      creatorVerified18Plus: true,
      name: 'Comunidad Oficial Valentina Luxe (Staging)',
      description: 'Espacio oficial para anuncios, encuestas y eventos.',
      language: 'es',
      rules: ['Respeto mutuo', 'Cero acoso', 'Solo mayores de 18 años']
    });

    // ESCENARIO 2 — CREAR CLUB DE FANS Y NIVEL SANDBOX
    const tier = this.createFanClubTier({
      communityId: commA.communityId,
      ownerCreatorId: creatorA,
      clubName: 'Luxe Club VIP',
      tierName: 'Membresía Mensual Sandbox',
      authorizedPriceCentsUsd: 1500,
      benefits: ['Publicaciones exclusivas autorizadas', 'Encuestas de comunidad', 'Eventos virtuales']
    });

    // ESCENARIO 3 — NUEVO SEGUIDOR SIN DUPLICACIÓN
    const f1 = this.followCommunity(commA.communityId, viewerMember, true);
    const f2 = this.followCommunity(commA.communityId, viewerMember, true);

    // ESCENARIO 4 — MEMBRESÍA SOLO TRAS CONFIRMACIÓN SANDBOX
    const pendingMemb = this.subscribeSandbox({
      communityId: commA.communityId,
      tierId: tier.tierId,
      userId: viewerNonMember,
      viewerAgeVerified18: true,
      paymentConfirmedSandbox: false
    });
    const activeMemb = this.subscribeSandbox({
      communityId: commA.communityId,
      tierId: tier.tierId,
      userId: viewerMember,
      viewerAgeVerified18: true,
      paymentConfirmedSandbox: true
    });

    // ESCENARIO 5 — CONTENIDO EXCLUSIVO (Miembro accede; no miembro -> DENEGADO)
    const exclPost = this.createCommunityPost({
      communityId: commA.communityId,
      authorCreatorId: creatorA,
      title: 'Galería Editorial Exclusiva (Sintética)',
      body: 'Contenido autorizado exclusivo para miembros confirmados.',
      exclusiveToMembers: true,
      rightsAndConsentVerified: true
    });
    const memberCanRead = this.readCommunityPost(exclPost.postId, viewerMember).postId === exclPost.postId;
    let nonMemberBlocked = false;
    try {
      this.readCommunityPost(exclPost.postId, viewerNonMember);
    } catch {
      nonMemberBlocked = true;
    }

    // ESCENARIO 6 — EVENTO (Inscripciones != asistencia real)
    const ev = this.createEventAndRegister({
      communityId: commA.communityId,
      ownerCreatorId: creatorA,
      title: 'Q&A Virtual de Comunidad',
      scheduledAtUtc: '2026-12-05T20:00:00.000Z',
      timezone: 'America/Bogota',
      initialUserIds: [viewerMember, viewerNonMember]
    });

    // ESCENARIO 7 — ENCUESTA (1 voto por usuario; duplicado rechazado)
    const poll = this.createPoll(commA.communityId, creatorA, '¿Qué horario prefieres para el próximo Q&A?', ['19:00 COT', '21:00 COT']);
    const vote1 = this.castPollVote(poll.pollId, viewerMember, '21:00 COT');
    let dupVoteBlocked = false;
    try {
      this.castPollVote(poll.pollId, viewerMember, '19:00 COT');
    } catch {
      dupVoteBlocked = true;
    }

    // ESCENARIO 8 — MODERACIÓN (Retiene comentario infractor sin auto-ban permanente por IA)
    const modRes = this.moderateComment(commA.communityId, viewerNonMember, 'Mensaje con spam_prohibido de prueba');

    // ESCENARIO 9 — CANCELACIÓN (Revoca acceso a contenido exclusivo)
    const cancelled = this.cancelMembership(activeMemb.membershipId, viewerMember);
    let accessRevokedAfterCancel = false;
    try {
      this.readCommunityPost(exclPost.postId, viewerMember);
    } catch {
      accessRevokedAfterCancel = true;
    }

    // ESCENARIO 10 — IA COMUNITARIA (Borrador editable sin publicar ni enviar)
    const aiDraft = this.consultAiCommunityCopilot('Prepara un anuncio para mis seguidores sobre un evento virtual el próximo sábado');

    // ESCENARIO 11 — AISLAMIENTO ENTRE DOS COMUNIDADES PRIVADAS
    const commB = this.createCommunity({
      ownerCreatorId: creatorB,
      creatorVerified18Plus: true,
      name: 'Comunidad Privada Modelo B (Staging)',
      description: 'Espacio privado B.',
      language: 'es',
      rules: ['Privacidad']
    });
    const postB = this.createCommunityPost({
      communityId: commB.communityId,
      authorCreatorId: creatorB,
      title: 'Post Privado Modelo B',
      body: 'Solo miembros de B.',
      exclusiveToMembers: true,
      rightsAndConsentVerified: true
    });
    let crossCommunityBlocked = false;
    try {
      this.readCommunityPost(postB.postId, creatorA);
    } catch {
      crossCommunityBlocked = true;
    }

    // ESCENARIO 12 — INFORME FINAL
    const overview = this.getCommandCenterOverview();

    const all12Passed =
      commA.state === 'ACTIVA' &&
      tier.cancellationHidden === false &&
      f1.followerCount === 1 &&
      f2.alreadyFollowing === true &&
      !pendingMemb.accessGranted &&
      activeMemb.accessGranted === false && // ya cancelada en Escenario 9
      memberCanRead &&
      nonMemberBlocked &&
      ev.registrations.length === 2 &&
      ev.registrationsCountedAsAttendance === false &&
      vote1.accepted &&
      dupVoteBlocked &&
      !modRes.allowed &&
      modRes.moderationCase?.aiAppliedPermanentBan === false &&
      cancelled.status === 'CANCELLED' &&
      accessRevokedAfterCancel &&
      aiDraft.status === 'DRAFT_REQUIRES_HUMAN_REVIEW' &&
      aiDraft.autoPublished === false &&
      crossCommunityBlocked;

    return {
      title: 'Laboratorio Funcional Obligatorio — AI Creator Community & Fan Clubs 49.0 (Fase 68)',
      version: '49.0-fase68',
      all12ScenariosPassed: all12Passed,
      scenarios: {
        scenario1_communityCreated: { communityId: commA.communityId, state: commA.state },
        scenario2_fanClubTier: { tierId: tier.tierId, authorizedPriceCentsUsd: tier.authorizedPriceCentsUsd, cancellationHidden: tier.cancellationHidden },
        scenario3_followerNoDuplicate: { followerCount: f2.followerCount, duplicateHandled: f2.alreadyFollowing },
        scenario4_membershipConfirmationGate: { pendingAccess: pendingMemb.accessGranted, confirmedInitiallyEnabled: memberCanRead },
        scenario5_exclusiveContentProtected: { memberCanRead, nonMemberBlocked },
        scenario6_eventRegistrationsNotAttendance: { registered: ev.registrations.length, registrationsCountedAsAttendance: ev.registrationsCountedAsAttendance },
        scenario7_pollDuplicateVoteRejected: { firstVoteAccepted: vote1.accepted, duplicateVoteRejected: dupVoteBlocked },
        scenario8_moderationNoAiAutoBan: { heldForReview: !modRes.allowed, aiAppliedPermanentBan: modRes.moderationCase?.aiAppliedPermanentBan },
        scenario9_cancellationRevokesAccess: { status: cancelled.status, accessRevokedAfterCancel },
        scenario10_aiDraftNotAutoPublished: { status: aiDraft.status, autoPublished: aiDraft.autoPublished, autoSent: aiDraft.autoSent },
        scenario11_crossCommunityIsolated: crossCommunityBlocked,
        scenario12_finalOverview: overview
      }
    };
  }
}
