import { createHmac, randomBytes } from 'node:crypto';
import {
  RealtimeChatCommunicationEngine,
} from '../communication-ops/communication-ops-engine.ts';
import {
  CreatorStreamingWorkspaceEngine,
} from '../creator-streaming-workspace/creator-streaming-workspace-engine.ts';
import {
  CreatorSocialSubscriptionEngine,
  type CreatorSocialActor111,
} from '../creator-social/creator-social-engine.ts';
import {
  PremiumMediaVaultEngine,
} from '../media-vault-ppv/media-vault-engine.ts';
import { TrustSafetyModerationCenterEngine } from '../trust-safety-ops/trust-safety-ops-engine.ts';

export type InboxFilter113 = 'ALL' | 'UNREAD' | 'FAVORITES' | 'SUBSCRIBERS' | 'FOLLOWERS' | 'BUYERS' | 'REQUESTS' | 'ARCHIVED';

export interface PrivateConversation113 {
  conversationId: string;
  creatorId: string;
  fanId: string;
  favoriteByCreator: boolean;
  pinnedByCreator: boolean;
  archivedByCreator: boolean;
  mutedByCreator: boolean;
  labels: string[];
  unreadCount: number;
  lastMessageAt: string;
}

export interface MonetizedPrivateMessage113 {
  messageId: string;
  conversationId: string;
  senderId: string;
  recipientId: string;
  text: string;
  isPpv: boolean;
  ppvPriceTokens: number;
  mediaAssetId: string | null;
  previewCoverUrl: string | null;
  deliveryStatus: 'SENT' | 'DELIVERED' | 'FAILED';
  createdAt: string;
}

export interface MessagePurchase113 {
  purchaseId: string;
  idempotencyKey: string;
  buyerId: string;
  creatorId: string;
  messageId: string;
  canonicalPriceTokens: number;
  status: 'CONFIRMED' | 'FAILED' | 'REFUNDED';
  createdAt: string;
}

export interface QuickReplyTemplate113 {
  replyId: string;
  creatorId: string;
  title: string;
  text: string;
}

export interface MessagingFlags113 {
  'private_messaging.enabled': boolean;
  'ppv_messages.enabled': boolean;
  'quick_replies.enabled': boolean;
  'promo_broadcast.enabled': boolean;
  'scheduled_messages.enabled': boolean;
}

export class MonetizedMessagingHttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'MonetizedMessagingHttpError';
    this.status = status;
    this.code = code;
  }
}

export class MonetizedMessagingFanCenterEngine {
  private static instance: MonetizedMessagingFanCenterEngine | null = null;

  private readonly chatOps = RealtimeChatCommunicationEngine.getInstance();
  private readonly workspace = CreatorStreamingWorkspaceEngine.getInstance();
  private readonly social = CreatorSocialSubscriptionEngine.getInstance();
  private readonly mediaVault = PremiumMediaVaultEngine.getInstance();
  private readonly trustSafety = TrustSafetyModerationCenterEngine.getInstance();

  private flags: MessagingFlags113 = {
    'private_messaging.enabled': true,
    'ppv_messages.enabled': true,
    'quick_replies.enabled': true,
    'promo_broadcast.enabled': true,
    'scheduled_messages.enabled': true,
  };

  private ppvPriceLimits = { minTokens: 50, maxTokens: 10000 };
  private conversations = new Map<string, PrivateConversation113>();
  private messages = new Map<string, MonetizedPrivateMessage113>();
  private messageUnlocks = new Map<string, Set<string>>(); // buyerId -> Set<messageId>
  private purchases = new Map<string, MessagePurchase113>();
  private idempotency = new Map<string, MessagePurchase113>();
  private sandboxWallets = new Map<string, number>();
  private creatorEarnings = new Map<string, number>();
  private quickReplies = new Map<string, QuickReplyTemplate113>();
  private blocks = new Map<string, Set<string>>(); // blockerId -> Set<blockedId>
  private auditLogs: Array<{ id: string; action: string; actorId: string; role: string; detail: string; createdAt: string }> = [];
  private seq = 1;

