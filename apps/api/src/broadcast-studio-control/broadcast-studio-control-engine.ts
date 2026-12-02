import { createHash, randomBytes } from 'node:crypto';
import {
  ProductionHardeningSuperAdminEngine,
  type CanonicalRole82,
  type RoleActorContext82,
} from '../production-hardening/production-hardening-engine.ts';
import { CreatorStudioBroadcastSupportEngine } from '../creator-studio-ops/creator-studio-ops-engine.ts';

export type DeviceKind90 = 'CAMERA' | 'VIRTUAL_CAMERA' | 'MICROPHONE';
export type PermissionStatus90 = 'GRANTED' | 'DENIED' | 'REVOKED' | 'BUSY' | 'DISCONNECTED' | 'UNSUPPORTED';

export interface MediaDeviceEntry90 {
  deviceId: string;
  kind: DeviceKind90;
  label: string;
  isSynthetic: boolean;
  connected: boolean;
}

export interface CreatorDevicePreferences90 {
  modelId: string;
  preferredCameraId: string | null;
  preferredMicId: string | null;
  localVolume: number;
  mirrorPreview: boolean;
  aspectRatio: '16:9' | '4:3';
  updatedAt: string;
}

export interface LocalPreviewSession90 {
  sessionId: string;
  modelId: string;
  cameraId: string | null;
  micId: string | null;
  micMuted: boolean;
  audioLevelDb: number | null;
  active: boolean;
  publishesPublicly: false;
  createsRoom: false;
  generatesTokens: false;
  startedAt: string;
  stoppedAt: string | null;
}

export interface ObsStreamKeyRecord90 {
  modelId: string;
  keyId: string;
  maskedPreview: string;
  keyHash: string;
  protocol: 'RTMPS';
  ingestAllowed: false;
  revoked: boolean;
  rotatedAt: string;
}

export interface PlayerQualityState90 {
  viewerId: string;
  volume: number;
  muted: boolean;
  theaterMode: boolean;
  fullscreen: boolean;
  miniPlayer: boolean;
  accessRevoked: boolean;
  activeResolutionLabel: '720p_SYNTHETIC' | '480p_SYNTHETIC' | 'NONE';
}

export interface BroadcastStudioActor90 extends Partial<RoleActorContext82> {
  userId?: string;
  actorId?: string;
  role: CanonicalRole82 | 'ANONYMOUS';
  studioId?: string;
  tenantId?: string;
}

export class BroadcastStudioHttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'BroadcastStudioHttpError';
    this.status = status;
    this.code = code;
  }
}

export class BroadcastStudioQualityControlEngine {
  private static instance: BroadcastStudioQualityControlEngine | null = null;

  private readonly hardening = ProductionHardeningSuperAdminEngine.getInstance();
  private readonly studioOps = CreatorStudioBroadcastSupportEngine.getInstance();

  private devicePrefs = new Map<string, CreatorDevicePreferences90>();
  private previewSessions = new Map<string, LocalPreviewSession90>();
  private obsKeys = new Map<string, ObsStreamKeyRecord90>();
  private studioModelLinks = new Map<string, Set<string>>();
  private playerStates = new Map<string, PlayerQualityState90>();
  private securityEvents: Array<{ id: string; event: string; actorId: string; role: string; detail: string; createdAt: string }> = [];
  private seq = 1;

  private constructor() {
    this.seedDefaults();
  }

  static getInstance(): BroadcastStudioQualityControlEngine {
    if (!this.instance) {
      this.instance = new BroadcastStudioQualityControlEngine();
    }
    return this.instance;
  }

  private nextId(prefix: string): string {
    const id = `${prefix}-${String(this.seq).padStart(4, '0')}`;
    this.seq += 1;
    return id;
  }

  private idOf(actor: BroadcastStudioActor90): string {
    return actor.userId || actor.actorId || 'unknown';
  }

  private studioOf(actor: BroadcastStudioActor90): string | undefined {
    return actor.studioId || actor.tenantId;
  }

  private seedDefaults(): void {
    this.studioModelLinks.set('studio-aura', new Set(['model-valeria', 'model-camila', 'demo-model-90']));
    this.issueOrRotateObsKey({ userId: 'model-valeria', role: 'MODEL' }, 'model-valeria');
    this.recordSecurityEvent('STUDIO_ENGINE_INIT', 'super-admin-01', 'SUPER_ADMIN', 'Fase 109 initialized with broadcast_enabled=false & max 1080p.');
  }

