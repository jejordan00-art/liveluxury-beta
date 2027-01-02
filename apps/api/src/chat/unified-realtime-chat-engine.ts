/**
 * apps/api/src/chat/unified-realtime-chat-engine.ts
 * Motor Unificado de Chat en Tiempo Real con AISLAMIENTO ESTRICTO DE CANALES:
 * - Historial público (`roomPublicMessages`) completamente separado de mensajes privados (`roomPrivateWhispers`).
 * - Prevención estricta de IDOR: solo remitente y destinatario pueden leer una conversación privada.
 * - Consentimiento explícito requerido antes de traducir mensajes privados.
 * - Preferencias por cuenta, participantes con ordenamiento seguro y contadores reales de no leídos.
 */

import { randomBytes } from 'node:crypto';
import { MultilingualTranslatorEngine, type SupportedLanguageCode } from '../ai-assistant/multilingual-translator.ts';
import { AdvancedBroadcastAndVipEngine } from '../streaming/advanced-broadcast-vip-engine.ts';

export type ChatChannel = 'PUBLIC' | 'PRIVATE_WHISPER' | 'SYSTEM_ANNOUNCEMENT' | 'TIP_ALERT';

export const ALLOWED_CHAT_CHANNELS: ReadonlySet<ChatChannel> = new Set([
  'PUBLIC',
  'PRIVATE_WHISPER',
  'SYSTEM_ANNOUNCEMENT',
  'TIP_ALERT',
]);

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
  recipientUserId?: string;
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

export type ParticipantSortMode = 'alpha_asc' | 'alpha_desc' | 'activity' | 'role' | 'tips';

export interface RoomParticipant {
  userId: string;
  displayName: string;
  role: 'VIEWER' | 'MODEL' | 'MODERATOR' | 'ADMIN' | 'SUPER_ADMIN' | 'MONITOR';
  online: boolean;
  lastActivityAt: string;
  confirmedTipsToRoom?: number;
}

export interface UserChatPreferences {
  fontFamily: 'system' | 'sans' | 'mono';
  fontSizePx: number;
  messageSpacing: 'compact' | 'normal' | 'relaxed';
  showAvatars: boolean;
  showTimestamps: boolean;
  soundEnabled: boolean;
  gifAutoplay: boolean;
  autoTranslate: boolean;
  notificationsEnabled: boolean;
  defaultUserSort: ParticipantSortMode;
  compactMode: boolean;
}

export const DEFAULT_CHAT_PREFERENCES: Readonly<UserChatPreferences> = Object.freeze({
  fontFamily: 'system',
  fontSizePx: 13,
  messageSpacing: 'normal',
  showAvatars: true,
  showTimestamps: true,
  soundEnabled: true,
  gifAutoplay: true,
  autoTranslate: false,
  notificationsEnabled: true,
  defaultUserSort: 'activity',
  compactMode: false,
});

function privatePairKey(roomId: string, userA: string, userB: string): string {
  const [first, second] = [userA, userB].sort();
  return `${roomId}::${first}::${second}`;
}

export class UnifiedRealtimeChatEngine {
  private readonly appSecret: string;
  private readonly translator: MultilingualTranslatorEngine;
  private readonly vipEngine: AdvancedBroadcastAndVipEngine;

  // Aislamiento estricto: canales públicos y privados en almacenes separados
  private readonly roomPublicMessages: Map<string, UnifiedChatMessage[]> = new Map();
  private readonly roomPrivateWhispers: Map<string, UnifiedChatMessage[]> = new Map();
  private readonly privateUnreadCounts: Map<string, number> = new Map(); // `${roomId}::${recipientId}::${senderId}` -> count
  private readonly pinnedPublicMessages: Map<string, UnifiedChatMessage[]> = new Map();

  private readonly roomModerators: Map<string, Set<string>> = new Map();
  private readonly roomFanClubMembers: Map<string, Set<string>> = new Map();
  private readonly roomKnights: Map<string, string> = new Map();
  private readonly roomParticipants: Map<string, Map<string, RoomParticipant>> = new Map();
  private readonly userMutes: Map<string, { expiresAt: number; reason: string }> = new Map();
  private readonly userBans: Map<string, { bannedAt: string; reason: string }> = new Map();
  private readonly userPreferences: Map<string, UserChatPreferences> = new Map();

