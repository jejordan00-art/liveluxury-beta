import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AdminEngine } from './admin-engine.ts';
import { LedgerEngine } from '../ledger/ledger-engine.ts';

describe('Fase 16.A - Motor de administración, soporte y conciliación financiera', () => {
  it('crea casos de soporte, lista con filtros y permite añadir mensajes al hilo', () => {
    const engine = new AdminEngine();

    const ticket = engine.createTicket({
      userId: 'usr_viewer_1',
      userRole: 'VIEWER',
      category: 'BILLING_DISPUTE',
      priority: 'HIGH',
      subject: 'Cobro no reconocido en privado',
      description: 'Hubo una desconexión y se cobraron minutos adicionales.',
      relatedTransactionId: 'tx_123',
    });

    assert.ok(ticket.id.startsWith('tkt_'));
    assert.equal(ticket.status, 'OPEN');
    assert.equal(ticket.priority, 'HIGH');
    assert.equal(ticket.messages.length, 1);

    // Consulta directa
    const found = engine.getTicket(ticket.id);
    assert.equal(found?.id, ticket.id);

    // Listado con filtro por usuario
    const userTickets = engine.listTickets({ userId: 'usr_viewer_1' });
    assert.equal(userTickets.length, 1);

    // Mensaje adicional
    const reply = engine.addTicketMessage(
      ticket.id,
      'usr_viewer_1',
      'USER',
      'Espectador 1',
      'Adjunto detalles del corte de conexión.',
    );
    assert.ok(reply);
    assert.equal(engine.getTicket(ticket.id)?.messages.length, 2);
  });

  it('permite a un administrador actualizar estado, prioridad, dictaminar resolución y responder', () => {
    const engine = new AdminEngine();

    const ticket = engine.createTicket({
      userId: 'usr_model_1',
      userRole: 'MODEL',
      category: 'TECHNICAL_STREAM_ISSUE',
      subject: 'Problema con audio en sala',
      description: 'El micrófono se desconecta periódicamente.',
    });

    const updated = engine.updateTicket({
      ticketId: ticket.id,
      adminId: 'admin_sys_1',
      status: 'RESOLVED',
      priority: 'MEDIUM',
      resolution: 'Reconfiguración de códec WebRTC aplicada exitosamente.',
      replyMessage: 'Hemos actualizado los parámetros de tu sala para estabilizar la entrada de audio.',
    });

    assert.ok(updated);
    assert.equal(updated.status, 'RESOLVED');
    assert.equal(updated.assignedAdminId, 'admin_sys_1');
    assert.ok(updated.resolvedAt);
    assert.equal(updated.messages.length, 2);
    assert.equal(updated.messages[1].senderRole, 'ADMIN');

    // Debe registrarse en bitácora de auditoría
    const audit = engine.getAuditLog();
    assert.ok(audit.some(a => a.action === 'TICKET_UPDATED' && a.targetId === ticket.id));
  });

  it('reconcileLedger verifica matemáticamente el balance global del Ledger (Total Emitido == Billeteras + Comisión)', () => {
    const ledger = new LedgerEngine();
    const admin = new AdminEngine(ledger);

    // 1. Emitir 1000 créditos TEST a viewer_1 y 500 a viewer_2 (Total emitido = 1500)
    ledger.creditFaucet({ userId: 'viewer_1', amount: 1000, idempotencyKey: 'f_rec_1' });
    ledger.creditFaucet({ userId: 'viewer_2', amount: 500, idempotencyKey: 'f_rec_2' });

    // 2. Viewer_1 envía propina de 200 a model_1 (160 para modelo, 40 comisión plataforma)
    ledger.processTip({
      senderUserId: 'viewer_1',
      recipientUserId: 'model_1',
      amount: 200,
      roomId: 'room_1',
      idempotencyKey: 'tip_rec_1',
    });

    // 3. Viewer_2 paga minuto de privado por 100 (80 para modelo, 20 comisión plataforma)
    ledger.processPrivateMinute({
      viewerId: 'viewer_2',
      creatorId: 'model_1',
      ratePerMinute: 100,
      sessionId: 'sess_1',
      minuteIndex: 1,
      idempotencyKey: 'priv_rec_1',
    });

    // Estado esperado de saldos:
    // viewer_1: 800
    // viewer_2: 400
    // model_1: 160 + 80 = 240
    // Total billeteras = 800 + 400 + 240 = 1440
    // platform:commission: 40 + 20 = 60
    // Total en circulación + comisión = 1440 + 60 = 1500 (Exactamente igual a 1500 emitidos)

    const report = admin.reconcileLedger('admin_auditor_chief');
    assert.equal(report.status, 'BALANCED');
    assert.equal(report.discrepancyAmount, 0);
    assert.equal(report.totalIssuedCredits, 1500);
    assert.equal(report.totalUserWalletCredits, 1440);
    assert.equal(report.totalPlatformCommission, 60);
    assert.equal(report.totalTransactionsAudited, 4);
    assert.equal(report.auditedBy, 'admin_auditor_chief');
  });

  it('recordAudit registra bitácora administrativa inmutable consultable', () => {
    const engine = new AdminEngine();

    const record = engine.recordAudit(
      'admin_root',
      'KYC_MANUALLY_OVERRIDDEN',
      'CreatorProfile',
      'creator_123',
      { reason: 'Documento original verificado por videollamada' },
    );

    assert.ok(record.id.startsWith('aud_'));
    assert.equal(record.adminId, 'admin_root');

    const logs = engine.getAuditLog();
    assert.equal(logs.length, 1);
    assert.equal(logs[0].action, 'KYC_MANUALLY_OVERRIDDEN');
  });
});
