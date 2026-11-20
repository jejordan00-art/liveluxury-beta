/**
 * Renderizador de Cuadrícula de Transmisiones (StreamGrid) - Fase 5.B
 * Manejo responsivo y de estados accesibles (LOADING, EMPTY, ERROR, SUCCESS).
 */

import type { StreamCatalogItem } from './types.ts';
import type { RenderedStreamCardOutput } from './stream-card.ts';
import { renderStreamCard } from './stream-card.ts';

export type GridState = 'LOADING' | 'EMPTY' | 'ERROR' | 'SUCCESS';

export interface StreamGridProps {
  state: GridState;
  items?: StreamCatalogItem[];
  errorMessage?: string;
  onRetry?: () => void;
  onResetFilters?: () => void;
}

export interface StreamGridOutput {
  state: GridState;
  containerClass: string;
  cards: RenderedStreamCardOutput[];
  skeletonCount: number;
  announcementText: string;
  ariaBusy: boolean;
  emptyActionText?: string;
  errorActionText?: string;
}

export function renderStreamGrid(props: StreamGridProps): StreamGridOutput {
  const containerClass = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4';

  if (props.state === 'LOADING') {
    return {
      state: 'LOADING',
      containerClass,
      cards: [],
      skeletonCount: 4, // 4 tarjetas esqueleto para evitar CLS
      announcementText: 'Cargando transmisiones en vivo...',
      ariaBusy: true,
    };
  }

  if (props.state === 'ERROR') {
    return {
      state: 'ERROR',
      containerClass: 'w-full py-8 text-center',
      cards: [],
      skeletonCount: 0,
      announcementText: props.errorMessage || 'No fue posible cargar el directorio de transmisiones.',
      ariaBusy: false,
      errorActionText: 'Reintentar carga',
    };
  }

  const items = props.items || [];
  if (items.length === 0 || props.state === 'EMPTY') {
    return {
      state: 'EMPTY',
      containerClass: 'w-full py-12 text-center',
      cards: [],
      skeletonCount: 0,
      announcementText: 'No se encontraron transmisiones con los filtros aplicados.',
      ariaBusy: false,
      emptyActionText: 'Restablecer filtros',
    };
  }

  const cards = items.map(renderStreamCard);

  return {
    state: 'SUCCESS',
    containerClass,
    cards,
    skeletonCount: 0,
    announcementText: `Mostrando ${cards.length} transmisiones disponibles.`,
    ariaBusy: false,
  };
}
