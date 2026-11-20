/**
 * apps/api/src/creators/creators-engine.ts
 * Motor de catálogo de creadores, perfiles autorizados y favoritos - Fase 11.A
 */

import type {
  CreatorDirectoryQuery,
  CreatorDirectoryResult,
  CreatorPublicProfile,
  FollowActionResult,
  UpdateCreatorProfileInput,
} from './types.ts';

interface InternalCreatorRecord extends CreatorPublicProfile {
  userId: string;
  kycApproved: boolean;
  consentActive: boolean;
}

export class CreatorsEngine {
  private creators: Map<string, InternalCreatorRecord> = new Map();
  private userFollows: Map<string, Set<string>> = new Map(); // userId -> Set<creatorId>

  constructor() {
    this.seedDefaultCreators();
  }

  private seedDefaultCreators(): void {
    const defaults: InternalCreatorRecord[] = [
      {
        id: 'creator-val',
        userId: 'user-val',
        slug: 'valentina_live',
        displayName: 'Valentina Gómez',
        bio: 'Música en vivo, guitarra acústica y charlas íntimas.',
        avatarUrl: '/avatars/val.webp',
        category: 'Música & Charla',
        tags: ['música', 'guitarra', 'relax', 'co'],
        isLive: true,
        currentRoomId: 'room-101',
        viewerCount: 185,
        privateRatePerMinute: 60,
        followersCount: 1420,
        kycApproved: true,
        consentActive: true,
      },
      {
        id: 'creator-sophia',
        userId: 'user-sophia',
        slug: 'sophia_restrepo',
        displayName: 'Sophia Restrepo',
        bio: 'Piano clásico, tertulia y buena vibra desde Medellín.',
        avatarUrl: '/avatars/sophia.webp',
        category: 'Piano & Relax',
        tags: ['piano', 'medellin', 'conversación'],
        isLive: true,
        currentRoomId: 'room-102',
        viewerCount: 220,
        privateRatePerMinute: 75,
        followersCount: 2890,
        kycApproved: true,
        consentActive: true,
      },
      {
        id: 'creator-camila',
        userId: 'user-camila',
        slug: 'camila_torres',
        displayName: 'Camila Torres',
        bio: 'Sesiones de baile, entrenamiento y preguntas íntimas.',
        avatarUrl: '/avatars/camila.webp',
        category: 'Fitness & Baile',
        tags: ['baile', 'fitness', 'cali'],
        isLive: false,
        viewerCount: 0,
        privateRatePerMinute: 50,
        followersCount: 940,
        kycApproved: true,
        consentActive: true,
      },
      {
        id: 'creator-unverified',
        userId: 'user-unverified',
        slug: 'creador_pendiente',
        displayName: 'Creador En Revisión',
        bio: 'Perfil aún no verificado por cumplimiento.',
        avatarUrl: '/avatars/anon.webp',
        category: 'Varios',
        tags: ['demo'],
        isLive: false,
        viewerCount: 0,
        privateRatePerMinute: 40,
        followersCount: 0,
        kycApproved: false, // NO debe aparecer en el directorio público
        consentActive: false,
      },
    ];

    for (const c of defaults) {
      this.creators.set(c.id, c);
    }
  }

  /**
   * Consulta el directorio de creadores autorizados con filtros y paginación
   */
  public queryDirectory(query: CreatorDirectoryQuery = {}): CreatorDirectoryResult {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.max(1, Math.min(50, query.limit ?? 12));

    // Filtrar creadores que cumplen KYC y consentimiento
    let eligible = Array.from(this.creators.values()).filter(
      (c) => c.kycApproved && c.consentActive
    );

    if (query.isLiveOnly) {
      eligible = eligible.filter((c) => c.isLive);
    }

    if (query.category && query.category.trim()) {
      const cat = query.category.trim().toLowerCase();
      eligible = eligible.filter((c) => c.category.toLowerCase().includes(cat));
    }

    if (query.tag && query.tag.trim()) {
      const tg = query.tag.trim().toLowerCase();
      eligible = eligible.filter((c) => c.tags.some((t) => t.toLowerCase() === tg));
    }

    if (query.search && query.search.trim()) {
      const term = query.search.trim().toLowerCase();
      eligible = eligible.filter(
        (c) =>
          c.displayName.toLowerCase().includes(term) ||
          c.slug.toLowerCase().includes(term) ||
          c.bio.toLowerCase().includes(term)
      );
    }

    const total = eligible.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const pagedItems = eligible.slice(startIndex, startIndex + limit);

    return {
      items: pagedItems.map(this.toPublicProfile),
      total,
      page,
      limit,
      totalPages,
    };
  }