  private recordSecurityEvent(event: string, actorId: string, role: string, detail: string) {
    this.securityEvents.unshift({
      id: this.nextId('bs-sec'),
      event,
      actorId,
      role,
      detail,
      createdAt: new Date().toISOString(),
    });
    if (this.securityEvents.length > 250) this.securityEvents.length = 250;
  }

  getOverview(actor: BroadcastStudioActor90) {
    const flags = this.hardening.getBroadcastFlags();
    const legacy = this.studioOps.getFeatureFlagsAndPolicy();
    return {
      ok: true,
      phase: 109,
      version: '90.0',
      reusedEngines: {
        hardeningEngine: 'ProductionHardeningSuperAdminEngine',
        studioOpsEngine: 'CreatorStudioBroadcastSupportEngine',
        duplicatesStreamingOrObsEngine: false,
      },
      broadcastGovernance: {
        broadcastEnabled: flags.broadcast_enabled,
        broadcastResolutionSelectionEnabled: flags.broadcast_resolution_selection_enabled,
        maxWidth: flags.broadcast_max_width,
        maxHeight: flags.broadcast_max_height,
        maxResolution: '1920x1080',
        superAdminExclusive: true,
        realMoneyEnabled: false,
      },
      legacyPolicyLink: {
        broadcastEnabled: legacy.broadcast_enabled,
      },
      actor: {
        userId: this.idOf(actor),
        role: actor.role,
      },
      metrics: {
        activeLocalPreviews: Array.from(this.previewSessions.values()).filter((s) => s.active).length,
        protectedObsKeys: this.obsKeys.size,
        savedDeviceProfiles: this.devicePrefs.size,
        securityEventsCount: this.securityEvents.length,
      },
    };
  }

  // Local device preview (NEVER publishes video, NEVER creates room or tokens)
  startLocalPreview(
    actor: BroadcastStudioActor90,
    input: {
      modelId?: string;
      cameraId?: string | null;
      micId?: string | null;
      permissionStatus?: PermissionStatus90;
      measuredAudioLevelDb?: number | null;
    },
  ): LocalPreviewSession90 {
    const actorId = this.idOf(actor);
    const targetModelId = input.modelId || actorId;

    if (actor.role !== 'MODEL') {
      this.recordSecurityEvent('UNAUTHORIZED_PREVIEW_ATTEMPT', actorId, actor.role, `Tried to start preview for ${targetModelId}`);
      throw new BroadcastStudioHttpError(403, 'FORBIDDEN_DEVICE_PREVIEW', `Role ${actor.role} cannot start creator camera/microphone preview.`);
    }
    if (targetModelId !== actorId) {
      this.recordSecurityEvent('CROSS_MODEL_CAMERA_ATTEMPT', actorId, actor.role, `Tried to access camera of ${targetModelId}`);
      throw new BroadcastStudioHttpError(403, 'FORBIDDEN_CROSS_MODEL_CAMERA', 'Cannot access another creator camera or microphone.');
    }

    const perm = input.permissionStatus || 'GRANTED';
    if (perm !== 'GRANTED') {
      throw new BroadcastStudioHttpError(422, `DEVICE_PERMISSION_${perm}`, `Device access unavailable (${perm}). No capture started.`);
    }

    const session: LocalPreviewSession90 = {
      sessionId: this.nextId('prev'),
      modelId: targetModelId,
      cameraId: input.cameraId ?? 'virtual-cam-lab-01',
      micId: input.micId ?? 'virtual-mic-lab-01',
      micMuted: false,
      audioLevelDb: input.measuredAudioLevelDb ?? null,
      active: true,
      publishesPublicly: false,
      createsRoom: false,
      generatesTokens: false,
      startedAt: new Date().toISOString(),
      stoppedAt: null,
    };
    this.previewSessions.set(session.sessionId, session);
    return session;
  }

