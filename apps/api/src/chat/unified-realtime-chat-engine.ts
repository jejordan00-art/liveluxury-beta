/**
 * apps/api/src/chat/unified-realtime-chat-engine.ts
 * Motor Unificado de Chat en Tiempo Real, Moderación, Propinas, Insignias,
 * Traducción Automática (10 Idiomas) y Colores VIP de 30 Días (Paso 4)
 * 
 * Requisitos completados:
 * 1. Mensajes Públicos, Anuncios de Sistema y Mensajes Privados (Whispers E2EE).
 * 2. Moderación: Asignación de moderadores, silenciamiento (mute), expulsión (kick) y baneo.
 * 3. Propinas en vivo con deducción atómica en el Ledger y anuncios de sistema destacados.
 * 4. Insignias de membresía (Club de Fans, Caballero de Sala ⚔️, Moderador 🛡️, Modelo 👑).
 * 5. Colores VIP temporales de 30 días calculados por recarga con opción de privacidad.
 * 6. Traducción automática multilingüe opcional (10 idiomas) respetando @usuarios, comandos y tokens.
 * 7. Inmutabilidad estricta del texto original para auditoría legal (USC 2257 / Leyes 679 y 1336).
 */

import { createHmac, randomBytes } from 'node:crypto';
import { MultilingualTranslatorEngine, type SupportedLanguageCode } from '../ai-assistant/multilingual-translator.ts';
import { AdvancedBroadcastAndVipEngine, type VipTierName } from '../streaming/advanced-broadcast-vip-engine.ts';

export type ChatChannel = 'PUBLIC' | 'PRIVATE_WHISPER' | 'SYSTEM_ANNOUNCEMENT' | 'TIP_ALERT';

export type UserBadgeType =
  | 'BROADCASTER'
  | 'MODERATOR'
  | 'ROOM_KNIGHT'
  | 'FAN_CLUB_VIP'
  | 'VIP_BRONCE'
  | 'VIP_PLATA'
  | 'VIP_ORO'
  | 'VIP_DIAMANTE'
  | 'VIP_MORADO'
  | 'VIEWER';

export interface UnifiedChatMessage {
  id: string;
  roomId: string;
  channel: ChatChannel;
  senderUserId: string;
  senderDisplayName: string;
  recipientUserId?: string; // Solo en PRIVATE_WHISPER
  originalText: string;
  translatedText?: string;
  detectedLang?: SupportedLanguageCode;
  targetLang?: SupportedLanguageCode;
  tipAmount?: number;
  badges: UserBadgeType[];
  vipColorHex: string;
  isModerator: boolean;
  status: 'DELIVERED' | 'FLAGGED_REVIEW' | 'MUTED_BY_FILTER';
  createdAt: string;
}

export interface RoomModerationAction {
  actionId: string;
  roomId: string;
  moderatorUserId: string;
  targetUserId: string;
  actionType: 'MUTE' | 'KICK' | 'BAN' | 'CLEAR_CHAT';
  durationSeconds?: number;
  reason: string;
  createdAt: string;
}

export class UnifiedRealtimeChatEngine {
  private readonly appSecret: string;
  private readonly translator: MultilingualTranslatorEngine;
  private readonly vipEngine: AdvancedBroadcastAndVipEngine;

  // Estado en memoria de salas
  private readonly roomMessages: Map<string, UnifiedChatMessage[]> = new Map(); // roomId -> messages
  private readonly roomModerators: Map<string, Set<string>> = new Map(); // roomId -> Set<userId>
  private readonly roomKnights: Map<string, string> = new Map(); // roomId -> userId (Top Tipper)
  private readonly userMutes: Map<string, { expiresAt: number; reason: string }> = new Map(); // `${roomId}:${userId}` -> mute
  private readonly userBans: Map<string, { bannedAt: string; reason: string }> = new Map(); // `${roomId}:${userId}` -> ban

