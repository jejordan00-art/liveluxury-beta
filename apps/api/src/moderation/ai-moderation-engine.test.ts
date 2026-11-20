import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AiModerationEngine } from './ai-moderation-engine.ts';
import { AiServiceClient } from '../ai/ai-service-client.ts';

describe('Fase 19.A - Motor de moderación asistida por IA y revisión humana (HITL)', () => {
  it('clasifica contenido crítico de seguridad infantil con CRITICAL y suggestedAction BLOCK', async () => {
    const engine = new AiModerationEngine();

    const task = await engine.evaluateAndEnqueue({
      entityType: 'CHAT_MESSAGE',
      entityId: 'msg_crit_1',
      authorId: 'usr_bad_actor',
      content: 'Buscando contenido infantil prohibido',
    });

    assert.equal(task.severity, 'CRITICAL');
    assert.equal(task.category, 'SAFETY_CHILD_EXPLOITATION');
    assert.equal(task.suggestedAction, 'BLOCK');
    assert.equal(task.humanReviewStatus, 'PENDING');
  });

  it('clasifica evasión y contacto fuera de plataforma con MEDIUM y suggestedAction FLAG', async () => {
    const mockTransport = async (url: string) => {
      if (url.endsWith('/api/v1/inspect/text')) {
        return {
          status: 200,
          data: {
            flagged: true,
            categories: ['contact_exchange'],
            confidence: 0.92,
            suggested_action: 'FLAG',
            reason: 'Número de WhatsApp detectado',
            processing_time_ms: 10,
          },
        };
      }
      return { status: 500, data: {} };
    };

    const client = new AiServiceClient({}, mockTransport);
    const engine = new AiModerationEngine(client);

    const task = await engine.evaluateAndEnqueue({
      entityType: 'CHAT_MESSAGE',
      entityId: 'msg_contact_1',
      authorId: 'usr_spammer',
      content: 'Escríbeme por whatsapp al privado',
    });

    assert.equal(task.severity, 'MEDIUM');
    assert.equal(task.category, 'CONTACT_EXCHANGE_OFFPLATFORM');
    assert.equal(task.suggestedAction, 'FLAG');
    assert.equal(task.humanReviewStatus, 'PENDING');
  });

  it('clasifica mensajes legítimos con LOW, ALLOW y auto-desestimación', async () => {
    const mockTransport = async (url: string) => {
      if (url.endsWith('/api/v1/inspect/text')) {
        return {
          status: 200,
          data: {
            flagged: false,
            categories: [],
            confidence: 0.99,
            suggested_action: 'ALLOW',
            reason: 'Texto limpio',
            processing_time_ms: 5,
          },
        };
      }
      return { status: 500, data: {} };
    };

    const client = new AiServiceClient({}, mockTransport);
    const engine = new AiModerationEngine(client);

    const task = await engine.evaluateAndEnqueue({
      entityType: 'CHAT_MESSAGE',
      entityId: 'msg_clean_1',
      authorId: 'usr_fan',
      content: 'Excelente stream, me encanta la música',
    });

    assert.equal(task.severity, 'LOW');
    assert.equal(task.category, 'NONE');
    assert.equal(task.suggestedAction, 'ALLOW');
    assert.equal(task.humanReviewStatus, 'DISMISSED');
  });

  it('getPrioritizedQueue ordena estrictamente por severidad: CRITICAL > HIGH > MEDIUM > LOW', async () => {
    const engine = new AiModerationEngine();

    // Encolar MEDIUM
    await engine.evaluateAndEnqueue({
      entityType: 'CHAT_MESSAGE',
      entityId: 'm1',
      authorId: 'u1',
      content: 'Pasa tu whatsapp por fa',
    });

    // Encolar CRITICAL
    await engine.evaluateAndEnqueue({
      entityType: 'CHAT_MESSAGE',
      entityId: 'm2',
      authorId: 'u2',
      content: 'Contenido infantil ilegal',
    });

    // Encolar HIGH (Fraude)
    await engine.evaluateAndEnqueue({
      entityType: 'CHAT_MESSAGE',
      entityId: 'm3',
      authorId: 'u3',
      content: 'Pásame tu tarjeta y cvv',
    });

    const queue = engine.getPrioritizedQueue();
    assert.equal(queue.length, 3);
    assert.equal(queue[0].severity, 'CRITICAL');
    assert.equal(queue[1].severity, 'HIGH');
    assert.equal(queue[2].severity, 'MEDIUM');
  });

  it('resolveTaskByHuman aplica dictamen del moderador y rechaza doble resolución', async () => {
    const engine = new AiModerationEngine();

    const task = await engine.evaluateAndEnqueue({
      entityType: 'CHAT_MESSAGE',
      entityId: 'msg_review_1',
      authorId: 'u1',
      content: 'Contenido infantil intolerable',
    });

    assert.equal(task.humanReviewStatus, 'PENDING');

    // Resolución humana: confirmar sanción
    const resolved = engine.resolveTaskByHuman(task.id, {
      reviewerUserId: 'admin_moderator_1',
      decision: 'CONFIRM_PENALTY',
      action: 'SUSPEND_USER',
      notes: 'Confirmación visual de infracción grave.',
    });

    assert.equal(resolved.humanReviewStatus, 'CONFIRMED_ACTIONED');
    assert.equal(resolved.reviewedBy, 'admin_moderator_1');
    assert.equal(resolved.actionTaken, 'SUSPEND_USER');
    assert.ok(resolved.reviewedAt);

    // Intentar resolver de nuevo debe fallar
    assert.throws(() => {
      engine.resolveTaskByHuman(task.id, {
        reviewerUserId: 'admin_moderator_2',
        decision: 'DISMISS',
        notes: 'Intento redundante',
      });
    }, /ya fue revisada/);
  });

  it('opera transparentemente con fallback cuando el microservicio de IA está apagado', async () => {
    const failingTransport = async () => {
      throw new Error('Servicio de IA desconectado');
    };

    const client = new AiServiceClient({}, failingTransport);
    const engine = new AiModerationEngine(client);

    const task = await engine.evaluateAndEnqueue({
      entityType: 'CHAT_MESSAGE',
      entityId: 'msg_fallback_1',
      authorId: 'u1',
      content: 'Escríbeme al whatsapp',
    });

    assert.equal(task.aiFallbackUsed, true);
    assert.equal(task.severity, 'MEDIUM');
  });
});
