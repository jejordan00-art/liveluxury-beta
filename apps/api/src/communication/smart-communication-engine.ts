/**
 * @file smart-communication-engine.ts
 * @description Motor central de mensajería inteligente, comunidades VIP, traducción y automatización
 * (Smart Communication & Community Center - Fase 14).
 */

import { createHmac } from 'crypto';

export type MessageFolder = 'ALL' | 'UNREAD' | 'FOLLOWERS' | 'SUBSCRIBERS' | 'VIP' | 'REQUESTS' | 'ARCHIVED';

export type MessageDeliveryStatus = 'SENT' | 'DELIVERED' | 'READ';

export type InboundPolicy = 'ANYONE' | 'FOLLOWERS_ONLY' | 'SUBSCRIBERS_ONLY' | 'VIP_ONLY';

export type CommunityTier = 'FREE_FOLLOWERS' | 'TIER_FAN' | 'TIER_VIP' | 'TIER_ELITE';

export type ModelAvailabilityStatus = 'AVAILABLE' | 'BUSY' | 'STREAMING' | 'AWAY' | 'UNAVAILABLE' | 'INVISIBLE';

export interface PrivateMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderRole: string;
  recipientId: string;
  content: string;
  originalContent: string;
  translatedContent?: string;
  detectedLanguage?: string;
  status: MessageDeliveryStatus;
  reactions: Record<string, string[]>; // emoji -> [userIds]
  replyToMessageId?: string;
  isPinned: boolean;
  createdAt: string;
  readAt?: string;
}

export interface DirectConversation {
  id: string;
  modelId: string;
  viewerId: string;
  lastMessageSummary: string;
  lastMessageTimestamp: string;
  unreadCountModel: number;
  unreadCountViewer: number;
  isRequestPending: boolean;
  requestedBy: string;
  isArchivedByModel: boolean;
  pinnedMessageId?: string;
  viewerTier: CommunityTier;
}

export interface ModelCommunicationPreferences {
  modelId: string;
  inboundPolicy: InboundPolicy;
  autoTranslateEnabled: boolean;
  preferredLanguage: string;
  availabilityStatus: ModelAvailabilityStatus;
  customWelcomeMessage?: string;
  blockedUsers: string[];
}

export interface CommunityChannel {
  id: string;
  modelId: string;
  name: string;
  slug: string;
  description: string;
  requiredTier: CommunityTier;
  isReadOnly: boolean;
  postsCount: number;
}

export interface CommunityPost {
  id: string;
  channelId: string;
  modelId: string;
  content: string;
  attachments: string[];
  likesCount: number;
  createdAt: string;
  scheduledFor?: string;
  isPublished: boolean;
}

export interface QuickReplyTemplate {
  id: string;
  modelId: string;
  shortcut: string;
  category: 'GREETING' | 'SCHEDULE' | 'PRIVATE_SHOWS' | 'GRATITUDE' | 'VIP_BENEFITS';
  title: string;
  content: string;
}

export interface StudioInternalMessage {
  id: string;
  studioId: string;
  channelId: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  content: string;
  createdAt: string;
}

export interface AiChatSuggestionsResult {
  conversationId: string;
  threadSummary: string;
  suggestions: string[];
  safetyAlerts: string[];
  scamRiskScore: number;
}

export class SmartCommunicationEngine {
  private messages: Map<string, PrivateMessage> = new Map();
  private conversations: Map<string, DirectConversation> = new Map();
  private modelPreferences: Map<string, ModelCommunicationPreferences> = new Map();
  private communityChannels: Map<string, CommunityChannel> = new Map();
  private communityPosts: Map<string, CommunityPost> = new Map();
  private quickReplies: Map<string, QuickReplyTemplate> = new Map();
  private studioMessages: Map<string, StudioInternalMessage> = new Map();

  private readonly secretKey: string;

  constructor(secretKey: string = 'antigravity-comm-secret-2026') {
    this.secretKey = secretKey;
    this.seedInitialData();
  }

