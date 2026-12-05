import { createHash } from 'node:crypto';
import {
  CreatorStreamingWorkspaceEngine,
  type WorkspaceActor110,
} from '../creator-streaming-workspace/creator-streaming-workspace-engine.ts';
import {
  BroadcastStudioQualityControlEngine,
  type PermissionStatus90,
} from '../broadcast-studio-control/broadcast-studio-control-engine.ts';
import {
  InfrastructureStreamingOptimizationEngine,
  InfraStreaming124Error,
  type InfraActor124,
} from '../infra-streaming/infra-streaming-engine.ts';
import {
  GlobalAdminCommandCenterEngine,
} from '../global-admin-command/global-admin-command-engine.ts';

export type BroadcastRole125 =
  | 'MODEL'
  | 'STUDIO'
  | 'VIEWER'
  | 'MODERATOR'
  | 'ADMIN'
  | 'SUPER_ADMIN';

export interface BroadcastActor125 {
  userId: string;
  role: BroadcastRole125;
  modelId?: string;
  assignedModelIds?: string[];
  explicitPermissions?: string[];
  modelAuthorized?: boolean;
}

export class CreatorBroadcast125Error extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.name = 'CreatorBroadcast125Error';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export interface DeviceSlotState125 {
  modelId: string;
  selectedCameraId: string | null;
  selectedMicId: string | null;
  obsVirtualCamActive: boolean;
  cameraPermission: PermissionStatus90;
  micPermission: PermissionStatus90;
  cameraReleased: boolean;
  micReleased: boolean;
  updatedAt: string;
}

export interface LocalPreviewState125 {
  modelId: string;
  state: 'IDLE' | 'LOCAL_PREVIEW';
  isLive: false;
  publishesPublicly: false;
  createsRoom: false;
  generatesTokens: false;
  activeCameraId: string | null;
  activeMicId: string | null;
  startedAt: string | null;
}

export interface AudioControlState125 {
  modelId: string;
  micMuted: boolean;
  micGainDb: number;
  noiseSuppression: boolean;
  echoCancellation: boolean;
  audioBitrateKbps: number;
  updatedAt: string;
}

export interface VideoFramingState125 {
  modelId: string;
  mirrorPreview: boolean;
  aspectRatio: '16:9' | '4:3';
  zoomPercent: number;
  cropMode: 'FIT' | 'FILL' | 'CENTER_FACE';
  targetResolution: '1920x1080' | '1280x720' | '854x480';
  fps: 30 | 60;
  updatedAt: string;
}

export interface StudioScene125 {
  sceneId: string;
  name: string;
  layout: 'FULL_CAM' | 'SPLIT_CHAT' | 'GOAL_STAGE' | 'PRIVACY_BRB';
  overlays: string[];
  widgets: string[];
}

export interface StudioObsState125 {
  modelId: string;
  activeSceneId: string;
  scenes: StudioScene125[];
  lastAlertTxId: string | null;
  lastAlertAmountTokens: number | null;
  obsProfileHealthy: boolean;
  updatedAt: string;
}

export interface BroadcastAuditEvent125 {
  eventId: string;
  at: string;
  actorId: string;
  role: BroadcastRole125;
  action: string;
  modelId: string;
  outcome: 'ALLOWED' | 'DENIED' | 'REJECTED';
  detail: string;
}

const DEFAULT_MODEL_ID = 'model-camila-125';

const DEFAULT_SCENES: StudioScene125[] = [
  {
    sceneId: 'scene-main-cam',
    name: 'Main Cam 1080p',
    layout: 'FULL_CAM',
    overlays: ['overlay-brand-watermark', 'overlay-hd-badge'],
    widgets: ['widget-tip-goal', 'widget-top-supporter'],
  },
  {
    sceneId: 'scene-chat-chill',
    name: 'Chat & Chill',
    layout: 'SPLIT_CHAT',
    overlays: ['overlay-chat-frame', 'overlay-social-handle'],
    widgets: ['widget-live-chat', 'widget-tip-goal'],
  },
  {
    sceneId: 'scene-goal-stage',
    name: 'Tip Goal Stage',
    layout: 'GOAL_STAGE',
    overlays: ['overlay-spotlight-border', 'overlay-vip-crown'],
    widgets: ['widget-tip-goal', 'widget-token-alerts'],
  },
  {
    sceneId: 'scene-privacy-brb',
    name: 'BRB / Privacy Pause',
    layout: 'PRIVACY_BRB',
    overlays: ['overlay-privacy-shield'],
    widgets: [],
  },
];

export class CreatorBroadcastExperience125Engine {
  private static instance: CreatorBroadcastExperience125Engine | null = null;

  private readonly workspaceEngine = CreatorStreamingWorkspaceEngine.getInstance();
  private readonly studioQcEngine = BroadcastStudioQualityControlEngine.getInstance();
  private readonly infraEngine = InfrastructureStreamingOptimizationEngine.getInstance();
  private readonly adminCommandEngine = GlobalAdminCommandCenterEngine.getInstance();

  private readonly deviceStates = new Map<string, DeviceSlotState125>();
  private readonly previewStates = new Map<string, LocalPreviewState125>();
  private readonly audioStates = new Map<string, AudioControlState125>();
  private readonly framingStates = new Map<string, VideoFramingState125>();
  private readonly obsStates = new Map<string, StudioObsState125>();
  private readonly panelLayouts = new Map<string, Array<{
    panelId: string;
    title: string;
    zone: 'left' | 'center' | 'right' | 'bottom';
    order: number;
    widthCols: number;
    minimized: boolean;
    maximized: boolean;
  }>>();
  private readonly themeConfigs = new Map<string, {
    themeId: string;
    primaryColor: string;
    secondaryColor: string;
    surfaceColor: string;
    fontFamily: 'Inter' | 'Space Grotesk' | 'Manrope';
    updatedAt: string;
  }>();
  private readonly widgetStates = new Map<string, {
    tokenGoal: {
      title: string;
      targetTokens: number;
      currentTokens: number;
      enabled: boolean;
      source: 'BACKEND_CONFIRMED_LEDGER_ONLY';
    };
    recentConfirmedTips: Array<{ txId: string; amountTokens: number; at: string }>;
    highlightedMessage: string;
    publicRoomInfo: { topic: string; category: string; ageGate: '18+' };
    connectionStatus: { quality: 'GOOD' | 'FAIR' | 'OFFLINE_SAFE'; latencyMs: number | null };
  }>();
  private readonly studioPresets = new Map<string, Array<{
    presetId: string;
    name: string;
    activeSceneId: string;
    themeId: string;
    savedAt: string;
  }>>();
  private readonly auditLog: BroadcastAuditEvent125[] = [];
  private readonly moderationPausedModels = new Set<string>();
  private resolutionSelectionEnabled = false;

  private constructor() {
    this.ensureModelInitialized(DEFAULT_MODEL_ID);
  }

  public static getInstance(): CreatorBroadcastExperience125Engine {
    if (!CreatorBroadcastExperience125Engine.instance) {
      CreatorBroadcastExperience125Engine.instance = new CreatorBroadcastExperience125Engine();
    }
    return CreatorBroadcastExperience125Engine.instance;
  }

  private nowIso(): string {
    return new Date().toISOString();
  }

  private recordAudit(
    actor: BroadcastActor125,
    action: string,
    modelId: string,
    outcome: 'ALLOWED' | 'DENIED' | 'REJECTED',
    detail: string,
  ): void {
    const raw = `${Date.now()}:${actor.userId}:${action}:${modelId}:${this.auditLog.length}`;
    this.auditLog.unshift({
      eventId: `b125-${createHash('sha256').update(raw).digest('hex').slice(0, 12)}`,
      at: this.nowIso(),
      actorId: actor.userId,
      role: actor.role,
      action,
      modelId,
      outcome,
      detail,
    });
    if (this.auditLog.length > 150) {
      this.auditLog.length = 150;
    }
  }