  /**
   * Obtiene el perfil público de un creador por slug o id
   */
  public getPublicProfileBySlug(slug: string): CreatorPublicProfile | null {
    const cleanSlug = slug.trim().toLowerCase();
    for (const c of this.creators.values()) {
      if (c.slug.toLowerCase() === cleanSlug && c.kycApproved && c.consentActive) {
        return this.toPublicProfile(c);
      }
    }
    return null;
  }

  /**
   * Actualiza el perfil artístico del creador titular
   */
  public updateProfile(
    creatorId: string,
    userId: string,
    input: UpdateCreatorProfileInput,
    isAdmin: boolean = false
  ): { success: boolean; profile?: CreatorPublicProfile; error?: string } {
    const creator = this.creators.get(creatorId);
    if (!creator) {
      return { success: false, error: 'Creador no encontrado' };
    }

    if (!isAdmin && creator.userId !== userId) {
      return { success: false, error: 'No está autorizado para modificar este perfil' };
    }

    if (typeof input.privateRatePerMinute === 'number') {
      if (input.privateRatePerMinute < 30 || input.privateRatePerMinute > 300) {
        return { success: false, error: 'La tarifa por minuto debe estar entre 30 y 300 créditos TEST' };
      }
      creator.privateRatePerMinute = Math.round(input.privateRatePerMinute);
    }

    if (input.displayName && input.displayName.trim()) {
      creator.displayName = input.displayName.trim();
    }
    if (input.bio !== undefined) {
      creator.bio = input.bio.trim();
    }
    if (input.category && input.category.trim()) {
      creator.category = input.category.trim();
    }
    if (Array.isArray(input.tags)) {
      creator.tags = input.tags.map((t) => t.trim().toLowerCase()).filter(Boolean);
    }
    if (input.avatarUrl && input.avatarUrl.trim()) {
      creator.avatarUrl = input.avatarUrl.trim();
    }

    return { success: true, profile: this.toPublicProfile(creator) };
  }

  /**
   * Alterna seguimiento de un creador por parte de un usuario
   */
  public toggleFollow(userId: string, creatorId: string): FollowActionResult {
    const creator = this.creators.get(creatorId);
    if (!creator || !creator.kycApproved || !creator.consentActive) {
      throw new Error('Creador no disponible para seguimiento');
    }

    let follows = this.userFollows.get(userId);
    if (!follows) {
      follows = new Set();
      this.userFollows.set(userId, follows);
    }

    let isFollowing = false;
    if (follows.has(creatorId)) {
      follows.delete(creatorId);
      creator.followersCount = Math.max(0, creator.followersCount - 1);
      isFollowing = false;
    } else {
      follows.add(creatorId);
      creator.followersCount += 1;
      isFollowing = true;
    }

    return {
      creatorId,
      isFollowing,
      totalFollowers: creator.followersCount,
    };
  }

  public isUserFollowing(userId: string, creatorId: string): boolean {
    return this.userFollows.get(userId)?.has(creatorId) ?? false;
  }

  private toPublicProfile(record: InternalCreatorRecord): CreatorPublicProfile {
    return {
      id: record.id,
      slug: record.slug,
      displayName: record.displayName,
      bio: record.bio,
      avatarUrl: record.avatarUrl,
      category: record.category,
      tags: [...record.tags],
      isLive: record.isLive,
      currentRoomId: record.currentRoomId,
      viewerCount: record.viewerCount,
      privateRatePerMinute: record.privateRatePerMinute,
      followersCount: record.followersCount,
    };
  }
}
