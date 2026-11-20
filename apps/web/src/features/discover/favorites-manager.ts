/**
 * Gestor de Favoritos y Creadores Seguidos - Fase 5.C
 * Permite seguir creadores, clasificar en vivos vs desconectados y generar anuncios accesibles.
 */

import type { CreatorProfile, StreamCatalogItem } from './types.ts';

export interface FavoritesPartition {
  liveNow: StreamCatalogItem[];
  offline: CreatorProfile[];
  totalFollowed: number;
}

export class FavoritesManager {
  private favoriteIds: Set<string> = new Set();

  constructor(initialIds: string[] = []) {
    this.favoriteIds = new Set(initialIds);
  }

  public isFavorite(creatorId: string): boolean {
    return this.favoriteIds.has(creatorId);
  }

  public toggleFavorite(creatorId: string): {
    isFavorite: boolean;
    announcementText: string;
  } {
    if (this.favoriteIds.has(creatorId)) {
      this.favoriteIds.delete(creatorId);
      return {
        isFavorite: false,
        announcementText: 'Creador eliminado de tu lista de favoritos.',
      };
    }

    this.favoriteIds.add(creatorId);
    return {
      isFavorite: true,
      announcementText: 'Creador guardado en tu lista de favoritos.',
    };
  }

  public getFavoriteIds(): string[] {
    return Array.from(this.favoriteIds);
  }

  /**
   * Particiona los creadores seguidos entre los que están transmitiendo ahora y los desconectados
   */
  public partitionFollowed(
    creators: CreatorProfile[],
    activeStreams: StreamCatalogItem[]
  ): FavoritesPartition {
    const followedCreators = creators.filter((c) => this.favoriteIds.has(c.id));
    const activeStreamMap = new Map(activeStreams.map((s) => [s.creator.id, s]));

    const liveNow: StreamCatalogItem[] = [];
    const offline: CreatorProfile[] = [];

    for (const creator of followedCreators) {
      const liveStream = activeStreamMap.get(creator.id);
      if (liveStream && liveStream.isLive) {
        liveNow.push(liveStream);
      } else {
        offline.push(creator);
      }
    }

    return {
      liveNow,
      offline,
      totalFollowed: followedCreators.length,
    };
  }
}
