/**
 * apps/api/src/chat/sticker-studio-service.ts
 * Backend de LiveLuxury Sticker Studio con aislamiento estricto por creadora y soporte de audio voluntario.
 * - Cada creadora posee paquetes y stickers independientes (estáticos, animados o con sonido).
 * - Solo la propietaria (o ADMIN/SUPER_ADMIN) puede editar, duplicar, eliminar o enviar sus stickers exclusivos.
 * - Los espectadores no pueden reutilizar stickers exclusivos salvo allowViewerReuse === true.
 * - Validación de audio (MIME, máximo 512 KB, máximo 5 segundos) y cooldown anti-spam.
 */

import { isAdminRole, normalizeUserRole, type AuthSessionPayload } from '../auth/types.ts';

export const ALLOWED_STICKER_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
]);
export const MAX_STICKER_AUDIO_BYTES = 512 * 1024; // 512 KB
export const MAX_STICKER_AUDIO_DURATION_MS = 5000; // 5 segundos

export interface StickerAudioAsset {
  mimeType: string;
  sizeBytes: number;
  durationMs: number;
  label: string;
  url: string;
}

export interface CustomSticker {
  id: string;
  packId: string;
  ownerCreatorId: string;
  title: string;
  glyph: string;
  frameColor: string;
  overlayText?: string;
  animated: boolean;
  allowViewerReuse: boolean;
  audio?: StickerAudioAsset;
  createdAt: string;
  updatedAt: string;
}

export interface StickerPack {
  id: string;
  ownerCreatorId: string;
  name: string;
  stickers: CustomSticker[];
  createdAt: string;
}

export const BUILTIN_SOUND_EFFECTS: ReadonlyArray<{ id: string; label: string; category: 'saludo' | 'agradecimiento' | 'celebracion'; durationMs: number }> = Object.freeze([
  { id: 'sfx-saludo', label: 'Saludo VIP', category: 'saludo', durationMs: 900 },
  { id: 'sfx-gracias', label: 'Agradecimiento Dorado', category: 'agradecimiento', durationMs: 1100 },
  { id: 'sfx-celebracion', label: 'Celebración Meta', category: 'celebracion', durationMs: 1600 },
]);

export function validateStickerAudio(input: { mimeType: string; sizeBytes: number; durationMs: number; url: string }): { valid: boolean; error?: string } {
  if (!ALLOWED_STICKER_AUDIO_MIMES.has(String(input.mimeType || '').toLowerCase())) {
    return { valid: false, error: 'Formato de audio no permitido. Usa WebM, MP3, WAV u OGG.' };
  }
  if (!Number.isFinite(input.sizeBytes) || input.sizeBytes <= 0 || input.sizeBytes > MAX_STICKER_AUDIO_BYTES) {
    return { valid: false, error: 'El audio debe pesar entre 1 byte y 512 KB.' };
  }
  if (!Number.isFinite(input.durationMs) || input.durationMs <= 0 || input.durationMs > MAX_STICKER_AUDIO_DURATION_MS) {
    return { valid: false, error: 'La duración del audio no puede superar 5 segundos.' };
  }
  const safeUrl = String(input.url || '').trim();
  if (!safeUrl.startsWith('/') && !safeUrl.startsWith('https://')) {
    return { valid: false, error: 'URL de audio inválida o insegura.' };
  }
  return { valid: true };
}

export class StickerStudioService {
  private packs = new Map<string, StickerPack>();
  private lastSoundPlayAt = new Map<string, number>();

  private canManagePack(session: AuthSessionPayload | undefined, ownerCreatorId: string): boolean {
    if (!session || !session.isAgeVerified) return false;
    if (isAdminRole(session.role)) return true;
    const role = normalizeUserRole(session.role);
    return role === 'MODEL' && session.userId === ownerCreatorId;
  }