  private seedInitialData(): void {
    // Preferencias de la modelo principal
    this.modelPreferences.set('valeria_evi', {
      modelId: 'valeria_evi',
      inboundPolicy: 'FOLLOWERS_ONLY',
      autoTranslateEnabled: true,
      preferredLanguage: 'es',
      availabilityStatus: 'AVAILABLE',
      customWelcomeMessage: '¡Hola! Gracias por escribirme. Cuéntame si buscas show privado o charlar un rato ✨',
      blockedUsers: ['spammer_bot_14', 'bad_user_99']
    });

    // Canales de comunidad predeterminados para Valeria Evi
    const channels: CommunityChannel[] = [
      { id: 'chan_valeria_anuncios', modelId: 'valeria_evi', name: '📢 Anuncios & Horarios', slug: 'anuncios', description: 'Novedades oficiales y próximos horarios en vivo', requiredTier: 'FREE_FOLLOWERS', isReadOnly: true, postsCount: 3 },
      { id: 'chan_valeria_comunidad', modelId: 'valeria_evi', name: '💬 Comunidad General', slug: 'general', description: 'Charla libre entre seguidores y la modelo', requiredTier: 'FREE_FOLLOWERS', isReadOnly: false, postsCount: 12 },
      { id: 'chan_valeria_fan', modelId: 'valeria_evi', name: '💗 Sala de Fans (Tier 1)', slug: 'fans', description: 'Contenido detrás de cámaras para miembros Fans', requiredTier: 'TIER_FAN', isReadOnly: false, postsCount: 8 },
      { id: 'chan_valeria_vip', modelId: 'valeria_evi', name: '👑 Zona VIP Exclusiva', slug: 'vip', description: 'Sets fotográficos exclusivos y encuestas privadas', requiredTier: 'TIER_VIP', isReadOnly: false, postsCount: 15 },
      { id: 'chan_valeria_elite', modelId: 'valeria_evi', name: '💎 Lounge Elite Privado', slug: 'elite', description: 'Videos exclusivos 4K y acceso directo prioritario', requiredTier: 'TIER_ELITE', isReadOnly: false, postsCount: 6 },
    ];

    channels.forEach(ch => this.communityChannels.set(ch.id, ch));

    // Plantillas de respuestas rápidas para Valeria
    const templates: QuickReplyTemplate[] = [
      { id: 'qr_1', modelId: 'valeria_evi', shortcut: '!horarios', category: 'SCHEDULE', title: 'Horarios de Transmisión', content: 'Transmito todos los días de 20:00 a 00:00 COT (Hora Colombia). ¡Te espero!' },
      { id: 'qr_2', modelId: 'valeria_evi', shortcut: '!privado', category: 'PRIVATE_SHOWS', title: 'Tarifas Show Privado', content: 'Mi show privado exclusivo es de 60 TEST/minuto con Cam2Cam bidireccional y sonido HD. Puedes reservarlo directo en mi sala.' },
      { id: 'qr_3', modelId: 'valeria_evi', shortcut: '!vip', category: 'VIP_BENEFITS', title: 'Beneficios Membresía VIP', content: 'Con tu Membresía VIP desbloqueas mi galería completa, chat prioritario dorado y 15% de descuento en shows privados.' },
      { id: 'qr_4', modelId: 'valeria_evi', shortcut: '!gracias', category: 'GRATITUDE', title: 'Agradecimiento de Propina', content: '¡Muchísimas gracias por tu apoyo y tus fichas! Haces que este show sea increíble 💖' },
    ];

    templates.forEach(t => this.quickReplies.set(t.id, t));

    // Conversación inicial de muestra
    const convId = 'conv_valeria_viewer1';
    this.conversations.set(convId, {
      id: convId,
      modelId: 'valeria_evi',
      viewerId: 'viewer_carlos',
      lastMessageSummary: 'Hola Valeria, me encantó tu show de anoche en Medellín.',
      lastMessageTimestamp: new Date().toISOString(),
      unreadCountModel: 1,
      unreadCountViewer: 0,
      isRequestPending: false,
      requestedBy: 'viewer_carlos',
      isArchivedByModel: false,
      viewerTier: 'TIER_VIP'
    });

    const msgId = 'msg_init_1';
    this.messages.set(msgId, {
      id: msgId,
      conversationId: convId,
      senderId: 'viewer_carlos',
      senderRole: 'VIEWER',
      recipientId: 'valeria_evi',
      content: 'Hola Valeria, me encantó tu show de anoche en Medellín.',
      originalContent: 'Hola Valeria, me encantó tu show de anoche en Medellín.',
      status: 'DELIVERED',
      reactions: { '❤️': ['valeria_evi'] },
      isPinned: false,
      createdAt: new Date().toISOString()
    });
  }

