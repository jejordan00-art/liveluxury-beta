/**
 * apps/api/src/chat/media-security.ts
 * Validación de seguridad multimedia en servidor para el chat de LiveLuxury:
 * - Verifica tipo MIME permitido (JPEG, PNG, WebP).
 * - Valida firma binaria (magic bytes) real, bloqueando SVG/HTML/scripts disfrazados.
 * - Impone límite de tamaño máximo (5 MB).
 * - Elimina metadatos sensibles EXIF/APP1/APP13 de imágenes JPEG.
 * - Valida catálogos autorizados de GIF y stickers (sin URLs arbitrarias ni XSS).
 */

import { createHash } from 'node:crypto';

export const MAX_CHAT_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const APPROVED_GIF_CATALOG: ReadonlyArray<{ id: string; title: string; keywords: string[]; previewLabel: string }> = Object.freeze([
  { id: 'gif-applause', title: 'Aplausos VIP', keywords: ['aplausos', 'clap', 'bravo'], previewLabel: '👏' },
  { id: 'gif-heart-spark', title: 'Corazón Brillante', keywords: ['amor', 'corazon', 'love', 'heart'], previewLabel: '💖' },
  { id: 'gif-party', title: 'Celebración Live', keywords: ['fiesta', 'party', 'meta', 'goal'], previewLabel: '🎉' },
  { id: 'gif-fire', title: 'Energía en Vivo', keywords: ['fuego', 'fire', 'top', 'lit'], previewLabel: '🔥' },
  { id: 'gif-crown', title: 'Corona Luxury', keywords: ['corona', 'crown', 'vip', 'reina'], previewLabel: '👑' },
  { id: 'gif-wave', title: 'Saludo Especial', keywords: ['hola', 'saludo', 'wave', 'hi'], previewLabel: '👋' },
]);

export const APPROVED_STICKER_CATALOG: ReadonlyArray<{ id: string; label: string; glyph: string }> = Object.freeze([
  { id: 'stk-vip-star', label: 'Estrella VIP', glyph: '⭐' },
  { id: 'stk-diamond', label: 'Diamante', glyph: '💎' },
  { id: 'stk-rose', label: 'Rosa Luxury', glyph: '🌹' },
  { id: 'stk-champagne', label: 'Brindis', glyph: '🥂' },
  { id: 'stk-sparkles', label: 'Destellos', glyph: '✨' },
  { id: 'stk-kiss', label: 'Beso VIP', glyph: '😘' },
]);

export function detectImageMimeFromBytes(buf: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 &&
    buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

/**
 * Elimina segmentos APP1 (EXIF/XMP) y APP13 (IPTC) de buffers JPEG sin perder la imagen.
 */
export function stripJpegExif(buf: Buffer): { buffer: Buffer; stripped: boolean } {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) {
    return { buffer: buf, stripped: false };
  }
  const chunks: Buffer[] = [buf.subarray(0, 2)];
  let offset = 2;
  let stripped = false;

  while (offset + 4 <= buf.length) {
    if (buf[offset] !== 0xff) break;
    const marker = buf[offset + 1];
    // Start of Scan (0xDA) or EOI (0xD9): copiar resto intacto
    if (marker === 0xda || marker === 0xd9) {
      chunks.push(buf.subarray(offset));
      offset = buf.length;
      break;
    }
    const segLength = buf.readUInt16BE(offset + 2);
    if (segLength < 2 || offset + 2 + segLength > buf.length) {
      chunks.push(buf.subarray(offset));
      offset = buf.length;
      break;
    }
    // APP1 (0xE1 = EXIF/XMP) y APP13 (0xED = IPTC) y COM (0xFE) se eliminan
    if (marker === 0xe1 || marker === 0xed || marker === 0xfe) {
      stripped = true;
    } else {
      chunks.push(buf.subarray(offset, offset + 2 + segLength));
    }
    offset += 2 + segLength;
  }

  return { buffer: Buffer.concat(chunks), stripped };
}

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
  mimeType?: 'image/jpeg' | 'image/png' | 'image/webp';
  sizeBytes?: number;
  sha256?: string;
  exifStripped?: boolean;
  sanitizedBuffer?: Buffer;
}

export function validateAndSanitizeChatImage(
  input: Buffer,
  declaredMime: string,
): ImageValidationResult {
  const mime = String(declaredMime || '').trim().toLowerCase();
  if (!ALLOWED_IMAGE_MIMES.has(mime)) {
    return { valid: false, error: 'Formato no permitido. Solo se aceptan JPG, PNG y WebP.' };
  }
  if (!input || input.length === 0) {
    return { valid: false, error: 'El archivo de imagen está vacío.' };
  }
  if (input.length > MAX_CHAT_IMAGE_BYTES) {
    return { valid: false, error: 'La imagen supera el límite máximo permitido de 5 MB.' };
  }

  const detected = detectImageMimeFromBytes(input);
  if (!detected || detected !== mime) {
    return { valid: false, error: 'La firma binaria del archivo no coincide con el formato declarado.' };
  }

  // Bloqueo adicional contra payloads SVG/HTML/JS embebidos
  const headText = input.subarray(0, Math.min(256, input.length)).toString('utf8').toLowerCase();
  if (headText.includes('<svg') || headText.includes('<script') || headText.includes('<html')) {
    return { valid: false, error: 'Contenido ejecutable o SVG bloqueado por seguridad.' };
  }

  let sanitized = input;
  let exifStripped = false;
  if (detected === 'image/jpeg') {
    const res = stripJpegExif(input);
    sanitized = res.buffer;
    exifStripped = res.stripped;
  }

  const sha256 = createHash('sha256').update(sanitized).digest('hex');
  return {
    valid: true,
    mimeType: detected,
    sizeBytes: sanitized.length,
    sha256,
    exifStripped,
    sanitizedBuffer: sanitized,
  };
}

export function isApprovedGifId(id: string): boolean {
  return APPROVED_GIF_CATALOG.some((g) => g.id === id);
}

export function isApprovedStickerId(id: string): boolean {
  return APPROVED_STICKER_CATALOG.some((s) => s.id === id);
}

export function escapeHtmlStrict(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