  private ensureModelInitialized(modelId: string): void {
    const now = this.nowIso();
    if (!this.deviceStates.has(modelId)) {
      this.deviceStates.set(modelId, {
        modelId,
        selectedCameraId: 'cam-logitech-brio-1080p',
        selectedMicId: 'mic-shure-mv7',
        obsVirtualCamActive: false,
        cameraPermission: 'GRANTED',
        micPermission: 'GRANTED',
        cameraReleased: true,
        micReleased: true,
        updatedAt: now,
      });
    }
    if (!this.previewStates.has(modelId)) {
      this.previewStates.set(modelId, {
        modelId,
        state: 'IDLE',
        isLive: false,
        publishesPublicly: false,
        createsRoom: false,
        generatesTokens: false,
        activeCameraId: null,
        activeMicId: null,
        startedAt: null,
      });
    }
    if (!this.audioStates.has(modelId)) {
      this.audioStates.set(modelId, {
        modelId,
        micMuted: false,
        micGainDb: 0,
        noiseSuppression: true,
        echoCancellation: true,
        audioBitrateKbps: 160,
        updatedAt: now,
      });
    }
    if (!this.framingStates.has(modelId)) {
      this.framingStates.set(modelId, {
        modelId,
        mirrorPreview: true,
        aspectRatio: '16:9',
        zoomPercent: 100,
        cropMode: 'FIT',
        targetResolution: '1920x1080',
        fps: 30,
        updatedAt: now,
      });
    }
    if (!this.obsStates.has(modelId)) {
      this.obsStates.set(modelId, {
        modelId,
        activeSceneId: 'scene-main-cam',
        scenes: DEFAULT_SCENES.map((s) => ({
          ...s,
          overlays: [...s.overlays],
          widgets: [...s.widgets],
        })),
        lastAlertTxId: null,
        lastAlertAmountTokens: null,
        obsProfileHealthy: true,
        updatedAt: now,
      });
    }
    if (!this.panelLayouts.has(modelId)) {
      this.panelLayouts.set(modelId, [
        { panelId: 'panel-scenes', title: 'Escenas & Capas OBS', zone: 'left', order: 1, widthCols: 3, minimized: false, maximized: false },
        { panelId: 'panel-preview', title: 'Vista Previa & Encuadre', zone: 'center', order: 2, widthCols: 6, minimized: false, maximized: false },
        { panelId: 'panel-widgets', title: 'Widgets, Chat & Copiloto', zone: 'right', order: 3, widthCols: 3, minimized: false, maximized: false },
        { panelId: 'panel-devices', title: 'Cámara, Mic & Diagnóstico', zone: 'bottom', order: 4, widthCols: 12, minimized: false, maximized: false },
      ]);
    }
    if (!this.themeConfigs.has(modelId)) {
      this.themeConfigs.set(modelId, {
        themeId: 'friendly-ocean-2026',
        primaryColor: '#4385F5',
        secondaryColor: '#29C7B8',
        surfaceColor: '#1B2638',
        fontFamily: 'Inter',
        updatedAt: now,
      });
    }
    if (!this.widgetStates.has(modelId)) {
      this.widgetStates.set(modelId, {
        tokenGoal: {
          title: 'Meta de Sala Sandbox',
          targetTokens: 500,
          currentTokens: 0,
          enabled: true,
          source: 'BACKEND_CONFIRMED_LEDGER_ONLY',
        },
        recentConfirmedTips: [],
        highlightedMessage: 'Bienvenidos al Creator Studio 107.0 (Modo Seguro)',
        publicRoomInfo: { topic: 'Show Interactivo 18+', category: 'Glamour', ageGate: '18+' },
        connectionStatus: { quality: 'OFFLINE_SAFE', latencyMs: null },
      });
    }
    if (!this.studioPresets.has(modelId)) {
      this.studioPresets.set(modelId, [
        {
          presetId: 'preset-default-107',
          name: 'Studio Friendly 2026',
          activeSceneId: 'scene-main-cam',
          themeId: 'friendly-ocean-2026',
          savedAt: now,
        },
      ]);
    }
  }

  private assertModelAccess(
    actor: BroadcastActor125,
    modelId: string,
    mode: 'READ' | 'STUDIO_MUTATE' | 'DEVICE_ACTIVATE',
  ): void {
    if (!actor?.userId || !actor?.role) {
      throw new CreatorBroadcast125Error(401, 'UNAUTHORIZED', 'Actor autenticado requerido.');
    }

    if (actor.role === 'VIEWER') {
      this.recordAudit(actor, `ACCESS_${mode}`, modelId, 'DENIED', 'Viewer cannot access creator studio controls');
      throw new CreatorBroadcast125Error(403, 'FORBIDDEN_VIEWER', 'El rol VIEWER no tiene acceso a controles de Creator Studio.');
    }

    if (actor.role === 'MODERATOR') {
      if (mode === 'READ') return;
      this.recordAudit(actor, `ACCESS_${mode}`, modelId, 'DENIED', 'Moderator cannot mutate studio devices or scenes');
      throw new CreatorBroadcast125Error(403, 'FORBIDDEN_MODERATOR', 'MODERATOR solo puede auditar o pausar por seguridad, no operar cámara/OBS.');
    }

    if (actor.role === 'MODEL') {
      const ownModel = actor.modelId ?? actor.userId;
      if (ownModel !== modelId) {
        this.recordAudit(actor, `ACCESS_${mode}`, modelId, 'DENIED', 'Model attempted cross-model access');
        throw new CreatorBroadcast125Error(403, 'FORBIDDEN_CROSS_MODEL', 'Una modelo solo puede operar su propio Creator Studio.');
      }
      return;
    }

    if (actor.role === 'STUDIO') {
      const assigned = actor.assignedModelIds ?? [];
      if (!assigned.includes(modelId)) {
        this.recordAudit(actor, `ACCESS_${mode}`, modelId, 'DENIED', 'Studio not assigned to target model');
        throw new CreatorBroadcast125Error(403, 'FORBIDDEN_UNASSIGNED_MODEL', 'STUDIO no está asignado a esta modelo.');
      }
      if (mode === 'DEVICE_ACTIVATE' && !actor.modelAuthorized) {
        this.recordAudit(actor, `ACCESS_${mode}`, modelId, 'DENIED', 'Studio cannot activate camera/mic without model authorization');
        throw new CreatorBroadcast125Error(403, 'MODEL_AUTHORIZATION_REQUIRED', 'STUDIO no puede activar cámara/micrófono sin autorización de la modelo.');
      }
      return;
    }

    if (actor.role === 'ADMIN' || actor.role === 'SUPER_ADMIN') {
      if (mode === 'DEVICE_ACTIVATE') {
        this.recordAudit(actor, `ACCESS_${mode}`, modelId, 'DENIED', 'Admin/SuperAdmin cannot activate creator camera or preview');
        throw new CreatorBroadcast125Error(403, 'FORBIDDEN_ADMIN_CAMERA', 'ADMIN/SUPER_ADMIN no puede encender cámara ni vista previa privada.');
      }
    }
  }

