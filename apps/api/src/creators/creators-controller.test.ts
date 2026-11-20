/**
 * apps/api/src/creators/creators-controller.test.ts
 * Pruebas unitarias para CreatorsController: directorio, consulta por slug, actualización y seguimiento - Fase 11.B
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { CreatorsController } from './creators-controller.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

test('Fase 11.B - Controlador HTTP de creadores y directorio', async (t) => {
  const controller = new CreatorsController();

  const creatorSession: AuthSessionPayload = {
    userId: 'user-val',
    email: 'val@platform.com',
    role: 'MODEL',
    isAgeVerified: true,
    kycStatus: 'APPROVED',
    country: 'CO',
    issuedAt: Date.now(),
    expiresAt: Date.now() + 3600000,
  };

  const intruderSession: AuthSessionPayload = {
    userId: 'user-intruder',
    email: 'other@platform.com',
    role: 'VIEWER',
    isAgeVerified: true,
    kycStatus: 'NOT_SUBMITTED',
    country: 'CO',
    issuedAt: Date.now(),
    expiresAt: Date.now() + 3600000,
  };

  const adminSession: AuthSessionPayload = {
    userId: 'user-admin',
    email: 'admin@platform.com',
    role: 'ADMIN',
    isAgeVerified: true,
    kycStatus: 'APPROVED',
    country: 'CO',
    issuedAt: Date.now(),
    expiresAt: Date.now() + 3600000,
  };

  await t.test('handleGetDirectory retorna 200 y directorio paginado con creadores autorizados', () => {
    const res = controller.handleGetDirectory({ limit: 10 });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    if (res.body.success) {
      assert.equal(res.body.data.total, 3);
      assert.ok(res.body.data.items.length >= 1);
    }
  });

  await t.test('handleGetProfileBySlug responde 200 para creador existente y 404 para inexistente/no autorizado', () => {
    const okRes = controller.handleGetProfileBySlug('valentina_live');
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.success, true);
    if (okRes.body.success) {
      assert.equal(okRes.body.data.displayName, 'Valentina Gómez');
    }

    const notFound = controller.handleGetProfileBySlug('creador_desconocido');
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body.success, false);
    if (!notFound.body.success) {
      assert.equal(notFound.body.error.code, 'CREATOR_NOT_FOUND');
    }
  });

  await t.test('handleUpdateProfile protege titularidad (403), rechaza tarifas inválidas (400) y actualiza válidas (200)', () => {
    // Sin sesión: 401
    const noAuth = controller.handleUpdateProfile('creator-val', undefined, { displayName: 'Nuevo' });
    assert.equal(noAuth.status, 401);

    // Usuario ajeno no admin: 403
    const forbidden = controller.handleUpdateProfile('creator-val', intruderSession, { displayName: 'Hack' });
    assert.equal(forbidden.status, 403);

    // Tarifa fuera de rango: 400
    const invalidRate = controller.handleUpdateProfile('creator-val', creatorSession, { privateRatePerMinute: 400 });
    assert.equal(invalidRate.status, 400);

    // Actualización legítima por el titular: 200
    const updated = controller.handleUpdateProfile('creator-val', creatorSession, {
      displayName: 'Valentina Gómez Pro',
      privateRatePerMinute: 85,
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.success, true);
    if (updated.body.success) {
      assert.equal(updated.body.data.displayName, 'Valentina Gómez Pro');
      assert.equal(updated.body.data.privateRatePerMinute, 85);
    }

    // Actualización administrativa por ADMIN: 200
    const adminUpdate = controller.handleUpdateProfile('creator-val', adminSession, {
      category: 'Música Exclusiva',
    });
    assert.equal(adminUpdate.status, 200);
    if (adminUpdate.body.success) {
      assert.equal(adminUpdate.body.data.category, 'Música Exclusiva');
    }
  });

  await t.test('handleToggleFollow exige sesión (401) y permite alternar favoritos con 200', () => {
    // Sin sesión: 401
    const noAuth = controller.handleToggleFollow('creator-sophia', undefined);
    assert.equal(noAuth.status, 401);

    // Seguir con espectador autenticado: 200
    const follow1 = controller.handleToggleFollow('creator-sophia', intruderSession);
    assert.equal(follow1.status, 200);
    assert.equal(follow1.body.success, true);
    if (follow1.body.success) {
      assert.equal(follow1.body.data.isFollowing, true);
      assert.equal(follow1.body.data.totalFollowers, 2891);
    }

    // Dejar de seguir: 200
    const follow2 = controller.handleToggleFollow('creator-sophia', intruderSession);
    assert.equal(follow2.status, 200);
    if (follow2.body.success) {
      assert.equal(follow2.body.data.isFollowing, false);
      assert.equal(follow2.body.data.totalFollowers, 2890);
    }
  });
});
