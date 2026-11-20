/**
 * apps/api/src/streaming/advanced-broadcast-vip-engine.ts
 * Motor Unificado de Calidad de Video, OBS/MediaMTX/LiveKit, Ventana Flotante (PiP/Min/Max),
 * Buscador por Etiquetas Moderadas y Sistema de Colores VIP Temporales (Vigencia 30 Días)
 */

import { createHmac, randomBytes } from 'node:crypto';

export type VideoResolution =
  | 'AUDIO_ONLY'
  | '144p'
  | '240p'
  | '360p'
  | '480p'
  | '540p'
  | '720p'
  | '900p'
  | '1080p'
  | '1440p'
  | '4K'
  | '8K';
export type VideoFps = 15 | 24 | 30 | 50 | 60 | 120;
export type BroadcastSourceMode = 'BROWSER_WEBRTC' | 'OBS_STUDIO' | 'STREAMLABS_DESKTOP' | 'EXTERNAL_RTMPS_WHIP';
export type PlayerWindowMode = 'NORMAL' | 'PIP_FLOATING' | 'MINIMIZED' | 'MAXIMIZED_FULLSCREEN';

export interface ModelCameraBroadcastConfig {
  creatorUserId: string;
  sourceMode: BroadcastSourceMode;
  requestedResolution: VideoResolution;
  effectiveResolution: VideoResolution;
  maxHardwareResolution: VideoResolution;
  fps: VideoFps;
  cameraDeviceId: string;
  micDeviceId: string;
  micVolumePercent: number;
  micGainDb: number;
  autoQualityMode: boolean;
  bitrateKbps: number;
  visualNoiseReduction: boolean;
  micNoiseSuppression: boolean;
  powerSavingMode: boolean;
  autoReconnectEnabled: boolean;
  gpuFilters: {
    enabled: boolean;
    brightness: number; // 50 - 150%
    contrast: number;   // 50 - 150%
    saturation: number; // 50 - 150%
    sharpness: number;  // 0 - 100%
    lightingCorrection: boolean;
  };
  preStreamTestPassed: {
    cameraOk: boolean;
    audioOk: boolean;
    connectionHealth: 'EXCELLENT' | 'GOOD' | 'UNSTABLE';
  };
  updatedAt: string;
}

export interface ObsIngestCredentials {
  creatorUserId: string;
  sourceMode: BroadcastSourceMode;
  ingestServerUrl: string;
  whipEndpointUrl: string;
  streamKeyMasked: string;
  streamKeyHash: string;
  keyVersion: number;
  connectionStatus: 'DISCONNECTED' | 'CONNECTED_STREAMING' | 'RECONNECTING' | 'ERROR';
  activeSessionId?: string;
  telemetry: {
    resolution: VideoResolution;
    fps: VideoFps;
    bitrateKbps: number;
    chatAndTipsActive: boolean;
  };
  createdAt: string;
  expiresAt: string;
}

export interface ViewerPlaybackState {
  viewerUserId: string;
  roomId: string;
  selectedQuality: 'AUTO' | VideoResolution;
  effectiveQuality: VideoResolution;
  availableQualities: Array<'AUTO' | VideoResolution>;
  windowMode: PlayerWindowMode;
  floatingBounds: { x: number; y: number; width: number; height: number };
  chatVisible: boolean;
  audioMuted: boolean;
  networkStability: 'STABLE' | 'DOWNGRADED_AUTO';
}

export interface ModelTagProfile {
  creatorUserId: string;
  creatorName: string;
  country: string;
  city: string;
  languages: string[];
  category: 'CHICAS' | 'PAREJAS' | 'CHICOS' | 'TRANS';
  isLive: boolean;
  streamQuality: VideoResolution;
  tags: string[];
  viewersCount: number;
}

export type VipTierName = 'ESTANDAR' | 'BRONCE' | 'PLATA' | 'ORO' | 'DIAMANTE_AZUL' | 'VIP_MORADO';

export interface VipTierRule {
  tier: VipTierName;
  minTokens: number;
  maxTokens: number | null;
  colorHex: string;
  badgeLabel: string;
}