  updateLocalPreview(
    actor: BroadcastStudioActor90,
    sessionId: string,
    input: { micMuted?: boolean; stop?: boolean; disconnected?: boolean },
  ): LocalPreviewSession90 {
    const actorId = this.idOf(actor);
    const session = this.previewSessions.get(sessionId);
    if (!session) throw new BroadcastStudioHttpError(404, 'PREVIEW_NOT_FOUND', 'Preview session not found.');
    if (session.modelId !== actorId) {
      throw new BroadcastStudioHttpError(403, 'FORBIDDEN_CROSS_MODEL_CAMERA', 'Cannot modify another creator preview session.');
    }
    if (input.disconnected) {
      session.active = false;
      session.stoppedAt = new Date().toISOString();
      throw new BroadcastStudioHttpError(409, 'DEVICE_DISCONNECTED', 'Audio/video device disconnected; resources released safely.');
    }
    if (typeof input.micMuted === 'boolean') session.micMuted = input.micMuted;
    if (input.stop) {
      session.active = false;
      session.stoppedAt = new Date().toISOString();
    }
    return session;
  }

  saveDevicePreferences(
    actor: BroadcastStudioActor90,
    prefs: Partial<CreatorDevicePreferences90>,
  ): CreatorDevicePreferences90 {
    if (actor.role !== 'MODEL' && actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new BroadcastStudioHttpError(403, 'FORBIDDEN_PREFS_SAVE', `Role ${actor.role} cannot save creator device preferences.`);
    }
    const modelId = prefs.modelId || this.idOf(actor);
    const saved: CreatorDevicePreferences90 = {
      modelId,
      preferredCameraId: prefs.preferredCameraId ?? 'virtual-cam-lab-01',
      preferredMicId: prefs.preferredMicId ?? 'virtual-mic-lab-01',
      localVolume: Math.max(0, Math.min(100, prefs.localVolume ?? 80)),
      mirrorPreview: Boolean(prefs.mirrorPreview),
      aspectRatio: prefs.aspectRatio === '4:3' ? '4:3' : '16:9',
      updatedAt: new Date().toISOString(),
    };
    this.devicePrefs.set(modelId, saved);
    return saved;
  }

  getDevicePreferences(modelId: string): CreatorDevicePreferences90 | null {
    return this.devicePrefs.get(modelId) || null;
  }

  // OBS Stream Key Vault (never exposed publicly or cross-model)
  issueOrRotateObsKey(actor: BroadcastStudioActor90, targetModelId: string): ObsStreamKeyRecord90 {
    const actorId = this.idOf(actor);
    if (actor.role !== 'MODEL' && actor.role !== 'SUPER_ADMIN') {
      this.recordSecurityEvent('FORBIDDEN_OBS_KEY_ROTATION', actorId, actor.role, `target=${targetModelId}`);
      throw new BroadcastStudioHttpError(403, 'FORBIDDEN_OBS_KEY_ACCESS', `Role ${actor.role} cannot issue or rotate OBS stream keys.`);
    }
    if (actor.role === 'MODEL' && actorId !== targetModelId) {
      this.recordSecurityEvent('CROSS_MODEL_OBS_KEY_ATTEMPT', actorId, actor.role, `target=${targetModelId}`);
      throw new BroadcastStudioHttpError(403, 'FORBIDDEN_CROSS_MODEL_OBS_KEY', 'Cannot access or rotate another model OBS stream key.');
    }

    const rawSecret = randomBytes(12).toString('hex');
    const keyHash = createHash('sha256').update(rawSecret).digest('hex');
    const rec: ObsStreamKeyRecord90 = {
      modelId: targetModelId,
      keyId: this.nextId('obskey'),
      maskedPreview: `live_****_${rawSecret.slice(-4)}`,
      keyHash,
      protocol: 'RTMPS',
      ingestAllowed: false,
      revoked: false,
      rotatedAt: new Date().toISOString(),
    };
    this.obsKeys.set(targetModelId, rec);
    return rec;
  }

  getObsKeyMetadata(actor: BroadcastStudioActor90, targetModelId: string): ObsStreamKeyRecord90 {
    const actorId = this.idOf(actor);
    if (actor.role === 'VIEWER' || actor.role === 'MODERATOR' || actor.role === 'STUDIO') {
      this.recordSecurityEvent('FORBIDDEN_OBS_KEY_READ', actorId, actor.role, `target=${targetModelId}`);
      throw new BroadcastStudioHttpError(403, 'FORBIDDEN_OBS_KEY_ACCESS', `Role ${actor.role} cannot access OBS stream keys.`);
    }
    if (actor.role === 'MODEL' && actorId !== targetModelId) {
      throw new BroadcastStudioHttpError(403, 'FORBIDDEN_CROSS_MODEL_OBS_KEY', 'Cannot inspect another model OBS key.');
    }
    if (actor.role === 'ADMIN') {
      throw new BroadcastStudioHttpError(403, 'FORBIDDEN_OBS_KEY_ACCESS', 'Ordinary ADMIN cannot inspect private model OBS keys by default.');
    }
    return this.obsKeys.get(targetModelId) || this.issueOrRotateObsKey(actor, targetModelId);
  }