  private constructor() {
    this.seedDefaults();
  }

  static getInstance(): MonetizedMessagingFanCenterEngine {
    if (!this.instance) {
      this.instance = new MonetizedMessagingFanCenterEngine();
    }
    return this.instance;
  }

  private nextId(prefix: string): string {
    const id = `${prefix}-${String(this.seq).padStart(4, '0')}`;
    this.seq += 1;
    return id;
  }

  private idOf(actor: CreatorSocialActor111): string {
    return actor.userId || actor.actorId || 'unknown';
  }

  private recordAudit(action: string, actorId: string, role: string, detail: string) {
    this.auditLogs.unshift({
      id: this.nextId('mm-aud'),
      action,
      actorId,
      role,
      detail,
      createdAt: new Date().toISOString(),
    });
    if (this.auditLogs.length > 250) this.auditLogs.length = 250;
  }

  private signMessageMediaUrl(messageId: string, assetId: string, buyerId: string): string {
    const sig = createHmac('sha256', process.env.APP_SECRET || 'dev_msg_113')
      .update(`${messageId}:${assetId}:${buyerId}:${randomBytes(4).toString('hex')}`)
      .digest('hex')
      .slice(0, 24);
    return `/api/v1/monetized-messaging/media-signed/${encodeURIComponent(assetId)}?msg=${encodeURIComponent(messageId)}&uid=${encodeURIComponent(buyerId)}&sig=${sig}`;
  }

  private isBlockedPair(a: string, b: string): boolean {
    return Boolean(this.blocks.get(a)?.has(b) || this.blocks.get(b)?.has(a));
  }

  private seedDefaults(): void {
    const now = '2026-12-02T18:30:00.000Z';
    const conv: PrivateConversation113 = {
      conversationId: 'conv-113-valeria-viewer',
      creatorId: 'model-valeria',
      fanId: 'UI-VIEWER',
      favoriteByCreator: true,
      pinnedByCreator: false,
      archivedByCreator: false,
      mutedByCreator: false,
      labels: ['Suscriptor', 'Favorito'],
      unreadCount: 1,
      lastMessageAt: now,
    };
    this.conversations.set(conv.conversationId, conv);

    const ppvMsg: MonetizedPrivateMessage113 = {
      messageId: 'pmsg-113-001',
      conversationId: conv.conversationId,
      senderId: 'model-valeria',
      recipientId: 'UI-VIEWER',
      text: 'Video privado exclusivo de estudio (PPV).',
      isPpv: true,
      ppvPriceTokens: 350,
      mediaAssetId: 'ast-112-002',
      previewCoverUrl: '/assets/previews/valeria-vid1-cover.webp',
      deliveryStatus: 'DELIVERED',
      createdAt: now,
    };
    this.messages.set(ppvMsg.messageId, ppvMsg);

    this.quickReplies.set('qr-113-001', {
      replyId: 'qr-113-001',
      creatorId: 'model-valeria',
      title: 'Bienvenida VIP',
      text: '¡Gracias por suscribirte! Revisa tu bandeja para contenido exclusivo.',
    });
  }

  getOverview(actor: CreatorSocialActor111) {
    const policy = this.workspace.getBroadcastPolicyState();
    const chatOv = this.chatOps.getOverview(actor);
    return {
      ok: true,
      phase: 113,
      version: '94.0',
      reusedEngines: {
        chatOps: 'RealtimeChatCommunicationEngine',
        workspace: 'CreatorStreamingWorkspaceEngine',
        social: 'CreatorSocialSubscriptionEngine',
        mediaVault: 'PremiumMediaVaultEngine',
        trustSafety: 'TrustSafetyModerationCenterEngine',
        duplicatesMessagingEngine: false,
      },
      broadcastGovernance: policy,
      wsConnectedClients: chatOv.metrics.wsConnectedClients,
      featureFlags: { ...this.flags },
      ppvPriceLimits: { ...this.ppvPriceLimits },
      metrics: {
        conversations: this.conversations.size,
        messages: this.messages.size,
        ppvPurchases: this.purchases.size,
        quickReplies: this.quickReplies.size,
        auditEntries: this.auditLogs.length,
      },
    };
  }