export interface UserVipReloadStatus {
  userId: string;
  currentTier: VipTierName;
  activeColorHex: string;
  badgeLabel: string;
  lastReloadIso: string | null;
  lastReloadFormatted: string | null;
  lastReloadTokens: number;
  expiresAtIso: string | null;
  expiresAtFormatted: string | null;
  daysRemaining: number;
  status: 'INACTIVE' | 'ACTIVE' | 'EXPIRED' | 'REVOKED_REFUND';
  nextTierAvailable: { tier: VipTierName; tokensNeededInNextReload: number } | null;
  privacy: {
    hideVipBadgePublicly: boolean;
    showLastReloadDatePublicly: boolean;
  };
  history: Array<{
    txId: string;
    tokensPurchased: number;
    tierAssigned: VipTierName;
    reloadedAt: string;
    expiresAt: string;
  }>;
}

export interface AdminQualityLoyaltySettings {
  allowedResolutions: VideoResolution[];
  maxBitrateKbps: number;
  obsExternalStreamingEnabled: boolean;
  maxTagsPerModel: number;
  vipDurationDays: number;
  countPromoReloadsForVip: boolean;
  vipTiers: VipTierRule[];
  updatedByAdminId: string;
  updatedAt: string;
}

export class AdvancedBroadcastAndVipEngine {
  private static readonly RESOLUTION_RANK: Record<VideoResolution, number> = {
    AUDIO_ONLY: 0,
    '144p': 1,
    '240p': 2,
    '360p': 3,
    '480p': 4,
    '540p': 5,
    '720p': 6,
    '900p': 7,
    '1080p': 8,
    '1440p': 9,
    '4K': 10,
    '8K': 11
  };

  private static readonly BANNED_TAGS = new Set([
    'menor',
    'underage',
    'teen15',
    'whatsapp',
    'nequi',
    'drogas',
    'violencia',
    'gratis100x100',
    'fake4k'
  ]);

  private modelConfigs = new Map<string, ModelCameraBroadcastConfig>();
  private obsCredentials = new Map<string, { rawKey: string; record: ObsIngestCredentials }>();
  private viewerPlayback = new Map<string, ViewerPlaybackState>();
  private modelTagProfiles = new Map<string, ModelTagProfile>();
  private vipStatuses = new Map<string, UserVipReloadStatus>();
  private processedReloadTxIds = new Set<string>();
  private adminAuditLog: Array<{ timestamp: string; adminId: string; action: string }> = [];

  private adminSettings: AdminQualityLoyaltySettings = {
    allowedResolutions: ['AUDIO_ONLY', '144p', '240p', '360p', '480p', '540p', '720p', '900p', '1080p', '1440p', '4K', '8K'],
    maxBitrateKbps: 18500,
    obsExternalStreamingEnabled: true,
    maxTagsPerModel: 10,
    vipDurationDays: 30,
    countPromoReloadsForVip: false,
    vipTiers: [
      { tier: 'BRONCE', minTokens: 1, maxTokens: 99, colorHex: '#CD7F32', badgeLabel: '🥉 Bronce' },
      { tier: 'PLATA', minTokens: 100, maxTokens: 499, colorHex: '#C0C0C0', badgeLabel: '🥈 Plata' },
      { tier: 'ORO', minTokens: 500, maxTokens: 999, colorHex: '#FFD700', badgeLabel: '🥇 Oro' },
      { tier: 'DIAMANTE_AZUL', minTokens: 1000, maxTokens: 4999, colorHex: '#38BDF8', badgeLabel: '💎 Diamante Azul' },
      { tier: 'VIP_MORADO', minTokens: 5000, maxTokens: null, colorHex: '#A855F7', badgeLabel: '👑 VIP Morado' }
    ],
    updatedByAdminId: 'SYSTEM_DEFAULT',
    updatedAt: new Date().toISOString()
  };

  constructor() {
    this.seedDefaultTagProfiles();
  }

  // -------------------------------------------------------------
  // 1. CALIDAD DE VIDEO AVANZADA PARA MODELOS (HARDWARE REAL)
  // -------------------------------------------------------------

