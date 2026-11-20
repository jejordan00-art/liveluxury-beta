/**
 * Motor de Búsqueda y Filtrado de Catálogo - Fase 5.A
 */

import type { StreamCatalogItem, CatalogFilterState } from './types.ts';

export class CatalogEngine {
  /**
   * Filtra elementos de catálogo de acuerdo al estado de búsqueda y filtros seleccionados
   */
  public static filterCatalog(
    items: StreamCatalogItem[],
    filters: CatalogFilterState
  ): StreamCatalogItem[] {
    return items.filter((item) => {
      // 1. Filtro Solo en Vivo
      if (filters.onlyLive && !item.isLive) {
        return false;
      }

      // 2. Filtro por Categoría
      if (filters.category && filters.category !== 'Todos' && item.category !== filters.category) {
        return false;
      }

      // 3. Filtro por Etiqueta (Tag)
      if (filters.tag && !item.creator.tags.some((t) => t.toLowerCase() === filters.tag?.toLowerCase())) {
        return false;
      }

      // 4. Búsqueda por texto (query en título, nombre de creador o bio)
      if (filters.query && filters.query.trim().length > 0) {
        const q = filters.query.toLowerCase().trim();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesName = item.creator.displayName.toLowerCase().includes(q);
        const matchesBio = item.creator.bio.toLowerCase().includes(q);

        if (!matchesTitle && !matchesName && !matchesBio) {
          return false;
        }
      }

      return true;
    });
  }

  /**
   * Formatea el conteo de espectadores para lectura rápida y accesible
   */
  public static formatViewerCount(count: number): string {
    if (count < 1000) {
      return `${count}`;
    }
    const inK = (count / 1000).toFixed(1).replace('.0', '');
    return `${inK}K`;
  }
}
