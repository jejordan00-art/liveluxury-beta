/**
 * Tipos de datos para el Catálogo de Descubrimiento - Fase 5.A
 */

export interface CreatorProfile {
  id: string;
  slug: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  coverUrl: string;
  isVerified: boolean;
  ratePerMinute: number; // en créditos TEST
  tags: string[];
  followersCount: number;
}

export interface StreamCatalogItem {
  id: string;
  roomId: string;
  creator: CreatorProfile;
  title: string;
  category: 'Tendencias' | 'Conversación' | 'Exclusivos' | 'Nuevos';
  isLive: boolean;
  viewerCount: number;
  previewThumbnail: string;
  startedAt?: string;
}

export interface CatalogFilterState {
  query?: string;
  category?: string;
  onlyLive?: boolean;
  tag?: string;
}
