/**
 * apps/api/src/creators/types.ts
 * Contratos y tipos de datos para creadores y directorio API - Fase 11.A
 */

export interface CreatorPublicProfile {
  id: string;
  slug: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  category: string;
  tags: string[];
  isLive: boolean;
  currentRoomId?: string;
  viewerCount: number;
  privateRatePerMinute: number;
  followersCount: number;
}

export interface CreatorDirectoryQuery {
  search?: string;
  category?: string;
  tag?: string;
  isLiveOnly?: boolean;
  page?: number;
  limit?: number;
}

export interface CreatorDirectoryResult {
  items: CreatorPublicProfile[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UpdateCreatorProfileInput {
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  category?: string;
  tags?: string[];
  privateRatePerMinute?: number;
}

export interface FollowActionResult {
  creatorId: string;
  isFollowing: boolean;
  totalFollowers: number;
}
