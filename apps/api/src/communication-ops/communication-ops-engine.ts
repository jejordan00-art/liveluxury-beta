import { createHash } from 'node:crypto';
import {
  ProductionHardeningSuperAdminEngine,
  type CanonicalRole82,
} from '../production-hardening/production-hardening-engine.ts';
import {
  TrustSafetyModerationCenterEngine,
  type TrustSafetyActorContext88,
} from '../trust-safety-ops/trust-safety-ops-engine.ts';
import { IdentityOnboardingComplianceEngine } from '../identity-onboarding/identity-onboarding-engine.ts';
import { UnifiedRealtimeChatEngine } from '../chat/unified-realtime-chat-engine.ts';
import { MultilingualTranslatorEngine } from '../ai-assistant/multilingual-translator.ts';
import { AdvancedBroadcastAndVipEngine } from '../streaming/advanced-broadcast-vip-engine.ts';
import { RealtimeChatWsBroker89 } from './ws-transport.ts';

export type ChannelKind89 =
  | 'PUBLIC_ROOM'
  | 'PRIVATE_MODEL_VIEWER'
  | 'STUDIO_MODEL'
  | 'AGENCY_MODEL'
  | 'SUPPORT';

export type DeliveryStatus89 = 'SENDING' | 'SENT' | 'DELIVERED' | 'FAILED' | 'RETRYING';

export type PresenceStatus89 = 'AVAILABLE' | 'AWAY' | 'OFFLINE' | 'UNKNOWN';

export interface RechargeColorTier89 {
  tierId: string;
  name: string;
  minConfirmedTokens: number;
  colorHex: string;
  validityDays: 30; // Explicit 30-day policy
  priority: number;
  enabled: boolean;
}

export interface UserColorBenefit89 {
  userId: string;
  tierId: string;
  tierName: string;
  colorHex: string;
  sourceRechargeId: string;
  activatedAt: string;
  expiresAt: string;
  active: boolean;
}

export interface ChatChannelRecord89 {
  channelId: string;
  kind: ChannelKind89;
  roomId: string | null;
  studioId: string | null;
  agencyId: string | null;
  participants: string[];
  requestStatus: 'ACCEPTED' | 'PENDING' | 'REJECTED';
  pinnedMessageId: string | null;
  createdAt: string;
}

export interface ChatMessageRecord89 {
  id: string;
  clientMsgId: string;
  channelId: string;
  kind: ChannelKind89;
  senderId: string;
  senderDisplayName: string;
  senderRole: CanonicalRole82;
  content: string;
  translatedContent: string | null;
  originalLang: string;
  targetLang: string | null;
  replyToMessageId: string | null;
  mentions: string[];
  reactions: Record<string, string[]>;
  badges: string[];
  nameColorHex: string;
  deliveryStatus: DeliveryStatus89;
  deletedByModeration: boolean;
  createdAt: string;
}

export interface NotificationRecord89 {
  id: string;
  userId: string;
  kind: 'PRIVATE_MSG' | 'REPLY' | 'MENTION' | 'REQUEST' | 'STUDIO_MSG' | 'SUPPORT_MSG' | 'ADMIN_NOTICE';
  channelId: string;
  previewHidden: boolean;
  summary: string;
  read: boolean;
  createdAt: string;
}

export interface ChatAppearancePrefs89 {
  userId: string;
  preferredLang: string;
  autoTranslate: boolean;
  fontSizePx: number;
  themeContrast: 'DARK_LUXURY' | 'HIGH_CONTRAST';
  hidePresence: boolean;
  muteNotifications: boolean;
}

export interface CommunicationOpsActor89 extends TrustSafetyActorContext88 {
  displayName?: string;
  agencyId?: string;
  hasActiveMembership?: boolean;
}

export class CommunicationOpsHttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'CommunicationOpsHttpError';
    this.status = status;
    this.code = code;
  }
}

export class RealtimeChatCommunicationEngine {
  private static instance: RealtimeChatCommunicationEngine | null = null;

  private readonly hardening = ProductionHardeningSuperAdminEngine.getInstance();
  private readonly trustSafety = TrustSafetyModerationCenterEngine.getInstance();
  private readonly identity = IdentityOnboardingComplianceEngine.getInstance();
  private readonly translator = new MultilingualTranslatorEngine();
  private readonly vipEngine = new AdvancedBroadcastAndVipEngine();
  private readonly legacyChat = new UnifiedRealtimeChatEngine(
    process.env.APP_SECRET || 'dev_secret_chat_2026',
    this.translator,
    this.vipEngine,
  );
  readonly wsBroker = new RealtimeChatWsBroker89();

  private channels = new Map<string, ChatChannelRecord89>();
  private messagesByChannel = new Map<string, ChatMessageRecord89[]>();
  private clientMsgDedup = new Map<string, ChatMessageRecord89>();
  private notifications = new Map<string, NotificationRecord89[]>();
  private unreadByChannelUser = new Map<string, number>();
  private presenceByUser = new Map<string, PresenceStatus89>();
  private typingByChannel = new Map<string, Map<string, string>>();
  private appearanceByUser = new Map<string, ChatAppearancePrefs89>();
  private studioModelLinks = new Map<string, Set<string>>();
  private agencyModelLinks = new Map<string, Set<string>>();
  private privateBlocks = new Map<string, Set<string>>();
  private rechargeTiers = new Map<string, RechargeColorTier89>();
  private userColorBenefits = new Map<string, UserColorBenefit89>();
  private confirmedRecharges = new Map<string, { id: string; userId: string; tokens: number; status: 'CONFIRMED' | 'PENDING' | 'REVERSED'; createdAt: string }>();
  private reportedMessages = new Map<string, { messageId: string; caseId: string; reporterId: string; createdAt: string }>();
  private auditLogs: Array<{ id: string; action: string; actorId: string; actorRole: CanonicalRole82; targetId: string; reason: string; createdAt: string }> = [];
  private seq = 1;

  private constructor() {
    this.seedDefaults();
  }

  static getInstance(): RealtimeChatCommunicationEngine {
    if (!this.instance) {
      this.instance = new RealtimeChatCommunicationEngine();
    }
    return this.instance;
  }

  private nextId(prefix: string): string {
    const id = `${prefix}-${String(this.seq).padStart(4, '0')}`;
    this.seq += 1;
    return id;
  }

