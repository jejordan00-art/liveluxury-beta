/**
 * apps/api/src/creators/creators-engine.test.ts
 * Pruebas unitarias para CreatorsEngine: directorio filtrado, perfiles públicos autorizados y seguimiento - Fase 11.A
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { CreatorsEngine } from './creators-engine.ts';

test('Fase 11.A - Motor de catálogo, perfiles autorizados y seguimiento de creadores', async (t) => {
  const engine = new CreatorsEngine();

  await t.test('debe listar solo creadores con KYC aprobado y consentimiento activo', () => {
    const res = engine.queryDirectory();
    assert.equal(res.total, 3); // 3 autorizados, 1 excluido (unverified)
    assert.ok(res.items.every((c) => c.slug !== 'creador_pendiente'));
  });

  await t.test('debe filtrar correctamente por estado en vivo, categoría y texto de búsqueda', () => {
    const liveOnly = engine.queryDirectory({ isLiveOnly: true });
    assert.equal(liveOnly.total, 2);
    assert.ok(liveOnly.items.every((c) => c.isLive));

    const categoryRes = engine.queryDirectory({ category: 'Piano' });
    assert.equal(categoryRes.total, 1);
    assert.equal(categoryRes.items[0]?.slug, 'sophia_restrepo');

    const searchRes = engine.queryDirectory({ search: 'guitarra' });
    assert.equal(searchRes.total, 1);
    assert.equal(searchRes.items[0]?.displayName, 'Valentina Gómez');
  });

  await t.test('debe obtener perfil público por slug y retornar null para perfiles no autorizados', () => {
    const profile = engine.getPublicProfileBySlug('valentina_live');
    assert.ok(profile);
    assert.equal(profile?.displayName, 'Valentina Gómez');
    assert.equal(profile?.privateRatePerMinute, 60);

    const nonAuthorized = engine.getPublicProfileBySlug('creador_pendiente');
    assert.equal(nonAuthorized, null);
  });

  await t.test('debe permitir actualizar el perfil solo al titular o admin y validar rango de tarifas', () => {
    // Intento por usuario ajeno no admin: rechazado
    const unauthorized = engine.updateProfile('creator-val', 'user-intruder', { displayName: 'Hacked' });
    assert.equal(unauthorized.success, false);
    assert.match(unauthorized.error ?? '', /No está autorizado/);

    // Tarifa fuera de rango: rechazada
    const invalidRate = engine.updateProfile('creator-val', 'user-val', { privateRatePerMinute: 20 });
    assert.equal(invalidRate.success, false);
    assert.match(invalidRate.error ?? '', /entre 30 y 300 créditos TEST/);

    // Actualización válida por el creador titular
    const updated = engine.updateProfile('creator-val', 'user-val', {
      bio: 'Nueva biografía acústica actualizada.',
      privateRatePerMinute: 80,
    });
    assert.equal(updated.success, true);
    assert.equal(updated.profile?.bio, 'Nueva biografía acústica actualizada.');
    assert.equal(updated.profile?.privateRatePerMinute, 80);
  });

  await t.test('debe alternar seguimiento (follow / unfollow) e incrementar/decrementar contador', () => {
    assert.equal(engine.isUserFollowing('user-fan', 'creator-val'), false);

    const followed = engine.toggleFollow('user-fan', 'creator-val');
    assert.equal(followed.isFollowing, true);
    assert.equal(followed.totalFollowers, 1421);
    assert.equal(engine.isUserFollowing('user-fan', 'creator-val'), true);

    const unfollowed = engine.toggleFollow('user-fan', 'creator-val');
    assert.equal(unfollowed.isFollowing, false);
    assert.equal(unfollowed.totalFollowers, 1420);
    assert.equal(engine.isUserFollowing('user-fan', 'creator-val'), false);
  });
});
