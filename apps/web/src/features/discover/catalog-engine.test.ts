import test from 'node:test';
import assert from 'node:assert/strict';
import { CatalogEngine } from './catalog-engine.ts';
import type { StreamCatalogItem } from './types.ts';

test('Fase 5.A - Motor de catálogo, búsqueda y formato de espectadores', async (t) => {
  const mockItems: StreamCatalogItem[] = [
    {
      id: 'stream-1',
      roomId: 'room-1',
      title: 'Charla nocturna y música en vivo',
      category: 'Conversación',
      isLive: true,
      viewerCount: 1420,
      previewThumbnail: '/mock/thumb1.jpg',
      creator: {
        id: 'c1',
        slug: 'valeria-music',
        displayName: 'Valeria R.',
        bio: 'Cantante y creadora de contenido en Bogotá.',
        avatarUrl: '/mock/valeria.jpg',
        coverUrl: '/mock/cover1.jpg',
        isVerified: true,
        ratePerMinute: 60,
        tags: ['música', 'español', 'charla'],
        followersCount: 3200,
      },
    },
    {
      id: 'stream-2',
      roomId: 'room-2',
      title: 'Show exclusivo y preguntas',
      category: 'Exclusivos',
      isLive: false,
      viewerCount: 0,
      previewThumbnail: '/mock/thumb2.jpg',
      creator: {
        id: 'c2',
        slug: 'sofia-show',
        displayName: 'Sofía Gomez',
        bio: 'Bailarina profesional en Medellín.',
        avatarUrl: '/mock/sofia.jpg',
        coverUrl: '/mock/cover2.jpg',
        isVerified: true,
        ratePerMinute: 90,
        tags: ['danza', 'latina'],
        followersCount: 8400,
      },
    },
  ];

  await t.test('Filtra correctamente por "Solo en Vivo"', () => {
    const res = CatalogEngine.filterCatalog(mockItems, { onlyLive: true });
    assert.equal(res.length, 1);
    assert.equal(res[0].id, 'stream-1');
  });

  await t.test('Filtra por categoría específica', () => {
    const res = CatalogEngine.filterCatalog(mockItems, { category: 'Exclusivos' });
    assert.equal(res.length, 1);
    assert.equal(res[0].id, 'stream-2');
  });

  await t.test('Búsqueda por texto filtra título, nombre o biografía', () => {
    const res = CatalogEngine.filterCatalog(mockItems, { query: 'Bogotá' });
    assert.equal(res.length, 1);
    assert.equal(res[0].creator.displayName, 'Valeria R.');
  });

  await t.test('formatViewerCount formatea números regulares y miles (K)', () => {
    assert.equal(CatalogEngine.formatViewerCount(450), '450');
    assert.equal(CatalogEngine.formatViewerCount(1420), '1.4K');
    assert.equal(CatalogEngine.formatViewerCount(2000), '2K');
  });
});
