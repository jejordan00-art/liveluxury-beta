/**
 * apps/web/src/features/discover/creators-api-client.test.ts
 * Pruebas unitarias de integración para CreatorsApiClient: enlace frontend-backend de catálogo y perfiles - Fase 11.C
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { CreatorsApiClient } from './creators-api-client.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

test('Fase 11.C - Integración frontend-backend: cliente de creadores y directorio', async (t) => {
  const client = new CreatorsApiClient();

  const userSession: AuthSessionPayload = {
    userId: 'user-val',
    email: 'val@platform.com',
    role: 'MODEL',
    isAgeVerified: true,
    kycStatus: 'APPROVED',
    country: 'CO',
    issuedAt: Date.now(),
    expiresAt: Date.now() + 3600000,
  };

  await t.test('debe consultar directorio con paginación y retornar respuesta estándar exitosa', async () => {
    const res = await client.getDirectory({ limit: 5 });
    assert.equal(res.success, true);
    if (res.success) {
      assert.equal(res.data.total, 3);
      assert.ok(res.data.items.length >= 1);
      assert.equal(res.data.items[0]?.slug, 'valentina_live');
    }
  });

  await t.test('debe obtener perfil público por slug y manejar creadores inexistentes con error estructurado', async () => {
    const found = await client.getProfileBySlug('valentina_live');
    assert.equal(found.success, true);
    if (found.success) {
      assert.equal(found.data.displayName, 'Valentina Gómez');
    }

    const notFound = await client.getProfileBySlug('slug_inexistente');
    assert.equal(notFound.success, false);
    if (!notFound.success) {
      assert.equal(notFound.error.code, 'CREATOR_NOT_FOUND');
    }
  });

  await t.test('debe alternar seguimiento (favorito) mediante el cliente API', async () => {
    const followRes = await client.toggleFollow('creator-camila', userSession);
    assert.equal(followRes.success, true);
    if (followRes.success) {
      assert.equal(followRes.data.isFollowing, true);
      assert.equal(followRes.data.totalFollowers, 941);
    }
  });
});