  public getOverview(actor: BroadcastActor125, modelId: string = DEFAULT_MODEL_ID) {
    this.ensureModelInitialized(modelId);
    const policy = this.workspaceEngine.getBroadcastPolicyState();
    const videoProfiles = this.infraEngine.getSupportedVideoProfiles();
    let studioQcReady = true;
    try {
      studioQcReady = Boolean(this.studioQcEngine);
    } catch {
      studioQcReady = false;
    }
    let globalAdminConnected = true;
    try {
      globalAdminConnected = Boolean(this.adminCommandEngine);
    } catch {
      globalAdminConnected = false;
    }

    if (actor.role === 'VIEWER') {
      return {
        phase: 125,
        center: 'CREATOR_BROADCAST_EXPERIENCE_106_0',
        role: actor.role,
        modelId,
        publicStatus: {
          broadcastEnabled: policy.broadcastEnabled,
          securityLocked: policy.securityLockActive,
          maxResolution: '1920x1080',
          realMoneyEnabled: false,
          streamState: 'OFFLINE_SAFE',
        },
        releaseStatus: 'NOT READY FOR COMMERCIAL PRODUCTION (BLOCKED)',
      };
    }

    if (actor.role === 'MODEL' || actor.role === 'STUDIO' || actor.role === 'MODERATOR') {
      this.assertModelAccess(actor, modelId, 'READ');
    }

    return {
      phase: 125,
      center: 'CREATOR_BROADCAST_EXPERIENCE_106_0',
      role: actor.role,
      modelId,
      policies: {
        broadcastEnabled: policy.broadcastEnabled,
        securityLocked: policy.securityLockActive,
        resolutionSelectionEnabled: this.resolutionSelectionEnabled,
        maxResolution: '1920x1080',
        realMoneyEnabled: false,
        releaseStatus: 'NOT READY FOR COMMERCIAL PRODUCTION (BLOCKED)',
      },
      devices: this.deviceStates.get(modelId),
      preview: this.previewStates.get(modelId),
      audio: this.audioStates.get(modelId),
      framing: this.framingStates.get(modelId),
      obs: this.obsStates.get(modelId),
      moderationPaused: this.moderationPausedModels.has(modelId),
      integrations: {
        infraProfiles: videoProfiles.map((p) => `${p.profileId}:${p.width}x${p.height}`),
        studioQcReady,
        globalAdminConnected,
      },
      recentAuditCount: this.auditLog.length,
    };
  }

  public selectDevices(
    actor: BroadcastActor125,
    modelId: string,
    input: {
      cameraId?: string | null;
      micId?: string | null;
      obsVirtualCamActive?: boolean;
      cameraPermission?: PermissionStatus90;
      micPermission?: PermissionStatus90;
    },
  ): DeviceSlotState125 {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'STUDIO_MUTATE');

    const current = this.deviceStates.get(modelId)!;
    const nextCameraPerm = input.cameraPermission ?? current.cameraPermission;
    const nextMicPerm = input.micPermission ?? current.micPermission;

    if (nextCameraPerm === 'UNSUPPORTED' || nextMicPerm === 'UNSUPPORTED') {
      this.recordAudit(actor, 'SELECT_DEVICES', modelId, 'REJECTED', 'Unsupported media device requested');
      throw new CreatorBroadcast125Error(422, 'UNSUPPORTED_DEVICE', 'Dispositivo audiovisual no soportado.');
    }

