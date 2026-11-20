import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ChatEngine } from './chat-engine.ts';

describe('Fase 13.A - Motor de chat en tiempo real y moderación preventiva', () => {
  it('debe sanitizar caracteres peligrosos y rechazar mensajes vacíos o excesivamente largos', () => {
    const engine = new ChatEngine();

    const emptyRes = engine.processMessage({
      roomId: 'room_1',
      senderId: 'usr_1',
      senderUsername: 'test_user',
      senderRole: 'VIEWER',
      content: '   ',
    });
    assert.equal(emptyRes.status, 400);

    const longRes = engine.processMessage({
      roomId: 'room_1',
      senderId: 'usr_1',
      senderUsername: 'test_user',
      senderRole: 'VIEWER',
      content: 'a'.repeat(301),
    });
    assert.equal(longRes.status, 400);

    const validRes = engine.processMessage({
      roomId: 'room_1',
      senderId: 'usr_1',
      senderUsername: 'test_user',
      senderRole: 'VIEWER',
      content: 'Hola <script>alert("hack")</script>',
    });
    assert.equal(validRes.status, 201);
    assert.ok(validRes.message);
    assert.equal(validRes.message.content, 'Hola &lt;script&gt;alert(&quot;hack&quot;)&lt;/script&gt;');
  });

  it('debe bloquear con 422 contenido con términos críticos y crear reporte automático para revisión humana', () => {
    const engine = new ChatEngine();

    const blockedRes = engine.processMessage({
      roomId: 'room_1',
      senderId: 'bad_actor_99',
      senderUsername: 'troll',
      senderRole: 'VIEWER',
      content: 'Aqui hay contenido de un menor prohibido',
    });

    assert.equal(blockedRes.status, 422);
    assert.equal(blockedRes.message, undefined);
    assert.match(blockedRes.error!, /políticas de seguridad/i);

    // Debe existir reporte pendiente encolado automáticamente
    const pendingReports = engine.getPendingReports();
    assert.equal(pendingReports.length, 1);
    assert.equal(pendingReports[0].reportedUserId, 'bad_actor_99');
    assert.equal(pendingReports[0].reason, 'ILLEGAL_CONTENT');
    assert.equal(pendingReports[0].status, 'PENDING');
  });

  it('debe marcar con FLAGGED mensajes sospechosos de contacto no autorizado pero permitir entrega', () => {
    const engine = new ChatEngine();

    const flaggedRes = engine.processMessage({
      roomId: 'room_1',
      senderId: 'usr_2',
      senderUsername: 'curious',
      senderRole: 'VIEWER',
      content: 'Escribeme al whatsapp para vernos',
    });

    assert.equal(flaggedRes.status, 201);
    assert.ok(flaggedRes.message);
    assert.equal(flaggedRes.message.moderationStatus, 'FLAGGED');
    assert.ok(flaggedRes.message.moderationReason);
  });

  it('debe rechazar con 403 mensajes de usuarios silenciados (MUTED) y habilitar tras unmute', () => {
    const engine = new ChatEngine();

    engine.muteUser('room_1', 'usr_trouble', 10, 'Spam reiterado', 'model_1');
    assert.equal(engine.isUserMuted('room_1', 'usr_trouble'), true);

    const mutedRes = engine.processMessage({
      roomId: 'room_1',
      senderId: 'usr_trouble',
      senderUsername: 'trouble',
      senderRole: 'VIEWER',
      content: 'Hola a todos',
    });
    assert.equal(mutedRes.status, 403);
    assert.match(mutedRes.error!, /silencio/i);

    // Retirar mute
    engine.unmuteUser('room_1', 'usr_trouble');
    assert.equal(engine.isUserMuted('room_1', 'usr_trouble'), false);

    const allowedRes = engine.processMessage({
      roomId: 'room_1',
      senderId: 'usr_trouble',
      senderUsername: 'trouble',
      senderRole: 'VIEWER',
      content: 'Hola de nuevo',
    });
    assert.equal(allowedRes.status, 201);
  });

  it('debe aplicar rate-limit (anti-flood) a espectadores con 429 y eximir al creador o admin', () => {
    const engine = new ChatEngine({ maxMessages: 2, windowMs: 5000 });

    // Mensaje 1: OK
    const r1 = engine.processMessage({
      roomId: 'room_1',
      senderId: 'viewer_flood',
      senderUsername: 'spammer',
      senderRole: 'VIEWER',
      content: 'msg 1',
    });
    assert.equal(r1.status, 201);

    // Mensaje 2: OK
    const r2 = engine.processMessage({
      roomId: 'room_1',
      senderId: 'viewer_flood',
      senderUsername: 'spammer',
      senderRole: 'VIEWER',
      content: 'msg 2',
    });
    assert.equal(r2.status, 201);

    // Mensaje 3: Flood bloqueado
    const r3 = engine.processMessage({
      roomId: 'room_1',
      senderId: 'viewer_flood',
      senderUsername: 'spammer',
      senderRole: 'VIEWER',
      content: 'msg 3',
    });
    assert.equal(r3.status, 429);
    assert.match(r3.error!, /frecuencia excedido/i);

    // El creador no tiene bloqueo de flood en su sala
    for (let i = 0; i < 4; i++) {
      const rm = engine.processMessage({
        roomId: 'room_1',
        senderId: 'creator_1',
        senderUsername: 'creator_pro',
        senderRole: 'MODEL',
        content: `creator msg ${i}`,
      });
      assert.equal(rm.status, 201);
    }
  });

  it('debe registrar reportes de usuario y permitir su resolución mediante revisión humana', () => {
    const engine = new ChatEngine();

    const report = engine.createReport({
      roomId: 'room_1',
      reportedUserId: 'usr_toxic',
      reporterUserId: 'usr_victim',
      reason: 'HARASSMENT',
      notes: 'Insultos reiterados en el chat',
    });

    assert.equal(report.status, 'PENDING');
    assert.equal(engine.getPendingReports().length, 1);

    // Revisión por un moderador humano
    const reviewed = engine.reviewReport(report.id, 'admin_mod_1', 'ACTIONED', 'Usuario suspendido por 24h');
    assert.ok(reviewed);
    assert.equal(reviewed.status, 'REVIEWED_ACTIONED');
    assert.equal(reviewed.reviewedBy, 'admin_mod_1');
    assert.equal(reviewed.actionTaken, 'Usuario suspendido por 24h');
    assert.ok(reviewed.reviewedAt);

    // No debe haber más reportes pendientes
    assert.equal(engine.getPendingReports().length, 0);
  });
});
