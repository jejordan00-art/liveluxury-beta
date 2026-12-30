import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { NoopSandboxEmailAdapter, TransactionalEmailService } from './email-transport.ts';

describe('Fase 7 PROD-Readiness — Capa Desacoplada de Correos Transaccionales', () => {
  it('envía correo autorizado en sandbox, escapa HTML XSS y evita duplicados por eventId', async () => {
    const adapter = new NoopSandboxEmailAdapter();
    const svc = new TransactionalEmailService(adapter);

    const r1 = await svc.sendTransactionalEmail({
      eventId: 'evt-mail-1',
      to: 'model@demo.com',
      recipientRole: 'MODEL',
      recipientName: '<script>alert(1)</script>',
      template: 'PAYOUT_SETTLEMENT',
      subject: 'Liquidación quincenal',
      bodySummary: 'Tu corte sandbox fue procesado.',
      actionUrl: 'https://liveluxury.co/studio',
    });
    assert.equal(r1.delivered, true);
    assert.equal(adapter.sentLog.length, 1);
    assert.doesNotMatch(adapter.sentLog[0]!.html, /<script>/);

    const dup = await svc.sendTransactionalEmail({
      eventId: 'evt-mail-1',
      to: 'model@demo.com',
      recipientRole: 'MODEL',
      recipientName: 'Valentina',
      template: 'PAYOUT_SETTLEMENT',
      subject: 'Liquidación quincenal',
      bodySummary: 'Duplicado',
    });
    assert.equal(dup.deduplicated, true);
    assert.equal(adapter.sentLog.length, 1);
  });

  it('bloquea plantillas administrativas/financieras para roles no autorizados (VIEWER / MODERATOR)', async () => {
    const svc = new TransactionalEmailService();
    const deniedGov = await svc.sendTransactionalEmail({
      eventId: 'evt-mail-2',
      to: 'viewer@demo.com',
      recipientRole: 'VIEWER',
      recipientName: 'Viewer',
      template: 'ADMIN_GOVERNANCE_ALERT',
      subject: 'Alerta',
      bodySummary: 'Confidencial',
    });
    assert.equal(deniedGov.delivered, false);
    assert.equal(deniedGov.error, 'FORBIDDEN_TEMPLATE_FOR_ROLE');

    const deniedPayout = await svc.sendTransactionalEmail({
      eventId: 'evt-mail-3',
      to: 'mod@demo.com',
      recipientRole: 'MODERATOR',
      recipientName: 'Mod',
      template: 'PAYOUT_SETTLEMENT',
      subject: 'Pago',
      bodySummary: 'Confidencial',
    });
    assert.equal(deniedPayout.delivered, false);
    assert.equal(deniedPayout.error, 'FORBIDDEN_TEMPLATE_FOR_ROLE');
  });
});