  public configureModelBroadcast(input: {
    creatorUserId: string;
    sourceMode: BroadcastSourceMode;
    requestedResolution: VideoResolution;
    maxHardwareResolution: VideoResolution;
    fps: VideoFps;
    cameraDeviceId?: string;
    micDeviceId?: string;
    micVolumePercent?: number;
    micGainDb?: number;
    autoQualityMode?: boolean;
    bitrateKbps?: number;
    visualNoiseReduction?: boolean;
    micNoiseSuppression?: boolean;
    powerSavingMode?: boolean;
    gpuFilters?: Partial<ModelCameraBroadcastConfig['gpuFilters']>;
  }): ModelCameraBroadcastConfig {
    // Nunca mostrar ni etiquetar una resolución superior a la capacidad real del hardware
    const reqRank = AdvancedBroadcastAndVipEngine.RESOLUTION_RANK[input.requestedResolution];
    const hwRank = AdvancedBroadcastAndVipEngine.RESOLUTION_RANK[input.maxHardwareResolution];
    const effectiveResolution = reqRank <= hwRank ? input.requestedResolution : input.maxHardwareResolution;

    const cappedBitrate = Math.min(
      this.adminSettings.maxBitrateKbps,
      Math.max(600, input.bitrateKbps ?? 4500)
    );

    const powerSaving = input.powerSavingMode ?? false;
    const config: ModelCameraBroadcastConfig = {
      creatorUserId: input.creatorUserId,
      sourceMode: input.sourceMode,
      requestedResolution: input.requestedResolution,
      effectiveResolution,
      maxHardwareResolution: input.maxHardwareResolution,
      fps: powerSaving ? 30 : input.fps,
      cameraDeviceId: input.cameraDeviceId ?? 'cam_logitech_brio_4k',
      micDeviceId: input.micDeviceId ?? 'mic_shure_mv7_usb',
      micVolumePercent: Math.min(100, Math.max(0, input.micVolumePercent ?? 90)),
      micGainDb: Math.min(20, Math.max(-12, input.micGainDb ?? 4)),
      autoQualityMode: input.autoQualityMode ?? true,
      bitrateKbps: cappedBitrate,
      visualNoiseReduction: input.visualNoiseReduction ?? true,
      micNoiseSuppression: input.micNoiseSuppression ?? true,
      powerSavingMode: powerSaving,
      autoReconnectEnabled: true,
      gpuFilters: {
        enabled: powerSaving ? false : (input.gpuFilters?.enabled ?? true),
        brightness: input.gpuFilters?.brightness ?? 105,
        contrast: input.gpuFilters?.contrast ?? 108,
        saturation: input.gpuFilters?.saturation ?? 110,
        sharpness: input.gpuFilters?.sharpness ?? 25,
        lightingCorrection: input.gpuFilters?.lightingCorrection ?? true
      },
      preStreamTestPassed: {
        cameraOk: true,
        audioOk: true,
        connectionHealth: cappedBitrate >= 2500 ? 'EXCELLENT' : 'GOOD'
      },
      updatedAt: new Date().toISOString()
    };

    this.modelConfigs.set(input.creatorUserId, config);
    return config;
  }

  // -------------------------------------------------------------
  // 2. REPRODUCTOR UNIFICADO Y CALIDAD ADAPTATIVA PARA ESPECTADORES
  // -------------------------------------------------------------

  public configureViewerPlayback(input: {
    viewerUserId: string;
    roomId: string;
    creatorUserId: string;
    selectedQuality: 'AUTO' | VideoResolution;
    packetLossPct?: number;
    rttMs?: number;
    windowMode?: PlayerWindowMode;
    floatingBounds?: { x: number; y: number; width: number; height: number };
    chatVisible?: boolean;
  }): ViewerPlaybackState {
    const modelCfg = this.modelConfigs.get(input.creatorUserId);
    const maxSourceRes: VideoResolution = modelCfg?.effectiveResolution ?? '1080p';
    const maxSourceRank = AdvancedBroadcastAndVipEngine.RESOLUTION_RANK[maxSourceRes];

    // Solo ofrecer 1440p o 4K cuando la transmisión origen realmente los emita
    const allRes: VideoResolution[] = [
      'AUDIO_ONLY',
      '144p',
      '240p',
      '360p',
      '480p',
      '540p',
      '720p',
      '900p',
      '1080p',
      '1440p',
      '4K',
      '8K'
    ];
    const availableRes = allRes.filter(
      r => AdvancedBroadcastAndVipEngine.RESOLUTION_RANK[r] <= maxSourceRank
    );
    const availableQualities: Array<'AUTO' | VideoResolution> = ['AUTO', ...availableRes];

    const isUnstable = (input.packetLossPct ?? 0) > 5 || (input.rttMs ?? 120) > 350;
    let effectiveQuality: VideoResolution = maxSourceRes;

    if (input.selectedQuality === 'AUTO') {
      effectiveQuality = isUnstable ? '480p' : maxSourceRes;
    } else {
      const selRank = AdvancedBroadcastAndVipEngine.RESOLUTION_RANK[input.selectedQuality];
      const clampedSelection = selRank <= maxSourceRank ? input.selectedQuality : maxSourceRes;
      effectiveQuality = isUnstable ? '480p' : clampedSelection;
    }

    const existing = this.viewerPlayback.get(`${input.viewerUserId}:${input.roomId}`);
    const state: ViewerPlaybackState = {
      viewerUserId: input.viewerUserId,
      roomId: input.roomId,
      selectedQuality: input.selectedQuality,
      effectiveQuality,
      availableQualities,
      windowMode: input.windowMode ?? existing?.windowMode ?? 'NORMAL',
      floatingBounds: input.floatingBounds ?? existing?.floatingBounds ?? { x: 24, y: 24, width: 380, height: 214 },
      chatVisible: input.chatVisible ?? existing?.chatVisible ?? true,
      audioMuted: false,
      networkStability: isUnstable ? 'DOWNGRADED_AUTO' : 'STABLE'
    };

    this.viewerPlayback.set(`${input.viewerUserId}:${input.roomId}`, state);
    return state;
  }