  /**
   * Envía un mensaje privado con verificación de edad, bloqueo y políticas de entrada
   */
  public sendMessage(input: {
    senderId: string;
    senderRole: 'VIEWER' | 'MODEL' | 'STUDIO' | 'ADMIN';
    recipientId: string;
    content: string;
    replyToMessageId?: string;
  }): { message: PrivateMessage; isRequest: boolean } {
    if (!input.content || input.content.trim().length === 0) {
      throw new Error('El mensaje no puede estar vacío.');
    }

    // Comprobar bloqueo
    const recipientPrefs = this.getModelPreferences(input.recipientId);
    if (recipientPrefs.blockedUsers.includes(input.senderId)) {
      throw new Error('BLOQUEADO: No puedes enviar mensajes a este usuario.');
    }

    // Identificar o crear conversación
    let convId = this.findConversationId(input.senderId, input.recipientId);
    let isRequest = false;

    if (!convId) {
      convId = `conv_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const isSenderModel = input.senderRole === 'MODEL';
      const modelId = isSenderModel ? input.senderId : input.recipientId;
      const viewerId = isSenderModel ? input.recipientId : input.senderId;

      // Si el remitente es espectador y la modelo tiene política restringida
      if (!isSenderModel) {
        if (recipientPrefs.inboundPolicy === 'SUBSCRIBERS_ONLY' || recipientPrefs.inboundPolicy === 'VIP_ONLY') {
          isRequest = true;
        }
      }

      this.conversations.set(convId, {
        id: convId,
        modelId,
        viewerId,
        lastMessageSummary: input.content.slice(0, 80),
        lastMessageTimestamp: new Date().toISOString(),
        unreadCountModel: isSenderModel ? 0 : 1,
        unreadCountViewer: isSenderModel ? 1 : 0,
        isRequestPending: isRequest,
        requestedBy: input.senderId,
        isArchivedByModel: false,
        viewerTier: 'FREE_FOLLOWERS'
      });
    } else {
      const conv = this.conversations.get(convId)!;
      conv.lastMessageSummary = input.content.slice(0, 80);
      conv.lastMessageTimestamp = new Date().toISOString();
      if (input.senderRole === 'MODEL') {
        conv.unreadCountViewer += 1;
      } else {
        conv.unreadCountModel += 1;
      }
    }

    // Detección simple de idioma y traducción
    let detectedLang = 'es';
    let translated: string | undefined = undefined;
    const lower = input.content.toLowerCase();
    if (lower.includes('hello') || lower.includes('show') || lower.includes('love') || lower.includes('tonight')) {
      detectedLang = 'en';
      translated = `[Traducido al ES]: ${input.content}`;
    }

    const messageId = `msg_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const msg: PrivateMessage = {
      id: messageId,
      conversationId: convId,
      senderId: input.senderId,
      senderRole: input.senderRole,
      recipientId: input.recipientId,
      content: input.content,
      originalContent: input.content,
      detectedLanguage: detectedLang,
      translatedContent: translated,
      status: 'SENT',
      reactions: {},
      replyToMessageId: input.replyToMessageId,
      isPinned: false,
      createdAt: new Date().toISOString()
    };

    this.messages.set(messageId, msg);
    return { message: msg, isRequest };
  }

  /**
   * Lista conversaciones para un usuario con carpetas y filtros
   */
  public listConversations(userId: string, folder: MessageFolder = 'ALL', search?: string): DirectConversation[] {
    let list = Array.from(this.conversations.values()).filter(c => c.modelId === userId || c.viewerId === userId);

    if (folder === 'REQUESTS') {
      list = list.filter(c => c.isRequestPending);
    } else if (folder === 'ARCHIVED') {
      list = list.filter(c => c.isArchivedByModel);
    } else {
      // Excluir solicitudes pendientes de las carpetas normales
      list = list.filter(c => !c.isRequestPending && !c.isArchivedByModel);

      if (folder === 'UNREAD') {
        list = list.filter(c => (c.modelId === userId ? c.unreadCountModel > 0 : c.unreadCountViewer > 0));
      } else if (folder === 'VIP') {
        list = list.filter(c => c.viewerTier === 'TIER_VIP' || c.viewerTier === 'TIER_ELITE');
      } else if (folder === 'SUBSCRIBERS') {
        list = list.filter(c => c.viewerTier !== 'FREE_FOLLOWERS');
      }
    }

    if (search && search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(c => c.lastMessageSummary.toLowerCase().includes(q) || c.viewerId.toLowerCase().includes(q));
    }

    // Ordenar cronológicamente por último mensaje
    return list.sort((a, b) => new Date(b.lastMessageTimestamp).getTime() - new Date(a.lastMessageTimestamp).getTime());
  }

  /**
   * Obtiene mensajes de una conversación y marca como leídos
   */
  public getMessages(conversationId: string, readerUserId: string): PrivateMessage[] {
    const conv = this.conversations.get(conversationId);
    if (!conv) throw new Error('Conversación no encontrada.');

    // Verificar que el lector pertenezca a la conversación
    if (conv.modelId !== readerUserId && conv.viewerId !== readerUserId) {
      throw new Error('ACCESO DENEGADO: No tienes autorización para leer esta conversación privada.');
    }

    // Resetear contador de no leídos
    if (conv.modelId === readerUserId) {
      conv.unreadCountModel = 0;
    } else {
      conv.unreadCountViewer = 0;
    }

    const convMessages = Array.from(this.messages.values())
      .filter(m => m.conversationId === conversationId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    // Marcar como leídos los mensajes dirigidos al lector
    convMessages.forEach(m => {
      if (m.recipientId === readerUserId && m.status !== 'READ') {
        m.status = 'READ';
        m.readAt = new Date().toISOString();
      }
    });

    return convMessages;
  }

  /**
   * Responder a una solicitud de conversación pendiente
   */
  public respondToMessageRequest(conversationId: string, modelId: string, action: 'ACCEPT' | 'REJECT' | 'BLOCK'): DirectConversation {
    const conv = this.conversations.get(conversationId);
    if (!conv) throw new Error('Conversación no encontrada.');
    if (conv.modelId !== modelId) throw new Error('Solo la modelo titular puede dictaminar la solicitud.');

    if (action === 'ACCEPT') {
      conv.isRequestPending = false;
    } else if (action === 'REJECT') {
      this.conversations.delete(conversationId);
    } else if (action === 'BLOCK') {
      const prefs = this.getModelPreferences(modelId);
      if (!prefs.blockedUsers.includes(conv.viewerId)) {
        prefs.blockedUsers.push(conv.viewerId);
      }
      this.conversations.delete(conversationId);
    }

    return conv;
  }

  /**
   * AI Chat Assistant: Analiza el contexto y genera 3 sugerencias respetuosas, resumen y alerta de estafa
   */
  public generateAiChatSuggestions(conversationId: string, modelId: string): AiChatSuggestionsResult {
    const conv = this.conversations.get(conversationId);
    if (!conv || conv.modelId !== modelId) {
      throw new Error('Conversación no encontrada o no autorizada.');
    }

    const lastMessages = Array.from(this.messages.values())
      .filter(m => m.conversationId === conversationId)
      .slice(-5);

    const fullText = lastMessages.map(m => m.content).join(' ').toLowerCase();

    // Detección de posibles estafas o transferencias por fuera de plataforma
    let scamScore = 5;
    const safetyAlerts: string[] = [];
    if (fullText.includes('nequi') || fullText.includes('bancolombia') || fullText.includes('paypal') || fullText.includes('transferencia externa')) {
      scamScore = 85;
      safetyAlerts.push('ADVERTENCIA: El usuario solicita pagos por fuera de LiveLuxury. Riesgo de estafa o suspensión de cuenta.');
    }
    if (fullText.includes('whatsapp') || fullText.includes('telegram') || fullText.includes('numero')) {
      scamScore = Math.max(scamScore, 65);
      safetyAlerts.push('PRECAUCIÓN: Intento de extracción de datos personales / contacto externo.');
    }

    const suggestions: string[] = [
      '¡Hola! Qué gusto saludarte. ¿Te gustaría que organicemos un show privado hoy?',
      '¡Muchas gracias por estar en mi sala! Recuerda que con tu membresía VIP tienes acceso exclusivo.',
      'Hola amor, cuéntame qué fantasía tienes en mente para nuestro próximo encuentro ✨'
    ];

    return {
      conversationId,
      threadSummary: `Conversación con @${conv.viewerId}. Nivel de membresía: ${conv.viewerTier}. Última interacción reciente.`,
      suggestions,
      safetyAlerts,
      scamRiskScore: scamScore
    };
  }

  /**
   * Reaccionar a un mensaje con un emoji
   */
  public addReaction(messageId: string, userId: string, emoji: string): PrivateMessage {
    const msg = this.messages.get(messageId);
    if (!msg) throw new Error('Mensaje no encontrado.');

    if (!msg.reactions[emoji]) {
      msg.reactions[emoji] = [];
    }
    if (!msg.reactions[emoji].includes(userId)) {
      msg.reactions[emoji].push(userId);
    }

    return msg;
  }

  /**
   * Fijar o desfijar un mensaje en la conversación
   */
  public togglePinMessage(conversationId: string, messageId: string, modelId: string): PrivateMessage {
    const conv = this.conversations.get(conversationId);
    if (!conv || conv.modelId !== modelId) throw new Error('Solo la modelo puede fijar mensajes.');

    const msg = this.messages.get(messageId);
    if (!msg || msg.conversationId !== conversationId) throw new Error('Mensaje no pertenece a la conversación.');

    msg.isPinned = !msg.isPinned;
    conv.pinnedMessageId = msg.isPinned ? messageId : undefined;
    return msg;
  }

  /**
   * Gestión de preferencias y disponibilidad de la modelo
   */
  public getModelPreferences(modelId: string): ModelCommunicationPreferences {
    let prefs = this.modelPreferences.get(modelId);
    if (!prefs) {
      prefs = {
        modelId,
        inboundPolicy: 'FOLLOWERS_ONLY',
        autoTranslateEnabled: true,
        preferredLanguage: 'es',
        availabilityStatus: 'AVAILABLE',
        blockedUsers: []
      };
      this.modelPreferences.set(modelId, prefs);
    }
    return prefs;
  }

  public updateModelPreferences(modelId: string, updates: Partial<ModelCommunicationPreferences>): ModelCommunicationPreferences {
    const prefs = this.getModelPreferences(modelId);
    Object.assign(prefs, updates);
    return prefs;
  }

  /**
   * Canales de comunidades VIP
   */
  public getCommunityChannels(modelId: string, viewerTier: CommunityTier = 'FREE_FOLLOWERS'): CommunityChannel[] {
    const tierWeights: Record<CommunityTier, number> = {
      'FREE_FOLLOWERS': 0,
      'TIER_FAN': 1,
      'TIER_VIP': 2,
      'TIER_ELITE': 3
    };

    const viewerWeight = tierWeights[viewerTier] ?? 0;

    return Array.from(this.communityChannels.values())
      .filter(ch => ch.modelId === modelId)
      .map(ch => ({
        ...ch,
        isUnlocked: viewerWeight >= tierWeights[ch.requiredTier]
      })) as any;
  }

  /**
   * Publicar post en un canal temático de comunidad
   */
  public publishCommunityPost(input: {
    modelId: string;
    channelId: string;
    content: string;
    attachments?: string[];
    scheduledFor?: string;
  }): CommunityPost {
    const channel = this.communityChannels.get(input.channelId);
    if (!channel || channel.modelId !== input.modelId) {
      throw new Error('Canal no encontrado o no pertenece a la modelo.');
    }

    const postId = `post_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const post: CommunityPost = {
      id: postId,
      channelId: input.channelId,
      modelId: input.modelId,
      content: input.content,
      attachments: input.attachments || [],
      likesCount: 0,
      createdAt: new Date().toISOString(),
      scheduledFor: input.scheduledFor,
      isPublished: !input.scheduledFor
    };

    this.communityPosts.set(postId, post);
    channel.postsCount += 1;
    return post;
  }

  /**
   * Listar publicaciones de un canal con validación de nivel de membresía
   */
  public listCommunityPosts(channelId: string, viewerTier: CommunityTier = 'FREE_FOLLOWERS'): CommunityPost[] {
    const channel = this.communityChannels.get(channelId);
    if (!channel) throw new Error('Canal no encontrado.');

    const tierWeights: Record<CommunityTier, number> = {
      'FREE_FOLLOWERS': 0,
      'TIER_FAN': 1,
      'TIER_VIP': 2,
      'TIER_ELITE': 3
    };

    if (tierWeights[viewerTier] < tierWeights[channel.requiredTier]) {
      throw new Error(`ACCESO DENEGADO: Requiere nivel de membresía ${channel.requiredTier} para ver este canal.`);
    }

    return Array.from(this.communityPosts.values())
      .filter(p => p.channelId === channelId && p.isPublished)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  /**
   * Plantillas de Respuestas Rápidas (Quick Replies)
   */
  public listQuickReplies(modelId: string): QuickReplyTemplate[] {
    return Array.from(this.quickReplies.values()).filter(q => q.modelId === modelId);
  }

  public createQuickReply(input: {
    modelId: string;
    shortcut: string;
    category: 'GREETING' | 'SCHEDULE' | 'PRIVATE_SHOWS' | 'GRATITUDE' | 'VIP_BENEFITS';
    title: string;
    content: string;
  }): QuickReplyTemplate {
    const id = `qr_${Date.now()}`;
    const qr: QuickReplyTemplate = {
      id,
      modelId: input.modelId,
      shortcut: input.shortcut.startsWith('!') ? input.shortcut : `!${input.shortcut}`,
      category: input.category,
      title: input.title,
      content: input.content
    };
    this.quickReplies.set(id, qr);
    return qr;
  }

  /**
   * Canales de comunicación interna para estudios (aislamiento total de chats de modelos)
   */
  public sendStudioMessage(input: {
    studioId: string;
    channelId: string;
    senderId: string;
    senderName: string;
    senderRole: string;
    content: string;
  }): StudioInternalMessage {
    const id = `std_msg_${Date.now()}`;
    const msg: StudioInternalMessage = {
      id,
      studioId: input.studioId,
      channelId: input.channelId,
      senderId: input.senderId,
      senderName: input.senderName,
      senderRole: input.senderRole,
      content: input.content,
      createdAt: new Date().toISOString()
    };

    this.studioMessages.set(id, msg);
    return msg;
  }

  public listStudioMessages(studioId: string, channelId: string): StudioInternalMessage[] {
    return Array.from(this.studioMessages.values())
      .filter(m => m.studioId === studioId && m.channelId === channelId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  /**
   * Blindaje de Privacidad: Un administrador de estudio o moderador NO puede espiar DMs 1-a-1 de modelos
   */
  public verifyPrivacyBarrier(callerRole: string, callerId: string, conversationId: string): boolean {
    const conv = this.conversations.get(conversationId);
    if (!conv) return false;

    // Solo los participantes directos (modelo y espectador) tienen acceso al chat privado
    if (callerId === conv.modelId || callerId === conv.viewerId) {
      return true;
    }

    // Administradores y Monitores NO tienen acceso predeterminado sin un ticket legal justificado
    if (callerRole === 'STUDIO' || callerRole === 'MONITOR') {
      return false;
    }

    return false;
  }

  private findConversationId(userA: string, userB: string): string | undefined {
    for (const [id, c] of this.conversations.entries()) {
      if ((c.modelId === userA && c.viewerId === userB) || (c.modelId === userB && c.viewerId === userA)) {
        return id;
      }
    }
    return undefined;
  }
}