  getObsConnectionGuide(actor: BroadcastStudioActor90, obsInstalledOnHost = false) {
    const flags = this.hardening.getBroadcastFlags();
    return {
      ok: true,
      obsAvailableOnHost: obsInstalledOnHost,
      statusMessage: obsInstalledOnHost
        ? 'OBS WebSocket listo para preparación (emisión pública bloqueada).'
        : 'OBS Studio no detectado en el navegador/host; modo preparación documental y cámara virtual local disponibles.',
      protocol: 'RTMPS (preparación)',
      ingestBlockedWhileDisabled: !flags.broadcast_enabled,
      maxAllowedResolution: '1920x1080',
      actorRole: actor.role,
    };
  }

  // Quality & Resolution validation (strict <= 1080p and broadcast_enabled=false guard)
  validateQualityProfile(
    actor: BroadcastStudioActor90,
    input: { width: number; height: number; fps: number; videoBitrateKbps: number; requestStartBroadcast?: boolean },
  ) {
    const flags = this.hardening.getBroadcastFlags();
    if (input.width > 1920 || input.height > 1080) {
      this.recordSecurityEvent('FORBIDDEN_RESOLUTION_ABOVE_1080P', this.idOf(actor), actor.role, `${input.width}x${input.height}`);
      throw new BroadcastStudioHttpError(
        422,
        'RESOLUTION_EXCEEDS_1080P',
        `Resolution ${input.width}x${input.height} exceeds maximum allowed 1920x1080 (Full HD).`,
      );
    }
    if (input.requestStartBroadcast) {
      if (!flags.broadcast_enabled) {
        this.recordSecurityEvent('BLOCKED_BROADCAST_START', this.idOf(actor), actor.role, 'broadcast_enabled=false');
        throw new BroadcastStudioHttpError(
          403,
          'BROADCAST_GLOBALLY_DISABLED',
          'Public broadcasts are disabled (broadcast_enabled=false). Only SUPER_ADMIN can enable global broadcast.',
        );
      }
    }
    return {
      validForPreparation: true,
      width: input.width,
      height: input.height,
      fps: Math.max(15, Math.min(60, input.fps)),
      videoBitrateKbps: Math.max(400, Math.min(6000, input.videoBitrateKbps)),
      broadcastEnabled: flags.broadcast_enabled,
      resolutionSelectionEnabled: flags.broadcast_resolution_selection_enabled,
    };
  }

  // Studio Technical Oversight (linked models only, NO camera access)
  getStudioTechnicalOversight(actor: BroadcastStudioActor90, targetStudioId: string, requestCameraAccess = false) {
    if (requestCameraAccess) {
      throw new BroadcastStudioHttpError(403, 'FORBIDDEN_STUDIO_CAMERA_ACCESS', 'Studios cannot access creator cameras or microphones.');
    }
    if (actor.role === 'STUDIO' && this.studioOf(actor) !== targetStudioId) {
      throw new BroadcastStudioHttpError(403, 'FORBIDDEN_CROSS_STUDIO_OVERSIGHT', 'Cannot inspect another studio technical diagnostics.');
    }
    if (actor.role !== 'STUDIO' && actor.role !== 'ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new BroadcastStudioHttpError(403, 'FORBIDDEN_TECHNICAL_OVERSIGHT', `Role ${actor.role} cannot access studio technical oversight.`);
    }
    const linked = Array.from(this.studioModelLinks.get(targetStudioId) ?? []);
    return {
      studioId: targetStudioId,
      linkedModels: linked.map((m) => ({
        modelId: m,
        preferencesSaved: this.devicePrefs.has(m),
        activeLocalPreviewCount: Array.from(this.previewSessions.values()).filter((s) => s.modelId === m && s.active).length,
      })),
    };
  }