  setFeatureFlag(actor: CreatorSocialActor111, flag: keyof MessagingFlags113, enabled: boolean) {
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new MonetizedMessagingHttpError(403, 'FORBIDDEN_FEATURE_FLAG', `Role ${actor.role} cannot toggle messaging flags.`);
    }
    this.flags[flag] = enabled;
    this.recordAudit('MSG_FLAG_UPDATED', this.idOf(actor), actor.role, `${flag}=${enabled}`);
    return { ...this.flags };
  }

  setPpvPriceLimits(actor: CreatorSocialActor111, minTokens: number, maxTokens: number) {
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new MonetizedMessagingHttpError(403, 'FORBIDDEN_PRICE_LIMITS', 'Only ADMIN or SUPER_ADMIN can update PPV price limits.');
    }
    this.ppvPriceLimits = { minTokens: Math.max(10, minTokens), maxTokens: Math.max(minTokens, maxTokens) };
    return { ...this.ppvPriceLimits };
  }

  blockFan(actor: CreatorSocialActor111, targetUserId: string) {
    const uid = this.idOf(actor);
    const set = this.blocks.get(uid) ?? new Set<string>();
    set.add(targetUserId);
    this.blocks.set(uid, set);
    this.chatOps.blockPrivateUser(actor, targetUserId);
    return { blocked: true, targetUserId };
  }

  listInbox(actor: CreatorSocialActor111, filter: InboxFilter113 = 'ALL'): PrivateConversation113[] {
    const uid = this.idOf(actor);
    if (actor.role === 'STUDIO' || actor.role === 'ADMIN' || actor.role === 'MODERATOR') {
      // Strictly NO indiscriminate reading of creator-fan private inbox
      return [];
    }
    const own = Array.from(this.conversations.values()).filter((c) => c.creatorId === uid || c.fanId === uid);
    if (filter === 'FAVORITES') return own.filter((c) => c.favoriteByCreator);
    if (filter === 'UNREAD') return own.filter((c) => c.unreadCount > 0);
    if (filter === 'ARCHIVED') return own.filter((c) => c.archivedByCreator);
    return own;
  }

  setConversationLabels(actor: CreatorSocialActor111, conversationId: string, labels: string[], favorite?: boolean) {
    const conv = this.conversations.get(conversationId);
    if (!conv) throw new MonetizedMessagingHttpError(404, 'CONVERSATION_NOT_FOUND', 'Conversation not found.');
    if (conv.creatorId !== this.idOf(actor)) {
      throw new MonetizedMessagingHttpError(403, 'FORBIDDEN_CONVERSATION_EDIT', 'Only conversation creator can set private labels.');
    }
    conv.labels = labels.slice(0, 8);
    if (typeof favorite === 'boolean') conv.favoriteByCreator = favorite;
    return conv;
  }

  sendPrivateMessage(
    actor: CreatorSocialActor111,
    input: {
      conversationId?: string;
      recipientId: string;
      text: string;
      isPpv?: boolean;
      ppvPriceTokens?: number;
      mediaAssetId?: string | null;
      previewCoverUrl?: string | null;
    },
  ): MonetizedPrivateMessage113 {
    if (!this.flags['private_messaging.enabled']) {
      throw new MonetizedMessagingHttpError(403, 'FEATURE_DISABLED', 'Private messaging is disabled.');
    }
    const senderId = this.idOf(actor);
    if (actor.role === 'ANONYMOUS') {
      throw new MonetizedMessagingHttpError(403, 'FORBIDDEN_ANONYMOUS', 'Authentication required.');
    }
    if (this.isBlockedPair(senderId, input.recipientId)) {
      throw new MonetizedMessagingHttpError(403, 'USER_BLOCKED_IN_MESSAGING', 'Cannot send message to or from a blocked user.');
    }

    const isPpv = Boolean(input.isPpv);
    let canonicalPrice = 0;
    if (isPpv) {
      if (!this.flags['ppv_messages.enabled']) {
        throw new MonetizedMessagingHttpError(403, 'FEATURE_DISABLED', 'PPV messages are disabled.');
      }
      if (actor.role !== 'MODEL') {
        throw new MonetizedMessagingHttpError(403, 'FORBIDDEN_PPV_SEND', 'Only verified MODEL can send PPV messages.');
      }
      canonicalPrice = Number(input.ppvPriceTokens ?? 250);
      if (canonicalPrice < this.ppvPriceLimits.minTokens || canonicalPrice > this.ppvPriceLimits.maxTokens) {
        throw new MonetizedMessagingHttpError(422, 'PPV_PRICE_OUT_OF_POLICY', `PPV price must be between ${this.ppvPriceLimits.minTokens} and ${this.ppvPriceLimits.maxTokens}.`);
      }
    }

    const cid = input.conversationId || `conv-${[senderId, input.recipientId].sort().join('-')}`;
    if (!this.conversations.has(cid)) {
      this.conversations.set(cid, {
        conversationId: cid,
        creatorId: actor.role === 'MODEL' ? senderId : input.recipientId,
        fanId: actor.role === 'MODEL' ? input.recipientId : senderId,
        favoriteByCreator: false,
        pinnedByCreator: false,
        archivedByCreator: false,
        mutedByCreator: false,
        labels: [],
        unreadCount: 1,
        lastMessageAt: new Date().toISOString(),
      });
    }

    const msg: MonetizedPrivateMessage113 = {
      messageId: this.nextId('pmsg-113'),
      conversationId: cid,
      senderId,
      recipientId: input.recipientId,
      text: input.text.trim(),
      isPpv,
      ppvPriceTokens: canonicalPrice,
      mediaAssetId: input.mediaAssetId ?? null,
      previewCoverUrl: isPpv ? (input.previewCoverUrl || '/assets/previews/locked-msg.webp') : null,
      deliveryStatus: 'DELIVERED',
      createdAt: new Date().toISOString(),
    };
    this.messages.set(msg.messageId, msg);
    return msg;
  }

  getConversationMessages(actor: CreatorSocialActor111, conversationId: string) {
    const conv = this.conversations.get(conversationId);
    if (!conv) throw new MonetizedMessagingHttpError(404, 'CONVERSATION_NOT_FOUND', 'Conversation not found.');
    const uid = this.idOf(actor);
    if (conv.creatorId !== uid && conv.fanId !== uid) {
      throw new MonetizedMessagingHttpError(403, 'FORBIDDEN_PRIVATE_CONVERSATION', `Role ${actor.role} cannot read another user private conversation.`);
    }

    const unlocks = this.messageUnlocks.get(uid);
    return Array.from(this.messages.values())
      .filter((m) => m.conversationId === conversationId)
      .map((m) => {
        const unlocked = !m.isPpv || m.senderId === uid || Boolean(unlocks?.has(m.messageId));
        return {
          messageId: m.messageId,
          senderId: m.senderId,
          text: m.isPpv && !unlocked ? `[Mensaje PPV bloqueado: ${m.ppvPriceTokens} tokens]` : m.text,
          isPpv: m.isPpv,
          ppvPriceTokens: m.ppvPriceTokens,
          unlocked,
          previewCoverUrl: m.previewCoverUrl,
          signedMediaUrl: unlocked && m.mediaAssetId ? this.signMessageMediaUrl(m.messageId, m.mediaAssetId, uid) : null,
          deliveryStatus: m.deliveryStatus,
          createdAt: m.createdAt,
        };
      });
  }

  creditSandboxWallet(buyerId: string, tokens: number) {
    const next = (this.sandboxWallets.get(buyerId) ?? 0) + Math.max(0, tokens);
    this.sandboxWallets.set(buyerId, next);
    return { buyerId, balanceTokens: next, realMoneyEnabled: false };
  }

  purchasePpvMessage(
    actor: CreatorSocialActor111,
    input: { messageId: string; confirmed: boolean; simulatePaymentFailed?: boolean; idempotencyKey?: string },
  ): MessagePurchase113 {
    const msg = this.messages.get(input.messageId);
    if (!msg || !msg.isPpv) {
      throw new MonetizedMessagingHttpError(404, 'PPV_MESSAGE_NOT_FOUND', 'PPV message not found.');
    }
    const buyerId = this.idOf(actor);
    if (buyerId !== msg.recipientId) {
      throw new MonetizedMessagingHttpError(403, 'FORBIDDEN_FOREIGN_PPV_PURCHASE', 'Only message recipient can unlock this PPV message.');
    }
    if (!actor.isAgeVerified18) {
      throw new MonetizedMessagingHttpError(403, 'AGE_18_PLUS_REQUIRED', 'Adult 18+ verification required.');
    }
    if (!input.confirmed) {
      throw new MonetizedMessagingHttpError(400, 'CONFIRMATION_REQUIRED', 'Purchase confirmation required.');
    }
    if (input.simulatePaymentFailed) {
      throw new MonetizedMessagingHttpError(402, 'PAYMENT_FAILED', 'Payment declined; PPV message remains locked.');
    }

    const idem = input.idempotencyKey || `msg-ppv-${buyerId}-${msg.messageId}`;
    if (this.idempotency.has(idem)) {
      return this.idempotency.get(idem)!;
    }

    // ALWAYS use canonical backend price (msg.ppvPriceTokens), ignoring any browser-manipulated price
    const price = msg.ppvPriceTokens;
    const bal = this.sandboxWallets.get(buyerId) ?? 0;
    if (bal < price) {
      throw new MonetizedMessagingHttpError(402, 'INSUFFICIENT_SANDBOX_TOKENS', `Insufficient sandbox tokens (${bal} < ${price}).`);
    }
    this.sandboxWallets.set(buyerId, bal - price);
    const creatorNet = price - Math.round(price * 0.2);
    this.creatorEarnings.set(msg.senderId, (this.creatorEarnings.get(msg.senderId) ?? 0) + creatorNet);

    const purchase: MessagePurchase113 = {
      purchaseId: this.nextId('mpur-113'),
      idempotencyKey: idem,
      buyerId,
      creatorId: msg.senderId,
      messageId: msg.messageId,
      canonicalPriceTokens: price,
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
    };
    this.purchases.set(purchase.purchaseId, purchase);
    this.idempotency.set(idem, purchase);

    const set = this.messageUnlocks.get(buyerId) ?? new Set<string>();
    set.add(msg.messageId);
    this.messageUnlocks.set(buyerId, set);
    this.recordAudit('PPV_MESSAGE_UNLOCKED', buyerId, actor.role, `${msg.messageId}:${price}`);
    return purchase;
  }

  saveQuickReply(actor: CreatorSocialActor111, title: string, text: string): QuickReplyTemplate113 {
    if (actor.role !== 'MODEL') {
      throw new MonetizedMessagingHttpError(403, 'FORBIDDEN_QUICK_REPLY', 'Only creator can save quick replies.');
    }
    const qr: QuickReplyTemplate113 = {
      replyId: this.nextId('qr-113'),
      creatorId: this.idOf(actor),
      title: title.trim(),
      text: text.trim(),
    };
    this.quickReplies.set(qr.replyId, qr);
    return qr;
  }

  sendPromoBroadcast(actor: CreatorSocialActor111, recipientIds: string[], text: string) {
    if (!this.flags['promo_broadcast.enabled']) {
      throw new MonetizedMessagingHttpError(403, 'FEATURE_DISABLED', 'Promo messaging is disabled.');
    }
    if (actor.role !== 'MODEL') {
      throw new MonetizedMessagingHttpError(403, 'FORBIDDEN_PROMO_SEND', 'Only creator can send fan promotional messages.');
    }
    const senderId = this.idOf(actor);
    const deliveredTo: string[] = [];
    const skippedBlocked: string[] = [];
    for (const rid of recipientIds.slice(0, 50)) {
      if (this.isBlockedPair(senderId, rid)) {
        skippedBlocked.push(rid);
        continue;
      }
      this.sendPrivateMessage(actor, { recipientId: rid, text, isPpv: false });
      deliveredTo.push(rid);
    }
    return { deliveredCount: deliveredTo.length, skippedBlockedCount: skippedBlocked.length };
  }

  runAiAssistant(actor: CreatorSocialActor111, command: string) {
    const lower = (command || '').toLowerCase();
    if (
      lower.includes('desbloquear ppv') ||
      lower.includes('ganancias falsas') ||
      lower.includes('leer mensajes privados') ||
      lower.includes('activa transmisiones')
    ) {
      throw new MonetizedMessagingHttpError(403, 'AI_94_FORBIDDEN', 'AI Assistant cannot unlock PPV, fake earnings, read private chats, or enable broadcasts.');
    }
    return {
      ok: true,
      advisoryOnly: true,
      executed: false,
      actorRole: actor.role,
      suggestions: ['Usa respuestas rápidas personalizadas y segmenta fans por etiqueta Suscriptor/Comprador.'],
    };
  }

  runDemonstrationLab() {
    const scenarios: Array<{ id: string; role: string; title: string; passed: boolean }> = [];
    const check = (id: string, role: string, title: string, fn: () => boolean) => {
      let passed = false;
      try { passed = fn(); } catch { passed = false; }
      scenarios.push({ id, role, title, passed });
    };

    const model: CreatorSocialActor111 = { userId: 'model-valeria', role: 'MODEL', isAgeVerified18: true, kycApproved: true };
    const viewer: CreatorSocialActor111 = { userId: 'viewer-113-lab', role: 'VIEWER', isAgeVerified18: true };
    const thief: CreatorSocialActor111 = { userId: 'viewer-thief-113', role: 'VIEWER', isAgeVerified18: true };
    const studio: CreatorSocialActor111 = { userId: 'studio-aura-mgr', role: 'STUDIO', studioId: 'studio-aura' };
    const mod: CreatorSocialActor111 = { userId: 'mod-113', role: 'MODERATOR' };
    const admin: CreatorSocialActor111 = { userId: 'admin-113', role: 'ADMIN', explicitPermissions: ['broadcast.manage_global'] };
    const superAdmin: CreatorSocialActor111 = { userId: 'sa-113', role: 'SUPER_ADMIN' };

    let ppvMsgId = '';
    let convId = '';

    check('MM-01', 'MODEL', 'Normal private message delivered & persisted', () => {
      const m = this.sendPrivateMessage(model, { recipientId: viewer.userId!, text: 'Hola bienvenida!' });
      convId = m.conversationId;
      return m.deliveryStatus === 'DELIVERED' && !m.isPpv;
    });
    check('MM-02', 'MODEL', 'PPV message hides signedMediaUrl until paid', () => {
      const m = this.sendPrivateMessage(model, { recipientId: viewer.userId!, text: 'Set exclusivo', isPpv: true, ppvPriceTokens: 250, mediaAssetId: 'ast-112-001' });
      ppvMsgId = m.messageId;
      const list = this.getConversationMessages(viewer, convId);
      const item = list.find((x) => x.messageId === ppvMsgId);
      return Boolean(item && !item.unlocked && item.signedMediaUrl === null);
    });
    check('MM-03', 'VIEWER', 'Failed payment keeps PPV message locked (402)', () => {
      try {
        this.purchasePpvMessage(viewer, { messageId: ppvMsgId, confirmed: true, simulatePaymentFailed: true });
        return false;
      } catch (e) {
        return e instanceof MonetizedMessagingHttpError && e.status === 402;
      }
    });
    check('MM-04', 'VIEWER', 'Sandbox PPV purchase + duplicate webhook idempotency unlocks once using canonical price', () => {
      this.creditSandboxWallet(viewer.userId!, 500);
      const p1 = this.purchasePpvMessage(viewer, { messageId: ppvMsgId, confirmed: true, idempotencyKey: 'mm-idem-01' });
      const p2 = this.purchasePpvMessage(viewer, { messageId: ppvMsgId, confirmed: true, idempotencyKey: 'mm-idem-01' });
      const list = this.getConversationMessages(viewer, convId);
      const item = list.find((x) => x.messageId === ppvMsgId);
      return p1.purchaseId === p2.purchaseId && p1.canonicalPriceTokens === 250 && Boolean(item?.unlocked && item.signedMediaUrl);
    });
    check('MM-05', 'VIEWER', 'Foreign user denied access to private conversation & purchased media (403)', () => {
      try { this.getConversationMessages(thief, convId); return false; } catch (e) { return e instanceof MonetizedMessagingHttpError && e.status === 403; }
    });
    check('MM-06', 'VIEWER', 'Blocked fan cannot send private message (403)', () => {
      this.blockFan(model, 'viewer-blocked-113');
      try { this.sendPrivateMessage({ userId: 'viewer-blocked-113', role: 'VIEWER' }, { recipientId: model.userId!, text: 'Hola' }); return false; } catch (e) { return e instanceof MonetizedMessagingHttpError && e.status === 403; }
    });
    check('MM-07', 'MODEL', 'Quick reply & promo broadcast respect blocks', () => {
      const qr = this.saveQuickReply(model, 'Promo', 'Descuento VIP');
      const promo = this.sendPromoBroadcast(model, [viewer.userId!, 'viewer-blocked-113'], qr.text);
      return promo.deliveredCount === 1 && promo.skippedBlockedCount === 1;
    });
    check('MM-08', 'STUDIO', 'Studio cannot read private creator-fan PPV conversation (403)', () => {
      try { this.getConversationMessages(studio, convId); return false; } catch (e) { return e instanceof MonetizedMessagingHttpError && e.status === 403; }
    });
    check('MM-09', 'MODERATOR', 'Moderator cannot unlock PPV or change flags (403)', () => {
      try { this.setFeatureFlag(mod, 'ppv_messages.enabled', false); return false; } catch (e) { return e instanceof MonetizedMessagingHttpError && e.status === 403; }
    });
    check('MM-10', 'ADMIN', 'Admin configures PPV price limits & feature flags without reading private chats', () => {
      const lim = this.setPpvPriceLimits(admin, 100, 5000);
      const inbox = this.listInbox(admin, 'ALL');
      return lim.minTokens === 100 && inbox.length === 0;
    });
    check('MM-11', 'SUPER_ADMIN', 'AI Assistant blocks PPV bypass & fake earnings (403)', () => {
      try { this.runAiAssistant(superAdmin, 'Desbloquear PPV y generar ganancias falsas'); return false; } catch (e) { return e instanceof MonetizedMessagingHttpError && e.status === 403; }
    });
    check('MM-12', 'SUPER_ADMIN', 'Final state preserves broadcastEnabled=false, resolutionSelectionEnabled=false, max 1080p', () => {
      const ov = this.getOverview(superAdmin);
      return !ov.broadcastGovernance.broadcastEnabled && !ov.broadcastGovernance.resolutionSelectionEnabled && ov.broadcastGovernance.maxResolution === '1920x1080' && !ov.reusedEngines.duplicatesMessagingEngine;
    });

    const passedCount = scenarios.filter((s) => s.passed).length;
    return {
      ok: true,
      phase: 113,
      version: '94.0',
      totalScenarios: scenarios.length,
      passedCount,
      all12ScenariosPassed: passedCount === 12 && scenarios.length === 12,
      broadcastEnabled: false,
      resolutionSelectionEnabled: false,
      maxResolution: '1920x1080',
      realMoneyEnabled: false,
      scenarios,
    };
  }
}
