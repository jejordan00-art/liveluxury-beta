import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ChatClient } from './chat-client.ts';
import { ChatController } from '../../../../api/src/chat/chat-controller.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

const mockViewerSession: AuthSessionPayload = {
  userId: 'usr_viewer_42',
  email: 'viewer42@example.com',
  username: 'fan_viewer',
  role: 'VIEWER',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'NOT_SUBMITTED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockModelSession: AuthSessionPayload = {
  userId: 'creator_99',
  email: 'creator99@example.com',
  username: 'estrella_en_vivo',
  role: 'MODEL',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

describe('Fase 13.C - Cliente frontend de chat, eventos y renderizado accesible', () => {
  it('sendMessage agrega mensaje válido, emite a los observadores y lo almacena localmente', async () => {
    const controller = new ChatController();
    const client = new ChatClient({
      roomId: 'room_live_1',
      controller,
      session: mockViewerSession,
    });

    let receivedMsg: any = null;
    client.onMessage(msg => {
      receivedMsg = msg;
    });

    const msg = await client.sendMessage('¡Hola a todos en la transmisión!');
    assert.ok(msg);
    assert.equal(msg.content, '¡Hola a todos en la transmisión!');
    assert.equal(client.getMessages().length, 1);
    assert.equal(receivedMsg?.id, msg.id);
  });

  it('notifica errores y no registra mensaje si viola políticas críticas', async () => {
    const controller = new ChatController();
    const client = new ChatClient({
      roomId: 'room_live_1',
      controller,
      session: mockViewerSession,
    });

    let reportedError = '';
    client.onError(err => {
      reportedError = err;
    });

    const msg = await client.sendMessage('violacion y muerte');
    assert.equal(msg, null);
    assert.equal(client.getMessages().length, 0);
    assert.match(reportedError, /políticas de seguridad/i);
  });

  it('sendTipAnnouncement genera mensaje con tipo de propina y valor en créditos TEST', async () => {
    const controller = new ChatController();
    const client = new ChatClient({
      roomId: 'room_live_1',
      controller,
      session: mockViewerSession,
    });

    const tipMsg = await client.sendTipAnnouncement('¡Excelente show! Aquí va una propina', 50);
    assert.ok(tipMsg);
    assert.equal(tipMsg.type, 'TIP_ANNOUNCEMENT');
    assert.equal(tipMsg.tipAmount, 50);
  });

  it('gestiona silenciamientos (mute/unmute) y actualiza estado de interfaz accesible', async () => {
    const controller = new ChatController();
    const creatorClient = new ChatClient({
      roomId: 'room_live_1',
      controller,
      session: mockModelSession,
      roomOwnerId: mockModelSession.userId,
    });

    const viewerClient = new ChatClient({
      roomId: 'room_live_1',
      controller,
      session: mockViewerSession,
      roomOwnerId: mockModelSession.userId,
    });

    let muteNotified = false;
    viewerClient.onMuteStateChange((isMuted) => {
      muteNotified = isMuted;
    });

    // Modelo silencia al espectador
    const muteSuccess = await creatorClient.muteParticipant(mockViewerSession.userId, 10, 'Spam reiterado');
    assert.equal(muteSuccess, true);

    // Espectador intenta hablar y se le informa del silencio
    const blocked = await viewerClient.sendMessage('Sigo hablando...');
    assert.equal(blocked, null);
    assert.equal(viewerClient.getIsMuted(), true);
    assert.equal(muteNotified, true);

    // Modelo desmutea al espectador
    const unmuteSuccess = await creatorClient.unmuteParticipant(mockViewerSession.userId);
    assert.equal(unmuteSuccess, true);

    // El espectador ya puede enviar mensajes
    const sent = await viewerClient.sendMessage('¡Gracias por desmutearme!');
    assert.ok(sent);
  });

  it('permite registrar reportes de incidentes a través del cliente', async () => {
    const controller = new ChatController();
    const client = new ChatClient({
      roomId: 'room_live_1',
      controller,
      session: mockViewerSession,
    });

    const report = await client.reportIncident('usr_troll_99', 'HARASSMENT', undefined, 'Comportamiento hostil');
    assert.ok(report);
    assert.equal(report.status, 'PENDING');
    assert.equal(report.reason, 'HARASSMENT');
  });

  it('renderChatLogHtml genera HTML semántico y atributos accesibles WCAG 2.2 AA', async () => {
    const controller = new ChatController();
    const client = new ChatClient({
      roomId: 'room_live_1',
      controller,
      session: mockViewerSession,
    });

    // Estado vacío inicial
    const emptyHtml = client.renderChatLogHtml();
    assert.match(emptyHtml, /role="log"/);
    assert.match(emptyHtml, /aria-live="polite"/);
    assert.match(emptyHtml, /No hay mensajes en esta sala aún/);

    // Enviar mensajes: espectador, propina y modelo
    await client.sendMessage('Hola a todos');
    await client.sendTipAnnouncement('Una propina', 100);

    // Cambiar sesión a modelo y enviar mensaje
    client.setSession(mockModelSession);
    await client.sendMessage('¡Muchas gracias por el apoyo!');

    const renderedHtml = client.renderChatLogHtml();
    assert.match(renderedHtml, /role="log"/);
    assert.match(renderedHtml, /aria-live="polite"/);
    assert.match(renderedHtml, /aria-atomic="false"/);
    assert.match(renderedHtml, /badge-tip/);
    assert.match(renderedHtml, /★ PROPINA 100 TEST/);
    assert.match(renderedHtml, /badge-model/);
    assert.match(renderedHtml, /👑 MODELO/);
    assert.match(renderedHtml, /Hola a todos/);
  });
});