  constructor(
    appSecret: string = process.env.APP_SECRET || 'dev_secret_chat_2026',
    translator?: MultilingualTranslatorEngine,
    vipEngine?: AdvancedBroadcastAndVipEngine,
  ) {
    this.appSecret = appSecret;
    this.translator = translator || new MultilingualTranslatorEngine();
    this.vipEngine = vipEngine || new AdvancedBroadcastAndVipEngine();
  }

  public registerVerifiedFanClubMember(roomId: string, userId: string): void {
    if (!this.roomFanClubMembers.has(roomId)) {
      this.roomFanClubMembers.set(roomId, new Set());
    }
    this.roomFanClubMembers.get(roomId)!.add(userId);
  }

  public postMessage(params: {
    roomId: string;
    senderUserId: string;
    senderDisplayName: string;
    role: 'VIEWER' | 'MODEL' | 'ADMIN' | 'SUPER_ADMIN' | 'MODERATOR' | 'MONITOR';
    channel?: ChatChannel;
    recipientUserId?: string;
    text: string;
    tipAmount?: number;
    tipVerifiedByLedger?: boolean;
    verifiedLedgerTxId?: string;
    isAgeVerified?: boolean;
    targetLang?: SupportedLanguageCode;
    privateConsentGranted?: boolean;
    isFanClubMember?: boolean;
    ipAddress?: string;
  }): { success: boolean; message?: UnifiedChatMessage; error?: string } {
    // 1. Validación fail-closed de mayoría de edad cuando se provee explícitamente
    if (params.isAgeVerified !== undefined && params.isAgeVerified !== true) {
      return { success: false, error: 'Verificación explícita de mayoría de edad (+18) requerida.' };
    }

    // 2. Validación estricta de canal en tiempo de ejecución
    const rawChannel = params.channel ?? (params.tipAmount && params.tipVerifiedByLedger === true ? 'TIP_ALERT' : 'PUBLIC');
    if (!ALLOWED_CHAT_CHANNELS.has(rawChannel as ChatChannel)) {
      return { success: false, error: `Canal de chat inválido o no permitido: ${String(rawChannel)}` };
    }
    const channel: ChatChannel = rawChannel as ChatChannel;
    const muteKey = `${params.roomId}:${params.senderUserId}`;

    // 3. No permitir propinas/aportes confirmados sin transacción verificada por el Ledger
    const verifiedTipAmount =
      params.tipVerifiedByLedger === true &&
      typeof params.tipAmount === 'number' &&
      Number.isFinite(params.tipAmount) &&
      params.tipAmount > 0
        ? Math.floor(params.tipAmount)
        : undefined;
    if (channel === 'TIP_ALERT' && !verifiedTipAmount) {
      return { success: false, error: 'TIP_ALERT requiere una transacción verificada del Ledger.' };
    }

    if (this.userBans.has(muteKey)) {
      return { success: false, error: 'Has sido expulsado permanentemente de esta sala por infringir las reglas.' };
    }

    const mute = this.userMutes.get(muteKey);
    if (mute && Date.now() < mute.expiresAt) {
      const remainingSecs = Math.ceil((mute.expiresAt - Date.now()) / 1000);
      return {
        success: false,
        error: `Estás silenciado temporalmente en esta sala (${remainingSecs}s restantes): ${mute.reason}`,
      };
    }

    if (channel === 'PRIVATE_WHISPER') {
      if (!params.recipientUserId || !params.recipientUserId.trim()) {
        return { success: false, error: 'Los mensajes privados requieren un destinatario válido.' };
      }
      if (params.recipientUserId === params.senderUserId) {
        return { success: false, error: 'No puedes enviarte un mensaje privado a ti mismo.' };
      }
    }

    const trimmed = (params.text || '').trim();
    if (!trimmed && !params.tipAmount) {
      return { success: false, error: 'El mensaje no puede estar vacío.' };
    }
    if (trimmed.length > 500) {
      return { success: false, error: 'El mensaje excede el límite de 500 caracteres.' };
    }

    // Insignias del usuario
    const badges: UserBadgeType[] = [];
    let isMod = false;
    if (params.role === 'MODEL') {
      badges.push('BROADCASTER');
    } else if (params.role === 'ADMIN' || params.role === 'SUPER_ADMIN' || params.role === 'MODERATOR') {
      badges.push('MODERATOR');
      isMod = true;
    }

    const modsInRoom = this.roomModerators.get(params.roomId);
    if (modsInRoom && modsInRoom.has(params.senderUserId)) {
      if (!badges.includes('MODERATOR')) badges.push('MODERATOR');
      isMod = true;
    }

    if (this.roomKnights.get(params.roomId) === params.senderUserId) {
      badges.push('ROOM_KNIGHT');
    }
    // Solo otorgar insignia FAN_CLUB_VIP desde membresía verificada por backend (nunca desde body del cliente)
    const verifiedFanMembers = this.roomFanClubMembers.get(params.roomId);
    if (verifiedFanMembers && verifiedFanMembers.has(params.senderUserId)) {
      badges.push('FAN_CLUB_VIP');
    }

    const vipStatus = this.vipEngine.getUserVipStatus(params.senderUserId);
    const vipColor = vipStatus.activeColorHex;
    if (vipStatus.status === 'ACTIVE' && !vipStatus.privacy.hideVipBadgePublicly) {
      badges.push(`VIP_${vipStatus.currentTier}` as UserBadgeType);
    }
    if (badges.length === 0) {
      badges.push('VIEWER');
    }

    // Traducción: en mensajes privados EXIGE consentimiento explícito
    let translatedText: string | undefined;
    let detectedLang: SupportedLanguageCode | undefined;
    const allowTranslate =
      Boolean(params.targetLang && trimmed) &&
      (channel !== 'PRIVATE_WHISPER' || params.privateConsentGranted === true);

    if (allowTranslate && params.targetLang) {
      const transResult = this.translator.translateChatMessage({
        messageId: `tr_${randomBytes(6).toString('hex')}`,
        senderId: params.senderUserId,
        senderName: params.senderDisplayName,
        recipientUserId: params.recipientUserId,
        channel: channel === 'PRIVATE_WHISPER' ? 'PRIVATE_WHISPER' : 'PUBLIC_CHAT',
        text: trimmed,
        targetLanguage: params.targetLang,
        privateConsentGranted: channel === 'PRIVATE_WHISPER' && params.privateConsentGranted === true,
      });
      translatedText = transResult.translatedText;
      detectedLang = transResult.detectedSourceLanguage;
    }

    if (verifiedTipAmount && verifiedTipAmount >= 200) {
      this.roomKnights.set(params.roomId, params.senderUserId);
    }

    const nowIso = new Date().toISOString();
    const message: UnifiedChatMessage = {
      id: `msg_${Date.now()}_${randomBytes(4).toString('hex')}`,
      roomId: params.roomId,
      channel,
      senderUserId: params.senderUserId,
      senderDisplayName: params.senderDisplayName,
      recipientUserId: channel === 'PRIVATE_WHISPER' ? params.recipientUserId : undefined,
      originalText: trimmed,
      translatedText,
      detectedLang,
      targetLang: allowTranslate ? params.targetLang : undefined,
      tipAmount: verifiedTipAmount,
      badges,
      vipColorHex: vipColor,
      isModerator: isMod,
      status: 'DELIVERED',
      createdAt: nowIso,
    };

    // Registrar actividad del participante (aportes SOLO si fueron verificados por Ledger)
    if (!this.roomParticipants.has(params.roomId)) {
      this.roomParticipants.set(params.roomId, new Map());
    }
    const pMap = this.roomParticipants.get(params.roomId)!;
    const prevP = pMap.get(params.senderUserId);
    pMap.set(params.senderUserId, {
      userId: params.senderUserId,
      displayName: params.senderDisplayName,
      role: params.role,
      online: true,
      lastActivityAt: nowIso,
      confirmedTipsToRoom: (prevP?.confirmedTipsToRoom || 0) + (verifiedTipAmount || 0),
    });

    // ALMACENAMIENTO ESTRICTAMENTE AISLADO
    if (channel === 'PRIVATE_WHISPER' && params.recipientUserId) {
      const pairKey = privatePairKey(params.roomId, params.senderUserId, params.recipientUserId);
      if (!this.roomPrivateWhispers.has(pairKey)) {
        this.roomPrivateWhispers.set(pairKey, []);
      }
      const privateHistory = this.roomPrivateWhispers.get(pairKey)!;
      privateHistory.push(message);
      if (privateHistory.length > 200) privateHistory.shift();

      const unreadKey = `${params.roomId}::${params.recipientUserId}::${params.senderUserId}`;
      this.privateUnreadCounts.set(unreadKey, (this.privateUnreadCounts.get(unreadKey) || 0) + 1);
    } else {
      if (!this.roomPublicMessages.has(params.roomId)) {
        this.roomPublicMessages.set(params.roomId, []);
      }
      const pubHistory = this.roomPublicMessages.get(params.roomId)!;
      pubHistory.push(message);
      if (pubHistory.length > 200) pubHistory.shift();
    }

    return { success: true, message };
  }