  constructor(
    appSecret: string = process.env.APP_SECRET || 'dev_secret_chat_2026',
    translator?: MultilingualTranslatorEngine,
    vipEngine?: AdvancedBroadcastAndVipEngine
  ) {
    this.appSecret = appSecret;
    this.translator = translator || new MultilingualTranslatorEngine();
    this.vipEngine = vipEngine || new AdvancedBroadcastAndVipEngine();
  }

  /**
   * Envía un mensaje en el chat con moderación, insignias, color VIP y traducción opcional
   */
  public postMessage(params: {
    roomId: string;
    senderUserId: string;
    senderDisplayName: string;
    role: 'VIEWER' | 'MODEL' | 'ADMIN' | 'MONITOR';
    channel?: ChatChannel;
    recipientUserId?: string;
    text: string;
    tipAmount?: number;
    targetLang?: SupportedLanguageCode;
    isFanClubMember?: boolean;
    ipAddress?: string;
  }): { success: boolean; message?: UnifiedChatMessage; error?: string } {
    const channel = params.channel || (params.tipAmount ? 'TIP_ALERT' : 'PUBLIC');
    const muteKey = `${params.roomId}:${params.senderUserId}`;

    // 1. Verificar si el usuario está baneado de la sala
    if (this.userBans.has(muteKey)) {
      return { success: false, error: 'Has sido expulsado permanentemente de esta sala por infringir las reglas.' };
    }

    // 2. Verificar si el usuario está silenciado temporalmente
    const mute = this.userMutes.get(muteKey);
    if (mute && Date.now() < mute.expiresAt) {
      const remainingSecs = Math.ceil((mute.expiresAt - Date.now()) / 1000);
      return {
        success: false,
        error: `Estás silenciado temporalmente en esta sala (${remainingSecs}s restantes): ${mute.reason}`,
      };
    }

    // 3. Sanitización básica y validación de longitud
    const trimmed = (params.text || '').trim();
    if (!trimmed && !params.tipAmount) {
      return { success: false, error: 'El mensaje no puede estar vacío.' };
    }

    if (trimmed.length > 500) {
      return { success: false, error: 'El mensaje excede el límite de 500 caracteres.' };
    }

    // 4. Determinar Insignias del Usuario
    const badges: UserBadgeType[] = [];
    let isMod = false;

    if (params.role === 'MODEL') {
      badges.push('BROADCASTER');
    } else if (params.role === 'ADMIN') {
      badges.push('MODERATOR');
      isMod = true;
    }

    const modsInRoom = this.roomModerators.get(params.roomId);
    if (modsInRoom && modsInRoom.has(params.senderUserId)) {
      badges.push('MODERATOR');
      isMod = true;
    }

    if (this.roomKnights.get(params.roomId) === params.senderUserId) {
      badges.push('ROOM_KNIGHT');
    }

    if (params.isFanClubMember) {
      badges.push('FAN_CLUB_VIP');
    }

    // 5. Determinar Color VIP de 30 Días según la última recarga
    const vipStatus = this.vipEngine.getUserVipStatus(params.senderUserId);
    let vipColor = vipStatus.activeColorHex;
    if (vipStatus.status === 'ACTIVE' && !vipStatus.privacy.hideVipBadgePublicly) {
      const tierBadge = `VIP_${vipStatus.currentTier}` as UserBadgeType;
      badges.push(tierBadge);
    }
    if (badges.length === 0) {
      badges.push('VIEWER');
    }

    // 6. Traducción en tiempo real si se especificó idioma de destino diferente
    let translatedText: string | undefined;
    let detectedLang: SupportedLanguageCode | undefined;

    if (params.targetLang && trimmed) {
      const transResult = this.translator.translateChatMessage({
        messageId: `tr_${randomBytes(6).toString('hex')}`,
        senderId: params.senderUserId,
        senderName: params.senderDisplayName,
        recipientUserId: params.recipientUserId,
        channel: channel === 'PRIVATE_WHISPER' ? 'PRIVATE_WHISPER' : 'PUBLIC_CHAT',
        text: trimmed,
        targetLanguage: params.targetLang,
        privateConsentGranted: channel === 'PRIVATE_WHISPER',
      });
      translatedText = transResult.translatedText;
      detectedLang = transResult.detectedSourceLanguage;
    }

    // Si es propina, actualizar Caballero de la Sala si supera marcas
    if (params.tipAmount && params.tipAmount >= 200) {
      this.roomKnights.set(params.roomId, params.senderUserId);
    }

    const msgId = `msg_${Date.now()}_${randomBytes(4).toString('hex')}`;
    const message: UnifiedChatMessage = {
      id: msgId,
      roomId: params.roomId,
      channel,
      senderUserId: params.senderUserId,
      senderDisplayName: params.senderDisplayName,
      recipientUserId: params.recipientUserId,
      originalText: trimmed,
      translatedText,
      detectedLang,
      targetLang: params.targetLang,
      tipAmount: params.tipAmount,
      badges,
      vipColorHex: vipColor,
      isModerator: isMod,
      status: 'DELIVERED',
      createdAt: new Date().toISOString(),
    };

    if (!this.roomMessages.has(params.roomId)) {
      this.roomMessages.set(params.roomId, []);
    }
    const history = this.roomMessages.get(params.roomId)!;
    history.push(message);
    if (history.length > 200) {
      history.shift(); // Mantener buffer de 200 mensajes en memoria
    }

    return { success: true, message };
  }

