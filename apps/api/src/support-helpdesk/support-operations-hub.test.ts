import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SupportOperationsHub } from './support-operations-hub.ts';
import { TransactionalEmailService, NoopSandboxEmailAdapter } from '../notifications/email-transport.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

function s(userId: string, role: AuthSessionPayload['role']): AuthSessionPayload {
  const now = Math.floor(Date.now() / 1000);
  return {
    userId,
    email: `${userId}@example.com`,
    username: userId,
    role,
    isAgeVerified: true,
    country: 'CO',
    kycStatus: 'APPROVED',
    iat: now,
    exp: now + 3600,
  };
}

describe('PROMPT 25 - Operaciones de Soporte, Centro de Ayuda y 15 Pruebas Obligatorias', () => {
  it('cubre las 15 pruebas obligatorias de tickets, notas internas, estudios, adjuntos, reclamaciones y métricas', async () => {
    const sandboxMail = new NoopSandboxEmailAdapter();
    const hub = new SupportOperationsHub(new TransactionalEmailService(sandboxMail));

    assert.equal(hub.listHelpCenterArticles().length, 12);

    const viewer1 = s('viewer_1', 'VIEWER');
    const viewer2 = s('viewer_2', 'VIEWER');
    const studio1 = s('studio_1', 'STUDIO');
    const studio2 = s('studio_2', 'STUDIO');
    const mod1 = s('mod_1', 'MODERATOR');
    const admin1 = s('admin_1', 'ADMIN');
    const super1 = s('super_1', 'SUPER_ADMIN');

    // 1 & 14. Crear ticket con adjunto protegido
    const created = await hub.createTicket(viewer1, {
      category: 'PAGOS_TRANSACCIONES',
      subject: 'Consulta sobre transacción sandbox',
      description: 'No veo mi movimiento reflejado en el historial.',
      attachments: [{ attachmentId: 'att_1', filename: 'captura.png', mimeType: 'image/png', sizeBytes: 1024 }],
    });
    assert.equal(created.status, 201);
    const tId = created.ticket!.ticketId;

    // 2, 3, 12 & 14. Propio 200, ajeno 403, MODERATOR bloqueado en ticket financiero 403, adjunto protegido
    assert.equal(hub.getTicket(viewer1, tId).status, 200);
    assert.equal(hub.getTicket(viewer2, tId).status, 403);
    assert.equal(hub.getTicket(mod1, tId).status, 403);
    assert.equal(hub.getAttachment(viewer2, tId, 'att_1').status, 403);
    assert.equal(hub.getAttachment(viewer1, tId, 'att_1').status, 200);

    // 4 & 5. Responder y añadir nota interna (oculta al usuario normal, visible para ADMIN)
    assert.equal((await hub.replyToTicket(admin1, tId, 'Estamos revisando tu caso.')).status, 200);
    assert.equal(hub.addInternalNote(viewer1, tId, 'Nota falsa').status, 403);
    assert.equal(hub.addInternalNote(admin1, tId, 'Verificado en log sandbox sin anomalías').status, 200);
    assert.equal(hub.getTicket(viewer1, tId).ticket?.internalNotes.length, 0);
    assert.equal(hub.getTicket(admin1, tId).ticket?.internalNotes.length, 1);

    // 6, 7, 8, 9 & 10. Cambiar prioridad, asignar, escalar, resolver y cerrar
    assert.equal((await hub.updateTicketAdmin(viewer1, tId, { priority: 'CRITICAL' })).status, 403);
    assert.equal((await hub.updateTicketAdmin(admin1, tId, { priority: 'CRITICAL', assigneeId: admin1.userId, status: 'ESCALATED' })).status, 200);
    assert.equal((await hub.updateTicketAdmin(super1, tId, { status: 'RESOLVED' })).status, 200);
    assert.equal((await hub.updateTicketAdmin(admin1, tId, { status: 'CLOSED' })).status, 200);

    // 15. Aislamiento entre estudios
    const studioTicket = await hub.createTicket(studio1, {
      category: 'MODELOS_ESTUDIOS',
      subject: 'Asociación de modelo',
      description: 'Consulta operativa de mi estudio.',
      studioId: studio1.userId,
    });
    assert.equal(hub.getTicket(studio1, studioTicket.ticket!.ticketId).status, 200);
    assert.equal(hub.getTicket(studio2, studioTicket.ticket!.ticketId).status, 403);

    // Reclamaciones financieras (sin reembolso real; MODERATOR 403; ADMIN 200)
    const claim = hub.submitFinancialClaim(viewer1, { transactionId: 'tx_sbx_9', reason: 'Cargo duplicado' });
    assert.equal(claim.status, 201);
    assert.equal(hub.decideFinancialClaim(mod1, claim.claim!.claimId, 'REJECTED', 'Mod').status, 403);
    assert.equal(hub.decideFinancialClaim(admin1, claim.claim!.claimId, 'APPROVED_SANDBOX_ADJUSTMENT', 'Aprobado sandbox').status, 200);

    // 11 & 13. Métricas reales y notificaciones sandbox enviadas sin correos reales
    assert.equal(hub.getOperationalMetrics(mod1).status, 403);
    const metrics = hub.getOperationalMetrics(admin1);
    assert.equal(metrics.status, 200);
    assert.equal(metrics.metrics?.resolvedTickets, 1);
    assert.ok(sandboxMail.sentLog.length >= 3);
  });
});