  public executeModeration(params: {
    roomId: string;
    moderatorUserId: string;
    isModelOrAdmin: boolean;
    targetUserId: string;
    actionType: 'MUTE' | 'KICK' | 'BAN' | 'CLEAR_CHAT';
    durationSeconds?: number;
    reason?: string;
  }): { success: boolean; action?: RoomModerationAction; error?: string } {
    const mods = this.roomModerators.get(params.roomId);
    const isAuthorized = params.isModelOrAdmin || Boolean(mods && mods.has(params.moderatorUserId));
    if (!isAuthorized) {
      return { success: false, error: 'Permisos insuficientes: Solo la modelo o moderadores autorizados pueden moderar la sala.' };
    }

    const muteKey = `${params.roomId}:${params.targetUserId}`;
    const actionId = `mod_act_${randomBytes(6).toString('hex')}`;
    const reason = params.reason || 'Comportamiento no tolerado en la sala';

    if (params.actionType === 'MUTE') {
      const dur = params.durationSeconds || 300;
      this.userMutes.set(muteKey, { expiresAt: Date.now() + dur * 1000, reason });
    } else if (params.actionType === 'BAN') {
      this.userBans.set(muteKey, { bannedAt: new Date().toISOString(), reason });
    } else if (params.actionType === 'CLEAR_CHAT') {
      // Solo limpia mensajes PÚBLICOS; nunca destruye mensajes privados/evidencia
      this.roomPublicMessages.set(params.roomId, []);
    }

    return {
      success: true,
      action: {
        actionId,
        roomId: params.roomId,
        moderatorUserId: params.moderatorUserId,
        targetUserId: params.targetUserId,
        actionType: params.actionType,
        durationSeconds: params.durationSeconds,
        reason,
        createdAt: new Date().toISOString(),
      },
    };
  }

