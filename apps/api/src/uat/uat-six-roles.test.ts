/**
 * apps/api/src/uat/uat-six-roles.test.ts
 * PROMPT 31 — Suite UAT reproducible de los 6 roles, pruebas cruzadas RBAC/IDOR
 * y escenarios de negocio A-H en modo sandbox estricto.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootstrap } from '../main.ts';
import { CommercialPaymentOrchestrator, SegpayGatewayAdapter } from '../payments/commercial-payment-orchestrator.ts';
import { LedgerEngine } from '../ledger/ledger-engine.ts';
import { LedgerController } from '../ledger/ledger-controller.ts';
import { KycOrchestrator, SumsubKycAdapter } from '../compliance/kyc-orchestrator.ts';
import { OperationalSafetyService } from '../trust-safety/operational-safety-service.ts';
import { SupportOperationsHub } from '../support-helpdesk/support-operations-hub.ts';
import { SettlementSchedulingPayoutEngine } from '../settlement-scheduling/settlement-scheduling-engine.ts';
import { RealtimeOpsRecovery133Engine } from '../realtime-ops-133/realtime-ops-133-engine.ts';
import type { AuthSessionPayload, UserRole } from '../auth/types.ts';

function sess(userId: string, role: UserRole): AuthSessionPayload {
  return { userId, role, email: `${userId}@demo.com`, isAgeVerified: true, kycStatus: 'APPROVED', issuedAt: Date.now(), expiresAt: Date.now() + 3_600_000 };
}

test('PROMPT 31 UAT - 6 Roles, Pruebas Cruzadas RBAC y Escenarios de Negocio A-H (Sandbox)', async (t) => {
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

  const roleAccounts: Array<{ email: string; role: UserRole; cookie?: string }> = [
    { email: 'viewer@demo.com', role: 'VIEWER' },
    { email: 'model@demo.com', role: 'MODEL' },
    { email: 'studio@demo.com', role: 'STUDIO' },
    { email: 'moderator@demo.com', role: 'MODERATOR' },
    { email: 'admin@demo.com', role: 'ADMIN' },
    { email: 'superadmin@demo.com', role: 'SUPER_ADMIN' },
  ];

  await t.test('1. Autenticación de los 6 roles, sesión HttpOnly y revocación en logout', async () => {
    for (const acc of roleAccounts) {
      const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: acc.email, password: 'demo-pass-2026' }),
      });
      assert.equal(res.status, 200, `Login falló para ${acc.email}`);
      const json: any = await res.json();
      assert.equal(json.data.user.role, acc.role);
      const token = (res.headers.get('set-cookie') || '').match(/platform_session=([^;]+)/)?.[1];
      assert.ok(token, `Cookie HttpOnly faltante para ${acc.email}`);
      acc.cookie = `platform_session=${token}`;

      const meRes = await fetch(`${baseUrl}/api/v1/auth/session`, { headers: { Cookie: acc.cookie } });
      assert.equal(meRes.status, 200);
    }

    // Sin sesión -> 401
    assert.equal((await fetch(`${baseUrl}/api/v1/auth/session`)).status, 401);
    assert.equal((await fetch(`${baseUrl}/api/v1/legal/history`)).status, 401);
  });

  await t.test('2. Pruebas cruzadas RBAC/IDOR entre los 6 roles por HTTP', async () => {
    const byRole = Object.fromEntries(roleAccounts.map((a) => [a.role, a.cookie!]));

    // VIEWER, MODEL, STUDIO, MODERATOR bloqueados en /api/v1/admin/macro-overview y /api/v1/ledger/faucet
    for (const role of ['VIEWER', 'MODEL', 'STUDIO', 'MODERATOR'] as UserRole[]) {
      const adminRes = await fetch(`${baseUrl}/api/v1/admin/macro-overview`, { headers: { Cookie: byRole[role] } });
      assert.equal(adminRes.status, 403, `${role} no debe acceder a macro-overview`);

      const faucetRes = await fetch(`${baseUrl}/api/v1/ledger/faucet`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: byRole[role] },
        body: JSON.stringify({ amount: 50, idempotencyKey: `uat_faucet_${role}` }),
      });
      assert.equal(faucetRes.status, 403, `${role} no debe usar faucet`);
    }

    // VIEWER bloqueado en panel de estudio ajeno
    assert.equal(
      (await fetch(`${baseUrl}/api/v1/studios/overview?studioId=studio_medellin_test`, { headers: { Cookie: byRole.VIEWER } })).status,
      403,
    );

    // ADMIN y SUPER_ADMIN autorizados en macro-overview
    assert.equal((await fetch(`${baseUrl}/api/v1/admin/macro-overview`, { headers: { Cookie: byRole.ADMIN } })).status, 200);
    assert.equal((await fetch(`${baseUrl}/api/v1/admin/macro-overview`, { headers: { Cookie: byRole.SUPER_ADMIN } })).status, 200);

    // SUPER_ADMIN exclusivo en vista de seguridad Fase 133 (ADMIN recibe 403)
    const ops133 = RealtimeOpsRecovery133Engine.getInstance();
    assert.throws(
      () => ops133.getSuperAdminSecurityView({ actorId: 'adm_uat', role: 'ADMIN', isAdult18Plus: true }),
      (err: any) => err?.statusCode === 403,
    );
    const supView = ops133.getSuperAdminSecurityView({ actorId: 'sup_uat', role: 'SUPER_ADMIN', isAdult18Plus: true });
    assert.ok(supView && Array.isArray(supView.criticalIncidents));
  });

  await t.test('3. Escenarios de Negocio A-H con cuentas sintéticas en sandbox', async () => {
    const viewerCookie = roleAccounts.find((a) => a.role === 'VIEWER')!.cookie!;

    // Escenario A: Documentos legales + aceptación explícita + Centro de Ayuda 12 categorías
    const docsRes = await fetch(`${baseUrl}/api/v1/legal/documents`);
    assert.equal(docsRes.status, 200);
    const acceptRes = await fetch(`${baseUrl}/api/v1/legal/accept`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: viewerCookie },
      body: JSON.stringify({ documentType: 'PRIVACY_POLICY', version: '1.0.0-beta', explicitlyAccepted: true, channel: 'WEB_REGISTER' }),
    });
    assert.equal(acceptRes.status, 201);

    const support = new SupportOperationsHub();
    assert.ok(support.listHelpCenterArticles().length >= 12);

    // Escenario B: KYC simulado de modelo con Sumsub sandbox
    const sumsub = new SumsubKycAdapter('uat-sumsub-secret-32-chars-min!!');
    const kyc = new KycOrchestrator([sumsub]);
    const modelSession = sess('m_uat', 'MODEL');
    const kycInit = kyc.startVerificationSession(modelSession, 'SUMSUB');
    assert.equal(kycInit.status, 201);

    // Escenario C: Estudio aislado multi-estudio
    const st1 = sess('st1_uat', 'STUDIO');
    const st2 = sess('st2_uat', 'STUDIO');
    const tStudio = await support.createTicket(st1, { category: 'PAYMENTS', subject: 'Liquidación sandbox', description: 'Consulta de prueba', studioId: 'studio_a' });
    assert.equal(tStudio.status, 201);
    assert.equal(support.getTicket(st2, tStudio.ticket!.ticketId, 'studio_b').status, 403);

    // Escenario D & G: Comunicación, bloqueo, denuncia privada y moderación HITL inmutable
    const safety = new OperationalSafetyService();
    const vSess = sess('v_uat', 'VIEWER');
    const modSess = sess('mod_uat', 'MODERATOR');
    const admSess = sess('adm_uat', 'ADMIN');
    assert.equal(safety.applyUserRestriction(vSess, 'm_bad_uat', 'GLOBAL_BLOCK', 'Acoso').status, 201);
    const rep = safety.submitReport(vSess, { targetUserId: 'm_bad_uat', category: 'HARASSMENT', description: 'Prueba UAT de denuncia privada' });
    assert.equal(rep.status, 201);
    assert.equal(safety.getReport(sess('v_other', 'VIEWER'), rep.report!.reportId).status, 403);
    assert.equal(safety.moderateReport(modSess, rep.report!.reportId, 'ACTION_TAKEN', 'Advertencia UAT').status, 200);
    assert.equal(safety.deleteAuditEntry(admSess).status, 403);

    // Escenario E & F: Finanzas sandbox (recarga, propina 80/20, liquidación USD en centavos)
    const segpay = new SegpayGatewayAdapter('pkg_uat', 'segpay-uat-secret-32-chars!!');
    const orch = new CommercialPaymentOrchestrator(undefined, [segpay]);
    const rec = orch.initiateRecharge(vSess, { provider: 'SEGPAY', packageUsdCents: 1000, idempotencyKey: 'uat_rec_1' });
    assert.equal(rec.status, 201);

    const ledger = new LedgerEngine();
    const lCtrl = new LedgerController(ledger);
    assert.equal(lCtrl.handleFaucet(admSess, 50, 'uat_faucet_adm').status, 201);
    assert.ok(ledger.creditFaucet({ userId: vSess.userId, amount: 50, idempotencyKey: 'uat_faucet_v', reason: 'UAT sandbox' }).transaction);
    assert.equal(lCtrl.handleTip(vSess, modelSession.userId, 10, 'room_uat', 'uat_tip_1').status, 201);
    assert.equal(ledger.getWalletBalance(modelSession.userId).availableCredits, 8);
    assert.equal(ledger.getBalance('platform:commission'), 2);

    const settlements = SettlementSchedulingPayoutEngine.getInstance();
    const settlementOverview = settlements.getOverview({ actorId: 'adm_uat', role: 'ADMIN' });
    assert.ok(settlementOverview);

    // Escenario H: Admin notas internas ocultas al usuario + logout revoca sesión
    assert.equal(support.addInternalNote(admSess, tStudio.ticket!.ticketId, 'Nota interna admin UAT').status, 200);
    assert.deepEqual(support.getTicket(st1, tStudio.ticket!.ticketId, 'studio_a').ticket?.internalNotes, []);

    await fetch(`${baseUrl}/api/v1/auth/logout`, { method: 'POST', headers: { Cookie: viewerCookie } });
    assert.equal((await fetch(`${baseUrl}/api/v1/auth/session`, { headers: { Cookie: viewerCookie } })).status, 401);
  });
});
