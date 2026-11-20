import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AiModerationController } from './ai-moderation-controller.ts';
import { AiModerationEngine } from './ai-moderation-engine.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

const mockAdminSession: AuthSessionPayload = {
  userId: 'usr_mod_admin',
  email: 'admin_mod@example.com',
  username: 'chief_moderator',
  role: 'ADMIN',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockViewerSession: AuthSessionPayload = {
  userId: 'usr_mod_viewer',
  email: 'viewer_mod@example.com',
  username: 'regular_viewer',
  role: 'VIEWER',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'NOT_SUBMITTED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockUnverifiedSession: AuthSessionPayload = {
  ...mockViewerSession,
  userId: 'usr_mod_unverified',
  isAgeVerified: false,
};

describe('Fase 19.B - Controlador HTTP de Moderación Asistida y Revisión Humana (HITL)', () => {
  it('handleEvaluateContent valida edad (403), inputs (400), bloquea términos críticos (422) y aprueba limpios (200)', async () => {
    const controller = new AiModerationController();

    // 1. Sin sesión
    const noAuth = await controller.handleEvaluateContent(undefined, {
      entityType: 'CHAT_MESSAGE',
      entityId: 'msg_1',
      content: 'Hola',
    });
    assert.equal(noAuth.status, 401);

    // 2. Sin mayoría de edad verificada
    const unverified = await controller.handleEvaluateContent(mockUnverifiedSession, {
      entityType: 'CHAT_MESSAGE',
      entityId: 'msg_2',
      content: 'Hola',
    });
    assert.equal(unverified.status, 403);
    if (!unverified.body.success) {
      assert.equal(unverified.body.error.code, 'AGE_VERIFICATION_REQUIRED');
    }

    // 3. Contenido vacío
    const emptyContent = await controller.handleEvaluateContent(mockViewerSession, {
      entityType: 'CHAT_MESSAGE',
      entityId: 'msg_3',
      content: '   ',
    });
    assert.equal(emptyContent.status, 400);

    // 4. Bloqueo crítico de seguridad infantil
    const blockedRes = await controller.handleEvaluateContent(mockViewerSession, {
      entityType: 'CHAT_MESSAGE',
      entityId: 'msg_crit',
      content: 'Contenido infantil ilegal prohibido',
    });
    assert.equal(blockedRes.status, 422);
    if (!blockedRes.body.success) {
      assert.equal(blockedRes.body.error.code, 'CONTENT_BLOCKED_BY_SAFETY');
    }

    // 5. Contenido legítimo aprobado
    const allowedRes = await controller.handleEvaluateContent(mockViewerSession, {
      entityType: 'CHAT_MESSAGE',
      entityId: 'msg_ok',
      content: 'Un saludo a toda la comunidad',
    });
    assert.equal(allowedRes.status, 200);
    if (allowedRes.body.success) {
      assert.equal(allowedRes.body.data.allowed, true);
      assert.equal(allowedRes.body.data.flagged, false);
    }
  });

  it('handleGetPendingQueue protege acceso administrativo (403 para espectadores) y filtra por severidad', async () => {
    const engine = new AiModerationEngine();
    const controller = new AiModerationController(engine);

    // Generar tareas en cola
    await controller.handleEvaluateContent(mockViewerSession, {
      entityType: 'CHAT_MESSAGE',
      entityId: 'm_crit',
      content: 'Contenido infantil ilícito',
    });

    await controller.handleEvaluateContent(mockViewerSession, {
      entityType: 'CHAT_MESSAGE',
      entityId: 'm_contact',
      content: 'Escríbeme al whatsapp privado',
    });

    // Espectador no puede ver la cola
    const forbidden = controller.handleGetPendingQueue(mockViewerSession);
    assert.equal(forbidden.status, 403);

    // Administrador puede consultar cola priorizada
    const ok = controller.handleGetPendingQueue(mockAdminSession);
    assert.equal(ok.status, 200);
    if (ok.body.success) {
      assert.ok(ok.body.data.length >= 2);
      assert.equal(ok.body.data[0].severity, 'CRITICAL');
    }

    // Filtro por severidad CRITICAL
    const filtered = controller.handleGetPendingQueue(mockAdminSession, 'CRITICAL');
    assert.equal(filtered.status, 200);
    if (filtered.body.success) {
      assert.equal(filtered.body.data.length, 1);
      assert.equal(filtered.body.data[0].severity, 'CRITICAL');
    }
  });

  it('handleResolveTask valida roles (403), inputs (400), resuelve y bloquea doble revisión (409)', async () => {
    const engine = new AiModerationEngine();
    const controller = new AiModerationController(engine);

    // Generar tarea crítica
    const evalRes = await controller.handleEvaluateContent(mockViewerSession, {
      entityType: 'CHAT_MESSAGE',
      entityId: 'msg_to_resolve',
      content: 'Contenido infantil intolerable',
    });

    assert.equal(evalRes.status, 422);
    const details = (evalRes.body as any).error.details;
    const taskId = details.taskId;

    // Intento por espectador -> 403
    const forbidden = controller.handleResolveTask(mockViewerSession, taskId, {
      decision: 'CONFIRM_PENALTY',
      notes: 'No autorizado',
    });
    assert.equal(forbidden.status, 403);

    // Input inválido (sin notas) -> 400
    const invalidInput = controller.handleResolveTask(mockAdminSession, taskId, {
      decision: 'CONFIRM_PENALTY',
      notes: '',
    });
    assert.equal(invalidInput.status, 400);

    // Resolución válida por ADMIN
    const resolved = controller.handleResolveTask(mockAdminSession, taskId, {
      decision: 'CONFIRM_PENALTY',
      action: 'SUSPEND_USER',
      notes: 'Confirmado por moderación humana.',
    });
    assert.equal(resolved.status, 200);
    if (resolved.body.success) {
      assert.equal(resolved.body.data.humanReviewStatus, 'CONFIRMED_ACTIONED');
      assert.equal(resolved.body.data.actionTaken, 'SUSPEND_USER');
    }

    // Intento de re-resolver la misma tarea -> 409
    const duplicate = controller.handleResolveTask(mockAdminSession, taskId, {
      decision: 'DISMISS',
      notes: 'Intento duplicado',
    });
    assert.equal(duplicate.status, 409);
    if (!duplicate.body.success) {
      assert.equal(duplicate.body.error.code, 'TASK_ALREADY_REVIEWED');
    }
  });

  it('handleGetTaskDetails entrega la tarea o responde 404 TASK_NOT_FOUND', async () => {
    const engine = new AiModerationEngine();
    const controller = new AiModerationController(engine);

    const notFound = controller.handleGetTaskDetails(mockAdminSession, 'mod_task_inexistente');
    assert.equal(notFound.status, 404);
    if (!notFound.body.success) {
      assert.equal(notFound.body.error.code, 'TASK_NOT_FOUND');
    }
  });
});
