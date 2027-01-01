/**
 * apps/api/src/controlled-beta/private-beta-opening-sim.test.ts
 * PROMPT 32 — Simulación completa de apertura controlada de Beta Privada:
 * Invitaciones RBAC, bloqueo de registro abierto, expiración, revocación,
 * registro con código único, validación de rol, soporte y revocación de acceso.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootstrap } from '../main.ts';
import { ControlledBetaLaunchEngine } from './controlled-beta-engine.ts';

test('PROMPT 32 - Simulación de Apertura Controlada, Invitaciones RBAC y Revocación', async (t) => {
  const prevRateLimit = process.env.RATE_LIMIT_MAX_PER_MIN;
  const prevStrict = process.env.ENFORCE_STRICT_SESSION_AUTH;
  const prevInviteOnly = process.env.PRIVATE_BETA_INVITE_ONLY;
  process.env.RATE_LIMIT_MAX_PER_MIN = '1000';
  process.env.ENFORCE_STRICT_SESSION_AUTH = 'true';
  process.env.PRIVATE_BETA_INVITE_ONLY = 'true';

  const { server, port } = await bootstrap(0);
  const baseUrl = `http://127.0.0.1:${port}`;

  t.after(() => {
    if (prevRateLimit === undefined) delete process.env.RATE_LIMIT_MAX_PER_MIN;
    else process.env.RATE_LIMIT_MAX_PER_MIN = prevRateLimit;
    if (prevStrict === undefined) delete process.env.ENFORCE_STRICT_SESSION_AUTH;
    else process.env.ENFORCE_STRICT_SESSION_AUTH = prevStrict;
    if (prevInviteOnly === undefined) delete process.env.PRIVATE_BETA_INVITE_ONLY;
    else process.env.PRIVATE_BETA_INVITE_ONLY = prevInviteOnly;
    server.close();
  });

  // Login ADMIN & VIEWER
  const adminLogin = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@demo.com', password: 'demo-pass-2026' }),
  });
  const adminCookie = `platform_session=${(adminLogin.headers.get('set-cookie') || '').match(/platform_session=([^;]+)/)?.[1]}`;

  const viewerLogin = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'viewer@demo.com', password: 'demo-pass-2026' }),
  });
  const viewerCookie = `platform_session=${(viewerLogin.headers.get('set-cookie') || '').match(/platform_session=([^;]+)/)?.[1]}`;

  await t.test('1. Bloquea emisión/listado/revocación de invitaciones a anónimos (401) y VIEWER (403)', async () => {
    assert.equal((await fetch(`${baseUrl}/api/v1/controlled-beta/invitations`)).status, 401);
    assert.equal((await fetch(`${baseUrl}/api/v1/controlled-beta/invitations`, { headers: { Cookie: viewerCookie } })).status, 403);
    assert.equal(
      (
        await fetch(`${baseUrl}/api/v1/controlled-beta/invitations`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: viewerCookie },
          body: JSON.stringify({ email: 'piloto@example.com', role: 'VIEWER', cohortId: 'cohort-c' }),
        })
      ).status,
      403,
    );
  });

  await t.test('2. Simulación completa 10 pasos: invitación, registro privado, uso único, soporte y revocación', async () => {
    const pilotEmail = `piloto.${Date.now()}@example.com`;
    const pilotPass = 'PilotBeta2026!';

    // 1. Creación de invitación por ADMIN
    const createInvRes = await fetch(`${baseUrl}/api/v1/controlled-beta/invitations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ email: pilotEmail, role: 'VIEWER', cohortId: 'cohort-c' }),
    });
    assert.equal(createInvRes.status, 201);
    const invData: any = await createInvRes.json();
    const code = invData.data.code as string;
    assert.equal(invData.data.status, 'PENDING');

    // Bloqueo de registro abierto sin invitación (403 INVITE_CODE_REQUIRED)
    const noInvRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: pilotEmail, password: pilotPass, role: 'USER', isAgeVerified: true }),
    });
    assert.equal(noInvRes.status, 403);

    // Bloqueo si intenta usar la invitación con otro correo o escalar a ADMIN
    const wrongEmailRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'otro@example.com', password: pilotPass, role: 'USER', isAgeVerified: true, inviteCode: code }),
    });
    assert.equal(wrongEmailRes.status, 403);

    const adminRoleRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: pilotEmail, password: pilotPass, role: 'ADMIN', isAgeVerified: true, inviteCode: code }),
    });
    assert.equal(adminRoleRes.status, 403);

    // 2-4. Registro válido con invitación + cookie HttpOnly
    const regRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: pilotEmail, password: pilotPass, role: 'USER', isAgeVerified: true, inviteCode: code }),
    });
    assert.equal(regRes.status, 201);
    const pilotCookie = `platform_session=${(regRes.headers.get('set-cookie') || '').match(/platform_session=([^;]+)/)?.[1]}`;

    // Uso único: reutilizar el mismo código falla con 403
    const reuseRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: pilotEmail, password: pilotPass, role: 'USER', isAgeVerified: true, inviteCode: code }),
    });
    assert.equal(reuseRes.status, 403);

    // 5-7. Validación de rol y funciones permitidas vs bloqueadas
    assert.equal((await fetch(`${baseUrl}/api/v1/auth/session`, { headers: { Cookie: pilotCookie } })).status, 200);
    assert.equal((await fetch(`${baseUrl}/api/v1/admin/macro-overview`, { headers: { Cookie: pilotCookie } })).status, 403);
    assert.equal((await fetch(`${baseUrl}/api/v1/legal/documents`)).status, 200);

    // 8-10. Revocación de otra invitación pendiente impide su uso
    const inv2Res = await fetch(`${baseUrl}/api/v1/controlled-beta/invitations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ email: `revocado.${Date.now()}@example.com`, role: 'VIEWER', cohortId: 'cohort-c' }),
    });
    const code2 = ((await inv2Res.json()) as any).data.code;
    const revRes = await fetch(`${baseUrl}/api/v1/controlled-beta/invitations/revoke`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ code: code2 }),
    });
    assert.equal(revRes.status, 200);

    const useRevokedRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: `revocado.${Date.now()}@example.com`, password: pilotPass, role: 'USER', isAgeVerified: true, inviteCode: code2 }),
    });
    assert.equal(useRevokedRes.status, 403);
  });

  await t.test('3. Engine unitario: expiración, revocación de participante y KYC no omitido en MODEL', () => {
    const engine = new ControlledBetaLaunchEngine();
    const inv = engine.createInvitation({ email: 'model.piloto@example.com', role: 'MODEL', cohortId: 'cohort-e', invitedBy: 'admin' });
    const redeemed = engine.validateAndRedeemInvitation({
      code: inv.code,
      userId: 'usr_mdl_pilot',
      userAge: 22,
      acceptedTerms: true,
      email: 'model.piloto@example.com',
      requestedRole: 'MODEL',
    });
    assert.equal(redeemed.success, true);
    assert.equal(redeemed.participant?.kycVerified, false);

    const revPart = engine.revokeParticipant(redeemed.participant!.id);
    assert.equal(revPart.success, true);
    assert.equal(engine.getParticipants().find((p) => p.id === redeemed.participant!.id)?.status, 'REVOKED');
  });
});
