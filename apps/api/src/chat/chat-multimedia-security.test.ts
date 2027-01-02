/**
 * apps/api/src/chat/chat-multimedia-security.test.ts
 * Pruebas de seguridad multimedia, tipos extendidos, XSS escaping en ChatClient,
 * animaciones con prefers-reduced-motion y UI de chat multimedia.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  APPROVED_GIF_CATALOG,
  APPROVED_STICKER_CATALOG,
  MAX_CHAT_IMAGE_BYTES,
  escapeHtmlStrict,
  isApprovedGifId,
  isApprovedStickerId,
  stripJpegExif,
  validateAndSanitizeChatImage,
} from './media-security.ts';
import { ChatEngine } from './chat-engine.ts';
import { ChatController } from './chat-controller.ts';
import { ChatClient } from '../../../web/src/features/chat/chat-client.ts';

test('Seguridad multimedia: magic bytes, bloqueo SVG/HTML, límite 5MB y eliminación EXIF JPEG', () => {
  // JPEG con segmento APP1 (EXIF) falso
  const soi = Buffer.from([0xff, 0xd8]);
  const app1Payload = Buffer.from('Exif\0\0GPS_SECRET_COORDS', 'utf8');
  const app1Len = Buffer.alloc(2);
  app1Len.writeUInt16BE(app1Payload.length + 2, 0);
  const app1 = Buffer.concat([Buffer.from([0xff, 0xe1]), app1Len, app1Payload]);
  const sos = Buffer.from([0xff, 0xda, 0x00, 0x02, 0x01, 0x02, 0xff, 0xd9]);
  const jpegWithExif = Buffer.concat([soi, app1, sos]);

  const strippedRes = stripJpegExif(jpegWithExif);
  assert.equal(strippedRes.stripped, true);
  assert.equal(strippedRes.buffer.includes(Buffer.from('GPS_SECRET_COORDS')), false);

  const validJpeg = validateAndSanitizeChatImage(jpegWithExif, 'image/jpeg');
  assert.equal(validJpeg.valid, true);
  assert.equal(validJpeg.exifStripped, true);
  assert.ok(validJpeg.sha256);

  // PNG válido mínimo (firma de 8 bytes)
  const validPng = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('IHDR')]);
  assert.equal(validateAndSanitizeChatImage(validPng, 'image/png').valid, true);

  // WebP válido (RIFF....WEBP)
  const validWebp = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP')]);
  assert.equal(validateAndSanitizeChatImage(validWebp, 'image/webp').valid, true);

  // Bloqueo SVG disfrazado de PNG
  const fakeSvg = Buffer.from('<svg onload="alert(1)"></svg>', 'utf8');
  assert.equal(validateAndSanitizeChatImage(fakeSvg, 'image/png').valid, false);
  assert.equal(validateAndSanitizeChatImage(fakeSvg, 'image/svg+xml').valid, false);

  // Bloqueo archivo > 5 MB
  const huge = Buffer.alloc(MAX_CHAT_IMAGE_BYTES + 1, 0xff);
  huge[0] = 0xff; huge[1] = 0xd8; huge[2] = 0xff;
  assert.equal(validateAndSanitizeChatImage(huge, 'image/jpeg').valid, false);

  // Catálogos autorizados de GIF y stickers
  assert.ok(APPROVED_GIF_CATALOG.length > 0);
  assert.equal(isApprovedGifId(APPROVED_GIF_CATALOG[0].id), true);
  assert.equal(isApprovedGifId('https://evil.example/xss.gif'), false);
  assert.ok(APPROVED_STICKER_CATALOG.length > 0);
  assert.equal(isApprovedStickerId(APPROVED_STICKER_CATALOG[0].id), true);
  assert.equal(isApprovedStickerId('evil-sticker'), false);
});

test('ChatClient escapa XSS en username/contenido y soporta tipos GIF/IMAGE/STICKER', async () => {
  const escaped = escapeHtmlStrict('<img src=x onerror="alert(1)">');
  assert.equal(escaped.includes('<img'), false);

  const engine = new ChatEngine();
  const controller = new ChatController(engine);
  const client = new ChatClient({
    roomId: 'room-xss-1',
    controller,
    session: {
      userId: 'u-xss',
      email: 'xss@synthetic.local',
      role: 'VIEWER',
      isAgeVerified: true,
      kycStatus: 'NOT_SUBMITTED',
      country: 'CO',
      issuedAt: Date.now(),
      expiresAt: Date.now() + 60_000,
    },
  });

  const sent = await client.sendMessage('<script>alert(1)</script>');
  assert.ok(sent);
  const html = client.renderChatLogHtml();
  assert.equal(html.includes('<script>alert(1)</script>'), false);
  assert.ok(html.includes('aria-live="polite"'));
});

test('HTML incluye animaciones con prefers-reduced-motion y chat multimedia completo', () => {
  const root = process.cwd();
  const showcase = readFileSync(join(root, 'platform_showcase.html'), 'utf8');
  const index = readFileSync(join(root, 'index.html'), 'utf8');
  assert.equal(showcase, index, 'index.html y platform_showcase.html deben coincidir');

  assert.ok(showcase.includes('llViewEnter'));
  assert.ok(showcase.includes('llMsgEnter'));
  assert.ok(showcase.includes('ll-skeleton'));
  assert.ok(showcase.includes('prefers-reduced-motion: reduce'));
  assert.ok(showcase.includes('id="ll-chat-multimedia-wrapper"'));
  assert.ok(showcase.includes('id="ll-chat-popover"'));
  assert.ok(showcase.includes('id="ll-gif-autoplay"'));
  assert.ok(showcase.includes('id="ll-chat-image-input"'));
  assert.ok(showcase.includes('id="ll-image-lightbox"'));
  assert.ok(showcase.includes('ll_recent_emojis'));
});
