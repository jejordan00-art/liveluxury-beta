import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AdminController } from './admin-controller.ts';
import { LedgerEngine } from '../ledger/ledger-engine.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

const mockViewerSession: AuthSessionPayload = {
  userId: 'usr_viewer_ticket',
  email: 'viewer_ticket@example.com',
  username: 'ticket_fan',
  role: 'VIEWER',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'NOT_SUBMITTED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockUnverifiedSession: AuthSessionPayload = {
  ...mockViewerSession,
  userId: 'usr_unverified_ticket',
  isAgeVerified: false,
};

const mockOtherViewerSession: AuthSessionPayload = {
  ...mockViewerSession,
  userId: 'usr_stranger_ticket',
};

const mockAdminSession: AuthSessionPayload = {
  userId: 'admin_support_chief',
  email: 'admin@example.com',
  username: 'admin_chief',
  role: 'ADMIN',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

describe('Fase 16.B - Controlador HTTP de administración, soporte y conciliación', () => {
  it('handleCreateTicket valida edad (403), campos requeridos (400) y crea caso (201)', () => {
    const controller = new AdminController();

    const noAge = controller.handleCreateTicket(
      mockUnverifiedSession,
      'BILLING_DISPUTE',
      'Cobro excesivo',
      'Detalle del error',
    );
    assert.equal(noAge.status, 403);

    const emptyDesc = controller.handleCreateTicket(
      mockViewerSession,
      'BILLING_DISPUTE',
      'Asunto',
      '   ',
    );
    assert.equal(emptyDesc.status, 400);

    const validRes = controller.handleCreateTicket(
      mockViewerSession,
      'BILLING_DISPUTE',
      'Disputa de minuto',
      'Se cobró un minuto tras desconexión imprevista',
      'HIGH',
      'tx_abc123',
    );
    assert.equal(validRes.status, 201);
    assert.equal((validRes.body as any).success, true);
    assert.equal((validRes.body as any).data.status, 'OPEN');
  });

  it('handleListTickets filtra por usuario para espectadores y muestra global para administradores', () => {
    const controller = new AdminController();

    controller.handleCreateTicket(mockViewerSession, 'GENERAL', 'Duda 1', 'Texto 1');
    controller.handleCreateTicket(mockOtherViewerSession, 'TECHNICAL_STREAM_ISSUE', 'Error 2', 'Texto 2');

    // Espectador 1 solo ve su ticket
    const viewerList = controller.handleListTickets(mockViewerSession);
    assert.equal(viewerList.status, 200);
    assert.equal((viewerList.body as any).data.length, 1);
    assert.equal((viewerList.body as any).data[0].userId, mockViewerSession.userId);

    // Admin ve ambos
    const adminList = controller.handleListTickets(mockAdminSession);
    assert.equal(adminList.status, 200);
    assert.equal((adminList.body as any).data.length, 2);
  });

  it('handleAddMessage protege privacidad del caso (403 a terceros) y permite responder al titular y admin', () => {
    const controller = new AdminController();

    const created = controller.handleCreateTicket(mockViewerSession, 'GENERAL', 'Pregunta', 'Contenido inicial');
    const tktId = (created.body as any).data.id;

    // Tercero ajeno intenta comentar en el ticket
    const strangerRes = controller.handleAddMessage(mockOtherViewerSession, tktId, 'Intento ajeno');
    assert.equal(strangerRes.status, 403);

    // Titular añade mensaje
    const ownerRes = controller.handleAddMessage(mockViewerSession, tktId, 'Aclaración adicional');
    assert.equal(ownerRes.status, 201);

    // Admin añade mensaje
    const adminRes = controller.handleAddMessage(mockAdminSession, tktId, 'Respuesta oficial de soporte');
    assert.equal(adminRes.status, 201);
    assert.equal((adminRes.body as any).data.senderRole, 'ADMIN');
  });

  it('handleUpdateTicket restringe a ADMIN (403 a usuarios) y permite dictaminar resolución', () => {
    const controller = new AdminController();

    const created = controller.handleCreateTicket(mockViewerSession, 'BILLING_DISPUTE', 'Disputa', 'Cobro indebido');
    const tktId = (created.body as any).data.id;

    // Espectador intenta actualizar
    const viewerAttempt = controller.handleUpdateTicket(mockViewerSession, tktId, 'RESOLVED');
    assert.equal(viewerAttempt.status, 403);

    // Admin resuelve el caso
    const adminRes = controller.handleUpdateTicket(
      mockAdminSession,
      tktId,
      'RESOLVED',
      'MEDIUM',
      'Reverso de 50 créditos procesado por interrupción de señal comprobada.',
      'Hemos aprobado la disputa y acreditado los fondos correspondientes.',
    );
    assert.equal(adminRes.status, 200);
    assert.equal((adminRes.body as any).data.status, 'RESOLVED');
    assert.equal((adminRes.body as any).data.assignedAdminId, mockAdminSession.userId);
  });

  it('handleReconcileLedger y handleGetAuditLog son de acceso exclusivo para rol ADMIN (403/200)', () => {
    const ledger = new LedgerEngine();
    ledger.creditFaucet({ userId: 'u1', amount: 500, idempotencyKey: 'f_rec_ctrl' });
    const controller = new AdminController();
    (controller.getEngine() as any).ledger = ledger;

    // Intento no autorizado por espectador
    assert.equal(controller.handleReconcileLedger(mockViewerSession).status, 403);
    assert.equal(controller.handleGetAuditLog(mockViewerSession).status, 403);

    // Ejecución válida por ADMIN
    const recRes = controller.handleReconcileLedger(mockAdminSession);
    assert.equal(recRes.status, 200);
    assert.equal((recRes.body as any).data.status, 'BALANCED');
    assert.equal((recRes.body as any).data.totalIssuedCredits, 500);

    const logRes = controller.handleGetAuditLog(mockAdminSession);
    assert.equal(logRes.status, 200);
    assert.ok((logRes.body as any).data.length >= 1);
  });
});
