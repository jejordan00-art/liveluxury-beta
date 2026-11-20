/**
 * apps/api/src/auth/guards.test.ts
 * Pruebas unitarias para RbacGuard: extracción de tokens (Bearer/Cookie), autenticación y evaluación de roles/permisos.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { AuthEngine } from './auth-engine.ts';
import { RbacGuard, type HttpRequestLike } from './guards.ts';
import type { AuthenticatedUser } from './types.ts';

test('Fase 9.C - Guardias de autorización RBAC e interceptor de contexto de usuario', async (t) => {
  const engine = new AuthEngine('test-secret-key-for-guards-9c!!');
  const guard = new RbacGuard(engine);

  const viewerUser: AuthenticatedUser = {
    id: 'view-1',
    email: 'viewer@demo.com',
    role: 'VIEWER',
    isAgeVerified: true,
    kycStatus: 'NOT_SUBMITTED',
    country: 'CO',
  };

  const modelUserApproved: AuthenticatedUser = {
    id: 'model-1',
    email: 'model@demo.com',
    role: 'MODEL',
    isAgeVerified: true,
    kycStatus: 'APPROVED',
    country: 'CO',
  };

  const modelUserPending: AuthenticatedUser = {
    id: 'model-2',
    email: 'pending@demo.com',
    role: 'MODEL',
    isAgeVerified: true,
    kycStatus: 'UNDER_REVIEW',
    country: 'CO',
  };

  const adminUser: AuthenticatedUser = {
    id: 'admin-1',
    email: 'admin@demo.com',
    role: 'ADMIN',
    isAgeVerified: true,
    kycStatus: 'APPROVED',
    country: 'CO',
  };

  const viewerToken = engine.createSessionToken(viewerUser).token;
  const modelApprovedToken = engine.createSessionToken(modelUserApproved).token;
  const modelPendingToken = engine.createSessionToken(modelUserPending).token;
  const adminToken = engine.createSessionToken(adminUser).token;

  await t.test('debe extraer el token de Authorization Bearer o cookie platform_session', () => {
    const reqBearer: HttpRequestLike = {
      headers: { authorization: `Bearer ${viewerToken}` },
    };
    assert.equal(guard.extractToken(reqBearer), viewerToken);

    const reqCookieParsed: HttpRequestLike = {
      headers: {},
      cookies: { platform_session: viewerToken },
    };
    assert.equal(guard.extractToken(reqCookieParsed), viewerToken);

    const reqCookieRaw: HttpRequestLike = {
      headers: { cookie: `other=123; platform_session=${viewerToken}; foo=bar` },
    };
    assert.equal(guard.extractToken(reqCookieRaw), viewerToken);

    const reqEmpty: HttpRequestLike = { headers: {} };
    assert.equal(guard.extractToken(reqEmpty), null);
  });

  await t.test('debe inyectar el usuario en req.user si el token es válido', () => {
    const req: HttpRequestLike = {
      headers: { authorization: `Bearer ${viewerToken}` },
    };

    const res = guard.authenticateRequest(req);
    assert.equal(res.authenticated, true);
    assert.equal(req.user?.userId, 'view-1');
    assert.equal(req.user?.role, 'VIEWER');
  });

  await t.test('checkRoles debe autorizar roles permitidos y denegar roles ajenos con 403', () => {
    const reqViewer: HttpRequestLike = {
      headers: { authorization: `Bearer ${viewerToken}` },
    };
    const reqAdmin: HttpRequestLike = {
      headers: { authorization: `Bearer ${adminToken}` },
    };

    // Ruta de espectadores permitida para VIEWER y ADMIN
    assert.equal(guard.checkRoles(reqViewer, ['VIEWER', 'ADMIN']).canActivate, true);
    assert.equal(guard.checkRoles(reqAdmin, ['VIEWER', 'ADMIN']).canActivate, true);

    // Ruta exclusiva de ADMIN intentada por VIEWER
    const forbiddenRes = guard.checkRoles(reqViewer, ['ADMIN']);
    assert.equal(forbiddenRes.canActivate, false);
    assert.equal(forbiddenRes.statusCode, 403);
    assert.equal(forbiddenRes.errorResponse?.error.code, 'FORBIDDEN_ROLE');
  });

  await t.test('checkPermission debe validar permisos de emisión bloqueando a modelos sin KYC', () => {
    const reqApproved: HttpRequestLike = {
      headers: { authorization: `Bearer ${modelApprovedToken}` },
    };
    const reqPending: HttpRequestLike = {
      headers: { authorization: `Bearer ${modelPendingToken}` },
    };

    assert.equal(guard.checkPermission(reqApproved, 'START_STREAM').canActivate, true);

    const blockedRes = guard.checkPermission(reqPending, 'START_STREAM');
    assert.equal(blockedRes.canActivate, false);
    assert.equal(blockedRes.statusCode, 403);
    assert.match(blockedRes.errorResponse?.error.message ?? '', /KYC en revisión o pendiente/);
  });

  await t.test('debe responder 401 si la petición no incluye token de sesión', () => {
    const reqNoAuth: HttpRequestLike = { headers: {} };
    const res = guard.checkRoles(reqNoAuth, ['VIEWER']);
    assert.equal(res.canActivate, false);
    assert.equal(res.statusCode, 401);
    assert.equal(res.errorResponse?.error.code, 'UNAUTHORIZED');
  });
});