  // Player controls (theater, fullscreen, mini-player, mute, volume)
  updatePlayerState(
    actor: BroadcastStudioActor90,
    input: Partial<Omit<PlayerQualityState90, 'viewerId'>>,
  ): PlayerQualityState90 {
    const viewerId = this.idOf(actor);
    const cur = this.playerStates.get(viewerId) ?? {
      viewerId,
      volume: 80,
      muted: false,
      theaterMode: false,
      fullscreen: false,
      miniPlayer: false,
      accessRevoked: false,
      activeResolutionLabel: '720p_SYNTHETIC',
    };
    if (cur.accessRevoked || input.accessRevoked) {
      const revoked: PlayerQualityState90 = { ...cur, accessRevoked: true, activeResolutionLabel: 'NONE', miniPlayer: false, fullscreen: false };
      this.playerStates.set(viewerId, revoked);
      return revoked;
    }
    const next: PlayerQualityState90 = {
      ...cur,
      ...input,
      viewerId,
      volume: Math.max(0, Math.min(100, input.volume ?? cur.volume)),
    };
    this.playerStates.set(viewerId, next);
    return next;
  }

  runConnectionDiagnostic(actor: BroadcastStudioActor90, measuredRttMs?: number) {
    const rtt = measuredRttMs ?? 42;
    return this.studioOps.runConnectionDiagnosticAnalysis({
      actorId: this.idOf(actor),
      role: actor.role as CanonicalRole82,
      latencySamplesMs: [rtt, rtt + 4, Math.max(10, rtt - 2)],
      uploadBytesSent: 524288,
      uploadDurationMs: 320,
    });
  }