  public createPack(session: AuthSessionPayload | undefined, name: string): { ok: boolean; pack?: StickerPack; status: number; error?: string } {
    if (!session || !session.isAgeVerified) return { ok: false, status: 401, error: 'Sesión verificada requerida.' };
    const role = normalizeUserRole(session.role);
    if (role !== 'MODEL' && !isAdminRole(session.role)) {
      return { ok: false, status: 403, error: 'Exclusivo para creadoras autorizadas.' };
    }
    const cleanName = String(name || '').trim().slice(0, 48);
    if (!cleanName) return { ok: false, status: 400, error: 'El nombre del paquete es obligatorio.' };

    const pack: StickerPack = {
      id: `pack-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      ownerCreatorId: session.userId,
      name: cleanName,
      stickers: [],
      createdAt: new Date().toISOString(),
    };
    this.packs.set(pack.id, pack);
    return { ok: true, status: 201, pack };
  }

  public addSticker(
    session: AuthSessionPayload | undefined,
    packId: string,
    input: {
      title: string;
      glyph: string;
      frameColor?: string;
      overlayText?: string;
      animated?: boolean;
      allowViewerReuse?: boolean;
      audio?: StickerAudioAsset;
    },
  ): { ok: boolean; sticker?: CustomSticker; status: number; error?: string } {
    const pack = this.packs.get(packId);
    if (!pack) return { ok: false, status: 404, error: 'Paquete no encontrado.' };
    if (!this.canManagePack(session, pack.ownerCreatorId)) {
      return { ok: false, status: 403, error: 'No tienes permiso para modificar los stickers de otra creadora.' };
    }
    if (input.audio) {
      const audioCheck = validateStickerAudio(input.audio);
      if (!audioCheck.valid) return { ok: false, status: 400, error: audioCheck.error };
    }
    const now = new Date().toISOString();
    const sticker: CustomSticker = {
      id: `stk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      packId,
      ownerCreatorId: pack.ownerCreatorId,
      title: String(input.title || 'Sticker VIP').trim().slice(0, 40),
      glyph: String(input.glyph || '⭐').slice(0, 8),
      frameColor: /^#[0-9a-fA-F]{6}$/.test(String(input.frameColor || '')) ? String(input.frameColor) : '#8B5CF6',
      overlayText: input.overlayText ? String(input.overlayText).trim().slice(0, 24) : undefined,
      animated: Boolean(input.animated),
      allowViewerReuse: Boolean(input.allowViewerReuse),
      audio: input.audio,
      createdAt: now,
      updatedAt: now,
    };
    pack.stickers.push(sticker);
    return { ok: true, status: 201, sticker };
  }

  public duplicateSticker(session: AuthSessionPayload | undefined, packId: string, stickerId: string): { ok: boolean; sticker?: CustomSticker; status: number; error?: string } {
    const pack = this.packs.get(packId);
    if (!pack) return { ok: false, status: 404, error: 'Paquete no encontrado.' };
    if (!this.canManagePack(session, pack.ownerCreatorId)) {
      return { ok: false, status: 403, error: 'No puedes duplicar stickers de otra creadora.' };
    }
    const orig = pack.stickers.find((s) => s.id === stickerId);
    if (!orig) return { ok: false, status: 404, error: 'Sticker no encontrado.' };
    return this.addSticker(session, packId, {
      title: `${orig.title} (copia)`.slice(0, 40),
      glyph: orig.glyph,
      frameColor: orig.frameColor,
      overlayText: orig.overlayText,
      animated: orig.animated,
      allowViewerReuse: orig.allowViewerReuse,
      audio: orig.audio,
    });
  }

  public deleteSticker(session: AuthSessionPayload | undefined, packId: string, stickerId: string): { ok: boolean; status: number; error?: string } {
    const pack = this.packs.get(packId);
    if (!pack) return { ok: false, status: 404, error: 'Paquete no encontrado.' };
    if (!this.canManagePack(session, pack.ownerCreatorId)) {
      return { ok: false, status: 403, error: 'No puedes eliminar stickers de otra creadora.' };
    }
    const idx = pack.stickers.findIndex((s) => s.id === stickerId);
    if (idx === -1) return { ok: false, status: 404, error: 'Sticker no encontrado.' };
    pack.stickers.splice(idx, 1);
    return { ok: true, status: 200 };
  }

  /**
   * Valida si un usuario puede enviar/reutilizar un sticker exclusivo de una creadora.
   */
  public canSendSticker(session: AuthSessionPayload | undefined, packId: string, stickerId: string): { allowed: boolean; status: number; error?: string } {
    if (!session || !session.isAgeVerified) return { allowed: false, status: 401, error: 'Sesión verificada requerida.' };
    const pack = this.packs.get(packId);
    if (!pack) return { allowed: false, status: 404, error: 'Paquete no encontrado.' };
    const sticker = pack.stickers.find((s) => s.id === stickerId);
    if (!sticker) return { allowed: false, status: 404, error: 'Sticker no encontrado.' };
    if (isAdminRole(session.role) || session.userId === sticker.ownerCreatorId) {
      return { allowed: true, status: 200 };
    }
    if (sticker.allowViewerReuse) {
      return { allowed: true, status: 200 };
    }
    return { allowed: false, status: 403, error: 'Este sticker es exclusivo de la creadora y no permite reutilización.' };
  }

  /**
   * Cooldown anti-spam para reproducción voluntaria de sonidos de stickers.
   */
  public canTriggerSound(userId: string, cooldownMs = 2000): boolean {
    const now = Date.now();
    const prev = this.lastSoundPlayAt.get(userId) ?? 0;
    if (now - prev < cooldownMs) return false;
    this.lastSoundPlayAt.set(userId, now);
    return true;
  }
}