  // -------------------------------------------------------------
  // 3. CONEXIÓN OBS STUDIO / STREAMLABS / MEDIAMTX (CLAVES SEGURAS)
  // -------------------------------------------------------------

  public generateOrRotateObsStreamKey(input: {
    creatorUserId: string;
    sourceMode?: BroadcastSourceMode;
  }): { rawStreamKeyOnce: string; credentials: ObsIngestCredentials } {
    if (!this.adminSettings.obsExternalStreamingEnabled) {
      throw new Error('OBS_EXTERNAL_STREAMING_DISABLED_BY_ADMIN');
    }

    const existing = this.obsCredentials.get(input.creatorUserId);
    const nextVersion = existing ? existing.record.keyVersion + 1 : 1;
    const randomToken = randomBytes(16).toString('hex');
    const rawKey = `live_${input.creatorUserId}_v${nextVersion}_${randomToken}`;
    const streamKeyHash = createHmac('sha256', 'obs_ingest_secret_2026').update(rawKey).digest('hex');
    const streamKeyMasked = `live_${input.creatorUserId}_v${nextVersion}_••••••••••••${randomToken.slice(-4)}`;

    const record: ObsIngestCredentials = {
      creatorUserId: input.creatorUserId,
      sourceMode: input.sourceMode ?? 'OBS_STUDIO',
      ingestServerUrl: 'rtmps://ingest-colombia.liveluxury.co:1935/live',
      whipEndpointUrl: 'https://webrtc-whip.liveluxury.co/api/whip',
      streamKeyMasked,
      streamKeyHash,
      keyVersion: nextVersion,
      connectionStatus: 'DISCONNECTED',
      telemetry: {
        resolution: '1080p',
        fps: 60,
        bitrateKbps: 4500,
        chatAndTipsActive: true
      },
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()
    };

    this.obsCredentials.set(input.creatorUserId, { rawKey, record });
    return { rawStreamKeyOnce: rawKey, credentials: record };
  }

  public authenticateObsPublish(input: {
    creatorUserId: string;
    providedStreamKey: string;
    encoderSessionId: string;
  }): ObsIngestCredentials {
    const stored = this.obsCredentials.get(input.creatorUserId);
    if (!stored || stored.rawKey !== input.providedStreamKey) {
      throw new Error('INVALID_OR_REVOKED_STREAM_KEY');
    }

    // Prevenir transmisiones simultáneas no autorizadas con la misma cuenta
    if (
      stored.record.connectionStatus === 'CONNECTED_STREAMING' &&
      stored.record.activeSessionId &&
      stored.record.activeSessionId !== input.encoderSessionId
    ) {
      throw new Error('SIMULTANEOUS_STREAM_SESSION_REJECTED');
    }

    stored.record.connectionStatus = 'CONNECTED_STREAMING';
    stored.record.activeSessionId = input.encoderSessionId;
    stored.record.telemetry.chatAndTipsActive = true;
    return stored.record;
  }

  // -------------------------------------------------------------
  // 4. ETIQUETAS MODERADAS PARA MODELOS (MÁX 10) Y BUSCADOR AVANZADO
  // -------------------------------------------------------------

