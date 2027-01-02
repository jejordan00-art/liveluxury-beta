/**
 * apps/api/src/chat/sticker-studio-and-gif.test.ts
 * Pruebas del catálogo de 54 GIF animados, Sticker Studio con aislamiento por creadora,
 * validación de audio voluntario, renderizado real en ChatClient y paridad HTML.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ANIMATED_GIF_CATALOG,
  GIF_CATEGORIES,
  findGifById,
  renderAnimatedGifMarkup,
} from './gif-catalog.ts';
import {
  BUILTIN_SOUND_EFFECTS,
  MAX_STICKER_AUDIO_BYTES,
  StickerStudioService,
  validateStickerAudio,
} from './sticker-studio-service.ts';
import { ChatEngine } from './chat-engine.ts';
import { ChatController } from './chat-controller.ts';
import { ChatClient } from '../../../web/src/features/chat/chat-client.ts';

test('Catálogo inicial contiene al menos 50 GIF animados originales en 6 categorías', () => {
  assert.ok(ANIMATED_GIF_CATALOG.length >= 50, `Se esperaban >= 50 GIF, hay ${ANIMATED_GIF_CATALOG.length}`);
  assert.equal(GIF_CATEGORIES.length, 6);
  for (const cat of GIF_CATEGORIES) {
    assert.ok(ANIMATED_GIF_CATALOG.some((g) => g.category === cat), `Falta categoría ${cat}`);
  }
  const sample = findGifById(ANIMATED_GIF_CATALOG[0].id);
  assert.ok(sample);
  const markup = renderAnimatedGifMarkup(sample!, true);
  assert.ok(markup.includes('ll-gif-card'));
  assert.ok(markup.includes('ll-gif-anim-'));
  const pausedMarkup = renderAnimatedGifMarkup(sample!, false);
  assert.ok(pausedMarkup.includes('ll-gif-paused'));
});

test('Sticker Studio aplica aislamiento entre creadoras, bloquea reutilización por espectadores y valida audio', () => {
  const studio = new StickerStudioService();
  const now = Date.now();
  const creatorA = { userId: 'm-A', email: 'a@demo.com', role: 'MODEL' as const, isAgeVerified: true, kycStatus: 'APPROVED' as const, country: 'CO', issuedAt: now, expiresAt: now + 60_000 };
  const creatorB = { userId: 'm-B', email: 'b@demo.com', role: 'MODEL' as const, isAgeVerified: true, kycStatus: 'APPROVED' as const, country: 'CO', issuedAt: now, expiresAt: now + 60_000 };
  const viewer = { userId: 'v-1', email: 'v@demo.com', role: 'VIEWER' as const, isAgeVerified: true, kycStatus: 'NOT_SUBMITTED' as const, country: 'CO', issuedAt: now, expiresAt: now + 60_000 };

  // VIEWER no puede crear paquete
  assert.equal(studio.createPack(viewer, 'Hack Pack').status, 403);

  // Creadora A crea paquete y sticker exclusivo con audio válido
  const packRes = studio.createPack(creatorA, 'VIP Pack A');
  assert.equal(packRes.ok, true);
  const packId = packRes.pack!.id;

  const stkRes = studio.addSticker(creatorA, packId, {
    title: 'Saludo Dorado',
    glyph: '👑',
    frameColor: '#D4AF37',
    animated: true,
    allowViewerReuse: false,
    audio: {
      mimeType: 'audio/webm',
      sizeBytes: 32_000,
      durationMs: 900,
      label: 'Saludo VIP',
      url: '/media/sfx/saludo.webm',
    },
  });
  assert.equal(stkRes.ok, true);
  const stkId = stkRes.sticker!.id;

  // Creadora B NO puede duplicar ni eliminar el sticker de A
  assert.equal(studio.duplicateSticker(creatorB, packId, stkId).status, 403);
  assert.equal(studio.deleteSticker(creatorB, packId, stkId).status, 403);

  // Propietaria A sí puede enviar; VIEWER bloqueado sin permiso expreso
  assert.equal(studio.canSendSticker(creatorA, packId, stkId).allowed, true);
  assert.equal(studio.canSendSticker(viewer, packId, stkId).allowed, false);
  assert.equal(studio.canSendSticker(viewer, packId, stkId).status, 403);

  // Audio inválido rechazado
  assert.equal(validateStickerAudio({ mimeType: 'application/x-sh', sizeBytes: 100, durationMs: 500, url: '/a.sh' }).valid, false);
  assert.equal(validateStickerAudio({ mimeType: 'audio/mpeg', sizeBytes: MAX_STICKER_AUDIO_BYTES + 1, durationMs: 500, url: '/a.mp3' }).valid, false);
  assert.equal(validateStickerAudio({ mimeType: 'audio/mpeg', sizeBytes: 1000, durationMs: 9000, url: '/a.mp3' }).valid, false);
  assert.equal(validateStickerAudio({ mimeType: 'audio/mpeg', sizeBytes: 1000, durationMs: 1000, url: 'javascript:alert(1)' }).valid, false);

  // Anti-spam de sonido
  assert.equal(studio.canTriggerSound('u-sfx', 2000), true);
  assert.equal(studio.canTriggerSound('u-sfx', 2000), false);
  assert.ok(BUILTIN_SOUND_EFFECTS.length >= 3);
});

test('ChatClient renderiza GIF animado real y sticker con botón de sonido voluntario', () => {
  const engine = new ChatEngine();
  const controller = new ChatController(engine);
  const client = new ChatClient({
    roomId: 'room-mm-1',
    controller,
    session: {
      userId: 'u-mm', email: 'mm@demo.com', role: 'MODEL', isAgeVerified: true, kycStatus: 'APPROVED', country: 'CO', issuedAt: Date.now(), expiresAt: Date.now() + 60_000,
    },
  });
  (client as any).messages.push({
    id: 'm-gif-1',
    roomId: 'room-mm-1',
    senderId: 'u-mm',
    senderUsername: 'Valentina',
    senderRole: 'MODEL',
    type: 'GIF',
    content: '',
    createdAt: new Date().toISOString(),
    moderationStatus: 'ALLOWED',
    media: { kind: 'GIF', catalogId: 'gif-sal-01', mimeType: 'image/svg+xml', altText: 'Hola VIP' },
  });
  (client as any).messages.push({
    id: 'm-stk-1',
    roomId: 'room-mm-1',
    senderId: 'u-mm',
    senderUsername: 'Valentina',
    senderRole: 'MODEL',
    type: 'STICKER',
    content: '',
    createdAt: new Date().toISOString(),
    moderationStatus: 'ALLOWED',
    media: { kind: 'STICKER', catalogId: 'stk-1', mimeType: 'image/png', altText: '👑 VIP', soundUrl: '/media/sfx/saludo.webm', soundLabel: 'Saludo VIP' },
  });
  const html = client.renderChatLogHtml();
  assert.ok(html.includes('ll-gif-anim-wiggle'));
  assert.ok(html.includes('data-gif-id="gif-sal-01"'));
  assert.ok(html.includes('chat-sound-btn'));
  assert.ok(html.includes('data-sound-url="/media/sfx/saludo.webm"'));
});

test('HTML incluye editor de foto, Sticker Studio, tonos de piel, seguimiento persistente y banner cerrable', () => {
  const root = process.cwd();
  const showcase = readFileSync(join(root, 'platform_showcase.html'), 'utf8');
  const index = readFileSync(join(root, 'index.html'), 'utf8');
  assert.equal(showcase, index);

  assert.ok(showcase.includes('id="ll-photo-editor-modal"'));
  assert.ok(showcase.includes('id="ll-sticker-studio-modal"'));
  assert.ok(showcase.includes('dismissMobileBanner'));
  assert.ok(showcase.includes('toggleFollowCreatorPersistent'));
  assert.ok(showcase.includes('LL_SKIN_TONES'));
  assert.ok(showcase.includes("addEventListener('paste'"));
});
