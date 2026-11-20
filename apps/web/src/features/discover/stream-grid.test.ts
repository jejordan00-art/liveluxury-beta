import test from 'node:test';
import assert from 'node:assert/strict';
import { renderStreamCard } from './stream-card.ts';
import { renderStreamGrid } from './stream-grid.ts';
import type { StreamCatalogItem } from './types.ts';

test('Fase 5.B - Flujo vertical de StreamCard y StreamGrid accesible', async (t) => {
  const mockItem: StreamCatalogItem = {
    id: 's-101',
    roomId: 'room-101',
    title: 'Sesión acústica en vivo',
    category: 'Conversación',
    isLive: true,
    viewerCount: 2300,
    previewThumbnail: '/mock/acustica.jpg',
    creator: {
      id: 'c-1',
      slug: 'valeria',
      displayName: 'Valeria R.',
      bio: 'Música en vivo',
      avatarUrl: '/mock/val.jpg',
      coverUrl: '/mock/cov.jpg',
      isVerified: true,
      ratePerMinute: 60,
      tags: ['música'],
      followersCount: 5000,
    },
  };

  await t.test('StreamCard renderiza etiqueta accesible completa y ratio de aspecto 16:9 fijo', () => {
    const card = renderStreamCard(mockItem);
    assert.equal(card.cardId, 'stream-card-s-101');
    assert.equal(card.roomUrl, '/rooms/room-101');
    assert.equal(card.viewerCountFormatted, '2.3K');
    assert.match(card.aspectRatioClass, /aspect-video/);
    assert.match(card.accessibleLabel, /Sesión acústica en vivo/);
    assert.match(card.accessibleLabel, /Valeria R\./);
    assert.match(card.accessibleLabel, /2\.3K espectadores/);
  });

  await t.test('StreamGrid en estado LOADING activa ariaBusy=true y 4 skeletons', () => {
    const grid = renderStreamGrid({ state: 'LOADING' });
    assert.equal(grid.state, 'LOADING');
    assert.equal(grid.ariaBusy, true);
    assert.equal(grid.skeletonCount, 4);
    assert.equal(grid.cards.length, 0);
  });

  await t.test('StreamGrid en estado EMPTY ofrece acción para restablecer filtros', () => {
    const grid = renderStreamGrid({ state: 'EMPTY', items: [] });
    assert.equal(grid.state, 'EMPTY');
    assert.equal(grid.emptyActionText, 'Restablecer filtros');
    assert.match(grid.announcementText, /No se encontraron transmisiones/);
  });

  await t.test('StreamGrid en estado SUCCESS renderiza tarjetas y anuncia total a lectores de pantalla', () => {
    const grid = renderStreamGrid({ state: 'SUCCESS', items: [mockItem] });
    assert.equal(grid.state, 'SUCCESS');
    assert.equal(grid.cards.length, 1);
    assert.equal(grid.cards[0].title, 'Sesión acústica en vivo');
    assert.match(grid.announcementText, /Mostrando 1 transmisiones disponibles/);
  });

  await t.test('StreamGrid en estado ERROR muestra mensaje comprensible y botón de reintento', () => {
    const grid = renderStreamGrid({
      state: 'ERROR',
      errorMessage: 'Error al conectar con el servidor de catálogo.',
    });
    assert.equal(grid.state, 'ERROR');
    assert.equal(grid.errorActionText, 'Reintentar carga');
    assert.equal(grid.announcementText, 'Error al conectar con el servidor de catálogo.');
  });
});