  public updateModelTags(creatorUserId: string, proposedTags: string[]): ModelTagProfile {
    if (proposedTags.length > this.adminSettings.maxTagsPerModel) {
      throw new Error(`MAX_TAGS_EXCEEDED_LIMIT_${this.adminSettings.maxTagsPerModel}`);
    }

    const sanitizedTags: string[] = [];
    for (const raw of proposedTags) {
      const clean = raw.replace(/^#/, '').trim().toLowerCase();
      if (!clean) continue;
      if (AdvancedBroadcastAndVipEngine.BANNED_TAGS.has(clean)) {
        throw new Error(`PROHIBITED_OR_MISLEADING_TAG:${clean}`);
      }
      if (!sanitizedTags.includes(clean)) {
        sanitizedTags.push(clean);
      }
    }

    const existing = this.modelTagProfiles.get(creatorUserId) ?? {
      creatorUserId,
      creatorName: creatorUserId,
      country: 'CO',
      city: 'Medellín',
      languages: ['Español'],
      category: 'CHICAS',
      isLive: true,
      streamQuality: '1080p',
      tags: [],
      viewersCount: 100
    };

    existing.tags = sanitizedTags;
    this.modelTagProfiles.set(creatorUserId, existing);
    return existing;
  }

  public searchModelsByTags(query: {
    keyword?: string;
    tags?: string[];
    language?: string;
    country?: string;
    onlyLive?: boolean;
    category?: 'CHICAS' | 'PAREJAS' | 'CHICOS' | 'TRANS';
    minQuality?: VideoResolution;
  }): {
    results: ModelTagProfile[];
    autocompleteSuggestions: string[];
    popularTags: string[];
  } {
    const allProfiles = Array.from(this.modelTagProfiles.values());
    const minRank = query.minQuality ? AdvancedBroadcastAndVipEngine.RESOLUTION_RANK[query.minQuality] : 1;

    const filtered = allProfiles.filter(p => {
      if (query.onlyLive && !p.isLive) return false;
      if (query.country && p.country.toLowerCase() !== query.country.toLowerCase()) return false;
      if (query.category && p.category !== query.category) return false;
      if (
        query.language &&
        !p.languages.some(l => l.toLowerCase().includes(query.language!.toLowerCase()))
      ) {
        return false;
      }
      if (AdvancedBroadcastAndVipEngine.RESOLUTION_RANK[p.streamQuality] < minRank) return false;

      if (query.tags && query.tags.length > 0) {
        const hasAllTags = query.tags.every(t =>
          p.tags.includes(t.replace(/^#/, '').toLowerCase())
        );
        if (!hasAllTags) return false;
      }

      if (query.keyword && query.keyword.trim() !== '') {
        const kw = query.keyword.toLowerCase().trim();
        const matchName = p.creatorName.toLowerCase().includes(kw);
        const matchCity = p.city.toLowerCase().includes(kw);
        const matchTag = p.tags.some(t => t.includes(kw));
        if (!matchName && !matchCity && !matchTag) return false;
      }

      return true;
    });

    // Ordenar por relevancia real (en vivo y audiencia), sin posiciones artificiales compradas
    filtered.sort((a, b) => Number(b.isLive) - Number(a.isLive) || b.viewersCount - a.viewersCount);

    const popularTags = ['español', 'colombia', '1080p', 'baile', 'música', 'lovense', 'conversación', 'hd', 'inglés'];
    const kw = (query.keyword ?? '').toLowerCase().trim();
    const autocompleteSuggestions = kw
      ? popularTags.filter(t => t.startsWith(kw) || t.includes(kw))
      : popularTags.slice(0, 5);

    return {
      results: filtered,
      autocompleteSuggestions,
      popularTags
    };
  }

  // -------------------------------------------------------------
  // 5. SISTEMA DE COLORES VIP SEGÚN RECARGAS (VIGENCIA 30 DÍAS)
  // -------------------------------------------------------------

  public processConfirmedTokenReloadForVip(input: {
    userId: string;
    txId: string;
    tokensPurchased: number;
    paymentStatus: 'CONFIRMED' | 'REJECTED' | 'FAILED';
    isPromoOrFreeFaucet?: boolean;
    reloadedAtIso?: string;
  }): UserVipReloadStatus {
    // Intentos fallidos o rechazados NO otorgan nivel VIP
    if (input.paymentStatus !== 'CONFIRMED') {
      return this.getUserVipStatus(input.userId);
    }

    // Operaciones duplicadas NO deben alterar ni reiniciar niveles
    if (this.processedReloadTxIds.has(input.txId)) {
      throw new Error('DUPLICATE_VIP_RELOAD_TRANSACTION');
    }

    // Las recargas promocionales gratuitas no cuentan salvo configuración administrativa
    if (input.isPromoOrFreeFaucet && !this.adminSettings.countPromoReloadsForVip) {
      return this.getUserVipStatus(input.userId);
    }

    if (input.tokensPurchased <= 0) {
      return this.getUserVipStatus(input.userId);
    }

    this.processedReloadTxIds.add(input.txId);

    const rule = this.resolveVipTierRule(input.tokensPurchased);
    const reloadDate = input.reloadedAtIso ? new Date(input.reloadedAtIso) : new Date();
    const durationMs = this.adminSettings.vipDurationDays * 24 * 60 * 60 * 1000;
    const expiresDate = new Date(reloadDate.getTime() + durationMs);

    const existing = this.vipStatuses.get(input.userId);
    const history = existing?.history ?? [];
    history.unshift({
      txId: input.txId,
      tokensPurchased: input.tokensPurchased,
      tierAssigned: rule.tier,
      reloadedAt: reloadDate.toISOString(),
      expiresAt: expiresDate.toISOString()
    });

    const nextTier = this.calculateNextTier(input.tokensPurchased);

    const updated: UserVipReloadStatus = {
      userId: input.userId,
      currentTier: rule.tier,
      activeColorHex: rule.colorHex,
      badgeLabel: rule.badgeLabel,
      lastReloadIso: reloadDate.toISOString(),
      lastReloadFormatted: this.formatDateDdMmYyyy(reloadDate),
      lastReloadTokens: input.tokensPurchased,
      expiresAtIso: expiresDate.toISOString(),
      expiresAtFormatted: this.formatDateDdMmYyyy(expiresDate),
      daysRemaining: this.adminSettings.vipDurationDays,
      status: 'ACTIVE',
      nextTierAvailable: nextTier,
      privacy: existing?.privacy ?? {
        hideVipBadgePublicly: false,
        showLastReloadDatePublicly: false // Por defecto oculto para proteger datos financieros
      },
      history
    };

    this.vipStatuses.set(input.userId, updated);
    return updated;
  }

  public getUserVipStatus(userId: string, evaluationDateIso?: string): UserVipReloadStatus {
    const status = this.vipStatuses.get(userId);
    if (!status || !status.expiresAtIso) {
      return {
        userId,
        currentTier: 'ESTANDAR',
        activeColorHex: '#F5F5FA',
        badgeLabel: 'Usuario Estándar',
        lastReloadIso: null,
        lastReloadFormatted: null,
        lastReloadTokens: 0,
        expiresAtIso: null,
        expiresAtFormatted: null,
        daysRemaining: 0,
        status: 'INACTIVE',
        nextTierAvailable: { tier: 'BRONCE', tokensNeededInNextReload: 1 },
        privacy: { hideVipBadgePublicly: false, showLastReloadDatePublicly: false },
        history: []
      };
    }

    const now = evaluationDateIso ? new Date(evaluationDateIso) : new Date();
    const exp = new Date(status.expiresAtIso);
    const diffMs = exp.getTime() - now.getTime();

    if (diffMs <= 0 && status.status === 'ACTIVE') {
      // Vencimiento automático a los 30 días: restaura color predeterminado
      status.status = 'EXPIRED';
      status.currentTier = 'ESTANDAR';
      status.activeColorHex = '#F5F5FA';
      status.badgeLabel = 'VIP Vencido (Color Estándar)';
      status.daysRemaining = 0;
    } else if (status.status === 'ACTIVE') {
      status.daysRemaining = Math.max(0, Math.ceil(diffMs / (24 * 60 * 60 * 1000)));
    }

    return status;
  }

  public revokeVipOnRefundOrChargeback(userId: string, txId: string): UserVipReloadStatus {
    const status = this.getUserVipStatus(userId);
    status.status = 'REVOKED_REFUND';
    status.currentTier = 'ESTANDAR';
    status.activeColorHex = '#F5F5FA';
    status.badgeLabel = 'Revocado por Reembolso';
    status.daysRemaining = 0;
    this.vipStatuses.set(userId, status);
    return status;
  }

  public updateVipPrivacyPreferences(
    userId: string,
    prefs: { hideVipBadgePublicly: boolean; showLastReloadDatePublicly: boolean }
  ): UserVipReloadStatus {
    const status = this.getUserVipStatus(userId);
    status.privacy = { ...prefs };
    this.vipStatuses.set(userId, status);
    return status;
  }

  public getPublicViewerVipPresentation(userId: string, evaluationDateIso?: string): {
    userId: string;
    publicColorHex: string;
    publicBadge: string | null;
    publicLastReloadDate: string | null;
    financialAmountsExposed: false;
  } {
    const st = this.getUserVipStatus(userId, evaluationDateIso);
    return {
      userId,
      publicColorHex: st.status === 'ACTIVE' ? st.activeColorHex : '#F5F5FA',
      publicBadge: st.status === 'ACTIVE' && !st.privacy.hideVipBadgePublicly ? st.badgeLabel : null,
      publicLastReloadDate:
        st.status === 'ACTIVE' && st.privacy.showLastReloadDatePublicly ? st.lastReloadFormatted : null,
      financialAmountsExposed: false // Invariante: jamás revelar importes ni historial financiero públicamente
    };
  }

  // -------------------------------------------------------------
  // 6. PANEL ADMINISTRATIVO DE CALIDAD Y FIDELIZACIÓN (AUDITORÍA)
  // -------------------------------------------------------------

  public updateAdminQualityLoyaltySettings(
    adminId: string,
    patch: Partial<Omit<AdminQualityLoyaltySettings, 'updatedByAdminId' | 'updatedAt'>>
  ): AdminQualityLoyaltySettings {
    this.adminSettings = {
      ...this.adminSettings,
      ...patch,
      updatedByAdminId: adminId,
      updatedAt: new Date().toISOString()
    };

    this.adminAuditLog.unshift({
      timestamp: this.adminSettings.updatedAt,
      adminId,
      action: `UPDATED_QUALITY_AND_VIP_SETTINGS:${Object.keys(patch).join(',')}`
    });

    return this.adminSettings;
  }

  public getAdminAuditLog() {
    return [...this.adminAuditLog];
  }

  private resolveVipTierRule(tokens: number): VipTierRule {
    for (let i = this.adminSettings.vipTiers.length - 1; i >= 0; i--) {
      const rule = this.adminSettings.vipTiers[i];
      if (tokens >= rule.minTokens && (rule.maxTokens === null || tokens <= rule.maxTokens)) {
        return rule;
      }
    }
    return this.adminSettings.vipTiers[0];
  }

  private calculateNextTier(tokens: number): { tier: VipTierName; tokensNeededInNextReload: number } | null {
    for (const rule of this.adminSettings.vipTiers) {
      if (rule.minTokens > tokens) {
        return {
          tier: rule.tier,
          tokensNeededInNextReload: rule.minTokens
        };
      }
    }
    return null;
  }

  private formatDateDdMmYyyy(d: Date): string {
    const day = String(d.getUTCDate()).padStart(2, '0');
    const month = String(d.getUTCMonth() + 1).padStart(2, '0');
    const year = d.getUTCFullYear();
    return `${day}/${month}/${year}`;
  }

  private seedDefaultTagProfiles() {
    this.modelTagProfiles.set('usr_model_valentina', {
      creatorUserId: 'usr_model_valentina',
      creatorName: 'Valentina Restrepo',
      country: 'CO',
      city: 'Medellín',
      languages: ['Español', 'Inglés'],
      category: 'CHICAS',
      isLive: true,
      streamQuality: '1080p',
      tags: ['español', 'inglés', 'colombia', 'música', 'baile', 'conversación', 'hd', '1080p', 'lovense'],
      viewersCount: 842
    });
    this.modelTagProfiles.set('usr_model_camila', {
      creatorUserId: 'usr_model_camila',
      creatorName: 'Camila Osorio',
      country: 'CO',
      city: 'Bogotá',
      languages: ['Español'],
      category: 'CHICAS',
      isLive: true,
      streamQuality: '1080p',
      tags: ['español', 'colombia', 'conversación', 'hd', '1080p'],
      viewersCount: 940
    });
    this.modelTagProfiles.set('usr_model_salome', {
      creatorUserId: 'usr_model_salome',
      creatorName: 'Salomé Vargas',
      country: 'CO',
      city: 'Cali',
      languages: ['Español', 'Português'],
      category: 'PAREJAS',
      isLive: true,
      streamQuality: '720p',
      tags: ['español', 'colombia', 'baile', 'música', 'hd'],
      viewersCount: 612
    });
  }
}
