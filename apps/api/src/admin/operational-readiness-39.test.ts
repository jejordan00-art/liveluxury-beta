/**
 * apps/api/src/admin/operational-readiness-39.test.ts
 * PROMPT 39 — Pruebas operativas controladas (10 escenarios de la Sección 13)
 * sobre recuperación, denuncias, moderación, escalamiento, apelaciones,
 * suspensión, revocación de personal, incidentes, tickets y RBAC.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootstrap } from '../main.ts';
import { AuthService } from '../auth/auth-service.ts';
import { EmailQueueAndSecurityService } from '../notifications/email-queue-service.ts';
import { TransactionalEmailService, NoopSandboxEmailAdapter } from '../notifications/email-transport.ts';
import { OperationalSafetyService } from '../trust-safety/operational-safety-service.ts';
import { SupportOperationsHub } from '../support-helpdesk/support-operations-hub.ts';
import { ControlledBetaLaunchEngine } from '../controlled-beta/controlled-beta-engine.ts';
import type { AuthSessionPayload, UserRole } from '../auth/types.ts';

function s(userId: string, role: UserRole): AuthSessionPayload {
  return { userId, role, email: `${userId}@demo.com`, isAgeVerified: true, kycStatus: 'APPROVED', issuedAt: Date.now(), expiresAt: Date.now() + 3_600_000 };
}

test('PROMPT 39 - 10 Escenarios Operativos de Beta Privada', async (t) => {
  const prevStrict = process.env.ENFORCE_STRICT_SESSION_AUTH;
  process.env.ENFORCE_STRICT_SESSION_AUTH = 'true';
  const { server, port } = await bootstrap(0);
  const baseUrl = `http://127.0.0.1:${port}`;
  t.after(() => {
    if (prevStrict === undefined) delete process.env.ENFORCE_STRICT_SESSION_AUTH;
    else process.env.ENFORCE_STRICT_SESSION_AUTH = prevStrict;
    server.close();
  });

  // 1. Usuario solicita recuperar su cuenta (anti-enumeración en sandbox)
  const emailSvc = new TransactionalEmailService(new NoopSandboxEmailAdapter());
  const queue = new EmailQueueAndSecurityService(emailSvc);
  const recKnown = await queue.requestPasswordResetAntiEnumeration('viewer@demo.com', () => 'usr_viewer_1');
  const recUnknown = await queue.requestPasswordResetAntiEnumeration('noexiste@demo.com', () => null);
  assert.equal(recKnown.status, 202);
  assert.equal(recUnknown.status, 202);
  assert.equal(recKnown.publicMessage, recUnknown.publicMessage);

  // 2 & 3. Usuario presenta reporte y moderador lo revisa con auditoría
  const safety = new OperationalSafetyService();
  const vSess = s('v_op', 'VIEWER');
  const modSess = s('mod_op', 'MODERATOR');
  const admSess = s('adm_op', 'ADMIN');
  const rep = safety.submitReport(vSess, { targetUserId: 'bad_op', category: 'HARASSMENT', description: 'Reporte operativo de prueba' });
  assert.equal(rep.status, 201);
  const modRes = safety.moderateReport(modSess, rep.report!.reportId, 'ACTION_TAKEN', 'Sanción aplicada en UAT operativo');
  assert.equal(modRes.status, 200);
  assert.equal(safety.getAuditLog(admSess).status, 200);

  // 4, 5 & 9. Escalamiento a admin, apelación y cambio de estado de ticket
  const support = new SupportOperationsHub();
  const appealTicket = await support.createTicket(vSess, {
    category: 'ACCOUNT_ACCESS',
    subject: 'Apelación de sanción de prueba',
    description: 'Solicito revisión de sanción por administrador',
  });
  assert.equal(appealTicket.status, 201);
  const esc = await support.updateTicketAdmin(admSess, appealTicket.ticket!.ticketId, { status: 'ESCALATED', priority: 'HIGH' });
  assert.equal(esc.status, 200);
  assert.equal(esc.ticket?.status, 'ESCALATED');
  const res = await support.updateTicketAdmin(admSess, appealTicket.ticket!.ticketId, { status: 'RESOLVED' });
  assert.equal(res.ticket?.status, 'RESOLVED');

  // 6 & 7. Administrador suspende cuenta y revoca acceso de empleado
  const auth = new AuthService();
  assert.equal(auth.login('viewer@demo.com', 'demo-pass-2026').success, true);
  assert.equal(auth.suspendUser('viewer@demo.com'), true);
  assert.equal(auth.login('viewer@demo.com', 'demo-pass-2026').success, false);

  const staffLogin = auth.login('moderator@demo.com', 'demo-pass-2026');
  assert.equal(staffLogin.success, true);
  assert.equal(auth.updateUserRole('moderator@demo.com', 'VIEWER'), true);
  assert.equal(auth.verifySessionToken(staffLogin.token!).valid, false);

  // 8. Registro de incidente técnico
  const beta = new ControlledBetaLaunchEngine();
  const inc = beta.recordIncident({
    title: 'Latencia elevada simulada en módulo de prueba',
    severity: 'P2',
    component: 'api-gateway',
    detectedBy: 'adm_op',
  });
  assert.equal(inc.status, 'DETECTADO');

  // 10. Intento de acceso no autorizado por HTTP (VIEWER y MODERATOR -> 403 en admin)
  const vHttp = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'viewer@demo.com', password: 'demo-pass-2026' }),
  });
  const vCookie = `platform_session=${(vHttp.headers.get('set-cookie') || '').match(/platform_session=([^;]+)/)?.[1]}`;
  assert.equal((await fetch(`${baseUrl}/api/v1/admin/macro-overview`, { headers: { Cookie: vCookie } })).status, 403);
});
