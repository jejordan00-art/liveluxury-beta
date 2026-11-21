/**
 * @file smart-communication-engine.test.ts
 * @description Pruebas unitarias para el Smart Communication & Community Center (Fase 14).
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SmartCommunicationEngine } from './smart-communication-engine.ts';

describe('Fase 14 - Smart Communication & Community Center', () => {
  it('1. Envía mensajes privados, gestiona confirmación de lectura y filtra por carpetas', () => {
    const engine = new SmartCommunicationEngine();
    
    // Enviar mensaje de espectador a modelo
    const { message } = engine.sendMessage({
      senderId: 'viewer_andres',
      senderRole: 'VIEWER',
      recipientId: 'valeria_evi',
      content: 'Hola Valeria, me encanta tu show.'
    });

    assert.equal(message.status, 'SENT');
    assert.equal(message.recipientId, 'valeria_evi');

    // Listar conversaciones en Inbox de la modelo
    const convs = engine.listConversations('valeria_evi', 'ALL');
    assert.ok(convs.length >= 1);
    
    // Leer mensajes y verificar cambio de estado a READ
    const msgs = engine.getMessages(convs[0].id, 'valeria_evi');
    assert.ok(msgs.length >= 1);
    const readMsg = msgs.find(m => m.id === message.id);
    assert.equal(readMsg?.status, 'READ');
    assert.ok(readMsg?.readAt);
  });

  it('2. Bloqueo estricto: usuarios bloqueados son rechazados al intentar enviar mensajes', () => {
    const engine = new SmartCommunicationEngine();
    
    assert.throws(() => {
      engine.sendMessage({
        senderId: 'spammer_bot_14', // En la lista de bloqueados de Valeria
        senderRole: 'VIEWER',
        recipientId: 'valeria_evi',
        content: 'Compra tokens con descuento aquí'
      });
    }, /BLOQUEADO: No puedes enviar mensajes a este usuario/);
  });

  it('3. Puerta de enlace: política de entrada genera solicitudes pendientes para no suscriptores', () => {
    const engine = new SmartCommunicationEngine();
    // Configurar política de entrada exclusiva para suscriptores
    engine.updateModelPreferences('valeria_evi', { inboundPolicy: 'SUBSCRIBERS_ONLY' });

    const { message, isRequest } = engine.sendMessage({
      senderId: 'new_viewer_99',
      senderRole: 'VIEWER',
      recipientId: 'valeria_evi',
      content: 'Hola, primera vez que te veo.'
    });

    assert.equal(isRequest, true);
    
    // Verificar que aparece en la carpeta de SOLICITUDES
    const requests = engine.listConversations('valeria_evi', 'REQUESTS');
    assert.ok(requests.length >= 1);
    assert.equal(requests[0].isRequestPending, true);
  });

  it('4. Resolución de solicitudes de mensaje: Aceptar, Rechazar o Bloquear remitente', () => {
    const engine = new SmartCommunicationEngine();
    engine.updateModelPreferences('valeria_evi', { inboundPolicy: 'SUBSCRIBERS_ONLY' });

    engine.sendMessage({
      senderId: 'viewer_solicitud',
      senderRole: 'VIEWER',
      recipientId: 'valeria_evi',
      content: 'Me gustaría conocer tus tarifas'
    });

    const requests = engine.listConversations('valeria_evi', 'REQUESTS');
    const targetConv = requests.find(r => r.viewerId === 'viewer_solicitud')!;
    assert.ok(targetConv);

    // Aceptar solicitud
    const accepted = engine.respondToMessageRequest(targetConv.id, 'valeria_evi', 'ACCEPT');
    assert.equal(accepted.isRequestPending, false);

    // Ahora debe aparecer en la carpeta principal
    const allConvs = engine.listConversations('valeria_evi', 'ALL');
    assert.ok(allConvs.some(c => c.id === targetConv.id));
  });

  it('5. AI Chat Assistant: genera sugerencias respetuosas y detecta alertas de estafas externas', () => {
    const engine = new SmartCommunicationEngine();
    const convs = engine.listConversations('valeria_evi', 'ALL');
    const convId = convs[0].id;

    // Simular intento de pago externo por Nequi
    engine.sendMessage({
      senderId: 'viewer_carlos',
      senderRole: 'VIEWER',
      recipientId: 'valeria_evi',
      content: 'Pásame tu Nequi o transferencia bancaria para pagarte directo sin tokens'
    });

    const aiResult = engine.generateAiChatSuggestions(convId, 'valeria_evi');
    assert.ok(aiResult.suggestions.length === 3);
    assert.ok(aiResult.scamRiskScore >= 80);
    assert.ok(aiResult.safetyAlerts.some(a => a.includes('pagos por fuera de LiveLuxury')));
  });

  it('6. Reacciones con emojis y fijado de mensajes prioritarios por la modelo', () => {
    const engine = new SmartCommunicationEngine();
    const convs = engine.listConversations('valeria_evi', 'ALL');
    const convId = convs[0].id;
    const msgs = engine.getMessages(convId, 'valeria_evi');
    const msgId = msgs[0].id;

    // Agregar reacción
    const reactedMsg = engine.addReaction(msgId, 'valeria_evi', '🔥');
    assert.ok(reactedMsg.reactions['🔥'].includes('valeria_evi'));

    // Fijar mensaje
    const pinnedMsg = engine.togglePinMessage(convId, msgId, 'valeria_evi');
    assert.equal(pinnedMsg.isPinned, true);
  });

  it('7. Comunidades VIP y canales temáticos con verificación estricta de niveles', () => {
    const engine = new SmartCommunicationEngine();
    
    // Canal libre para seguidores
    const freePosts = engine.listCommunityPosts('chan_valeria_anuncios', 'FREE_FOLLOWERS');
    assert.ok(Array.isArray(freePosts));

    // Espectador seguidor gratuito intenta entrar a zona VIP (debe ser rechazado)
    assert.throws(() => {
      engine.listCommunityPosts('chan_valeria_vip', 'FREE_FOLLOWERS');
    }, /Requiere nivel de membresía TIER_VIP/);

    // Espectador con nivel VIP puede acceder
    const vipPosts = engine.listCommunityPosts('chan_valeria_vip', 'TIER_VIP');
    assert.ok(Array.isArray(vipPosts));
  });

  it('8. Respuestas rápidas (Quick Replies) y publicaciones programadas en comunidad', () => {
    const engine = new SmartCommunicationEngine();
    
    // Plantillas de respuestas rápidas
    const templates = engine.listQuickReplies('valeria_evi');
    assert.ok(templates.length >= 4);
    assert.ok(templates.some(t => t.shortcut === '!horarios'));

    // Publicación programada en canal
    const futureDate = new Date(Date.now() + 86400000).toISOString();
    const post = engine.publishCommunityPost({
      modelId: 'valeria_evi',
      channelId: 'chan_valeria_anuncios',
      content: 'Nuevo show temático mañana a las 21:00 COT',
      scheduledFor: futureDate
    });

    assert.equal(post.isPublished, false);
    assert.equal(post.scheduledFor, futureDate);
  });

  it('9. Blindaje de privacidad multi-tenant: canales de estudio aislados y protección de DMs', () => {
    const engine = new SmartCommunicationEngine();
    
    // Mensajería operativa de estudio
    const stdMsg = engine.sendStudioMessage({
      studioId: 'studio_poblado_med',
      channelId: 'tech_support',
      senderId: 'tech_diego',
      senderName: 'Diego Técnico',
      senderRole: 'STUDIO',
      content: 'Cámara Brio 4K en cabina 3 verificada y calibrada a 60 FPS.'
    });

    assert.equal(stdMsg.studioId, 'studio_poblado_med');
    const studioList = engine.listStudioMessages('studio_poblado_med', 'tech_support');
    assert.ok(studioList.length >= 1);

    // Un administrador de estudio NO puede acceder a las conversaciones privadas 1-a-1 de la modelo
    const convs = engine.listConversations('valeria_evi', 'ALL');
    const convId = convs[0].id;
    const canStudioSnoop = engine.verifyPrivacyBarrier('STUDIO', 'admin_studio_01', convId);
    assert.equal(canStudioSnoop, false);

    // La modelo sí tiene acceso a su propio chat
    const canModelAccess = engine.verifyPrivacyBarrier('MODEL', 'valeria_evi', convId);
    assert.equal(canModelAccess, true);
  });
});