  public assignRoomModerator(roomId: string, _modelUserId: string, targetUserId: string): { success: boolean } {
    if (!this.roomModerators.has(roomId)) {
      this.roomModerators.set(roomId, new Set());
    }
    this.roomModerators.get(roomId)!.add(targetUserId);
    return { success: true };
  }

  /**
   * Devuelve EXCLUSIVAMENTE mensajes públicos/sistema/propinas de la sala.
   * Nunca expone mensajes PRIVATE_WHISPER.
   */
  public getRoomHistory(roomId: string, limit = 50): UnifiedChatMessage[] {
    const list = this.roomPublicMessages.get(roomId) || [];
    return list.filter((m) => m.channel !== 'PRIVATE_WHISPER').slice(-limit);
  }

  /**
   * Recupera una conversación privada verificando estrictamente que el solicitante
   * sea el remitente o el destinatario (protección anti-IDOR).
   */
  public getPrivateConversation(
    roomId: string,
    userAId: string,
    userBId: string,
    requesterUserId: string,
    limit = 50,
  ): { authorized: boolean; messages: UnifiedChatMessage[]; error?: string } {
    if (!requesterUserId || (requesterUserId !== userAId && requesterUserId !== userBId)) {
      return {
        authorized: false,
        messages: [],
        error: 'Acceso denegado: no puedes consultar conversaciones privadas de terceros.',
      };
    }
    const pairKey = privatePairKey(roomId, userAId, userBId);
    const history = this.roomPrivateWhispers.get(pairKey) || [];
    return { authorized: true, messages: history.slice(-limit) };
  }

