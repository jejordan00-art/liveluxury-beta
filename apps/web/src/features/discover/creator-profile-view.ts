/**
 * Renderizador de Perfil Público de Creador (/creators/[slug]) - Fase 5.C
 */

import type { CreatorProfile, StreamCatalogItem } from './types.ts';

export interface CreatorProfileViewOutput {
  title: string;
  creatorName: string;
  isVerified: boolean;
  avatarUrl: string;
  coverUrl: string;
  bio: string;
  tags: string[];
  followersCountText: string;
  isFavorite: boolean;
  favoriteAriaPressed: 'true' | 'false';
  privateRateText: string;
  isBroadcasting: boolean;
  liveRoomUrl?: string;
  primaryActionLabel: string;
}

export function renderCreatorProfileView(
  creator: CreatorProfile,
  isFavorite: boolean,
  activeStream?: StreamCatalogItem
): CreatorProfileViewOutput {
  const isBroadcasting = Boolean(activeStream && activeStream.isLive);
  const liveRoomUrl = isBroadcasting ? `/rooms/${activeStream?.roomId}` : undefined;

  return {
    title: `Perfil de ${creator.displayName} | Streaming Colombia`,
    creatorName: creator.displayName,
    isVerified: creator.isVerified,
    avatarUrl: creator.avatarUrl,
    coverUrl: creator.coverUrl,
    bio: creator.bio,
    tags: creator.tags,
    followersCountText: `${creator.followersCount.toLocaleString()} seguidores`,
    isFavorite,
    favoriteAriaPressed: isFavorite ? 'true' : 'false',
    privateRateText: `${creator.ratePerMinute} créditos TEST/minuto en privado`,
    isBroadcasting,
    liveRoomUrl,
    primaryActionLabel: isBroadcasting ? 'Entrar a Sala Pública' : 'Sala Fuera de Línea',
  };
}
