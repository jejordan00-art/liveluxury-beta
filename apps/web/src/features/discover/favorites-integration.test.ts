import test from 'node:test';
import assert from 'node:assert/strict';
import { FavoritesManager } from './favorites-manager.ts';
import { renderCreatorProfileView } from './creator-profile-view.ts';
import type { CreatorProfile, StreamCatalogItem } from './types.ts';

test('Fase 5.C - Integración de favoritos, perfiles de creador y partición en vivo', async (t) => {
  const mockCreator1: CreatorProfile = {
    id: 'c-1',
    slug: 'valeria',
    displayName: 'Valeria R.',
    bio: 'Música en vivo',
    avatarUrl: '/mock/val.jpg',
    coverUrl: '/mock/cov.jpg',
    isVerified: true,
    ratePerMinute: 60,
    tags: ['música', 'charla'],
    followersCount: 5200,
  };

  const mockCreator2: CreatorProfile = {
    id: 'c-2',
    slug: 'camila',
    displayName: 'Camila Santos',
    bio: 'Gaming y cosplay',
    avatarUrl: '/mock/cam.jpg',
    coverUrl: '/mock/cov2.jpg',
    isVerified: true,
    ratePerMinute: 75,
    tags: ['gaming'],
    followersCount: 1100,
  };

  const mockStreamLive: StreamCatalogItem = {
    id: 's-1',
    roomId: 'room-valeria',
    creator: mockCreator1,
    title: 'Noche acústica',
    category: 'Conversación',
    isLive: true,
    viewerCount: 950,
    previewThumbnail: '/mock/thumb.jpg',
  };

  await t.test('FavoritesManager permite alternar favorito y genera anuncios claros', () => {
    const fav = new FavoritesManager();
    assert.equal(fav.isFavorite('c-1'), false);

    const addRes = fav.toggleFavorite('c-1');
    assert.equal(addRes.isFavorite, true);
    assert.match(addRes.announcementText, /guardado en tu lista/);
    assert.equal(fav.isFavorite('c-1'), true);

    const removeRes = fav.toggleFavorite('c-1');
    assert.equal(removeRes.isFavorite, false);
    assert.match(removeRes.announcementText, /eliminado de tu lista/);
    assert.equal(fav.isFavorite('c-1'), false);
  });

  await t.test('partitionFollowed divide correctamente creadores seguidos en liveNow y offline', () => {
    const fav = new FavoritesManager(['c-1', 'c-2']);
    const partition = fav.partitionFollowed([mockCreator1, mockCreator2], [mockStreamLive]);

    assert.equal(partition.totalFollowed, 2);
    assert.equal(partition.liveNow.length, 1);
    assert.equal(partition.liveNow[0].creator.id, 'c-1');
    assert.equal(partition.offline.length, 1);
    assert.equal(partition.offline[0].id, 'c-2');
  });

  await t.test('renderCreatorProfileView renderiza perfil de creadora en vivo con acción a sala', () => {
    const view = renderCreatorProfileView(mockCreator1, true, mockStreamLive);

    assert.equal(view.isBroadcasting, true);
    assert.equal(view.liveRoomUrl, '/rooms/room-valeria');
    assert.equal(view.primaryActionLabel, 'Entrar a Sala Pública');
    assert.equal(view.isFavorite, true);
    assert.equal(view.favoriteAriaPressed, 'true');
    assert.match(view.privateRateText, /60 créditos TEST\/minuto/);
  });

  await t.test('renderCreatorProfileView renderiza perfil de creadora desconectada sin enlace activo', () => {
    const view = renderCreatorProfileView(mockCreator2, false, undefined);

    assert.equal(view.isBroadcasting, false);
    assert.equal(view.liveRoomUrl, undefined);
    assert.equal(view.primaryActionLabel, 'Sala Fuera de Línea');
    assert.equal(view.favoriteAriaPressed, 'false');
  });
});