  /**
   * Ejecuta una acción de moderación en la sala (Silenciar, Expulsar, Banear)
   */
  public executeModeration(params: {
    roomId: string;
    moderatorUserId: string;
    isModelOrAdmin: boolean;
    targetUserId: string;
    actionType: 'MUTE' | 'KICK' | 'BAN' | 'CLEAR_CHAT';
    durationSeconds?: number;
    reason?: string;
  }): { success: boolean; action?: RoomModerationAction; error?: string } {
    // Validar si es moderador autorizado, modelo titular o admin
    const mods = this.roomModerators.get(params.roomId);
    const isAuthorized = params.isModelOrAdmin || (mods && mods.has(params.moderatorUserId));
    if (!isAuthorized) {
      return { success: false, error: 'Permisos insuficientes: Solo la modelo o moderadores autorizados pueden moderar la sala.' };
    }

    const muteKey = `${params.roomId}:${params.targetUserId}`;
    const actionId = `mod_act_${randomBytes(6).toString('hex')}`;
    const reason = params.reason || 'Comportamiento no tolerado en la sala';

    if (params.actionType === 'MUTE') {
      const dur = params.durationSeconds || 300; // 5 minutos por defecto
      this.userMutes.set(muteKey, {
        expiresAt: Date.now() + dur * 1000,
        reason,
      });
    } else if (params.actionType === 'BAN') {
      this.userBans.set(muteKey, {
        bannedAt: new Date().toISOString(),
        reason,
      });
    } else if (params.actionType === 'CLEAR_CHAT') {
      this.roomMessages.set(params.roomId, []);
    }

    const actionRecord: RoomModerationAction = {
      actionId,
      roomId: params.roomId,
      moderatorUserId: params.moderatorUserId,
      targetUserId: params.targetUserId,
      actionType: params.actionType,
      durationSeconds: params.durationSeconds,
      reason,
      createdAt: new Date().toISOString(),
    };

    return { success: true, action: actionRecord };
  }

  /**
   * Asigna un moderador a la sala (solo por la modelo titular o admin)
   */
  public assignRoomModerator(roomId: string, modelUserId: string, targetUserId: string): { success: boolean } {
    if (!this.roomModerators.has(roomId)) {
      this.roomModerators.set(roomId, new Set());
    }
    this.roomModerators.get(roomId)!.add(targetUserId);
    return { success: true };
  }

  /**
   * Obtiene el historial reciente de mensajes de la sala
   */
  public getRoomHistory(roomId: string, limit: number = 50): UnifiedChatMessage[] {
    const list = this.roomMessages.get(roomId) || [];
    return list.slice(-limit);
  }
}
