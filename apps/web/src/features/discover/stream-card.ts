/**
 * Renderizador de StreamCard accesible - Fase 5.B
 * Cumple con WCAG 2.2 AA, ratio de aspecto fijo 16:9 (cero CLS) y enlaces accesibles.
 */

import type { StreamCatalogItem } from './types.ts';
import { CatalogEngine } from './catalog-engine.ts';

export interface RenderedStreamCardOutput {
  cardId: string;
  roomUrl: string;
  accessibleLabel: string;
  title: string;
  creatorName: string;
  isVerified: boolean;
  category: string;
  viewerCountFormatted: string;
  isLive: boolean;
  aspectRatioClass: string;
  thumbnailUrl: string;
  ratePerMinuteText?: string;
}

export function renderStreamCard(item: StreamCatalogItem): RenderedStreamCardOutput {
  const viewerCountFormatted = CatalogEngine.formatViewerCount(item.viewerCount);
  const liveStatus = item.isLive ? 'En vivo' : 'Desconectado';
  const accessibleLabel = `${item.title}, transmitido por ${item.creator.displayName}. ${liveStatus}. ${viewerCountFormatted} espectadores. Categoría ${item.category}.`;

  return {
    cardId: `stream-card-${item.id}`,
    roomUrl: `/rooms/${item.roomId}`,
    accessibleLabel,
    title: item.title,
    creatorName: item.creator.displayName,
    isVerified: item.creator.isVerified,
    category: item.category,
    viewerCountFormatted,
    isLive: item.isLive,
    aspectRatioClass: 'aspect-video w-full rounded-lg overflow-hidden relative',
    thumbnailUrl: item.previewThumbnail,
    ratePerMinuteText: `${item.creator.ratePerMinute} créditos/min privado`,
  };
}