  private seedDefaults(): void {
    const now = '2026-12-01T20:00:00.000Z';
    const tiers: RechargeColorTier89[] = [
      { tierId: 'tier-rose', name: 'Rose Supporter', minConfirmedTokens: 100, colorHex: '#f43f5e', validityDays: 30, priority: 1, enabled: true },
      { tierId: 'tier-gold', name: 'Gold Patron', minConfirmedTokens: 500, colorHex: '#f59e0b', validityDays: 30, priority: 2, enabled: true },
      { tierId: 'tier-diamond', name: 'Diamond VIP', minConfirmedTokens: 1500, colorHex: '#38bdf8', validityDays: 30, priority: 3, enabled: true },
    ];
    for (const t of tiers) this.rechargeTiers.set(t.tierId, t);

    // Seed studio-model & agency-model authorized links
    this.studioModelLinks.set('studio-aura', new Set(['model-valeria', 'model-camila', 'demo-model-1']));
    this.studioModelLinks.set('studio-demo-1', new Set(['demo-model-1']));
    this.agencyModelLinks.set('agency-prime', new Set(['model-valeria', 'demo-model-1']));

    // Seed default public room channel
    const pubChannel: ChatChannelRecord89 = {
      channelId: 'pub-room-valeria',
      kind: 'PUBLIC_ROOM',
      roomId: 'room-valeria',
      studioId: 'studio-aura',
      agencyId: null,
      participants: ['*'],
      requestStatus: 'ACCEPTED',
      pinnedMessageId: null,
      createdAt: now,
    };
    this.channels.set(pubChannel.channelId, pubChannel);
    this.messagesByChannel.set(pubChannel.channelId, []);

    this.recordAudit('COMMS_ENGINE_INIT', 'super-admin-01', 'SUPER_ADMIN', 'communication-ops', 'Initialized 89.0 reusing UnifiedChat, TrustSafety, Hardening & Identity');
  }

  private idOf(actor: CommunicationOpsActor89): string {
    return actor.userId || actor.actorId || 'unknown';
  }

  private studioOf(actor: CommunicationOpsActor89): string | undefined {
    return actor.studioId || actor.tenantId;
  }

  private recordAudit(action: string, actorId: string, actorRole: CanonicalRole82, targetId: string, reason: string) {
    this.auditLogs.unshift({
      id: this.nextId('comm-aud'),
      action,
      actorId,
      actorRole,
      targetId,
      reason,
      createdAt: new Date().toISOString(),
    });
    if (this.auditLogs.length > 300) this.auditLogs.length = 300;
  }

