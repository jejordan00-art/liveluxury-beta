import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HumanModerationClient } from './human-moderation-client.ts';
import { AiModerationController } from '../../../../api/src/moderation/ai-moderation-controller.ts';
import { AiModerationEngine } from '../../../../api/src/moderation/ai-moderation-engine.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';
import type { AiModerationTask } from '../../../../api/src/moderation/types.ts';

const mockAdminSession: AuthSessionPayload = {
  userId: 'usr_admin_mod_client',
  email: 'admin_mod_client@example.com',
  username: 'hitl_admin',
  role: 'ADMIN',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockViewerSession: AuthSessionPayload = {
  userId: 'usr_viewer_mod_client',
  email: 'viewer_mod_client@example.com',
  username: 'regular_viewer_hitl',
  role: 'VIEWER',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'NOT_SUBMITTED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

describe('Fase 19.C - Cliente frontend de moderación humana priorizada (HITL)', () => {
  it('fetchPendingQueue protege acceso administrativo (403 para no ADMIN) y recupera tareas priorizadas', async () => {
    const engine = new AiModerationEngine();
    const controller = new AiModerationController(engine);

    // Encolar casos
    await engine.evaluateAndEnqueue({
      entityType: 'CHAT_MESSAGE',
      entityId: 'msg_q1',
      authorId: 'u1',
      content: 'Contenido infantil ilícito',
    });

    await engine.evaluateAndEnqueue({
      entityType: 'CHAT_MESSAGE',
      entityId: 'msg_q2',
      authorId: 'u2',
      content: 'Escríbeme al whatsapp privado',
    });

    const client = new HumanModerationClient({ controller, session: mockViewerSession });

    let capturedError = '';
    client.onError(err => {
      capturedError = err;
    });

    // Intento por espectador -> denegado
    const denied = await client.fetchPendingQueue();
    assert.equal(denied.length, 0);
    assert.ok(capturedError.includes('moderadores'));

    // Acceso con rol ADMIN -> éxito
    client.setSession(mockAdminSession);
    const queue = await client.fetchPendingQueue();
    assert.ok(queue.length >= 2);
    assert.equal(queue[0].severity, 'CRITICAL');
  });

  it('resolveTask envía dictamen humano justificado y actualiza estado', async () => {
    const engine = new AiModerationEngine();
    const controller = new AiModerationController(engine);

    const task = await engine.evaluateAndEnqueue({
      entityType: 'CHAT_MESSAGE',
      entityId: 'msg_res_1',
      authorId: 'u_offender',
      content: 'Contenido infantil intolerable',
    });

    const client = new HumanModerationClient({ controller, session: mockAdminSession });

    const resolved = await client.resolveTask(
      task.id,
      'CONFIRM_PENALTY',
      'SUSPEND_USER',
      'Verificado por moderador humano.',
    );

    assert.notEqual(resolved, null);
    assert.equal(resolved?.humanReviewStatus, 'CONFIRMED_ACTIONED');
    assert.equal(resolved?.actionTaken, 'SUSPEND_USER');
    assert.equal(resolved?.reviewedBy, mockAdminSession.userId);
  });

  it('evaluateMessage evalúa textos y notifica bloqueos', async () => {
    const controller = new AiModerationController();
    const client = new HumanModerationClient({ controller, session: mockAdminSession });

    let capturedError = '';
    client.onError(err => {
      capturedError = err;
    });

    // Mensaje bloqueado preventivamente
    const blocked = await client.evaluateMessage('CHAT_MESSAGE', 'm_bad', 'Contenido infantil ilegal');
    assert.equal(blocked, null);
    assert.ok(capturedError.includes('bloqueado preventivamente'));

    // Mensaje legítimo
    const ok = await client.evaluateMessage('CHAT_MESSAGE', 'm_ok', 'Hola a todos los presentes');
    assert.notEqual(ok, null);
    assert.equal(ok?.allowed, true);
    assert.equal(ok?.flagged, false);
  });

  it('renderModerationQueueHtml y renderTaskResolutionModalHtml cumplen WCAG 2.2 AA', () => {
    const controller = new AiModerationController();
    const client = new HumanModerationClient({ controller, session: mockAdminSession });

    // Estado vacío
    const emptyHtml = client.renderModerationQueueHtml([]);
    assert.ok(emptyHtml.includes('role="region"'));
    assert.ok(emptyHtml.includes('role="status"'));
    assert.ok(emptyHtml.includes('aria-live="polite"'));

    // Con tareas
    const mockTask: AiModerationTask = {
      id: 'mod_task_test_1',
      entityType: 'CHAT_MESSAGE',
      entityId: 'msg_10',
      authorId: 'usr_author_1',
      content: 'Escríbeme al whatsapp privado para salir',
      severity: 'MEDIUM',
      category: 'CONTACT_EXCHANGE_OFFPLATFORM',
      confidence: 0.9,
      suggestedAction: 'FLAG',
      explanation: 'Intento de contacto externo',
      aiFallbackUsed: false,
      humanReviewStatus: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    const tableHtml = client.renderModerationQueueHtml([mockTask]);
    assert.ok(tableHtml.includes('role="table"'));
    assert.ok(tableHtml.includes('scope="col"'));
    assert.ok(tableHtml.includes('scope="row"'));
    assert.ok(tableHtml.includes('data-task-id="mod_task_test_1"'));
    assert.ok(tableHtml.includes('aria-label="Confirmar sanción para caso mod_task_test_1"'));

    // Modal de resolución
    const modalHtml = client.renderTaskResolutionModalHtml(mockTask);
    assert.ok(modalHtml.includes('role="dialog"'));
    assert.ok(modalHtml.includes('aria-modal="true"'));
    assert.ok(modalHtml.includes('aria-labelledby="modal-title-mod_task_test_1"'));
    assert.ok(modalHtml.includes('aria-required="true"'));
  });
});
