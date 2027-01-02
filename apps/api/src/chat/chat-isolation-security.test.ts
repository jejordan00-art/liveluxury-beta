/**
 * apps/api/src/chat/chat-isolation-security.test.ts
 * Pruebas de aislamiento estricto de canales públicos vs privados (anti-IDOR),
 * consentimiento para traducción privada, orden de participantes, preferencias por cuenta
 * y verificación HTML (TLS banner removido, 3 pestañas, ajustes).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { UnifiedRealtimeChatEngine } from './unified-realtime-chat-engine.ts';

test('Aislamiento estricto: PRIVATE_WHISPER nunca se filtra en historial público ni a terceros (anti-IDOR)', () => {
  const engine = new UnifiedRealtimeChatEngine('test-secret-chat-isolation-32-chars!!');

  const pub = engine.postMessage({
    roomId: 'room-iso-1',
    senderUserId: 'u-A',
    senderDisplayName: 'Alice',
    role: 'VIEWER',
    channel: 'PUBLIC',
    text: 'Hola sala pública',
  });
  assert.equal(pub.success, true);

  // Mensaje privado sin destinatario debe fallar
  const badPriv = engine.postMessage({
    roomId: 'room-iso-1',
    senderUserId: 'u-A',
    senderDisplayName: 'Alice',
    role: 'VIEWER',
    channel: 'PRIVATE_WHISPER',
    text: 'Secreto sin destinatario',
  });
  assert.equal(badPriv.success, false);

  // Mensaje privado válido entre Alice y Bob (sin consentimiento de traducción)
  const privNoConsent = engine.postMessage({
    roomId: 'room-iso-1',
    senderUserId: 'u-A',
    senderDisplayName: 'Alice',
    role: 'VIEWER',
    channel: 'PRIVATE_WHISPER',
    recipientUserId: 'u-B',
    text: 'Secreto privado solo para Bob',
    targetLang: 'en',
    privateConsentGranted: false,
  });
  assert.equal(privNoConsent.success, true);
  assert.equal(privNoConsent.message?.translatedText, undefined, 'Sin consentimiento explícito no se traduce');

  // Historial público NO contiene el mensaje privado
  const publicHist = engine.getRoomHistory('room-iso-1');
  assert.equal(publicHist.length, 1);
  assert.equal(publicHist[0].channel, 'PUBLIC');

  // Tercero C recibe acceso denegado (anti-IDOR)
  const intruder = engine.getPrivateConversation('room-iso-1', 'u-A', 'u-B', 'u-C');
  assert.equal(intruder.authorized, false);
  assert.equal(intruder.messages.length, 0);

  // Bob y Alice SÍ acceden a su hilo privado y el contador de no leídos funciona
  assert.equal(engine.getUnreadPrivateCount('room-iso-1', 'u-B', 'u-A'), 1);
  const bobView = engine.getPrivateConversation('room-iso-1', 'u-A', 'u-B', 'u-B');
  assert.equal(bobView.authorized, true);
  assert.equal(bobView.messages.length, 1);
  engine.markPrivateThreadRead('room-iso-1', 'u-B', 'u-A');
  assert.equal(engine.getUnreadPrivateCount('room-iso-1', 'u-B', 'u-A'), 0);

  // CLEAR_CHAT limpia solo mensajes públicos, nunca borra privados
  engine.executeModeration({
    roomId: 'room-iso-1',
    moderatorUserId: 'u-admin',
    isModelOrAdmin: true,
    targetUserId: 'u-A',
    actionType: 'CLEAR_CHAT',
  });
  assert.equal(engine.getRoomHistory('room-iso-1').length, 0);
  assert.equal(engine.getPrivateConversation('room-iso-1', 'u-A', 'u-B', 'u-A').messages.length, 1);
});

test('Participantes ordenados sin exponer saldo privado y preferencias por cuenta', () => {
  const engine = new UnifiedRealtimeChatEngine('test-secret-chat-isolation-32-chars!!');
  engine.postMessage({ roomId: 'r2', senderUserId: 'u-z', senderDisplayName: 'Zoe', role: 'VIEWER', text: 'Hola', tipAmount: 50 });
  engine.postMessage({ roomId: 'r2', senderUserId: 'u-a', senderDisplayName: 'Ana', role: 'MODEL', text: 'Bienvenidos' });

  const asc = engine.getRoomParticipants('r2', { sortBy: 'alpha_asc', canSeeTips: false });
  assert.equal(asc[0].displayName, 'Ana');
  assert.equal(asc[0].confirmedTipsToRoom, undefined, 'Sin permiso no se exponen aportes');
  const desc = engine.getRoomParticipants('r2', { sortBy: 'alpha_desc', canSeeTips: true });
  assert.equal(desc[0].displayName, 'Zoe');
  assert.equal(desc[0].confirmedTipsToRoom, 50);

  const saved = engine.saveChatPreferences('u-a', { fontSizePx: 15, compactMode: true, defaultUserSort: 'alpha_asc' });
  assert.equal(saved.fontSizePx, 15);
  assert.equal(saved.compactMode, true);
  assert.equal(engine.getChatPreferences('u-z').fontSizePx, 13, 'Preferencias aisladas por cuenta');
  assert.equal(engine.resetChatPreferences('u-a').fontSizePx, 13);
});

test('HTML: banner TLS removido, 3 pestañas de chat (Global/Privados/Usuarios) y ajustes presentes', () => {
  const root = process.cwd();
  const html = readFileSync(join(root, 'platform_showcase.html'), 'utf8');
  const idx = readFileSync(join(root, 'index.html'), 'utf8');
  assert.equal(html, idx);
  assert.equal(html.includes('Territorio: Acceso Global Seguro • Conexión Cifrada TLS 1.3'), false);
  assert.ok(html.includes('id="ll-ctab-global"'));
  assert.ok(html.includes('id="ll-ctab-private"'));
  assert.ok(html.includes('id="ll-ctab-users"'));
  assert.ok(html.includes('id="ll-chat-settings-panel"'));
  assert.ok(html.includes('switchRoomChatTab'));
});