  public markPrivateThreadRead(roomId: string, readerUserId: string, peerUserId: string): void {
    const unreadKey = `${roomId}::${readerUserId}::${peerUserId}`;
    this.privateUnreadCounts.delete(unreadKey);
  }

  public getUnreadPrivateCount(roomId: string, readerUserId: string, peerUserId?: string): number {
    if (peerUserId) {
      return this.privateUnreadCounts.get(`${roomId}::${readerUserId}::${peerUserId}`) || 0;
    }
    let total = 0;
    const prefix = `${roomId}::${readerUserId}::`;
    for (const [k, count] of this.privateUnreadCounts.entries()) {
      if (k.startsWith(prefix)) total += count;
    }
    return total;
  }

  public pinPublicMessage(roomId: string, message: UnifiedChatMessage): void {
    if (message.channel === 'PRIVATE_WHISPER') return;
    if (!this.pinnedPublicMessages.has(roomId)) {
      this.pinnedPublicMessages.set(roomId, []);
    }
    const list = this.pinnedPublicMessages.get(roomId)!;
    if (!list.some((m) => m.id === message.id)) {
      list.unshift(message);
      if (list.length > 3) list.pop();
    }
  }

  public getPinnedPublicMessages(roomId: string): UnifiedChatMessage[] {
    return [...(this.pinnedPublicMessages.get(roomId) || [])];
  }

  /**
   * Lista participantes autorizados de la sala. Nunca expone saldos privados de tokens.
   * Los aportes confirmados solo se devuelven/ordenan si `canSeeTips === true`.
   */
  public getRoomParticipants(
    roomId: string,
    options?: { sortBy?: ParticipantSortMode; search?: string; canSeeTips?: boolean },
  ): RoomParticipant[] {
    const pMap = this.roomParticipants.get(roomId);
    if (!pMap) return [];
    const q = (options?.search || '').trim().toLowerCase();
    const canSeeTips = Boolean(options?.canSeeTips);
    const sortBy: ParticipantSortMode = options?.sortBy || 'activity';

    const roleRank: Record<RoomParticipant['role'], number> = {
      MODEL: 1,
      SUPER_ADMIN: 2,
      ADMIN: 3,
      MODERATOR: 4,
      MONITOR: 5,
      VIEWER: 6,
    };

    const list = Array.from(pMap.values())
      .filter((p) => !q || p.displayName.toLowerCase().includes(q))
      .map((p) => ({
        ...p,
        confirmedTipsToRoom: canSeeTips ? (p.confirmedTipsToRoom || 0) : undefined,
      }));

    list.sort((a, b) => {
      if (sortBy === 'alpha_asc') return a.displayName.localeCompare(b.displayName);
      if (sortBy === 'alpha_desc') return b.displayName.localeCompare(a.displayName);
      if (sortBy === 'role') return (roleRank[a.role] || 99) - (roleRank[b.role] || 99);
      if (sortBy === 'tips' && canSeeTips) return (b.confirmedTipsToRoom || 0) - (a.confirmedTipsToRoom || 0);
      return b.lastActivityAt.localeCompare(a.lastActivityAt);
    });

    return list;
  }

  public saveChatPreferences(userId: string, patch: Partial<UserChatPreferences>): UserChatPreferences {
    const current = this.getChatPreferences(userId);
    const next: UserChatPreferences = {
      ...current,
      ...patch,
      fontSizePx: Math.min(20, Math.max(11, Number(patch.fontSizePx ?? current.fontSizePx) || 13)),
    };
    this.userPreferences.set(userId, next);
    return { ...next };
  }

  public getChatPreferences(userId: string): UserChatPreferences {
    return { ...(this.userPreferences.get(userId) || DEFAULT_CHAT_PREFERENCES) };
  }

  public resetChatPreferences(userId: string): UserChatPreferences {
    this.userPreferences.delete(userId);
    return { ...DEFAULT_CHAT_PREFERENCES };
  }
}
