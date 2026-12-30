/**
 * apps/api/src/auth/auth-http-security.test.ts
 * Pruebas de integración HTTP para cookie HttpOnly platform_session, revocación en logout
 * y bloqueo de role-spoofing (?role=ADMIN) cuando ENFORCE_STRICT_SESSION_AUTH=true.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootstrap } from '../main.ts';

test('Security Hardening HTTP - Cookie HttpOnly, Logout Revocation & Strict Session Auth', async (t) => {
  const prevRateLimit = process.env.RATE_LIMIT_MAX_PER_MIN;
  const prevStrict = process.env.ENFORCE_STRICT_SESSION_AUTH;
  process.env.RATE_LIMIT_MAX_PER_MIN = '1000';
  process.env.ENFORCE_STRICT_SESSION_AUTH = 'true';

  const { server, port } = await bootstrap(0);
  const baseUrl = `http://127.0.0.1:${port}`;

  t.after(() => {
    if (prevRateLimit === undefined) delete process.env.RATE_LIMIT_MAX_PER_MIN;
    else process.env.RATE_LIMIT_MAX_PER_MIN = prevRateLimit;
    if (prevStrict === undefined) delete process.env.ENFORCE_STRICT_SESSION_AUTH;
    else process.env.ENFORCE_STRICT_SESSION_AUTH = prevStrict;
    server.close();
  });

  await t.test('Cookie platform_session autentica /api/v1/auth/session y logout revoca el token', async () => {
    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'viewer@demo.com', password: 'demo-pass-2026' }),
    });
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get('set-cookie') || '';
    const match = setCookie.match(/platform_session=([^;]+)/);
    assert.ok(match && match[1], 'Debe emitir cookie platform_session');
    const cookieHeader = `platform_session=${match[1]}`;

    // Autenticación solo vía Cookie HttpOnly
    const sessionRes = await fetch(`${baseUrl}/api/v1/auth/session`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(sessionRes.status, 200);
    const sessionJson: any = await sessionRes.json();
    assert.equal(sessionJson.success, true);
    assert.equal(sessionJson.data.email, 'viewer@demo.com');

    // Logout revoca el token y limpia platform_session
    const logoutRes = await fetch(`${baseUrl}/api/v1/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(logoutRes.status, 200);
    const clearCookie = logoutRes.headers.get('set-cookie') || '';
    assert.match(clearCookie, /platform_session=;/);

    // El token revocado ya no debe autenticar
    const sessionAfterLogout = await fetch(`${baseUrl}/api/v1/auth/session`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(sessionAfterLogout.status, 401);
  });

  await t.test('ENFORCE_STRICT_SESSION_AUTH=true bloquea ?role=ADMIN sin sesión autenticada', async () => {
    const res = await fetch(`${baseUrl}/api/v1/external-beta-128/pilot/export?role=ADMIN`);
    assert.equal(res.status, 403);
    const body: any = await res.json();
    assert.ok(body.error || body.status === 'error' || body.success === false);
  });

  await t.test('Bloquea auto-registro con role=ADMIN en /api/v1/users/register (403 FORBIDDEN_ROLE)', async () => {
    const res = await fetch(`${baseUrl}/api/v1/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'evil-admin@liveluxury.test',
        password: 'StrongPassword123',
        displayName: 'Evil Admin',
        role: 'ADMIN',
        age: 25,
      }),
    });
    assert.equal(res.status, 403);
    const body: any = await res.json();
    assert.equal(body.error?.code, 'FORBIDDEN_ROLE');
  });

  await t.test('Protege /api/v1/users/dashboard, /api/v1/studios/overview, /api/v1/admin/macro-overview y /api/v1/customer-support/tickets contra IDOR y escalación', async () => {
    // Sin sesión -> 401
    assert.equal((await fetch(`${baseUrl}/api/v1/users/dashboard?userId=user-demo-admin`)).status, 401);
    assert.equal((await fetch(`${baseUrl}/api/v1/studios/overview?studioId=studio_medellin_test`)).status, 401);
    assert.equal((await fetch(`${baseUrl}/api/v1/admin/macro-overview`)).status, 401);
    assert.equal((await fetch(`${baseUrl}/api/v1/customer-support/tickets/tkt-1?role=ADMIN`)).status, 401);

    // Con sesión VIEWER -> 403 en paneles Studio/Admin y dashboard ajeno
    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'viewer@demo.com', password: 'demo-pass-2026' }),
    });
    const setCookie = loginRes.headers.get('set-cookie') || '';
    const token = setCookie.match(/platform_session=([^;]+)/)?.[1] || '';
    const cookieHeader = `platform_session=${token}`;

    assert.equal(
      (await fetch(`${baseUrl}/api/v1/users/dashboard?userId=user-demo-admin`, { headers: { Cookie: cookieHeader } })).status,
      403
    );
    assert.equal(
      (await fetch(`${baseUrl}/api/v1/studios/overview?studioId=studio_medellin_test`, { headers: { Cookie: cookieHeader } })).status,
      403
    );
    assert.equal(
      (await fetch(`${baseUrl}/api/v1/admin/macro-overview`, { headers: { Cookie: cookieHeader } })).status,
      403
    );
  });

  await t.test('SEO /robots.txt y /sitemap.xml protegen paneles privados e internos contra indexación', async () => {
    const robotsRes = await fetch(`${baseUrl}/robots.txt`);
    assert.equal(robotsRes.status, 200);
    const robotsTxt = await robotsRes.text();
    for (const disallowed of ['/api/', '/admin/', '/studio/', '/agency/', '/monitor/', '/moderation/', '/wallet/', '/support/']) {
      assert.ok(robotsTxt.includes(`Disallow: ${disallowed}`), `Falta Disallow: ${disallowed} en robots.txt`);
    }

    const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
    assert.equal(sitemapRes.status, 200);
    const sitemapXml = await sitemapRes.text();
    assert.doesNotMatch(sitemapXml, /\/admin\/|\/studio\/|\/monitor\//);
  });

  await t.test('6 roles autenticables en AuthService y protección estricta de /api/v1/communication/inbox y /messages', async () => {
    // Verificar que los 6 roles principales (VIEWER, MODEL, STUDIO, MODERATOR, ADMIN, SUPER_ADMIN) existen y autentican
    const sixRoles = [
      { email: 'viewer@demo.com', expected: 'VIEWER' },
      { email: 'model@demo.com', expected: 'MODEL' },
      { email: 'studio@demo.com', expected: 'STUDIO' },
      { email: 'moderator@demo.com', expected: 'MODERATOR' },
      { email: 'admin@demo.com', expected: 'ADMIN' },
      { email: 'superadmin@demo.com', expected: 'SUPER_ADMIN' },
    ];
    let viewerCookie = '';
    for (const r of sixRoles) {
      const lr = await fetch(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: r.email, password: 'demo-pass-2026' }),
      });
      assert.equal(lr.status, 200, `Login falló para ${r.email}`);
      const lj: any = await lr.json();
      assert.equal(lj.data.user.role, r.expected);
      if (r.expected === 'VIEWER') {
        const tok = (lr.headers.get('set-cookie') || '').match(/platform_session=([^;]+)/)?.[1] || '';
        viewerCookie = `platform_session=${tok}`;
      }
    }

    // Sin sesión -> 401 en inbox, messages, send
    assert.equal((await fetch(`${baseUrl}/api/v1/communication/inbox?userId=valeria_evi`)).status, 401);
    assert.equal((await fetch(`${baseUrl}/api/v1/communication/messages?conversationId=c1&userId=valeria_evi`)).status, 401);
    assert.equal(
      (
        await fetch(`${baseUrl}/api/v1/communication/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ recipientId: 'valeria_evi', content: 'hola' }),
        })
      ).status,
      401
    );

    // Con sesión VIEWER -> 403 al intentar leer bandeja o mensajes de otro usuario
    assert.equal(
      (await fetch(`${baseUrl}/api/v1/communication/inbox?userId=valeria_evi`, { headers: { Cookie: viewerCookie } })).status,
      403
    );
    assert.equal(
      (await fetch(`${baseUrl}/api/v1/communication/messages?conversationId=c1&userId=valeria_evi`, { headers: { Cookie: viewerCookie } })).status,
      403
    );
  });

  await t.test('Bloquea ?role=SUPER_ADMIN en /api/v1/global-admin/* y ?role=MODEL en /api/v1/media-vault/upload bajo strictAuth', async () => {
    const gaUnauth = await fetch(`${baseUrl}/api/v1/global-admin/overview?role=SUPER_ADMIN`);
    assert.equal(gaUnauth.status, 401);

    const gaToggleUnauth = await fetch(`${baseUrl}/api/v1/global-admin/modules/toggle?role=SUPER_ADMIN`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moduleId: 'mod-1', enabled: false }),
    });
    assert.equal(gaToggleUnauth.status, 401);

    const mvUnauth = await fetch(`${baseUrl}/api/v1/media-vault/upload?role=MODEL`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'spoof', assetType: 'PHOTO' }),
    });
    assert.equal(mvUnauth.status, 403);
  });

  await t.test('Pentest controlado: Path Traversal, Enumeración de Usuarios y Cabeceras OWASP', async () => {
    // 1. Path traversal bloqueado (404 ROUTE_NOT_FOUND, nunca filtra archivos)
    const pt1 = await fetch(`${baseUrl}/../../package.json`);
    assert.equal(pt1.status, 404);
    const pt2 = await fetch(`${baseUrl}/..%2F..%2F.env`);
    assert.equal(pt2.status, 404);

    // 2. Cabeceras OWASP y Cache-Control: no-store, private en API
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(healthRes.headers.get('x-frame-options'), 'DENY');
    assert.equal(healthRes.headers.get('cache-control'), 'no-store, private');
    assert.match(healthRes.headers.get('content-security-policy') || '', /object-src 'none'/);
    assert.match(healthRes.headers.get('permissions-policy') || '', /camera=\(self\)/);

    // 3. No enumeración de usuarios (mismo mensaje y status para correo inexistente vs clave errónea)
    const rMissing = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'no-existe-pentest@demo.com', password: 'WrongPassword1' }),
    });
    const rBadPass = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'viewer@demo.com', password: 'WrongPassword1' }),
    });
    assert.equal(rMissing.status, 401);
    assert.equal(rBadPass.status, 401);
    const jMissing: any = await rMissing.json();
    const jBadPass: any = await rBadPass.json();
    assert.equal(jMissing.error?.message, jBadPass.error?.message);
  });
});