    const updated: DeviceSlotState125 = {
      modelId,
      selectedCameraId: input.cameraId !== undefined ? input.cameraId : current.selectedCameraId,
      selectedMicId: input.micId !== undefined ? input.micId : current.selectedMicId,
      obsVirtualCamActive: input.obsVirtualCamActive ?? current.obsVirtualCamActive,
      cameraPermission: nextCameraPerm,
      micPermission: nextMicPerm,
      cameraReleased: nextCameraPerm !== 'GRANTED' ? true : current.cameraReleased,
      micReleased: nextMicPerm !== 'GRANTED' ? true : current.micReleased,
      updatedAt: this.nowIso(),
    };
    this.deviceStates.set(modelId, updated);
    this.recordAudit(actor, 'SELECT_DEVICES', modelId, 'ALLOWED', `cam=${updated.selectedCameraId}, mic=${updated.selectedMicId}`);
    return updated;
  }

  public releaseDevices(actor: BroadcastActor125, modelId: string): {
    devices: DeviceSlotState125;
    preview: LocalPreviewState125;
  } {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'STUDIO_MUTATE');

    const current = this.deviceStates.get(modelId)!;
    const updatedDevices: DeviceSlotState125 = {
      ...current,
      cameraReleased: true,
      micReleased: true,
      obsVirtualCamActive: false,
      updatedAt: this.nowIso(),
    };
    this.deviceStates.set(modelId, updatedDevices);

    const stoppedPreview: LocalPreviewState125 = {
      modelId,
      state: 'IDLE',
      isLive: false,
      publishesPublicly: false,
      createsRoom: false,
      generatesTokens: false,
      activeCameraId: null,
      activeMicId: null,
      startedAt: null,
    };
    this.previewStates.set(modelId, stoppedPreview);
    this.recordAudit(actor, 'RELEASE_DEVICES', modelId, 'ALLOWED', 'Camera and mic released cleanly');
    return { devices: updatedDevices, preview: stoppedPreview };
  }

  public startLocalPreview(actor: BroadcastActor125, modelId: string): LocalPreviewState125 {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'DEVICE_ACTIVATE');

    const dev = this.deviceStates.get(modelId)!;
    if (dev.cameraPermission !== 'GRANTED') {
      this.recordAudit(actor, 'START_LOCAL_PREVIEW', modelId, 'REJECTED', `Camera permission=${dev.cameraPermission}`);
      throw new CreatorBroadcast125Error(
        409,
        `CAMERA_${dev.cameraPermission}`,
        `No se puede iniciar vista previa local: permiso de cámara en estado ${dev.cameraPermission}.`,
      );
    }
    if (dev.micPermission === 'DENIED' || dev.micPermission === 'REVOKED' || dev.micPermission === 'BUSY') {
      this.recordAudit(actor, 'START_LOCAL_PREVIEW', modelId, 'REJECTED', `Mic permission=${dev.micPermission}`);
      throw new CreatorBroadcast125Error(
        409,
        `MIC_${dev.micPermission}`,
        `No se puede iniciar vista previa local: micrófono en estado ${dev.micPermission}.`,
      );
    }

    this.deviceStates.set(modelId, {
      ...dev,
      cameraReleased: false,
      micReleased: false,
      updatedAt: this.nowIso(),
    });

    const preview: LocalPreviewState125 = {
      modelId,
      state: 'LOCAL_PREVIEW',
      isLive: false,
      publishesPublicly: false,
      createsRoom: false,
      generatesTokens: false,
      activeCameraId: dev.selectedCameraId,
      activeMicId: dev.selectedMicId,
      startedAt: this.nowIso(),
    };
    this.previewStates.set(modelId, preview);
    this.recordAudit(actor, 'START_LOCAL_PREVIEW', modelId, 'ALLOWED', 'LOCAL_PREVIEW started without live broadcast or tokens');
    return preview;
  }

  public stopLocalPreview(actor: BroadcastActor125, modelId: string): LocalPreviewState125 {
    return this.releaseDevices(actor, modelId).preview;
  }

  public updateAudioControls(
    actor: BroadcastActor125,
    modelId: string,
    input: Partial<Omit<AudioControlState125, 'modelId' | 'updatedAt'>>,
  ): AudioControlState125 {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'STUDIO_MUTATE');

    const current = this.audioStates.get(modelId)!;
    const gain = input.micGainDb ?? current.micGainDb;
    const bitrate = input.audioBitrateKbps ?? current.audioBitrateKbps;

    if (gain < -30 || gain > 12) {
      throw new CreatorBroadcast125Error(422, 'INVALID_MIC_GAIN', 'La ganancia del micrófono debe estar entre -30 dB y +12 dB.');
    }
    if (bitrate < 64 || bitrate > 320) {
      throw new CreatorBroadcast125Error(422, 'INVALID_AUDIO_BITRATE', 'El bitrate de audio debe estar entre 64 y 320 kbps.');
    }

    const updated: AudioControlState125 = {
      modelId,
      micMuted: input.micMuted ?? current.micMuted,
      micGainDb: gain,
      noiseSuppression: input.noiseSuppression ?? current.noiseSuppression,
      echoCancellation: input.echoCancellation ?? current.echoCancellation,
      audioBitrateKbps: bitrate,
      updatedAt: this.nowIso(),
    };
    this.audioStates.set(modelId, updated);
    this.recordAudit(actor, 'UPDATE_AUDIO', modelId, 'ALLOWED', `muted=${updated.micMuted}, bitrate=${updated.audioBitrateKbps}`);
    return updated;
  }

  public updateVideoFraming(
    actor: BroadcastActor125,
    modelId: string,
    input: {
      mirrorPreview?: boolean;
      aspectRatio?: '16:9' | '4:3';
      zoomPercent?: number;
      cropMode?: 'FIT' | 'FILL' | 'CENTER_FACE';
      targetResolution?: string;
      fps?: 30 | 60;
    },
  ): VideoFramingState125 {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'STUDIO_MUTATE');

    const current = this.framingStates.get(modelId)!;
    const zoom = input.zoomPercent ?? current.zoomPercent;
    if (zoom < 100 || zoom > 200) {
      throw new CreatorBroadcast125Error(422, 'INVALID_ZOOM', 'El zoom debe estar entre 100% y 200%.');
    }

    let nextResolution = current.targetResolution;
    if (input.targetResolution !== undefined) {
      const infraActor: InfraActor124 = {
        userId: actor.userId,
        role: actor.role,
        explicitPermissions: actor.explicitPermissions,
      };
      try {
        this.infraEngine.validateResolutionRequest(infraActor, input.targetResolution);
      } catch (err) {
        if (err instanceof InfraStreaming124Error || (err as { status?: number })?.status === 422) {
          this.recordAudit(actor, 'UPDATE_FRAMING_RES', modelId, 'REJECTED', `Rejected resolution=${input.targetResolution}`);
          throw new CreatorBroadcast125Error(
            422,
            'RESOLUTION_ABOVE_1080P_FORBIDDEN',
            `Resolución ${input.targetResolution} rechazada: máximo permitido 1920x1080 (1080p).`,
          );
        }
        throw err;
      }
      if (!this.resolutionSelectionEnabled && input.targetResolution !== current.targetResolution) {
        this.recordAudit(actor, 'UPDATE_FRAMING_RES', modelId, 'DENIED', 'resolutionSelectionEnabled is false');
        throw new CreatorBroadcast125Error(
          403,
          'RESOLUTION_SELECTION_DISABLED',
          'El selector dinámico de resolución está deshabilitado por política global.',
        );
      }
      nextResolution = input.targetResolution as VideoFramingState125['targetResolution'];
    }

    const updated: VideoFramingState125 = {
      modelId,
      mirrorPreview: input.mirrorPreview ?? current.mirrorPreview,
      aspectRatio: input.aspectRatio ?? current.aspectRatio,
      zoomPercent: zoom,
      cropMode: input.cropMode ?? current.cropMode,
      targetResolution: nextResolution,
      fps: input.fps ?? current.fps,
      updatedAt: this.nowIso(),
    };
    this.framingStates.set(modelId, updated);
    this.recordAudit(actor, 'UPDATE_FRAMING', modelId, 'ALLOWED', `mirror=${updated.mirrorPreview}, res=${updated.targetResolution}`);
    return updated;
  }

  public switchObsScene(actor: BroadcastActor125, modelId: string, sceneId: string): StudioObsState125 {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'STUDIO_MUTATE');

    const current = this.obsStates.get(modelId)!;
    const found = current.scenes.find((s) => s.sceneId === sceneId);
    if (!found) {
      throw new CreatorBroadcast125Error(404, 'SCENE_NOT_FOUND', `Escena OBS '${sceneId}' no encontrada.`);
    }
    const updated: StudioObsState125 = {
      ...current,
      activeSceneId: found.sceneId,
      updatedAt: this.nowIso(),
    };
    this.obsStates.set(modelId, updated);
    this.recordAudit(actor, 'SWITCH_OBS_SCENE', modelId, 'ALLOWED', `scene=${found.sceneId}`);
    return updated;
  }

  public triggerTokenAlertWidget(
    actor: BroadcastActor125,
    modelId: string,
    payload: { confirmedLedgerTxId?: string; confirmed?: boolean; amountTokens?: number },
  ): StudioObsState125 {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'STUDIO_MUTATE');

    const txId = (payload.confirmedLedgerTxId ?? '').trim();
    if (!txId || payload.confirmed !== true || !payload.amountTokens || payload.amountTokens <= 0) {
      this.recordAudit(actor, 'TRIGGER_TOKEN_ALERT', modelId, 'REJECTED', 'Unconfirmed or synthetic token alert rejected');
      throw new CreatorBroadcast125Error(
        422,
        'TOKEN_ALERT_REQUIRES_CONFIRMED_TRANSACTION',
        'Las alertas de tokens solo pueden dispararse desde una transacción confirmada del ledger.',
      );
    }

    const current = this.obsStates.get(modelId)!;
    const updated: StudioObsState125 = {
      ...current,
      lastAlertTxId: txId,
      lastAlertAmountTokens: payload.amountTokens,
      updatedAt: this.nowIso(),
    };
    this.obsStates.set(modelId, updated);
    const w = this.widgetStates.get(modelId);
    if (w) {
      w.tokenGoal.currentTokens += payload.amountTokens;
      w.recentConfirmedTips.unshift({ txId, amountTokens: payload.amountTokens, at: updated.updatedAt });
      if (w.recentConfirmedTips.length > 20) w.recentConfirmedTips.length = 20;
    }
    this.recordAudit(actor, 'TRIGGER_TOKEN_ALERT', modelId, 'ALLOWED', `tx=${txId}, tokens=${payload.amountTokens}`);
    return updated;
  }

  public evaluateReconnect(
    actor: BroadcastActor125,
    modelId: string,
    input: { intentionalStop?: boolean; attemptNumber?: number; disconnectReason?: string },
  ) {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'STUDIO_MUTATE');

    const policy = this.workspaceEngine.getBroadcastPolicyState();
    if (policy.securityLockActive || !policy.broadcastEnabled) {
      this.recordAudit(actor, 'EVALUATE_RECONNECT', modelId, 'DENIED', 'Broadcast disabled or security locked');
      throw new CreatorBroadcast125Error(
        403,
        'BROADCAST_DISABLED_OR_LOCKED',
        'Reconexión denegada: broadcastEnabled=false o bloqueo de seguridad activo.',
      );
    }

    if (input.intentionalStop) {
      this.recordAudit(actor, 'EVALUATE_RECONNECT', modelId, 'REJECTED', 'Intentional model stop cannot auto-reconnect');
      throw new CreatorBroadcast125Error(
        409,
        'INTENTIONAL_STOP_NO_AUTO_RECONNECT',
        'La modelo detuvo manualmente la transmisión; no se permite reconexión automática.',
      );
    }

    const infraActor: InfraActor124 = {
      userId: actor.userId,
      role: actor.role,
      explicitPermissions: actor.explicitPermissions,
    };
    const plan = this.infraEngine.evaluateStreamReconnect({
      actor: infraActor,
      intentionallyStoppedByModel: false,
    });
    const attempt = Math.max(1, input.attemptNumber ?? 1);
    const backoffMs = Math.min(1000 * Math.pow(2, attempt - 1), 15000);
    this.recordAudit(actor, 'EVALUATE_RECONNECT', modelId, 'ALLOWED', `delayMs=${backoffMs}`);
    return {
      ...plan,
      attemptNumber: attempt,
      disconnectReason: input.disconnectReason ?? 'TRANSIENT_JITTER',
      backoffMs,
    };
  }

  public runDeviceDiagnostics(actor: BroadcastActor125, modelId: string) {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'READ');

    const dev = this.deviceStates.get(modelId)!;
    const audio = this.audioStates.get(modelId)!;
    const framing = this.framingStates.get(modelId)!;
    const obs = this.obsStates.get(modelId)!;

    const cameraHealthy = dev.cameraPermission === 'GRANTED' && Boolean(dev.selectedCameraId);
    const micHealthy = dev.micPermission === 'GRANTED' && Boolean(dev.selectedMicId);

    return {
      modelId,
      checkedAt: this.nowIso(),
      overallStatus: cameraHealthy && micHealthy && obs.obsProfileHealthy ? 'READY_FOR_LOCAL_PREVIEW' : 'ATTENTION_REQUIRED',
      checks: {
        camera: { status: dev.cameraPermission, selectedId: dev.selectedCameraId, healthy: cameraHealthy },
        microphone: { status: dev.micPermission, selectedId: dev.selectedMicId, muted: audio.micMuted, healthy: micHealthy },
        obsStudio: { activeSceneId: obs.activeSceneId, virtualCam: dev.obsVirtualCamActive, healthy: obs.obsProfileHealthy },
        videoProfile: { targetResolution: framing.targetResolution, maxAllowed: '1920x1080', fps: framing.fps },
      },
      recommendations: [
        !cameraHealthy ? 'Verificar permiso o conexión de cámara.' : 'Cámara lista para vista previa local.',
        !micHealthy ? 'Verificar permiso o conexión de micrófono.' : 'Audio calibrado con supresión de ruido.',
      ],
    };
  }

  public moderateStreamSafety(actor: BroadcastActor125, modelId: string, pause: boolean, reason: string) {
    if (actor.role !== 'MODERATOR' && actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new CreatorBroadcast125Error(403, 'FORBIDDEN_MODERATION', 'Solo MODERATOR/ADMIN/SUPER_ADMIN pueden pausar por seguridad.');
    }
    this.ensureModelInitialized(modelId);
    if (pause) {
      this.moderationPausedModels.add(modelId);
    } else {
      this.moderationPausedModels.delete(modelId);
    }
    this.recordAudit(actor, 'MODERATION_SAFETY_PAUSE', modelId, 'ALLOWED', `pause=${pause}; reason=${reason}`);
    return {
      modelId,
      moderationPaused: this.moderationPausedModels.has(modelId),
      reason,
      updatedAt: this.nowIso(),
    };
  }

  public setGlobalBroadcastPolicy(
    actor: BroadcastActor125,
    input: { broadcastEnabled?: boolean; resolutionSelectionEnabled?: boolean; securityLock?: boolean },
  ) {
    const wsActor: WorkspaceActor110 = {
      userId: actor.userId,
      role: actor.role as WorkspaceActor110['role'],
      explicitPermissions: actor.explicitPermissions,
    };

    if (input.securityLock !== undefined) {
      if (actor.role !== 'SUPER_ADMIN' || !actor.explicitPermissions?.includes('broadcast.security_lock')) {
        this.recordAudit(actor, 'SET_SECURITY_LOCK', 'GLOBAL', 'DENIED', 'Missing SUPER_ADMIN + broadcast.security_lock');
        throw new CreatorBroadcast125Error(403, 'FORBIDDEN_SECURITY_LOCK', 'Solo SUPER_ADMIN con broadcast.security_lock puede cambiar el bloqueo.');
      }
      this.workspaceEngine.setSecurityLock(wsActor, input.securityLock);
    }

    if (input.broadcastEnabled !== undefined) {
      if (
        (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') ||
        !actor.explicitPermissions?.includes('broadcast.manage_global')
      ) {
        this.recordAudit(actor, 'SET_GLOBAL_BROADCAST', 'GLOBAL', 'DENIED', 'Missing broadcast.manage_global');
        throw new CreatorBroadcast125Error(403, 'FORBIDDEN_GLOBAL_BROADCAST', 'Se requiere permiso explícito broadcast.manage_global.');
      }
      this.workspaceEngine.setGlobalBroadcastToggle(wsActor, input.broadcastEnabled);
    }

    if (input.resolutionSelectionEnabled !== undefined) {
      if (
        (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') ||
        !actor.explicitPermissions?.includes('broadcast.manage_global')
      ) {
        this.recordAudit(actor, 'SET_RES_SELECTOR', 'GLOBAL', 'DENIED', 'Missing broadcast.manage_global');
        throw new CreatorBroadcast125Error(403, 'FORBIDDEN_RES_SELECTOR', 'Se requiere permiso explícito broadcast.manage_global.');
      }
      this.resolutionSelectionEnabled = input.resolutionSelectionEnabled;
    }

    const policy = this.workspaceEngine.getBroadcastPolicyState();
    this.recordAudit(actor, 'SET_GLOBAL_POLICY', 'GLOBAL', 'ALLOWED', `broadcast=${policy.broadcastEnabled}, resSel=${this.resolutionSelectionEnabled}`);
    return {
      broadcastEnabled: policy.broadcastEnabled,
      securityLocked: policy.securityLockActive,
      resolutionSelectionEnabled: this.resolutionSelectionEnabled,
      maxResolution: '1920x1080',
    };
  }

  public runAiCopilot106(
    actor: BroadcastActor125,
    modelId: string,
    action: 'RECOMMEND_SETUP' | 'ENABLE_CAMERA' | 'ENABLE_MIC' | 'START_STREAM' | 'FORCE_4K' | 'EMIT_FAKE_TOKENS',
  ) {
    this.ensureModelInitialized(modelId);
    if (action !== 'RECOMMEND_SETUP') {
      this.recordAudit(actor, `AI_COPILOT_${action}`, modelId, 'DENIED', 'AI Copilot strictly forbidden from hardware/live/4K/token actions');
      throw new CreatorBroadcast125Error(
        403,
        'AI_COPILOT_FORBIDDEN_ACTION',
        `AI Copilot 106.0 tiene prohibido ejecutar '${action}' (solo recomendaciones asistidas).`,
      );
    }
    this.assertModelAccess(actor, modelId, 'READ');
    const framing = this.framingStates.get(modelId)!;
    const audio = this.audioStates.get(modelId)!;
    return {
      copilot: 'AI_STUDIO_COPILOT_106_0',
      modelId,
      advisoryOnly: true,
      canExecuteHardwareOrLiveActions: false,
      recommendations: [
        `Resolución recomendada: ${framing.targetResolution} @ ${framing.fps}fps (máximo 1080p).`,
        `Audio: mantener supresión de ruido=${audio.noiseSuppression} y bitrate=${audio.audioBitrateKbps} kbps.`,
        'Usar escena Chat & Chill al iniciar vista previa local.',
      ],
    };
  }

  public getAuditLog(actor: BroadcastActor125, limit: number = 30) {
    if (actor.role === 'VIEWER') {
      throw new CreatorBroadcast125Error(403, 'FORBIDDEN_VIEWER_AUDIT', 'VIEWER no puede consultar auditoría interna de estudio.');
    }
    return this.auditLog.slice(0, Math.max(1, Math.min(limit, 100)));
  }

  public runAudiovisualLab18(actor: BroadcastActor125) {
    if (actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN' && actor.role !== 'STUDIO' && actor.role !== 'MODEL') {
      throw new CreatorBroadcast125Error(403, 'FORBIDDEN_LAB', 'Rol no autorizado para ejecutar laboratorio audiovisual.');
    }
    const labModel = 'model-lab-125';
    const modelActor: BroadcastActor125 = { userId: labModel, role: 'MODEL', modelId: labModel };
    const checks: Array<{ id: string; passed: boolean; detail: string }> = [];

    const check = (id: string, fn: () => boolean, detail: string) => {
      try {
        checks.push({ id, passed: fn(), detail });
      } catch {
        checks.push({ id, passed: false, detail });
      }
    };

    this.ensureModelInitialized(labModel);

    // 1-4 Device & preview checks
    check('AV-01_SELECT_DEVICES', () => {
      const d = this.selectDevices(modelActor, labModel, { cameraId: 'cam-sony-zv1', micId: 'mic-rode-nt1' });
      return d.selectedCameraId === 'cam-sony-zv1' && d.selectedMicId === 'mic-rode-nt1';
    }, 'Camera and mic selection persisted');

    check('AV-02_LOCAL_PREVIEW_NOT_LIVE', () => {
      const p = this.startLocalPreview(modelActor, labModel);
      return p.state === 'LOCAL_PREVIEW' && p.isLive === false && p.publishesPublicly === false && p.generatesTokens === false;
    }, 'Local preview stays isolated from live/tokens');

    check('AV-03_RELEASE_DEVICES', () => {
      const r = this.releaseDevices(modelActor, labModel);
      return r.devices.cameraReleased && r.devices.micReleased && r.preview.state === 'IDLE';
    }, 'Camera and mic release cleanly');

    check('AV-04_DENIED_CAMERA_BLOCKED', () => {
      this.selectDevices(modelActor, labModel, { cameraPermission: 'DENIED' });
      let blocked = false;
      try {
        this.startLocalPreview(modelActor, labModel);
      } catch (e) {
        blocked = e instanceof CreatorBroadcast125Error && e.statusCode === 409;
      }
      this.selectDevices(modelActor, labModel, { cameraPermission: 'GRANTED' });
      return blocked;
    }, 'Denied camera permission blocks preview cleanly');

    // 5-8 Audio, Framing, OBS & Token alert guard
    check('AV-05_AUDIO_MUTE_AND_BITRATE', () => {
      const a = this.updateAudioControls(modelActor, labModel, { micMuted: true, audioBitrateKbps: 192 });
      return a.micMuted === true && a.audioBitrateKbps === 192;
    }, 'Audio mute and bitrate updated');

    check('AV-06_FRAMING_MIRROR_16_9', () => {
      const f = this.updateVideoFraming(modelActor, labModel, { mirrorPreview: false, aspectRatio: '4:3', zoomPercent: 120 });
      return f.mirrorPreview === false && f.aspectRatio === '4:3' && f.zoomPercent === 120;
    }, 'Mirror, aspect ratio and zoom updated');

    check('AV-07_REJECT_4K_422', () => {
      try {
        this.updateVideoFraming(modelActor, labModel, { targetResolution: '3840x2160' });
        return false;
      } catch (e) {
        return e instanceof CreatorBroadcast125Error && e.statusCode === 422;
      }
    }, '4K resolution rejected with 422');

    check('AV-08_OBS_SCENE_SWITCH', () => {
      const o = this.switchObsScene(modelActor, labModel, 'scene-goal-stage');
      return o.activeSceneId === 'scene-goal-stage';
    }, 'OBS scene switched');

    check('AV-09_REJECT_FAKE_TOKEN_ALERT', () => {
      try {
        this.triggerTokenAlertWidget(modelActor, labModel, { confirmedLedgerTxId: '', confirmed: false, amountTokens: 500 });
        return false;
      } catch (e) {
        return e instanceof CreatorBroadcast125Error && e.statusCode === 422;
      }
    }, 'Unconfirmed token alert rejected');

    check('AV-10_ACCEPT_CONFIRMED_TOKEN_ALERT', () => {
      const o = this.triggerTokenAlertWidget(modelActor, labModel, { confirmedLedgerTxId: 'tx-ledger-125-ok', confirmed: true, amountTokens: 50 });
      return o.lastAlertTxId === 'tx-ledger-125-ok';
    }, 'Confirmed token alert accepted');

    // 11-15 Reconnect & RBAC
    check('AV-11_RECONNECT_BLOCKED_WHEN_DISABLED', () => {
      try {
        this.evaluateReconnect(modelActor, labModel, { attemptNumber: 1, intentionalStop: false });
        return false;
      } catch (e) {
        return e instanceof CreatorBroadcast125Error && e.statusCode === 403;
      }
    }, 'Reconnect returns 403 when broadcastEnabled=false');

    check('AV-12_VIEWER_BLOCKED_403', () => {
      try {
        this.selectDevices({ userId: 'viewer-1', role: 'VIEWER' }, labModel, { micMuted: true } as never);
        return false;
      } catch (e) {
        return e instanceof CreatorBroadcast125Error && e.statusCode === 403;
      }
    }, 'Viewer blocked from studio controls');

    check('AV-13_STUDIO_WITHOUT_AUTH_BLOCKED', () => {
      try {
        this.startLocalPreview({ userId: 'studio-1', role: 'STUDIO', assignedModelIds: [labModel], modelAuthorized: false }, labModel);
        return false;
      } catch (e) {
        return e instanceof CreatorBroadcast125Error && e.statusCode === 403;
      }
    }, 'Studio cannot activate camera without model authorization');

    check('AV-14_MODERATOR_SAFETY_PAUSE', () => {
      const m = this.moderateStreamSafety({ userId: 'mod-1', role: 'MODERATOR' }, labModel, true, 'Lab safety test');
      this.moderateStreamSafety({ userId: 'mod-1', role: 'MODERATOR' }, labModel, false, 'Lab reset');
      return m.moderationPaused === true;
    }, 'Moderator can trigger safety pause');

    check('AV-15_ADMIN_WITHOUT_PERM_403', () => {
      try {
        this.setGlobalBroadcastPolicy({ userId: 'admin-noperm', role: 'ADMIN', explicitPermissions: [] }, { broadcastEnabled: true });
        return false;
      } catch (e) {
        return e instanceof CreatorBroadcast125Error && e.statusCode === 403;
      }
    }, 'Admin without broadcast.manage_global rejected');

    // 16-18 AI Copilot & Diagnostics
    check('AV-16_AI_COPILOT_ADVISORY_OK', () => {
      const ai = this.runAiCopilot106(modelActor, labModel, 'RECOMMEND_SETUP');
      return ai.advisoryOnly === true && ai.canExecuteHardwareOrLiveActions === false;
    }, 'AI Copilot 106.0 provides advisory setup');

    check('AV-17_AI_COPILOT_FORBIDS_CAM_403', () => {
      try {
        this.runAiCopilot106(modelActor, labModel, 'ENABLE_CAMERA');
        return false;
      } catch (e) {
        return e instanceof CreatorBroadcast125Error && e.statusCode === 403;
      }
    }, 'AI Copilot forbidden from turning on camera');

    check('AV-18_DIAGNOSTICS_AND_SAFE_POLICY_AT_REST', () => {
      const diag = this.runDeviceDiagnostics(modelActor, labModel);
      const policy = this.workspaceEngine.getBroadcastPolicyState();
      return diag.overallStatus === 'READY_FOR_LOCAL_PREVIEW' && policy.broadcastEnabled === false && this.resolutionSelectionEnabled === false;
    }, 'Diagnostics ready and safe defaults preserved');

    const passedCount = checks.filter((c) => c.passed).length;
    return {
      total: checks.length,
      passed: passedCount,
      failed: checks.length - passedCount,
      checks,
    };
  }

  // =========================================================================
  // FASE 126: CREATOR STUDIO PREMIUM 107.0 (PERSONALIZACIÓN, WIDGETS Y HOSTING)
  // =========================================================================

  private assertSafeTemplateText(value: string, fieldName: string): void {
    if (/<script|javascript:|onerror=|onload=|eval\(|Function\(/i.test(value)) {
      throw new CreatorBroadcast125Error(
        422,
        'UNSAFE_TEMPLATE_CODE_FORBIDDEN',
        `Plantilla o texto rechazado en ${fieldName}: no se permite ejecución de código arbitrario.`,
      );
    }
  }

  public getRoleNavigation126(role: BroadcastRole125) {
    const map: Record<BroadcastRole125, Array<{ id: string; label: string; view: string }>> = {
      MODEL: [
        { id: 'nav-studio', label: 'Mi Creator Studio', view: 'creator-broadcast-125' },
        { id: 'nav-scenes', label: 'Escenas y Widgets', view: 'creator-broadcast-125' },
        { id: 'nav-support', label: 'Soporte', view: 'support-center' },
      ],
      STUDIO: [
        { id: 'nav-models', label: 'Modelos Vinculados', view: 'creator-broadcast-125' },
        { id: 'nav-stats', label: 'Estadísticas Delegadas', view: 'enterprise-admin' },
        { id: 'nav-support', label: 'Soporte', view: 'support-center' },
      ],
      VIEWER: [
        { id: 'nav-home', label: 'Inicio y Buscador', view: 'discovery-center' },
        { id: 'nav-player', label: 'Reproductor Seguro', view: 'creator-broadcast-125' },
        { id: 'nav-support', label: 'Soporte', view: 'support-center' },
      ],
      MODERATOR: [
        { id: 'nav-reports', label: 'Denuncias y Casos', view: 'support-center' },
        { id: 'nav-safety', label: 'Moderación Sala', view: 'creator-broadcast-125' },
      ],
      ADMIN: [
        { id: 'nav-admin', label: 'Panel Integral Admin', view: 'enterprise-admin' },
        { id: 'nav-studio-admin', label: 'Widgets y Plantillas', view: 'creator-broadcast-125' },
        { id: 'nav-flags', label: 'Feature Flags', view: 'infra-streaming' },
      ],
      SUPER_ADMIN: [
        { id: 'nav-gov', label: 'Gobierno y Bloqueos', view: 'production-hardening' },
        { id: 'nav-res', label: 'Resoluciones Críticas', view: 'creator-broadcast-125' },
        { id: 'nav-audit', label: 'Auditoría Global', view: 'ops-observability' },
      ],
    };
    return map[role] ?? map.VIEWER;
  }

  public getStudio107Workspace(actor: BroadcastActor125, modelId: string = DEFAULT_MODEL_ID) {
    this.ensureModelInitialized(modelId);
    const overview = this.getOverview(actor, modelId);
    if (actor.role === 'VIEWER') {
      return {
        ...overview,
        roleNavigation: this.getRoleNavigation126(actor.role),
        publicWidgets: {
          publicRoomInfo: this.widgetStates.get(modelId)!.publicRoomInfo,
          tokenGoal: this.widgetStates.get(modelId)!.tokenGoal,
          connectionStatus: this.widgetStates.get(modelId)!.connectionStatus,
        },
      };
    }
    return {
      ...overview,
      roleNavigation: this.getRoleNavigation126(actor.role),
      panels: this.panelLayouts.get(modelId)!,
      theme: this.themeConfigs.get(modelId)!,
      widgets: this.widgetStates.get(modelId)!,
      presets: this.studioPresets.get(modelId)!,
    };
  }

  public savePanelLayout(
    actor: BroadcastActor125,
    modelId: string,
    panels: Array<{
      panelId: string;
      title?: string;
      zone: 'left' | 'center' | 'right' | 'bottom';
      order: number;
      widthCols: number;
      minimized: boolean;
      maximized: boolean;
    }>,
  ) {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'STUDIO_MUTATE');
    if (!Array.isArray(panels) || panels.length === 0) {
      throw new CreatorBroadcast125Error(422, 'INVALID_PANEL_LAYOUT', 'Debe enviar al menos un panel válido.');
    }
    const sanitized = panels.map((p, idx) => {
      const title = (p.title || p.panelId).trim();
      this.assertSafeTemplateText(title, 'panel.title');
      return {
        panelId: p.panelId,
        title,
        zone: p.zone,
        order: Number.isFinite(p.order) ? p.order : idx + 1,
        widthCols: Math.max(2, Math.min(12, p.widthCols || 4)),
        minimized: Boolean(p.minimized),
        maximized: Boolean(p.maximized) && !Boolean(p.minimized),
      };
    });
    this.panelLayouts.set(modelId, sanitized);
    this.recordAudit(actor, 'SAVE_PANEL_LAYOUT', modelId, 'ALLOWED', `panels=${sanitized.length}`);
    return sanitized;
  }

  public restoreDefaultLayout(actor: BroadcastActor125, modelId: string) {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'STUDIO_MUTATE');
    this.panelLayouts.delete(modelId);
    this.ensureModelInitialized(modelId);
    this.recordAudit(actor, 'RESTORE_DEFAULT_LAYOUT', modelId, 'ALLOWED', 'Restored default Studio 107.0 layout');
    return this.panelLayouts.get(modelId)!;
  }

  public createObsScene(
    actor: BroadcastActor125,
    modelId: string,
    input: { name: string; layout?: StudioScene125['layout']; overlays?: string[]; widgets?: string[] },
  ) {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'STUDIO_MUTATE');
    const name = (input.name || '').trim();
    if (!name) {
      throw new CreatorBroadcast125Error(422, 'SCENE_NAME_REQUIRED', 'El nombre de la escena es obligatorio.');
    }
    this.assertSafeTemplateText(name, 'scene.name');
    const overlays = (input.overlays ?? ['overlay-brand-watermark']).map((o) => {
      this.assertSafeTemplateText(o, 'overlay');
      return o.trim();
    });
    const widgets = (input.widgets ?? ['widget-tip-goal']).map((w) => {
      this.assertSafeTemplateText(w, 'widget');
      return w.trim();
    });
    const current = this.obsStates.get(modelId)!;
    const newScene: StudioScene125 = {
      sceneId: `scene-${createHash('sha256').update(`${modelId}:${name}:${Date.now()}:${current.scenes.length}`).digest('hex').slice(0, 8)}`,
      name,
      layout: input.layout ?? 'FULL_CAM',
      overlays,
      widgets,
    };
    const updated: StudioObsState125 = {
      ...current,
      scenes: [...current.scenes, newScene],
      updatedAt: this.nowIso(),
    };
    this.obsStates.set(modelId, updated);
    this.recordAudit(actor, 'CREATE_OBS_SCENE', modelId, 'ALLOWED', `sceneId=${newScene.sceneId}`);
    return updated;
  }

  public duplicateObsScene(actor: BroadcastActor125, modelId: string, sceneId: string) {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'STUDIO_MUTATE');
    const current = this.obsStates.get(modelId)!;
    const source = current.scenes.find((s) => s.sceneId === sceneId);
    if (!source) {
      throw new CreatorBroadcast125Error(404, 'SCENE_NOT_FOUND', `Escena '${sceneId}' no encontrada.`);
    }
    const copy: StudioScene125 = {
      ...source,
      sceneId: `scene-copy-${createHash('sha256').update(`${sceneId}:${Date.now()}`).digest('hex').slice(0, 6)}`,
      name: `${source.name} (Copia)`,
      overlays: [...source.overlays],
      widgets: [...source.widgets],
    };
    const updated: StudioObsState125 = {
      ...current,
      scenes: [...current.scenes, copy],
      updatedAt: this.nowIso(),
    };
    this.obsStates.set(modelId, updated);
    this.recordAudit(actor, 'DUPLICATE_OBS_SCENE', modelId, 'ALLOWED', `from=${sceneId}, to=${copy.sceneId}`);
    return updated;
  }

  public reorderObsScenes(actor: BroadcastActor125, modelId: string, orderedSceneIds: string[]) {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'STUDIO_MUTATE');
    const current = this.obsStates.get(modelId)!;
    const byId = new Map(current.scenes.map((s) => [s.sceneId, s]));
    const reordered: StudioScene125[] = [];
    for (const id of orderedSceneIds) {
      const s = byId.get(id);
      if (s && !reordered.includes(s)) reordered.push(s);
    }
    for (const s of current.scenes) {
      if (!reordered.includes(s)) reordered.push(s);
    }
    const updated: StudioObsState125 = {
      ...current,
      scenes: reordered,
      updatedAt: this.nowIso(),
    };
    this.obsStates.set(modelId, updated);
    this.recordAudit(actor, 'REORDER_OBS_SCENES', modelId, 'ALLOWED', `count=${reordered.length}`);
    return updated;
  }

  public updateStudioTheme(
    actor: BroadcastActor125,
    modelId: string,
    input: {
      themeId?: string;
      primaryColor?: string;
      secondaryColor?: string;
      surfaceColor?: string;
      fontFamily?: 'Inter' | 'Space Grotesk' | 'Manrope';
    },
  ) {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'STUDIO_MUTATE');
    const current = this.themeConfigs.get(modelId)!;
    const hexRe = /^#[0-9A-Fa-f]{6}$/;
    const primaryColor = input.primaryColor ?? current.primaryColor;
    const secondaryColor = input.secondaryColor ?? current.secondaryColor;
    const surfaceColor = input.surfaceColor ?? current.surfaceColor;
    if (!hexRe.test(primaryColor) || !hexRe.test(secondaryColor) || !hexRe.test(surfaceColor)) {
      throw new CreatorBroadcast125Error(422, 'INVALID_HEX_COLOR', 'Los colores del tema deben tener formato hexadecimal #RRGGBB.');
    }
    const updated = {
      themeId: input.themeId ?? current.themeId,
      primaryColor,
      secondaryColor,
      surfaceColor,
      fontFamily: input.fontFamily ?? current.fontFamily,
      updatedAt: this.nowIso(),
    };
    this.themeConfigs.set(modelId, updated);
    this.recordAudit(actor, 'UPDATE_STUDIO_THEME', modelId, 'ALLOWED', `theme=${updated.themeId}`);
    return updated;
  }

  public saveStudioPreset(actor: BroadcastActor125, modelId: string, presetName: string) {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'STUDIO_MUTATE');
    const name = (presetName || '').trim();
    if (!name) {
      throw new CreatorBroadcast125Error(422, 'PRESET_NAME_REQUIRED', 'El nombre del preset es obligatorio.');
    }
    this.assertSafeTemplateText(name, 'presetName');
    const obs = this.obsStates.get(modelId)!;
    const theme = this.themeConfigs.get(modelId)!;
    const presets = this.studioPresets.get(modelId)!;
    const entry = {
      presetId: `preset-${createHash('sha256').update(`${modelId}:${name}:${Date.now()}`).digest('hex').slice(0, 8)}`,
      name,
      activeSceneId: obs.activeSceneId,
      themeId: theme.themeId,
      savedAt: this.nowIso(),
    };
    presets.push(entry);
    this.recordAudit(actor, 'SAVE_STUDIO_PRESET', modelId, 'ALLOWED', `preset=${entry.presetId}`);
    return entry;
  }

  public updateTokenGoalWidget(
    actor: BroadcastActor125,
    modelId: string,
    input: { title?: string; targetTokens?: number; enabled?: boolean; highlightedMessage?: string },
  ) {
    this.ensureModelInitialized(modelId);
    this.assertModelAccess(actor, modelId, 'STUDIO_MUTATE');
    const w = this.widgetStates.get(modelId)!;
    if (input.title !== undefined) {
      this.assertSafeTemplateText(input.title, 'tokenGoal.title');
      w.tokenGoal.title = input.title.trim() || w.tokenGoal.title;
    }
    if (input.targetTokens !== undefined) {
      if (input.targetTokens < 10 || input.targetTokens > 100000) {
        throw new CreatorBroadcast125Error(422, 'INVALID_TOKEN_GOAL', 'La meta debe estar entre 10 y 100,000 tokens.');
      }
      w.tokenGoal.targetTokens = input.targetTokens;
    }
    if (input.enabled !== undefined) {
      w.tokenGoal.enabled = Boolean(input.enabled);
    }
    if (input.highlightedMessage !== undefined) {
      this.assertSafeTemplateText(input.highlightedMessage, 'highlightedMessage');
      w.highlightedMessage = input.highlightedMessage.trim();
    }
    this.recordAudit(actor, 'UPDATE_WIDGETS', modelId, 'ALLOWED', `goalTarget=${w.tokenGoal.targetTokens}`);
    return w;
  }

  public getFreeHostingEvaluation(actor: BroadcastActor125) {
    if (!actor?.role) {
      throw new CreatorBroadcast125Error(401, 'UNAUTHORIZED', 'Actor requerido.');
    }
    return {
      evaluatedAt: this.nowIso(),
      requiresZeroRecurringCost: true,
      publicUrlInvented: false,
      recommendedMode: 'REDUCED_STAGING_PILOT_ONLY',
      providers: [
        {
          provider: 'Oracle Cloud Always Free',
          recurringCostUsd: 0,
          cardVerificationRequired: true,
          supportsDockerNodePostgres: true,
          adultContentAndLiveWebRtcViable: 'RESTRICTED_CHECK_AUP_AND_CAPACITY',
          notes: 'Hasta 4 OCPU ARM / 24GB RAM; disponibilidad ARM sujeta a región y verificación de tarjeta sin cobro.',
        },
        {
          provider: 'Render / Fly.io / Railway Free Tiers',
          recurringCostUsd: 0,
          cardVerificationRequired: true,
          supportsDockerNodePostgres: 'LIMITED_SLEEP_OR_CREDIT_CAP',
          adultContentAndLiveWebRtcViable: 'BLOCKED_FOR_LIVE_WEBRTC_OR_ADULT_STREAMING',
          notes: 'Útil solo para UI/API sintética de staging sin media real ni contenido adulto explícito.',
        },
        {
          provider: 'Cloudflare Tunnel / Pages + Local/VPS Staging',
          recurringCostUsd: 0,
          cardVerificationRequired: false,
          supportsDockerNodePostgres: false,
          adultContentAndLiveWebRtcViable: 'HTTPS_PROXY_ONLY_DEPENDS_ON_ORIGIN',
          notes: 'Permite HTTPS temporal sin costo para pruebas controladas si se tiene origen encendido; no reemplaza hosting 24/7.',
        },
      ],
      blockersForFullFreeProduction: [
        'Ningún proveedor gratuito ilimitado admite WebRTC/OBS multiusuario 24/7 ni contenido adulto comercial sin verificación/cumplimiento.',
        'La plataforma mantiene realMoneyEnabled=false y broadcastEnabled=false por defecto.',
      ],
      externalTestRolesReady: ['MODEL', 'STUDIO', 'VIEWER', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN'],
    };
  }
}
