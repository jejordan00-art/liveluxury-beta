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
});
