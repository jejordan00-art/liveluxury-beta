import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AdminClient } from './admin-client.ts';
import { AdminController } from '../../../../api/src/admin/admin-controller.ts';
import { LedgerEngine } from '../../../../api/src/ledger/ledger-engine.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

const mockViewerSession: AuthSessionPayload = {
  userId: 'usr_viewer_adm_client',
  email: 'viewer_adm@example.com',
  username: 'adm_viewer',
  role: 'VIEWER',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'NOT_SUBMITTED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockAdminSession: AuthSessionPayload = {
  userId: 'admin_sys_client',
  email: 'admin_sys@example.com',
  username: 'admin_sys',
  role: 'ADMIN',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

describe('Fase 16.C - Cliente frontend de soporte, conciliación y auditoría', () => {
  it('createTicket abre ticket de soporte y maneja errores con el listener', async () => {
    const controller = new AdminController();
    const client = new AdminClient({ controller, session: mockViewerSession });

    let caughtError = '';
    client.onError((err) => {
      caughtError = err;
    });

    // Vacío -> error
    const failed = await client.createTicket('GENERAL', '', '');
    assert.equal(failed, null);
    assert.match(caughtError, /obligatorios/i);

    // Válido
    const ticket = await client.createTicket(
      'BILLING_DISPUTE',
      'Minuto extra cobrado',
      'Se cobró un minuto tras desconexión imprevista',
      'HIGH',
    );
    assert.ok(ticket);
    assert.equal(ticket.status, 'OPEN');
    assert.equal(ticket.priority, 'HIGH');
  });

  it('listTickets y replyToTicket permiten comunicación en el caso', async () => {
    const controller = new AdminController();
    const client = new AdminClient({ controller, session: mockViewerSession });

    const ticket = await client.createTicket('GENERAL', 'Pregunta de prueba', 'Texto de prueba');
    assert.ok(ticket);

    const list = await client.listTickets();
    assert.equal(list.length, 1);

    const reply = await client.replyToTicket(ticket.id, 'Información complementaria');
    assert.ok(reply);
    assert.equal(reply.senderRole, 'USER');
  });

  it('resolveTicket y runFinancialReconciliation restringen a rol ADMIN y reportan error a no autorizados', async () => {
    const ledger = new LedgerEngine();
    ledger.creditFaucet({ userId: 'u_test', amount: 500, idempotencyKey: 'f_test_adm' });
    const controller = new AdminController();
    (controller.getEngine() as any).ledger = ledger;

    const viewerClient = new AdminClient({ controller, session: mockViewerSession });
    const adminClient = new AdminClient({ controller, session: mockAdminSession });

    let viewerError = '';
    viewerClient.onError((err) => {
      viewerError = err;
    });

    // Intento de espectador de conciliar -> error
    const failRec = await viewerClient.runFinancialReconciliation();
    assert.equal(failRec, null);
    assert.match(viewerError, /Solo administradores/i);

    // Ejecución válida por admin
    const recReport = await adminClient.runFinancialReconciliation();
    assert.ok(recReport);
    assert.equal(recReport.status, 'BALANCED');
    assert.equal(recReport.totalIssuedCredits, 500);

    // Resolución de ticket por admin
    const tkt = await viewerClient.createTicket('BILLING_DISPUTE', 'Disputa', 'Cobro');
    const resolved = await adminClient.resolveTicket(
      tkt!.id,
      'Reverso procesado',
      'Hemos ajustado el saldo',
    );
    assert.ok(resolved);
    assert.equal(resolved.status, 'RESOLVED');
  });

  it('renderTicketsListHtml y renderReconciliationSummaryHtml cumplen WCAG 2.2 AA', async () => {
    const controller = new AdminController();
    const adminClient = new AdminClient({ controller, session: mockAdminSession });

    // HTML vacío
    const emptyHtml = adminClient.renderTicketsListHtml([]);
    assert.match(emptyHtml, /role="status"/);
    assert.match(emptyHtml, /aria-live="polite"/);
    assert.match(emptyHtml, /No registra tickets/);

    // Con tickets
    const tkt = await adminClient.createTicket('TECHNICAL_STREAM_ISSUE', 'Fallo de audio', 'No se escucha', 'HIGH');
    const listHtml = adminClient.renderTicketsListHtml([tkt!]);
    assert.match(listHtml, /role="region"/);
    assert.match(listHtml, /scope="col"/);
    assert.match(listHtml, /TECHNICAL_STREAM_ISSUE/);
    assert.match(listHtml, /Fallo de audio/);

    // Reporte de conciliación
    const report = await adminClient.runFinancialReconciliation();
    const recHtml = adminClient.renderReconciliationSummaryHtml(report!);
    assert.match(recHtml, /role="region"/);
    assert.match(recHtml, /role="status"/);
    assert.match(recHtml, /aria-live="polite"/);
    assert.match(recHtml, /BALANCEADO/);
  });
});
