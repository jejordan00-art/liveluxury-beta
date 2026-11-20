import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ChatController } from './chat-controller.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

const mockViewerSession: AuthSessionPayload = {
  userId: 'usr_viewer_1',
  email: 'viewer@example.com',
  username: 'espectador1',
  role: 'VIEWER',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'NOT_SUBMITTED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockUnverifiedSession: AuthSessionPayload = {
  ...mockViewerSession,
  userId: 'usr_unverified',
  isAgeVerified: false,
};

const mockModelSession: AuthSessionPayload = {
  userId: 'model_creator_1',
  email: 'model@example.com',
  username: 'modelo_pro',
  role: 'MODEL',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockAdminSession: AuthSessionPayload = {
  userId: 'admin_sys_1',
  email: 'admin@example.com',
  username: 'admin',
  role: 'ADMIN',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

describe('Fase 13.B - Controlador HTTP de chat, moderación y reportes', () => {
  it('handleSendMessage rechaza no autenticados (401), sin edad verificada (403) y valida inputs (400)', () => {
    const controller = new ChatController();

    const noAuth = controller.handleSendMessage('room_1', undefined, 'Hola');
    assert.equal(noAuth.status, 401);

    const noAge = controller.handleSendMessage('room_1', mockUnverifiedSession, 'Hola');
    assert.equal(noAge.status, 403);
    assert.equal((noAge.body as any).error.code, 'AGE_VERIFICATION_REQUIRED');

    const emptyContent = controller.handleSendMessage('room_1', mockViewerSession, '');
    assert.equal(emptyContent.status, 400);

    const validRes = controller.handleSendMessage('room_1', mockViewerSession, 'Hola sala');
    assert.equal(validRes.status, 201);
    assert.equal((validRes.body as any).success, true);
    assert.equal((validRes.body as any).data.content, 'Hola sala');
  });

  it('handleSendMessage bloquea términos críticos con 422 y encola reporte automático', () => {
    const controller = new ChatController();

    const blocked = controller.handleSendMessage('room_1', mockViewerSession, 'violacion y daño');
    assert.equal(blocked.status, 422);
    assert.equal((blocked.body as any).error.code, 'MESSAGE_BLOCKED_POLICY');

    // Comprobar que encoló reporte para revisión humana
    const pending = controller.getEngine().getPendingReports();
    assert.equal(pending.length, 1);
    assert.equal(pending[0].reportedUserId, mockViewerSession.userId);
  });

  it('handleMuteUser protege privilegios (403 para espectadores) y permite al creador silenciar usuarios', () => {
    const controller = new ChatController();

    // Intento de espectador de silenciar a otro
    const viewerAttempt = controller.handleMuteUser('room_1', mockViewerSession, 'usr_other', 5, 'Spam', 'model_creator_1');
    assert.equal(viewerAttempt.status, 403);

    // Silenciamiento válido por la modelo titular
    const modelMute = controller.handleMuteUser('room_1', mockModelSession, mockViewerSession.userId, 10, 'Falta de respeto', 'model_creator_1');
    assert.equal(modelMute.status, 200);
    assert.equal((modelMute.body as any).success, true);

    // Mensaje posterior del usuario silenciado es bloqueado con 403
    const blockedMsg = controller.handleSendMessage('room_1', mockViewerSession, 'Puedo hablar?');
    assert.equal(blockedMsg.status, 403);
    assert.equal((blockedMsg.body as any).error.code, 'USER_MUTED');

    // Des-silenciar por la modelo
    const unmuteRes = controller.handleUnmuteUser('room_1', mockModelSession, mockViewerSession.userId, 'model_creator_1');
    assert.equal(unmuteRes.status, 200);

    // Usuario puede volver a escribir
    const afterUnmute = controller.handleSendMessage('room_1', mockViewerSession, 'Gracias por desmutearme');
    assert.equal(afterUnmute.status, 201);
  });

  it('handleCreateReport permite a usuarios autenticados reportar incidentes con 201', () => {
    const controller = new ChatController();

    const reportRes = controller.handleCreateReport(
      'room_1',
      mockViewerSession,
      'usr_troll',
      'HARASSMENT',
      undefined,
      'Acoso continuo a los demás espectadores',
    );

    assert.equal(reportRes.status, 201);
    assert.equal((reportRes.body as any).success, true);
    assert.equal((reportRes.body as any).data.status, 'PENDING');
  });

  it('handleGetPendingReports y handleReviewReport exigen rol ADMIN (403) y procesan revisión humana con 200', () => {
    const controller = new ChatController();

    // Crear un reporte
    controller.handleCreateReport('room_1', mockViewerSession, 'usr_bad', 'SPAM');

    // Espectador o modelo intentando acceder a reportes de moderación
    const forbiddenList = controller.handleGetPendingReports(mockModelSession);
    assert.equal(forbiddenList.status, 403);

    // Acceso permitido a ADMIN
    const adminList = controller.handleGetPendingReports(mockAdminSession);
    assert.equal(adminList.status, 200);
    assert.equal((adminList.body as any).data.length, 1);
    const reportId = (adminList.body as any).data[0].id;

    // ADMIN revisa y acciona el reporte
    const reviewRes = controller.handleReviewReport(reportId, mockAdminSession, 'ACTIONED', 'Sanción aplicada');
    assert.equal(reviewRes.status, 200);
    assert.equal((reviewRes.body as any).data.status, 'REVIEWED_ACTIONED');
    assert.equal((reviewRes.body as any).data.reviewedBy, mockAdminSession.userId);

    // Reporte inexistente retorna 404
    const notFound = controller.handleReviewReport('rep_inexistente', mockAdminSession, 'DISMISSED');
    assert.equal(notFound.status, 404);
  });
});