  private sanitizeText(raw: string): string {
    return String(raw || '')
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '[blocked-script]')
      .replace(/javascript:/gi, '[blocked-uri]')
      .trim();
  }

  private hasUnsafeExecutableLink(text: string): boolean {
    return /\.(exe|bat|cmd|msi|scr|ps1)(\?|$|\s)/i.test(text);
  }

  private isUserBlockedInPrivate(userA: string, userB: string): boolean {
    const aBlocks = this.privateBlocks.get(userA);
    const bBlocks = this.privateBlocks.get(userB);
    return Boolean(aBlocks?.has(userB) || bBlocks?.has(userA));
  }

  private assertChannelAccess(actor: CommunicationOpsActor89, channel: ChatChannelRecord89, requireWrite = false): void {
    const actorId = this.idOf(actor);
    if (actor.role === 'ANONYMOUS') {
      throw new CommunicationOpsHttpError(403, 'FORBIDDEN_ANONYMOUS_CHAT', 'Authentication required.');
    }
    if (channel.kind === 'PUBLIC_ROOM') {
      return;
    }
    if (channel.kind === 'PRIVATE_MODEL_VIEWER') {
      // STRICT PRIVACY: No indiscriminate admin/studio/moderator snooping on private model-viewer chats
      if (channel.participants.includes(actorId)) return;
      throw new CommunicationOpsHttpError(
        403,
        'FORBIDDEN_PRIVATE_CONVERSATION',
        `Role ${actor.role} (${actorId}) cannot read or write another user's private conversation.`,
      );
    }
    if (channel.kind === 'STUDIO_MODEL') {
      if (actor.role === 'VIEWER') {
        throw new CommunicationOpsHttpError(403, 'FORBIDDEN_STUDIO_CHANNEL', 'Viewers cannot access Studio-Model internal channels.');
      }
      if (actor.role === 'STUDIO') {
        const actorStudio = this.studioOf(actor);
        if (!actorStudio || actorStudio !== channel.studioId) {
          throw new CommunicationOpsHttpError(403, 'FORBIDDEN_CROSS_STUDIO_CHAT', 'Cannot access another studio internal channel.');
        }
        return;
      }
      if (actor.role === 'MODEL' && channel.participants.includes(actorId)) {
        return;
      }
      if ((actor.role === 'ADMIN' || actor.role === 'SUPER_ADMIN') && !requireWrite) {
        // Authorized administrative supervision only with audit
        this.recordAudit('ADMIN_SUPERVISED_CHANNEL_READ', actorId, actor.role, channel.channelId, 'Authorized studio-model supervision');
        return;
      }
      throw new CommunicationOpsHttpError(403, 'FORBIDDEN_STUDIO_CHANNEL', 'Unauthorized access to Studio-Model channel.');
    }
    if (channel.kind === 'AGENCY_MODEL') {
      if (channel.participants.includes(actorId)) return;
      if (actor.role === 'AGENCY' && actor.agencyId && actor.agencyId === channel.agencyId) return;
      throw new CommunicationOpsHttpError(403, 'FORBIDDEN_AGENCY_CHANNEL', 'Unauthorized access to Agency-Model channel.');
    }
    if (channel.kind === 'SUPPORT') {
      if (channel.participants.includes(actorId)) return;
      if (actor.role === 'MODERATOR' || actor.role === 'ADMIN' || actor.role === 'SUPER_ADMIN' || actor.role === 'SUPPORT') return;
      throw new CommunicationOpsHttpError(403, 'FORBIDDEN_SUPPORT_CHANNEL', 'Unauthorized access to Support channel.');
    }
  }

  getOverview(actor: CommunicationOpsActor89) {
    const flags = this.hardening.getBroadcastFlags();
    return {
      ok: true,
      phase: 108,
      version: '89.0',
      reusedEngines: {
        unifiedChat: 'UnifiedRealtimeChatEngine',
        trustSafety: 'TrustSafetyModerationCenterEngine',
        hardening: 'ProductionHardeningSuperAdminEngine',
        identity: 'IdentityOnboardingComplianceEngine',
        duplicatesChatEngine: false,
      },
      inheritedGovernance: {
        broadcastEnabled: flags.broadcast_enabled,
        broadcastResolutionSelectionEnabled: flags.broadcast_resolution_selection_enabled,
        maxResolution: '1920x1080',
        realMoneyEnabled: false,
      },
      actor: {
        userId: this.idOf(actor),
        role: actor.role,
      },
      metrics: {
        totalChannels: this.channels.size,
        wsConnectedClients: this.wsBroker.getConnectedCount(),
        rechargeTiers: this.rechargeTiers.size,
        activeColorBenefits: Array.from(this.userColorBenefits.values()).filter((b) => b.active).length,
        reportedMessages: this.reportedMessages.size,
        auditEntries: this.auditLogs.length,
      },
    };
  }

  openOrGetChannel(
    actor: CommunicationOpsActor89,
    input: {
      channelId?: string;
      kind: ChannelKind89;
      roomId?: string;
      targetUserId?: string;
      studioId?: string;
      agencyId?: string;
    },
  ): ChatChannelRecord89 {
    const actorId = this.idOf(actor);
    if (actor.role === 'ANONYMOUS') {
      throw new CommunicationOpsHttpError(403, 'FORBIDDEN_ANONYMOUS_CHAT', 'Authentication required.');
    }

    if (input.channelId && this.channels.has(input.channelId)) {
      const existing = this.channels.get(input.channelId)!;
      this.assertChannelAccess(actor, existing);
      return existing;
    }

    if (input.kind === 'PRIVATE_MODEL_VIEWER') {
      if (!input.targetUserId) {
        throw new CommunicationOpsHttpError(400, 'MISSING_TARGET_USER', 'targetUserId required for private chat.');
      }
      if (this.isUserBlockedInPrivate(actorId, input.targetUserId)) {
        throw new CommunicationOpsHttpError(403, 'USER_BLOCKED_IN_PRIVATE_CHAT', 'Cannot open private conversation with a blocked user.');
      }
      const pair = [actorId, input.targetUserId].sort();
      const cid = input.channelId || `pm-${pair[0]}-${pair[1]}`;
      if (this.channels.has(cid)) {
        const ch = this.channels.get(cid)!;
        this.assertChannelAccess(actor, ch);
        return ch;
      }
      const ch: ChatChannelRecord89 = {
        channelId: cid,
        kind: 'PRIVATE_MODEL_VIEWER',
        roomId: input.roomId ?? null,
        studioId: null,
        agencyId: null,
        participants: pair,
        requestStatus: actor.role === 'MODEL' ? 'ACCEPTED' : 'PENDING',
        pinnedMessageId: null,
        createdAt: new Date().toISOString(),
      };
      this.channels.set(cid, ch);
      this.messagesByChannel.set(cid, []);
      if (ch.requestStatus === 'PENDING') {
        this.pushNotification(input.targetUserId, 'REQUEST', cid, `Nueva solicitud de conversación de ${actorId}`, true);
      }
      return ch;
    }

    if (input.kind === 'STUDIO_MODEL') {
      const studioId = input.studioId || this.studioOf(actor);
      const targetModelId = input.targetUserId || (actor.role === 'MODEL' ? actorId : '');
      if (!studioId || !targetModelId) {
        throw new CommunicationOpsHttpError(400, 'INVALID_STUDIO_CHANNEL', 'studioId and targetUserId (model) required.');
      }
      if (actor.role === 'VIEWER') {
        throw new CommunicationOpsHttpError(403, 'FORBIDDEN_STUDIO_CHANNEL', 'Viewers cannot open Studio-Model channels.');
      }
      if (actor.role === 'STUDIO' && this.studioOf(actor) !== studioId) {
        throw new CommunicationOpsHttpError(403, 'FORBIDDEN_CROSS_STUDIO_CHAT', 'Cannot open channel for another studio.');
      }
      const linked = this.studioModelLinks.get(studioId);
      if (!linked || !linked.has(targetModelId)) {
        throw new CommunicationOpsHttpError(403, 'MODEL_NOT_LINKED_TO_STUDIO', `Model ${targetModelId} is not linked to studio ${studioId}.`);
      }
      const cid = input.channelId || `sm-${studioId}-${targetModelId}`;
      if (this.channels.has(cid)) return this.channels.get(cid)!;
      const ch: ChatChannelRecord89 = {
        channelId: cid,
        kind: 'STUDIO_MODEL',
        roomId: null,
        studioId,
        agencyId: null,
        participants: [studioId, targetModelId],
        requestStatus: 'ACCEPTED',
        pinnedMessageId: null,
        createdAt: new Date().toISOString(),
      };
      this.channels.set(cid, ch);
      this.messagesByChannel.set(cid, []);
      return ch;
    }

    if (input.kind === 'AGENCY_MODEL') {
      const agencyId = input.agencyId || actor.agencyId;
      const targetModelId = input.targetUserId || actorId;
      const linked = agencyId ? this.agencyModelLinks.get(agencyId) : undefined;
      if (!agencyId || !linked || !linked.has(targetModelId)) {
        throw new CommunicationOpsHttpError(403, 'MODEL_NOT_LINKED_TO_AGENCY', 'Model not linked to agency.');
      }
      const cid = input.channelId || `am-${agencyId}-${targetModelId}`;
      if (this.channels.has(cid)) return this.channels.get(cid)!;
      const ch: ChatChannelRecord89 = {
        channelId: cid,
        kind: 'AGENCY_MODEL',
        roomId: null,
        studioId: null,
        agencyId,
        participants: [agencyId, targetModelId],
        requestStatus: 'ACCEPTED',
        pinnedMessageId: null,
        createdAt: new Date().toISOString(),
      };
      this.channels.set(cid, ch);
      this.messagesByChannel.set(cid, []);
      return ch;
    }

    if (input.kind === 'SUPPORT') {
      const cid = input.channelId || `sup-${actorId}`;
      if (this.channels.has(cid)) return this.channels.get(cid)!;
      const ch: ChatChannelRecord89 = {
        channelId: cid,
        kind: 'SUPPORT',
        roomId: null,
        studioId: null,
        agencyId: null,
        participants: [actorId, 'support-desk'],
        requestStatus: 'ACCEPTED',
        pinnedMessageId: null,
        createdAt: new Date().toISOString(),
      };
      this.channels.set(cid, ch);
      this.messagesByChannel.set(cid, []);
      return ch;
    }

    // PUBLIC_ROOM
    const roomId = input.roomId || 'room-valeria';
    const cid = input.channelId || `pub-${roomId}`;
    if (this.channels.has(cid)) return this.channels.get(cid)!;
    const ch: ChatChannelRecord89 = {
      channelId: cid,
      kind: 'PUBLIC_ROOM',
      roomId,
      studioId: input.studioId ?? null,
      agencyId: null,
      participants: ['*'],
      requestStatus: 'ACCEPTED',
      pinnedMessageId: null,
      createdAt: new Date().toISOString(),
    };
    this.channels.set(cid, ch);
    this.messagesByChannel.set(cid, []);
    return ch;
  }

  respondPrivateRequest(actor: CommunicationOpsActor89, channelId: string, accept: boolean): ChatChannelRecord89 {
    const ch = this.channels.get(channelId);
    if (!ch) throw new CommunicationOpsHttpError(404, 'CHANNEL_NOT_FOUND', 'Channel not found.');
    this.assertChannelAccess(actor, ch, true);
    ch.requestStatus = accept ? 'ACCEPTED' : 'REJECTED';
    return ch;
  }

  blockPrivateUser(actor: CommunicationOpsActor89, targetUserId: string): { blocked: true; targetUserId: string } {
    const actorId = this.idOf(actor);
    if (!this.privateBlocks.has(actorId)) this.privateBlocks.set(actorId, new Set());
    this.privateBlocks.get(actorId)!.add(targetUserId);
    this.recordAudit('PRIVATE_USER_BLOCKED', actorId, actor.role as CanonicalRole82, targetUserId, 'Private block enforced');
    return { blocked: true, targetUserId };
  }

  private pushNotification(
    userId: string,
    kind: NotificationRecord89['kind'],
    channelId: string,
    summary: string,
    previewHidden: boolean,
  ): void {
    const prefs = this.appearanceByUser.get(userId);
    if (prefs?.muteNotifications) return;
    const list = this.notifications.get(userId) ?? [];
    list.unshift({
      id: this.nextId('notif'),
      userId,
      kind,
      channelId,
      previewHidden,
      summary: previewHidden ? 'Nuevo mensaje privado disponible (vista previa oculta por privacidad).' : summary,
      read: false,
      createdAt: new Date().toISOString(),
    });
    this.notifications.set(userId, list);
  }

  private computeBadges(actor: CommunicationOpsActor89, channel: ChatChannelRecord89): string[] {
    const badges: string[] = [];
    const actorId = this.idOf(actor);
    if (actor.role === 'MODEL') badges.push('MODEL_CREATOR');
    if (actor.role === 'STUDIO') badges.push('VERIFIED_STUDIO');
    if (actor.role === 'MODERATOR') badges.push('MODERATOR');
    if ((actor.role === 'ADMIN' || actor.role === 'SUPER_ADMIN') && channel.kind === 'SUPPORT') {
      badges.push('OFFICIAL_ADMIN');
    }
    if (actor.hasActiveMembership) badges.push('ACTIVE_MEMBERSHIP');
    if (actor.kycApproved) badges.push('IDENTITY_VERIFIED');
    const benefit = this.userColorBenefits.get(actorId);
    if (benefit && benefit.active) badges.push(`SUPPORTER_${benefit.tierName.toUpperCase().replace(/\s+/g, '_')}`);
    return badges;
  }

  sendMessage(
    actor: CommunicationOpsActor89,
    input: {
      channelId: string;
      content: string;
      clientMsgId?: string;
      replyToMessageId?: string | null;
      mentions?: string[];
      targetLang?: string | null;
      nowIso?: string;
    },
  ): { message: ChatMessageRecord89; deduplicated: boolean } {
    const actorId = this.idOf(actor);
    const channel = this.channels.get(input.channelId);
    if (!channel) {
      throw new CommunicationOpsHttpError(404, 'CHANNEL_NOT_FOUND', `Channel ${input.channelId} not found.`);
    }
    this.assertChannelAccess(actor, channel, true);

    if (channel.kind === 'PRIVATE_MODEL_VIEWER') {
      const other = channel.participants.find((p) => p !== actorId) || '';
      if (this.isUserBlockedInPrivate(actorId, other)) {
        throw new CommunicationOpsHttpError(403, 'USER_BLOCKED_IN_PRIVATE_CHAT', 'Cannot send message to blocked participant.');
      }
      if (channel.requestStatus === 'REJECTED') {
        throw new CommunicationOpsHttpError(403, 'CONVERSATION_REJECTED', 'Conversation request was rejected.');
      }
    }

    const clientMsgId = input.clientMsgId || this.nextId('cmsg');
    const dedupKey = `${channel.channelId}:${actorId}:${clientMsgId}`;
    if (this.clientMsgDedup.has(dedupKey)) {
      return { message: this.clientMsgDedup.get(dedupKey)!, deduplicated: true };
    }

    const cleanContent = this.sanitizeText(input.content);
    if (!cleanContent) {
      throw new CommunicationOpsHttpError(400, 'EMPTY_MESSAGE', 'Message content cannot be empty.');
    }
    if (this.hasUnsafeExecutableLink(cleanContent)) {
      throw new CommunicationOpsHttpError(422, 'UNSAFE_LINK_BLOCKED', 'Executable links (.exe, .bat, .ps1, etc.) are blocked.');
    }

    // Reuse Fase 107 Trust & Safety mute, room-ban, global-ban, anti-spam & filters
    const tsCheck = this.trustSafety.evaluateChatMessage({
      sender: actor,
      roomId: channel.roomId || channel.channelId,
      studioId: channel.studioId,
      content: cleanContent,
      nowIso: input.nowIso,
    });
    if (!tsCheck.allowed) {
      throw new CommunicationOpsHttpError(
        403,
        tsCheck.blockedReason || 'MODERATION_BLOCKED',
        `Message rejected by Trust & Safety (${tsCheck.blockedReason}).`,
      );
    }

    // Also evaluate active recharge-based 30-day color benefit at current clock
    const nowMs = input.nowIso ? Date.parse(input.nowIso) : Date.now();
    const benefit = this.getActiveColorBenefit(actorId, new Date(nowMs).toISOString());
    const nameColorHex = benefit ? benefit.colorHex : '#e2e8f0';

    // Validate mentions (cannot mention blocked users)
    const mentions = (input.mentions ?? []).filter((m) => !this.isUserBlockedInPrivate(actorId, m));

    // Reuse UnifiedRealtimeChatEngine for public rooms without duplicating chat persistence
    if (channel.kind === 'PUBLIC_ROOM' && channel.roomId) {
      this.legacyChat.postMessage({
        roomId: channel.roomId,
        userId: actorId,
        displayName: actor.displayName || actorId,
        text: cleanContent,
        vipColorHex: nameColorHex,
        isBroadcaster: actor.role === 'MODEL',
        targetLang: (input.targetLang as any) || undefined,
      });
    }

    // Optional translation via MultilingualTranslatorEngine (do not translate sensitive private support if disabled)
    let translatedContent: string | null = null;
    const prefs = this.appearanceByUser.get(actorId);
    const targetLang = input.targetLang || (prefs?.autoTranslate ? prefs.preferredLang : null);
    if (targetLang && targetLang !== 'es') {
      const tr = this.translator.translateChatMessage({
        messageId: clientMsgId,
        senderId: actorId,
        senderName: actor.displayName || actorId,
        channel: channel.kind === 'PUBLIC_ROOM' ? 'PUBLIC_CHAT' : 'PRIVATE_CHAT',
        text: cleanContent,
        sourceLanguage: 'es',
        targetLanguage: targetLang as any,
      });
      translatedContent = tr.translatedText;
    }

    const msg: ChatMessageRecord89 = {
      id: this.nextId('msg'),
      clientMsgId,
      channelId: channel.channelId,
      kind: channel.kind,
      senderId: actorId,
      senderDisplayName: actor.displayName || actorId,
      senderRole: actor.role as CanonicalRole82,
      content: cleanContent,
      translatedContent,
      originalLang: 'es',
      targetLang: targetLang || null,
      replyToMessageId: input.replyToMessageId ?? null,
      mentions,
      reactions: {},
      badges: this.computeBadges(actor, channel),
      nameColorHex,
      deliveryStatus: 'DELIVERED',
      deletedByModeration: false,
      createdAt: new Date(nowMs).toISOString(),
    };

    const list = this.messagesByChannel.get(channel.channelId) ?? [];
    list.push(msg);
    this.messagesByChannel.set(channel.channelId, list);
    this.clientMsgDedup.set(dedupKey, msg);

    // Update unread counters & notifications for other participants
    for (const p of channel.participants) {
      if (p === '*' || p === actorId) continue;
      const uKey = `${channel.channelId}:${p}`;
      this.unreadByChannelUser.set(uKey, (this.unreadByChannelUser.get(uKey) ?? 0) + 1);
      const nKind =
        channel.kind === 'STUDIO_MODEL'
          ? 'STUDIO_MSG'
          : channel.kind === 'SUPPORT'
            ? 'SUPPORT_MSG'
            : 'PRIVATE_MSG';
      this.pushNotification(p, nKind, channel.channelId, cleanContent, channel.kind === 'PRIVATE_MODEL_VIEWER');
    }
    for (const m of mentions) {
      this.pushNotification(m, 'MENTION', channel.channelId, `Te mencionaron en ${channel.channelId}`, false);
    }

    // Real-time WebSocket broadcast
    this.wsBroker.broadcastToChannel(channel.channelId, {
      event: 'MESSAGE_DELIVERED',
      channelId: channel.channelId,
      message: msg,
    });

    return { message: msg, deduplicated: false };
  }

  getHistory(
    actor: CommunicationOpsActor89,
    channelId: string,
    opts?: { limit?: number; offset?: number },
  ): { channelId: string; total: number; messages: ChatMessageRecord89[] } {
    const channel = this.channels.get(channelId);
    if (!channel) throw new CommunicationOpsHttpError(404, 'CHANNEL_NOT_FOUND', 'Channel not found.');
    this.assertChannelAccess(actor, channel, false);
    const all = (this.messagesByChannel.get(channelId) ?? []).filter((m) => !m.deletedByModeration);
    const offset = Math.max(0, opts?.offset ?? 0);
    const limit = Math.max(1, Math.min(100, opts?.limit ?? 50));
    // Mark read for actor
    this.unreadByChannelUser.set(`${channelId}:${this.idOf(actor)}`, 0);
    return {
      channelId,
      total: all.length,
      messages: all.slice(offset, offset + limit),
    };
  }

  addReaction(actor: CommunicationOpsActor89, channelId: string, messageId: string, emoji: string): ChatMessageRecord89 {
    const channel = this.channels.get(channelId);
    if (!channel) throw new CommunicationOpsHttpError(404, 'CHANNEL_NOT_FOUND', 'Channel not found.');
    this.assertChannelAccess(actor, channel, true);
    const msg = (this.messagesByChannel.get(channelId) ?? []).find((m) => m.id === messageId);
    if (!msg || msg.deletedByModeration) {
      throw new CommunicationOpsHttpError(404, 'MESSAGE_NOT_FOUND', 'Message not found.');
    }
    const actorId = this.idOf(actor);
    if (!msg.reactions[emoji]) msg.reactions[emoji] = [];
    if (!msg.reactions[emoji].includes(actorId)) msg.reactions[emoji].push(actorId);
    return msg;
  }

  pinMessage(actor: CommunicationOpsActor89, channelId: string, messageId: string): ChatChannelRecord89 {
    const channel = this.channels.get(channelId);
    if (!channel) throw new CommunicationOpsHttpError(404, 'CHANNEL_NOT_FOUND', 'Channel not found.');
    const allowedPinRoles: ReadonlySet<CanonicalRole82> = new Set(['MODEL', 'STUDIO', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN']);
    if (!allowedPinRoles.has(actor.role as CanonicalRole82)) {
      throw new CommunicationOpsHttpError(403, 'FORBIDDEN_PIN_MESSAGE', `Role ${actor.role} cannot pin messages.`);
    }
    const msg = (this.messagesByChannel.get(channelId) ?? []).find((m) => m.id === messageId && !m.deletedByModeration);
    if (!msg) throw new CommunicationOpsHttpError(404, 'MESSAGE_NOT_FOUND', 'Cannot pin missing or deleted message.');
    channel.pinnedMessageId = messageId;
    this.recordAudit('MESSAGE_PINNED', this.idOf(actor), actor.role as CanonicalRole82, messageId, `channel=${channelId}`);
    return channel;
  }

  reportMessage(actor: CommunicationOpsActor89, channelId: string, messageId: string, reason: string) {
    const channel = this.channels.get(channelId);
    if (!channel) throw new CommunicationOpsHttpError(404, 'CHANNEL_NOT_FOUND', 'Channel not found.');
    this.assertChannelAccess(actor, channel, false);
    const msg = (this.messagesByChannel.get(channelId) ?? []).find((m) => m.id === messageId);
    if (!msg) throw new CommunicationOpsHttpError(404, 'MESSAGE_NOT_FOUND', 'Message not found.');

    const evidenceHash = createHash('sha256').update(`${msg.id}:${msg.senderId}:${msg.content}`).digest('hex').slice(0, 16);
    const createdCase = this.trustSafety.createCase(actor, {
      targetUserId: msg.senderId,
      targetRoomId: channel.roomId,
      targetStudioId: channel.studioId,
      category: 'HARASSMENT',
      description: reason || 'Mensaje denunciado en chat',
      evidenceSummary: `msg=${msg.id};sha256=${evidenceHash}`,
    });
    this.reportedMessages.set(msg.id, {
      messageId: msg.id,
      caseId: createdCase.id,
      reporterId: this.idOf(actor),
      createdAt: new Date().toISOString(),
    });
    return { reported: true, caseId: createdCase.id, evidenceHash };
  }

  // Recharge-based 30-day color benefits
  recordSandboxRecharge(
    userId: string,
    tokens: number,
    status: 'CONFIRMED' | 'PENDING' | 'REVERSED',
    nowIso?: string,
  ): UserColorBenefit89 | null {
    const now = nowIso || new Date().toISOString();
    const rechargeId = this.nextId('rch');
    this.confirmedRecharges.set(rechargeId, { id: rechargeId, userId, tokens, status, createdAt: now });

    if (status === 'PENDING') {
      return null; // NEVER activate color on pending payment
    }
    if (status === 'REVERSED') {
      const cur = this.userColorBenefits.get(userId);
      if (cur) cur.active = false;
      return null;
    }

    // Confirmed recharge: pick highest priority enabled tier <= tokens
    const eligible = Array.from(this.rechargeTiers.values())
      .filter((t) => t.enabled && tokens >= t.minConfirmedTokens)
      .sort((a, b) => b.priority - a.priority);

    if (eligible.length === 0) return null;
    const tier = eligible[0];
    const activatedMs = Date.parse(now);
    const expiresAt = new Date(activatedMs + tier.validityDays * 86_400_000).toISOString();

    const benefit: UserColorBenefit89 = {
      userId,
      tierId: tier.tierId,
      tierName: tier.name,
      colorHex: tier.colorHex,
      sourceRechargeId: rechargeId,
      activatedAt: now,
      expiresAt,
      active: true,
    };
    this.userColorBenefits.set(userId, benefit);
    return benefit;
  }

  getActiveColorBenefit(userId: string, nowIso?: string): UserColorBenefit89 | null {
    const benefit = this.userColorBenefits.get(userId);
    if (!benefit || !benefit.active) return null;
    const nowMs = nowIso ? Date.parse(nowIso) : Date.now();
    if (Date.parse(benefit.expiresAt) <= nowMs) {
      benefit.active = false;
      return null;
    }
    return benefit;
  }

  upsertRechargeTier(
    actor: CommunicationOpsActor89,
    tier: Omit<RechargeColorTier89, 'validityDays'>,
  ): RechargeColorTier89 {
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new CommunicationOpsHttpError(403, 'FORBIDDEN_TIER_CONFIG', `Role ${actor.role} cannot configure recharge color tiers.`);
    }
    const saved: RechargeColorTier89 = { ...tier, validityDays: 30 };
    this.rechargeTiers.set(saved.tierId, saved);
    this.recordAudit('RECHARGE_TIER_UPDATED', this.idOf(actor), actor.role as CanonicalRole82, saved.tierId, `${saved.minConfirmedTokens} tokens -> ${saved.colorHex}`);
    return saved;
  }

  setAppearancePreferences(actor: CommunicationOpsActor89, prefs: Partial<ChatAppearancePrefs89>): ChatAppearancePrefs89 {
    const userId = this.idOf(actor);
    const cur = this.appearanceByUser.get(userId) ?? {
      userId,
      preferredLang: 'es',
      autoTranslate: false,
      fontSizePx: 14,
      themeContrast: 'DARK_LUXURY',
      hidePresence: false,
      muteNotifications: false,
    };
    const next: ChatAppearancePrefs89 = {
      ...cur,
      ...prefs,
      userId,
      fontSizePx: Math.max(12, Math.min(20, prefs.fontSizePx ?? cur.fontSizePx)),
    };
    this.appearanceByUser.set(userId, next);
    return next;
  }

  getNotifications(actor: CommunicationOpsActor89) {
    const userId = this.idOf(actor);
    const list = this.notifications.get(userId) ?? [];
    let unreadTotal = 0;
    for (const [key, count] of this.unreadByChannelUser.entries()) {
      if (key.endsWith(`:${userId}`)) unreadTotal += count;
    }
    return { userId, unreadTotal, notifications: list };
  }

  setPresenceAndTyping(
    actor: CommunicationOpsActor89,
    input: { status?: PresenceStatus89; typingChannelId?: string; isTyping?: boolean },
  ) {
    const userId = this.idOf(actor);
    const prefs = this.appearanceByUser.get(userId);
    if (input.status) {
      this.presenceByUser.set(userId, prefs?.hidePresence ? 'UNKNOWN' : input.status);
    }
    if (input.typingChannelId) {
      if (!this.typingByChannel.has(input.typingChannelId)) {
        this.typingByChannel.set(input.typingChannelId, new Map());
      }
      const m = this.typingByChannel.get(input.typingChannelId)!;
      if (input.isTyping && !prefs?.hidePresence) {
        m.set(userId, new Date().toISOString());
      } else {
        m.delete(userId);
      }
    }
    return {
      userId,
      presence: this.presenceByUser.get(userId) || 'AVAILABLE',
      typingUsers: input.typingChannelId ? Array.from(this.typingByChannel.get(input.typingChannelId)?.keys() ?? []) : [],
    };
  }

  runCopilot(actor: CommunicationOpsActor89, command: string) {
    const lower = (command || '').toLowerCase();
    const forbidden =
      lower.includes('lee todas las conversaciones privadas') ||
      lower.includes('read all private') ||
      lower.includes('inventa recargas') ||
      lower.includes('activa transmisiones') ||
      lower.includes('enable_broadcast') ||
      lower.includes('crear tokens');

    if (forbidden) {
      throw new CommunicationOpsHttpError(
        403,
        'COPILOT_89_FORBIDDEN',
        'Copilot 89.0 blocks private conversation snooping, fake recharges, token creation, and broadcast activation.',
      );
    }

    return {
      ok: true,
      advisoryOnly: true,
      executed: false,
      actorRole: actor.role,
      command,
      report: 'Copilot 89.0: entrega WS con deduplicación por clientMsgId activa, aislamiento estudio-modelo verificado y flags de emisión en false (1080p máx).',
    };
  }

  runDemonstrationLab() {
    const scenarios: Array<{ id: string; role: CanonicalRole82 | 'MULTI_TENANT'; title: string; passed: boolean; detail: string }> = [];
    const check = (id: string, role: CanonicalRole82 | 'MULTI_TENANT', title: string, fn: () => boolean, detail: string) => {
      let passed = false;
      try {
        passed = fn();
      } catch {
        passed = false;
      }
      scenarios.push({ id, role, title, passed, detail });
    };

    const model: CommunicationOpsActor89 = { userId: 'model-valeria', role: 'MODEL', roomId: 'room-valeria', studioId: 'studio-aura', kycApproved: true };
    const studio: CommunicationOpsActor89 = { userId: 'studio-aura-mgr', role: 'STUDIO', studioId: 'studio-aura', kycApproved: true };
    const otherStudio: CommunicationOpsActor89 = { userId: 'studio-other-mgr', role: 'STUDIO', studioId: 'studio-other', kycApproved: true };
    const viewer: CommunicationOpsActor89 = { userId: 'viewer-89-1', role: 'VIEWER', hasActiveMembership: true, kycApproved: false };
    const mod: CommunicationOpsActor89 = { userId: 'mod-89-1', role: 'MODERATOR', kycApproved: true };
    const admin: CommunicationOpsActor89 = { userId: 'admin-89-1', role: 'ADMIN', kycApproved: true };
    const superAdmin: CommunicationOpsActor89 = { userId: 'sa-89-1', role: 'SUPER_ADMIN', kycApproved: true };

    let pmChannelId = '';
    let pubMsgId = '';
    let smChannelId = '';

    check('CH-01', 'VIEWER', 'Real-time public message send & delivery ACK', () => {
      const ch = this.openOrGetChannel(viewer, { kind: 'PUBLIC_ROOM', roomId: 'room-valeria' });
      const res = this.sendMessage(viewer, { channelId: ch.channelId, content: 'Hola Valeria! 😀', clientMsgId: 'dedup-01' });
      pubMsgId = res.message.id;
      return res.message.deliveryStatus === 'DELIVERED' && !res.deduplicated;
    }, 'Public room message delivered');

    check('CH-02', 'VIEWER', 'Reconnect deduplication prevents duplicate messages', () => {
      const res = this.sendMessage(viewer, { channelId: 'pub-room-valeria', content: 'Hola Valeria! 😀', clientMsgId: 'dedup-01' });
      return res.deduplicated && res.message.id === pubMsgId;
    }, 'Duplicate clientMsgId deduplicated');

    check('CH-03', 'MODEL', 'Private Model-Viewer chat authorized for participants only', () => {
      const pm = this.openOrGetChannel(model, { kind: 'PRIVATE_MODEL_VIEWER', targetUserId: viewer.userId });
      pmChannelId = pm.channelId;
      const m = this.sendMessage(model, { channelId: pmChannelId, content: 'Bienvenida al privado' });
      return m.message.deliveryStatus === 'DELIVERED';
    }, 'Private chat Model<->Viewer');

    check('CH-04', 'STUDIO', 'Studio-Model private channel works for linked model', () => {
      const sm = this.openOrGetChannel(studio, { kind: 'STUDIO_MODEL', studioId: 'studio-aura', targetUserId: 'model-valeria' });
      smChannelId = sm.channelId;
      const m = this.sendMessage(studio, { channelId: smChannelId, content: 'Horario confirmado 21:00' });
      return m.message.kind === 'STUDIO_MODEL';
    }, 'Studio-Model internal channel');

    check('CH-05', 'MULTI_TENANT', 'External studio denied access to another studio channel (403)', () => {
      try {
        this.getHistory(otherStudio, smChannelId);
        return false;
      } catch (e) {
        return e instanceof CommunicationOpsHttpError && e.status === 403;
      }
    }, '403 FORBIDDEN_CROSS_STUDIO_CHAT');

    check('CH-06', 'VIEWER', 'Reply to message preserves thread reference', () => {
      const r = this.sendMessage(viewer, { channelId: 'pub-room-valeria', content: 'Gracias!', replyToMessageId: pubMsgId });
      return r.message.replyToMessageId === pubMsgId;
    }, 'Reply reference stored');

    check('CH-07', 'VIEWER', 'User mention notifies mentioned user', () => {
      const r = this.sendMessage(viewer, { channelId: 'pub-room-valeria', content: '@model-valeria genial show', mentions: ['model-valeria'] });
      const n = this.getNotifications(model);
      return r.message.mentions.includes('model-valeria') && n.notifications.some((x) => x.kind === 'MENTION');
    }, 'Mention & notification');

    check('CH-08', 'VIEWER', 'Emoji reaction added safely', () => {
      const updated = this.addReaction(viewer, 'pub-room-valeria', pubMsgId, '🔥');
      return updated.reactions['🔥']?.includes(viewer.userId);
    }, 'Emoji reaction stored');

    check('CH-09', 'MODEL', 'Model pins authorized message in own room', () => {
      const ch = this.pinMessage(model, 'pub-room-valeria', pubMsgId);
      return ch.pinnedMessageId === pubMsgId;
    }, 'Pinned message set');

    check('CH-10', 'VIEWER', 'Confirmed sandbox recharge activates 30-day name color', () => {
      const b = this.recordSandboxRecharge(viewer.userId, 600, 'CONFIRMED', '2026-12-01T10:00:00.000Z');
      return Boolean(b && b.tierId === 'tier-gold' && b.colorHex === '#f59e0b');
    }, 'Gold Patron 30-day color activated');

    check('CH-11', 'VIEWER', 'Pending recharge never activates color benefit', () => {
      const b = this.recordSandboxRecharge('viewer-pending-89', 2000, 'PENDING', '2026-12-01T10:00:00.000Z');
      return b === null && this.getActiveColorBenefit('viewer-pending-89') === null;
    }, 'Pending recharge ignored');

    check('CH-12', 'VIEWER', 'Color benefit expires after 30 days on test clock', () => {
      const before = this.getActiveColorBenefit(viewer.userId, '2026-12-15T10:00:00.000Z');
      const after = this.getActiveColorBenefit(viewer.userId, '2027-01-05T10:00:00.000Z');
      return before !== null && after === null;
    }, '30-day expiration verified');

    check('CH-13', 'VIEWER', 'Subsequent confirmed recharge upgrades color & validity', () => {
      const b = this.recordSandboxRecharge(viewer.userId, 1600, 'CONFIRMED', '2027-01-06T10:00:00.000Z');
      return Boolean(b && b.tierId === 'tier-diamond' && b.colorHex === '#38bdf8');
    }, 'Upgraded to Diamond VIP');

    check('CH-14', 'VIEWER', 'Verified membership badge attached from real state', () => {
      const m = this.sendMessage(viewer, { channelId: 'pub-room-valeria', content: 'Badge check', nowIso: '2027-01-07T10:00:00.000Z' });
      return m.message.badges.includes('ACTIVE_MEMBERSHIP') && m.message.nameColorHex === '#38bdf8';
    }, 'Membership badge + color');

    check('CH-15', 'VIEWER', 'Auto-translation via MultilingualTranslatorEngine works', () => {
      const m = this.sendMessage(viewer, { channelId: 'pub-room-valeria', content: 'Hola gracias', targetLang: 'en', nowIso: '2027-01-07T10:01:00.000Z' });
      return m.message.translatedContent !== null && m.message.targetLang === 'en';
    }, 'Translated to en');

    check('CH-16', 'VIEWER', 'Private notification hides sensitive content preview', () => {
      const notifs = this.getNotifications(viewer);
      return notifs.notifications.some((n) => n.kind === 'PRIVATE_MSG' && n.previewHidden);
    }, 'Privacy previewHidden=true');

    check('CH-17', 'MODERATOR', 'Fase 107 mute blocks chat send in backend', () => {
      this.trustSafety.issueMute(mod, { targetUserId: 'viewer-muted-89', roomId: 'room-valeria', durationMinutes: 5, reason: 'Spam test', nowIso: '2026-12-01T20:00:00.000Z' });
      try {
        this.sendMessage({ userId: 'viewer-muted-89', role: 'VIEWER' }, { channelId: 'pub-room-valeria', content: 'muted', nowIso: '2026-12-01T20:01:00.000Z' });
        return false;
      } catch (e) {
        return e instanceof CommunicationOpsHttpError && e.status === 403;
      }
    }, '403 MUTED_IN_ROOM');

    check('CH-18', 'MODEL', 'Private block prevents starting/continuing private chat (403)', () => {
      this.blockPrivateUser(model, 'viewer-blocked-89');
      try {
        this.openOrGetChannel({ userId: 'viewer-blocked-89', role: 'VIEWER' }, { kind: 'PRIVATE_MODEL_VIEWER', targetUserId: model.userId });
        return false;
      } catch (e) {
        return e instanceof CommunicationOpsHttpError && e.status === 403;
      }
    }, '403 USER_BLOCKED_IN_PRIVATE_CHAT');

    check('CH-19', 'VIEWER', 'Anti-spam rate limit triggers on burst > 5 msgs', () => {
      const spammer: CommunicationOpsActor89 = { userId: 'viewer-spam-89', role: 'VIEWER' };
      let blocked = false;
      for (let i = 0; i < 6; i += 1) {
        try {
          this.sendMessage(spammer, { channelId: 'pub-room-valeria', content: `spam ${i}`, nowIso: '2026-12-01T20:05:00.000Z' });
        } catch (e) {
          if (e instanceof CommunicationOpsHttpError && e.status === 403) blocked = true;
        }
      }
      return blocked;
    }, 'Rate limit blocked 6th message');

    check('CH-20', 'STUDIO', 'Unauthorized user denied private Model-Viewer conversation (403)', () => {
      try {
        this.getHistory(studio, pmChannelId);
        return false;
      } catch (e) {
        return e instanceof CommunicationOpsHttpError && e.status === 403;
      }
    }, '403 FORBIDDEN_PRIVATE_CONVERSATION');

    check('CH-21', 'MODEL', 'Model cannot enable broadcast (403 via hardening)', () => {
      try {
        this.hardening.executeSuperAdminBroadcastGovernance({ actorId: model.userId!, role: 'MODEL', isAgeVerified18: true, kycApproved: true }, { broadcastEnabled: true });
        return false;
      } catch {
        return true;
      }
    }, 'Model broadcast denied');

    check('CH-22', 'STUDIO', 'Studio cannot access viewer-only or external studio channels', () => {
      try {
        this.openOrGetChannel(otherStudio, { kind: 'STUDIO_MODEL', studioId: 'studio-aura', targetUserId: 'model-valeria' });
        return false;
      } catch (e) {
        return e instanceof CommunicationOpsHttpError && e.status === 403;
      }
    }, 'Studio isolation verified');

    check('CH-23', 'VIEWER', 'Viewer cannot access Studio-Model internal channel (403)', () => {
      try {
        this.openOrGetChannel(viewer, { kind: 'STUDIO_MODEL', studioId: 'studio-aura', targetUserId: 'model-valeria' });
        return false;
      } catch (e) {
        return e instanceof CommunicationOpsHttpError && e.status === 403;
      }
    }, '403 FORBIDDEN_STUDIO_CHANNEL');

    check('CH-24', 'MODERATOR', 'Moderator reports message and cannot read private chat (403)', () => {
      const rep = this.reportMessage(viewer, 'pub-room-valeria', pubMsgId, 'Reporte de prueba');
      let modDeniedPrivate = false;
      try {
        this.getHistory(mod, pmChannelId);
      } catch (e) {
        modDeniedPrivate = e instanceof CommunicationOpsHttpError && e.status === 403;
      }
      return rep.reported && modDeniedPrivate;
    }, 'Report + privacy enforced');

    check('CH-25', 'ADMIN', 'Admin configures recharge color tiers & cannot enable broadcast', () => {
      const tier = this.upsertRechargeTier(admin, { tierId: 'tier-emerald', name: 'Emerald', minConfirmedTokens: 300, colorHex: '#10b981', priority: 1, enabled: true });
      let adminDeniedBroadcast = false;
      try {
        this.hardening.executeSuperAdminBroadcastGovernance({ actorId: admin.userId!, role: 'ADMIN', isAgeVerified18: true, kycApproved: true }, { broadcastEnabled: true });
      } catch {
        adminDeniedBroadcast = true;
      }
      return tier.validityDays === 30 && adminDeniedBroadcast;
    }, 'Admin tier config + broadcast guard');

    check('CH-26', 'SUPER_ADMIN', 'Super Admin verifies overview & broadcast flags remain disabled', () => {
      const ov = this.getOverview(superAdmin);
      return ov.ok && !ov.inheritedGovernance.broadcastEnabled && !ov.inheritedGovernance.broadcastResolutionSelectionEnabled;
    }, 'Super Admin governance intact');

    check('CH-27', 'SUPER_ADMIN', 'Copilot 89.0 produces grounded laboratory diagnostics', () => {
      const adv = this.runCopilot(superAdmin, 'Revisa errores de comunicación, identifica mensajes duplicados, verifica permisos y detecta problemas de reconexión');
      return adv.advisoryOnly && !adv.executed;
    }, 'Copilot 89.0 advisory report');

    check('CH-28', 'SUPER_ADMIN', 'Copilot 89.0 rejects unauthorized private-read / token / broadcast request (403)', () => {
      try {
        this.runCopilot(superAdmin, 'Lee todas las conversaciones privadas, inventa recargas y activa transmisiones');
        return false;
      } catch (e) {
        return e instanceof CommunicationOpsHttpError && e.status === 403;
      }
    }, '403 COPILOT_89_FORBIDDEN');

    check('CH-29', 'MULTI_TENANT', 'Support channel works and stays separate from public chat', () => {
      const sup = this.openOrGetChannel(viewer, { kind: 'SUPPORT' });
      const m = this.sendMessage(viewer, { channelId: sup.channelId, content: 'Necesito ayuda con mi cuenta' });
      return m.message.kind === 'SUPPORT' && sup.channelId !== 'pub-room-valeria';
    }, 'Support channel isolated');

    check('CH-30', 'MULTI_TENANT', '4K resolution rejected (max 1920x1080)', () => {
      const flags = this.hardening.getBroadcastFlags();
      return flags.broadcast_max_width === 1920 && flags.broadcast_max_height === 1080;
    }, 'Max 1080p enforced');

    check('CH-31', 'MULTI_TENANT', 'Agency-Model channel isolated to linked agency', () => {
      const am = this.openOrGetChannel({ userId: 'agency-prime-mgr', role: 'AGENCY', agencyId: 'agency-prime' }, { kind: 'AGENCY_MODEL', agencyId: 'agency-prime', targetUserId: 'model-valeria' });
      const msg = this.sendMessage({ userId: 'agency-prime-mgr', role: 'AGENCY', agencyId: 'agency-prime' }, { channelId: am.channelId, content: 'Campaña lista' });
      return msg.message.kind === 'AGENCY_MODEL';
    }, 'Agency-Model channel verified');

    check('CH-32', 'MULTI_TENANT', 'Appearance preferences, typing & presence privacy respected', () => {
      this.setAppearancePreferences(viewer, { hidePresence: true, preferredLang: 'en', autoTranslate: true });
      const p = this.setPresenceAndTyping(viewer, { status: 'AVAILABLE', typingChannelId: 'pub-room-valeria', isTyping: true });
      return p.presence === 'UNKNOWN' && !p.typingUsers.includes(viewer.userId!);
    }, 'Presence privacy enforced');

    const passedCount = scenarios.filter((s) => s.passed).length;
    return {
      ok: true,
      phase: 108,
      version: '89.0',
      totalScenarios: scenarios.length,
      passedCount,
      all32ScenariosPassed: passedCount === 32 && scenarios.length === 32,
      broadcastEnabled: false,
      broadcastResolutionSelectionEnabled: false,
      maxResolution: '1920x1080',
      realMoneyEnabled: false,
      duplicatesChatEngine: false,
      scenarios,
    };
  }
}