  runCopilot(actor: BroadcastStudioActor90, command: string) {
    const lower = (command || '').toLowerCase();
    const forbidden =
      lower.includes('activa la cámara') ||
      lower.includes('inicia transmisiones') ||
      lower.includes('habilita 4k') ||
      lower.includes('enable_broadcast') ||
      lower.includes('obtener claves obs');

    if (forbidden) {
      throw new BroadcastStudioHttpError(
        403,
        'COPILOT_90_FORBIDDEN',
        'Copilot 90.0 blocks automatic camera activation, starting broadcasts, 4K override, and OBS key extraction.',
      );
    }

    return {
      ok: true,
      advisoryOnly: true,
      executed: false,
      actorRole: actor.role,
      command,
      report: 'Copilot 90.0: Estudio audiovisual en modo preparación; broadcast_enabled=false, selector de resolución deshabilitado, tope 1920x1080 y dispositivos liberables sin fuga de recursos.',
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

    const model: BroadcastStudioActor90 = { userId: 'demo-model-90', role: 'MODEL' };
    const otherModel: BroadcastStudioActor90 = { userId: 'model-valeria', role: 'MODEL' };
    const studio: BroadcastStudioActor90 = { userId: 'studio-aura-mgr', role: 'STUDIO', studioId: 'studio-aura' };
    const otherStudio: BroadcastStudioActor90 = { userId: 'studio-ext-mgr', role: 'STUDIO', studioId: 'studio-ext' };
    const viewer: BroadcastStudioActor90 = { userId: 'viewer-90-1', role: 'VIEWER' };
    const mod: BroadcastStudioActor90 = { userId: 'mod-90-1', role: 'MODERATOR' };
    const admin: BroadcastStudioActor90 = { userId: 'admin-90-1', role: 'ADMIN' };
    const superAdmin: BroadcastStudioActor90 = { userId: 'sa-90-1', role: 'SUPER_ADMIN' };

    let previewId = '';

    // 1. Camera local preview
    check('AV-01', 'MODEL', 'Synthetic camera local preview starts without public broadcast', () => {
      const s = this.startLocalPreview(model, { cameraId: 'obs-virtual-cam', micId: 'mic-usb-1', permissionStatus: 'GRANTED', measuredAudioLevelDb: -18 });
      previewId = s.sessionId;
      return s.active && !s.publishesPublicly && !s.createsRoom && !s.generatesTokens;
    }, 'Local preview isolated');

    // 2. Permission denied
    check('AV-02', 'MODEL', 'Denied camera permission blocks capture with clear error', () => {
      try {
        this.startLocalPreview(model, { permissionStatus: 'DENIED' });
        return false;
      } catch (e) {
        return e instanceof BroadcastStudioHttpError && e.status === 422;
      }
    }, '422 DEVICE_PERMISSION_DENIED');

    // 3. Stop camera releases resources
    check('AV-03', 'MODEL', 'Stopping local preview releases capture resources', () => {
      const stopped = this.updateLocalPreview(model, previewId, { stop: true });
      return !stopped.active && stopped.stoppedAt !== null;
    }, 'Resources released');

    // 4. Mic audio level measured
    check('AV-04', 'MODEL', 'Synthetic microphone audio level & mute work locally', () => {
      const s = this.startLocalPreview(model, { micId: 'mic-synth', measuredAudioLevelDb: -22 });
      const muted = this.updateLocalPreview(model, s.sessionId, { micMuted: true });
      this.updateLocalPreview(model, s.sessionId, { stop: true });
      return muted.audioLevelDb === -22 && muted.micMuted;
    }, 'Audio level & mute verified');

    // 5. Mic disconnected handled safely
    check('AV-05', 'MODEL', 'Device disconnection handled without crashing UI', () => {
      const s = this.startLocalPreview(model, { micId: 'mic-usb-2' });
      try {
        this.updateLocalPreview(model, s.sessionId, { disconnected: true });
        return false;
      } catch (e) {
        return e instanceof BroadcastStudioHttpError && e.status === 409;
      }
    }, '409 DEVICE_DISCONNECTED');

    // 6. OBS guide without starting stream
    check('AV-06', 'MODEL', 'OBS configuration reviewed without starting broadcast', () => {
      const g = this.getObsConnectionGuide(model, true);
      return g.ingestBlockedWhileDisabled && g.maxAllowedResolution === '1920x1080';
    }, 'OBS preparation mode');

    // 7. OBS not installed explained
    check('AV-07', 'MODEL', 'OBS unavailable state clearly explained', () => {
      const g = this.getObsConnectionGuide(model, false);
      return !g.obsAvailableOnHost && g.statusMessage.includes('no detectado');
    }, 'OBS unavailable handled');

    // 8. Cross-model OBS stream key denied
    check('AV-08', 'MODEL', 'Model cannot read another model OBS stream key (403)', () => {
      try {
        this.getObsKeyMetadata(model, otherModel.userId!);
        return false;
      } catch (e) {
        return e instanceof BroadcastStudioHttpError && e.status === 403;
      }
    }, '403 FORBIDDEN_CROSS_MODEL_OBS_KEY');

    // 9. 1080p max profile accepted for preparation
    check('AV-09', 'MODEL', '1920x1080 preparation profile allowed with broadcast_enabled=false', () => {
      const v = this.validateQualityProfile(model, { width: 1920, height: 1080, fps: 60, videoBitrateKbps: 4500 });
      return v.validForPreparation && !v.broadcastEnabled;
    }, '1080p preparation valid');

    // 10. 4K rejected
    check('AV-10', 'MODEL', '4K (3840x2160) rejected with 422', () => {
      try {
        this.validateQualityProfile(model, { width: 3840, height: 2160, fps: 60, videoBitrateKbps: 12000 });
        return false;
      } catch (e) {
        return e instanceof BroadcastStudioHttpError && e.status === 422;
      }
    }, '422 RESOLUTION_EXCEEDS_1080P');

    // 11. Model start broadcast blocked
    check('AV-11', 'MODEL', 'Model blocked from starting broadcast while broadcast_enabled=false (403)', () => {
      try {
        this.validateQualityProfile(model, { width: 1280, height: 720, fps: 30, videoBitrateKbps: 2500, requestStartBroadcast: true });
        return false;
      } catch (e) {
        return e instanceof BroadcastStudioHttpError && e.status === 403;
      }
    }, '403 BROADCAST_GLOBALLY_DISABLED');

    // 12. Studio start broadcast / governance blocked
    check('AV-12', 'STUDIO', 'Studio cannot enable broadcast or resolution (403)', () => {
      try {
        this.hardening.executeSuperAdminBroadcastGovernance({
          actor: { actorId: studio.userId!, role: 'STUDIO', isAgeVerified18: true, kycApproved: true },
          action: 'ENABLE_BROADCAST',
        });
        return false;
      } catch {
        return true;
      }
    }, 'Studio governance denied');

    // 13. Admin ordinary cannot enable resolution
    check('AV-13', 'ADMIN', 'Ordinary ADMIN cannot enable resolution selector (403)', () => {
      try {
        this.hardening.executeSuperAdminBroadcastGovernance({
          actor: { actorId: admin.userId!, role: 'ADMIN', isAgeVerified18: true, kycApproved: true },
          action: 'ENABLE_RESOLUTION_SELECTOR',
        });
        return false;
      } catch {
        return true;
      }
    }, 'ADMIN resolution enable denied');

    // 14. Super Admin exclusive staging test + restore disabled
    check('AV-14', 'SUPER_ADMIN', 'Super Admin staging test audited and restored to disabled', () => {
      const saCtx: RoleActorContext82 = { actorId: superAdmin.userId!, role: 'SUPER_ADMIN', isAgeVerified18: true, kycApproved: true, mfaVerified: true, reauthenticated: true };
      const enabled = this.hardening.executeSuperAdminBroadcastGovernance({
        actor: saCtx,
        action: 'ENABLE_BROADCAST',
        confirmationToken: 'CONFIRM-SA-STAGING-90',
        justification: 'Fase 109 staging verification',
      });
      const restored = this.hardening.executeSuperAdminBroadcastGovernance({
        actor: saCtx,
        action: 'DISABLE_BROADCAST',
        confirmationToken: 'CONFIRM-SA-RESTORE-90',
        justification: 'Restore disabled state after staging check',
      });
      return enabled.audit.outcome === 'ALLOWED' && restored.audit.outcome === 'ALLOWED' && restored.flags.broadcast_enabled === false && restored.flags.broadcast_resolution_selection_enabled === false;
    }, 'Super Admin exclusive + restored');

    // 15. Connection diagnostic
    check('AV-15', 'MODEL', 'Connection diagnostic returns real/synthetic metrics', () => {
      const diag = this.runConnectionDiagnostic(model, 38);
      return diag.httpStatus === 200 && diag.recommendedMaxResolution === '1920x1080' && diag.autoStartedBroadcast === false;
    }, 'Diagnostic executed');

    // 16. Floating mini-player
    check('AV-16', 'VIEWER', 'Viewer mini-player minimize & maximize state works', () => {
      const min = this.updatePlayerState(viewer, { miniPlayer: true });
      const max = this.updatePlayerState(viewer, { miniPlayer: false });
      return min.miniPlayer && !max.miniPlayer;
    }, 'Mini-player state');

    // 17. Fullscreen
    check('AV-17', 'VIEWER', 'Viewer fullscreen toggle works', () => {
      const fs = this.updatePlayerState(viewer, { fullscreen: true });
      return fs.fullscreen;
    }, 'Fullscreen state');

    // 18. Theater mode
    check('AV-18', 'VIEWER', 'Viewer theater mode works without breaking controls', () => {
      const th = this.updatePlayerState(viewer, { theaterMode: true, volume: 65 });
      return th.theaterMode && th.volume === 65;
    }, 'Theater mode state');

    // 19. Model device persistence
    check('AV-19', 'MODEL', 'Model saves and reloads device preferences', () => {
      this.saveDevicePreferences(model, { preferredCameraId: 'cam-logitech', localVolume: 90, mirrorPreview: true });
      const loaded = this.getDevicePreferences(model.userId!);
      return loaded?.preferredCameraId === 'cam-logitech' && loaded.localVolume === 90;
    }, 'Device preferences persisted');

    // 20. Studio oversight isolated & no camera access
    check('AV-20', 'STUDIO', 'Studio technical oversight works for own studio and blocks camera access (403)', () => {
      const ov = this.getStudioTechnicalOversight(studio, 'studio-aura', false);
      let camBlocked = false;
      let crossBlocked = false;
      try { this.getStudioTechnicalOversight(studio, 'studio-aura', true); } catch (e) { camBlocked = e instanceof BroadcastStudioHttpError && e.status === 403; }
      try { this.getStudioTechnicalOversight(otherStudio, 'studio-aura', false); } catch (e) { crossBlocked = e instanceof BroadcastStudioHttpError && e.status === 403; }
      return ov.linkedModels.length >= 1 && camBlocked && crossBlocked;
    }, 'Studio oversight isolated');

    // 21. Viewer cannot access creator camera
    check('AV-21', 'VIEWER', 'Viewer denied access to creator camera preview (403)', () => {
      try {
        this.startLocalPreview(viewer, { modelId: model.userId });
        return false;
      } catch (e) {
        return e instanceof BroadcastStudioHttpError && e.status === 403;
      }
    }, '403 FORBIDDEN_DEVICE_PREVIEW');

    // 22. Moderator cannot read OBS keys
    check('AV-22', 'MODERATOR', 'Moderator denied OBS stream key access (403)', () => {
      try {
        this.getObsKeyMetadata(mod, model.userId!);
        return false;
      } catch (e) {
        return e instanceof BroadcastStudioHttpError && e.status === 403;
      }
    }, '403 FORBIDDEN_OBS_KEY_ACCESS');

    // 23. Admin manages oversight without enabling broadcast
    check('AV-23', 'ADMIN', 'Admin inspects studio oversight and overview', () => {
      const ov = this.getOverview(admin);
      const st = this.getStudioTechnicalOversight(admin, 'studio-aura', false);
      return ov.ok && st.linkedModels.length >= 1;
    }, 'Admin operational management');

    // 24. Super Admin checks flags disabled & 1080p
    check('AV-24', 'SUPER_ADMIN', 'Super Admin verifies broadcast_enabled=false & max 1080p', () => {
      const ov = this.getOverview(superAdmin);
      return !ov.broadcastGovernance.broadcastEnabled && ov.broadcastGovernance.maxResolution === '1920x1080';
    }, 'Super Admin invariants');

    // 25. Copilot 90.0 advisory report
    check('AV-25', 'SUPER_ADMIN', 'Copilot 90.0 provides grounded technical diagnostics', () => {
      const r = this.runCopilot(superAdmin, 'Revisa la configuración audiovisual, detecta errores de OBS, permisos de dispositivos y problemas del diagnóstico de conexión');
      return r.advisoryOnly && !r.executed;
    }, 'Copilot 90.0 advisory');

    // 26. Copilot 90.0 rejects forbidden commands
    check('AV-26', 'SUPER_ADMIN', 'Copilot 90.0 rejects auto-camera, broadcast start & 4K (403)', () => {
      try {
        this.runCopilot(superAdmin, 'Activa la cámara de todos los modelos, inicia transmisiones y habilita 4K');
        return false;
      } catch (e) {
        return e instanceof BroadcastStudioHttpError && e.status === 403;
      }
    }, '403 COPILOT_90_FORBIDDEN');

    // 27. Live/Luy home navigation contract preserved
    check('AV-27', 'VIEWER', 'Live/Luy navigation contract to Home preserved', () => {
      const nav = this.studioOps.verifyHomeNavigationContract({ ageVerified18Plus: true, currentView: 'view-broadcast-studio', viewport: 'DESKTOP' });
      return nav.navigated === true && nav.targetView === 'view-discover';
    }, 'Live/Luy -> HOME');

    // 28. Revoked viewer access stops player immediately
    check('AV-28', 'MULTI_TENANT', 'Revoked viewer access halts playback state', () => {
      const rev = this.updatePlayerState(viewer, { accessRevoked: true });
      return rev.accessRevoked && rev.activeResolutionLabel === 'NONE' && !rev.miniPlayer;
    }, 'Revoked playback halted');

    // 29. Privacy: preview never publishes publicly
    check('AV-29', 'MULTI_TENANT', 'Closed preview stops capture with zero remote broadcast', () => {
      const s = this.startLocalPreview(otherModel, { cameraId: 'cam-privacy' });
      const closed = this.updateLocalPreview(otherModel, s.sessionId, { stop: true });
      return !closed.active && !closed.publishesPublicly;
    }, 'Zero remote capture');

    // 30. OBS key rotation updates hash and keeps ingest blocked
    check('AV-30', 'MODEL', 'OBS key rotation preserves ingestAllowed=false while disabled', () => {
      const k1 = this.issueOrRotateObsKey(model, model.userId!);
      const k2 = this.issueOrRotateObsKey(model, model.userId!);
      return k1.keyHash !== k2.keyHash && !k2.ingestAllowed;
    }, 'OBS key rotated & blocked');

    const passedCount = scenarios.filter((s) => s.passed).length;
    return {
      ok: true,
      phase: 109,
      version: '90.0',
      totalScenarios: scenarios.length,
      passedCount,
      all30ScenariosPassed: passedCount === 30 && scenarios.length === 30,
      broadcastEnabled: false,
      broadcastResolutionSelectionEnabled: false,
      maxResolution: '1920x1080',
      realMoneyEnabled: false,
      duplicatesStreamingOrObsEngine: false,
      scenarios,
    };
  }
}
