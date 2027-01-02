/**
 * apps/api/src/chat/unified-realtime-chat-engine.test.ts
 * Pruebas automatizadas del Paso 4: Chat en Tiempo Real, Moderación, Propinas y Traducción
 */

import { describe, it } from 'node:test';
import { strictEqual, ok, deepStrictEqual } from 'node:assert';
import { UnifiedRealtimeChatEngine } from './unified-realtime-chat-engine.ts';

describe('Paso 4 - Chat en Tiempo Real, Moderación, Propinas, Insignias y Colores VIP', () => {
  const chatEngine = new UnifiedRealtimeChatEngine('test_chat_secret_2026');

  it('publica mensajes normales con badges e insignia de VIEWER y color por defecto', () => {
    const postRes = chatEngine.postMessage({
      roomId: 'room_valen',
      senderUserId: 'usr_viewer_1',
      senderDisplayName: 'Carlos',
      role: 'VIEWER',
      text: '¡Hola Valentina hermosa!',
    });

    strictEqual(postRes.success, true);
    ok(postRes.message);
    strictEqual(postRes.message?.originalText, '¡Hola Valentina hermosa!');
    strictEqual(postRes.message?.channel, 'PUBLIC');
    ok(postRes.message?.badges.includes('VIEWER'));
  });

  it('asigna insignias de BROADCASTER para la modelo y MODERATOR al moderador asignado', () => {
    // 1. Mensaje de modelo
    const modelMsg = chatEngine.postMessage({
      roomId: 'room_valen',
      senderUserId: 'model_valen_id',
      senderDisplayName: 'Valentina Restrepo',
      role: 'MODEL',
      text: 'Bienvenidos a mi sala mis amores 💖',
    });
    strictEqual(modelMsg.success, true);
    ok(modelMsg.message?.badges.includes('BROADCASTER'));

    // 2. Asignar moderador y verificar badge
    chatEngine.assignRoomModerator('room_valen', 'model_valen_id', 'usr_mod_1');
    const modMsg = chatEngine.postMessage({
      roomId: 'room_valen',
      senderUserId: 'usr_mod_1',
      senderDisplayName: 'ModAndres',
      role: 'VIEWER',
      text: 'Recuerden respetar las reglas de la sala.',
    });
    strictEqual(modMsg.success, true);
    ok(modMsg.message?.badges.includes('MODERATOR'));
    strictEqual(modMsg.message?.isModerator, true);
  });

  it('permite a un moderador silenciar (mute) y rechaza mensajes del usuario silenciado', () => {
    // 1. Moderador silencia al usuario troll
    const muteRes = chatEngine.executeModeration({
      roomId: 'room_valen',
      moderatorUserId: 'usr_mod_1',
      isModelOrAdmin: false,
      targetUserId: 'usr_troll',
      actionType: 'MUTE',
      durationSeconds: 120,
      reason: 'Spam excesivo en chat',
    });
    strictEqual(muteRes.success, true);

    // 2. Usuario intenta enviar mensaje -> Rechazado con tiempo restante
    const blockedMsg = chatEngine.postMessage({
      roomId: 'room_valen',
      senderUserId: 'usr_troll',
      senderDisplayName: 'TrollUser',
      role: 'VIEWER',
      text: 'Hola de nuevo',
    });
    strictEqual(blockedMsg.success, false);
    ok(blockedMsg.error?.includes('silenciado temporalmente'));
  });

  it('traduce automáticamente mensajes a otro idioma preservando texto original inmutable', () => {
    const translatedMsg = chatEngine.postMessage({
      roomId: 'room_valen',
      senderUserId: 'usr_viewer_2',
      senderDisplayName: 'John USA',
      role: 'VIEWER',
      text: 'Hello goddess, you look gorgeous today!',
      targetLang: 'es',
    });

    strictEqual(translatedMsg.success, true);
    ok(translatedMsg.message);
    strictEqual(translatedMsg.message?.originalText, 'Hello goddess, you look gorgeous today!');
    ok(translatedMsg.message?.translatedText);
    strictEqual(translatedMsg.message?.targetLang, 'es');
  });

  it('maneja alertas de propina y asciende al mayor aportante como ROOM_KNIGHT', () => {
    const tipMsg = chatEngine.postMessage({
      roomId: 'room_valen',
      senderUserId: 'usr_knight_vip',
      senderDisplayName: 'DonadorMayor',
      role: 'VIEWER',
      text: 'Para la ruleta y el baile privado ✨',
      tipAmount: 250,
      tipVerifiedByLedger: true,
    });

    strictEqual(tipMsg.success, true);
    strictEqual(tipMsg.message?.channel, 'TIP_ALERT');
    strictEqual(tipMsg.message?.tipAmount, 250);

    // Siguiente mensaje debe tener la insignia ROOM_KNIGHT
    const nextMsg = chatEngine.postMessage({
      roomId: 'room_valen',
      senderUserId: 'usr_knight_vip',
      senderDisplayName: 'DonadorMayor',
      role: 'VIEWER',
      text: 'Disfruten la sala todos',
    });
    ok(nextMsg.message?.badges.includes('ROOM_KNIGHT'));
  });
});
