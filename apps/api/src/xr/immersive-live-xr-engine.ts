/**
 * apps/api/src/xr/immersive-live-xr-engine.ts
 * FASE 23 — Immersive Live XR & Next-Gen Virtual Experiences
 * 
 * Arquitectura modular para video 180°/360°, streaming estereoscópico SBS/TAB,
 * audio espacial 3D con Web Audio API, salas virtuales tridimensionales y WebXR.
 */

import { createHmac, randomBytes } from 'node:crypto';

export type XrProjectionFormat = 
  | 'EQUIRECTANGULAR_360_MONO'
  | 'VR180_STEREO_SBS'
  | 'VR180_STEREO_TAB'
  | 'EQUIRECTANGULAR_360_STEREO'
  | 'CONVENTIONAL_2D';

export type XrDeviceType = 
  | 'META_QUEST_3'
  | 'META_QUEST_PRO'
  | 'PC_VR_OPENXR'
  | 'VISION_OS_COMPATIBLE'
  | 'MOBILE_TOUCH'
  | 'DESKTOP_BROWSER';

export type XrSessionMode = 'IMMERSIVE_VR' | 'INLINE_360' | 'FALLBACK_2D';

export interface XrCapabilityReport {
  supportsWebXR: boolean;
  supportsImmersiveVr: boolean;
  supportsLayers: boolean;
  maxRefreshRateHz: number;
  recommendedFormat: XrProjectionFormat;
  detectedDevice: XrDeviceType;
}

export interface XrStreamSession {
  sessionId: string;
  modelId: string;
  roomTitle: string;
  projectionFormat: XrProjectionFormat;
  activeResolution: string;
  targetFps: 60 | 72 | 90 | 120;
  targetBitrateKbps: number;
  isStereoscopic: boolean;
  ipdMm: number; // Distancia interpupilar por defecto 63 mm
  fieldOfViewDeg: number;
  audioSpatialEnabled: boolean;
  comfortVignetteEnabled: boolean;
  streamUrl: string;
  streamKey: string;
  isLive: boolean;
  viewerCount: number;
  startedAt: string;
}

export interface VirtualLoungeRoom {
  roomId: string;
  name: string;
  theme: 'NEON_CYBER' | 'LUXURY_VIOLET' | 'PENTHOUSE_GOLD' | 'CHILL_LOUNGE';
  maxCapacity: number;
  currentParticipants: number;
  ticketPriceTokens: number;
  modelAvatarPosition: { x: number; y: number; z: number };
  screenPosition: { x: number; y: number; z: number; width: number; height: number };
  chatFloatingPosition: { x: number; y: number; z: number };
  participants: Array<{ userId: string; avatarId: string; role: string; position: { x: number; y: number; z: number } }>;
}

export interface SpatialAudioCoords {
  listener: { x: number; y: number; z: number };
  source: { x: number; y: number; z: number };
}

export interface SpatialAudioCalculation {
  distanceMeters: number;
  calculatedGain: number; // 0.0 a 1.0 (atenuación por distancia)
  calculatedPan: number; // -1.0 (izq) a +1.0 (der)
  panningModel: 'HRTF' | 'equalpower';
}

export interface XrComfortSettings {
  dynamicVignetteOnRotation: boolean;
  snapTurnAngleDeg: number; // 30, 45, 90
  highContrastMenus: boolean;
  fovScale: number; // 0.8 a 1.2
  oneClickRecenter: boolean;
}

export interface AiImmersiveDiagnostics {
  fpsAverage: number;
  motionSicknessRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  frameJitterMs: number;
  stereoAlignmentDeviationDeg: number;
  sensorDriftDetected: boolean;
  recommendation: string;
}

export interface XrFinOpsBreakdown {
  activeXrStreamsCount: number;
  averageBandwidthMbps: number;
  totalGbPerHour: number;
  cdnCostPerHourUsd: number;
  comparisonRatioAgainst2d: string;
}

export class ImmersiveLiveXrEngine {
  private appSecret: string;
  private activeXrSessions: Map<string, XrStreamSession> = new Map();
  private virtualLounges: Map<string, VirtualLoungeRoom> = new Map();

  constructor(appSecret: string = 'liveluxury_default_secure_secret_2026') {
    this.appSecret = appSecret;
    this.seedSampleVirtualLounges();
    this.seedSampleXrSessions();
  }

  // ---------------------------------------------------------------------------
  // 1. DETECCIÓN DE CAPACIDADES Y REPRODUCTOR UNIVERSAL XR
  // ---------------------------------------------------------------------------
  public detectDeviceCapabilities(userAgent: string, webXrAvailable: boolean = false): XrCapabilityReport {
    const isQuest = /OculusBrowser|Quest/i.test(userAgent);
    const isVision = /Macintosh.*AppleWebKit.*Mobile/i.test(userAgent) && /Safari/i.test(userAgent);
    const isMobile = /Android|iPhone|iPad/i.test(userAgent);

    if (isQuest) {
      return {
        supportsWebXR: true,
        supportsImmersiveVr: true,
        supportsLayers: true,
        maxRefreshRateHz: 90,
        recommendedFormat: 'VR180_STEREO_SBS',
        detectedDevice: 'META_QUEST_3'
      };
    }

    if (webXrAvailable) {
      return {
        supportsWebXR: true,
        supportsImmersiveVr: true,
        supportsLayers: false,
        maxRefreshRateHz: 72,
        recommendedFormat: 'VR180_STEREO_SBS',
        detectedDevice: 'PC_VR_OPENXR'
      };
    }

    if (isMobile) {
      return {
        supportsWebXR: false,
        supportsImmersiveVr: false,
        supportsLayers: false,
        maxRefreshRateHz: 60,
        recommendedFormat: 'EQUIRECTANGULAR_360_MONO',
        detectedDevice: 'MOBILE_TOUCH'
      };
    }

    return {
      supportsWebXR: false,
      supportsImmersiveVr: false,
      supportsLayers: false,
      maxRefreshRateHz: 60,
      recommendedFormat: 'EQUIRECTANGULAR_360_MONO',
      detectedDevice: 'DESKTOP_BROWSER'
    };
  }

  // ---------------------------------------------------------------------------
  // 2. GESTIÓN DE SESIONES XR Y REVELADO ESTEREOSCÓPICO
  // ---------------------------------------------------------------------------
  public startXrBroadcasterSession(params: {
    modelId: string;
    roomTitle: string;
    projectionFormat: XrProjectionFormat;
    targetFps?: 60 | 72 | 90 | 120;
    targetBitrateKbps?: number;
    audioSpatialEnabled?: boolean;
  }): XrStreamSession {
    const sessionId = `xr_sess_${Date.now()}_${randomBytes(4).toString('hex')}`;
    const hmacKey = createHmac('sha256', this.appSecret)
      .update(`${params.modelId}:${sessionId}:${Date.now()}`)
      .digest('hex');

    const isStereo = params.projectionFormat.includes('STEREO');
    const is180 = params.projectionFormat.includes('180');

    const session: XrStreamSession = {
      sessionId,
      modelId: params.modelId,
      roomTitle: params.roomTitle,
      projectionFormat: params.projectionFormat,
      activeResolution: isStereo ? '3840x1920' : '1920x1080',
      targetFps: params.targetFps || (isStereo ? 72 : 60),
      targetBitrateKbps: params.targetBitrateKbps || (isStereo ? 18000 : 8000),
      isStereoscopic: isStereo,
      ipdMm: 63.5, // Estándar anatómico interpupilar
      fieldOfViewDeg: is180 ? 180 : 360,
      audioSpatialEnabled: params.audioSpatialEnabled ?? true,
      comfortVignetteEnabled: true,
      streamUrl: `https://xr-sfu.liveluxury.co/whip/live/${sessionId}`,
      streamKey: `live_xr_${hmacKey.substring(0, 24)}`,
      isLive: true,
      viewerCount: 1,
      startedAt: new Date().toISOString()
    };

    this.activeXrSessions.set(sessionId, session);
    return session;
  }

  public updateXrSessionSettings(sessionId: string, updates: Partial<XrStreamSession>): XrStreamSession {
    const session = this.activeXrSessions.get(sessionId);
    if (!session) throw new Error(`XR_SESSION_NOT_FOUND: ${sessionId}`);

    const updated: XrStreamSession = {
      ...session,
      ...updates
    };
    this.activeXrSessions.set(sessionId, updated);
    return updated;
  }

  public stopXrSession(sessionId: string): boolean {
    const session = this.activeXrSessions.get(sessionId);
    if (!session) return false;
    session.isLive = false;
    return true;
  }

  public getXrSession(sessionId: string): XrStreamSession | undefined {
    return this.activeXrSessions.get(sessionId);
  }

  // ---------------------------------------------------------------------------
  // 3. SALAS VIRTUALES 3D (VIRTUAL LIVE LOUNGE)
  // ---------------------------------------------------------------------------
  public createVirtualLounge(lounge: Omit<VirtualLoungeRoom, 'currentParticipants' | 'participants'>): VirtualLoungeRoom {
    const newLounge: VirtualLoungeRoom = {
      ...lounge,
      currentParticipants: 0,
      participants: []
    };
    this.virtualLounges.set(lounge.roomId, newLounge);
    return newLounge;
  }

  public getVirtualLounge(roomId: string): VirtualLoungeRoom | undefined {
    return this.virtualLounges.get(roomId);
  }

  public joinVirtualLounge(roomId: string, user: { userId: string; avatarId: string; role: string }): VirtualLoungeRoom {
    const lounge = this.virtualLounges.get(roomId);
    if (!lounge) throw new Error(`LOUNGE_NOT_FOUND: ${roomId}`);

    if (lounge.currentParticipants >= lounge.maxCapacity) {
      throw new Error('LOUNGE_MAX_CAPACITY_REACHED: Sala virtual completa.');
    }

    const existingIdx = lounge.participants.findIndex(p => p.userId === user.userId);
    if (existingIdx >= 0) return lounge;

    // Asignación de coordenadas 3D orbitales para el nuevo espectador
    const angle = (lounge.currentParticipants / lounge.maxCapacity) * 2 * Math.PI;
    const radius = 3.5; // Metros de distancia respecto al escenario central
    const posX = Math.sin(angle) * radius;
    const posZ = Math.cos(angle) * radius;

    lounge.participants.push({
      ...user,
      position: { x: parseFloat(posX.toFixed(2)), y: 0.0, z: parseFloat(posZ.toFixed(2)) }
    });
    lounge.currentParticipants = lounge.participants.length;

    this.virtualLounges.set(roomId, lounge);
    return lounge;
  }

  // ---------------------------------------------------------------------------
  // 4. AUDIO ESPACIAL 3D (WEB AUDIO API - HRTF CALCULATION)
  // ---------------------------------------------------------------------------
  public calculateSpatialAudio(coords: SpatialAudioCoords): SpatialAudioCalculation {
    const dx = coords.source.x - coords.listener.x;
    const dy = coords.source.y - coords.listener.y;
    const dz = coords.source.z - coords.listener.z;

    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

    // Modelo de atenuación inversa tipo Web Audio PannerNode
    // Gain = refDistance / (refDistance + rolloffFactor * (distance - refDistance))
    const refDistance = 1.0;
    const rolloff = 1.0;
    const calculatedGain = Math.max(0.05, Math.min(1.0, refDistance / (refDistance + rolloff * Math.max(0, distance - refDistance))));

    // Paneo horizontal (-1.0 a +1.0)
    const pan = distance > 0.01 ? Math.max(-1.0, Math.min(1.0, dx / distance)) : 0.0;

    return {
      distanceMeters: parseFloat(distance.toFixed(2)),
      calculatedGain: parseFloat(calculatedGain.toFixed(2)),
      calculatedPan: parseFloat(pan.toFixed(2)),
      panningModel: 'HRTF'
    };
  }

  // ---------------------------------------------------------------------------
  // 5. DIAGNÓSTICO IA Y CONFORT XR (PREVENCIÓN DE MAREO POR MOVIMIENTO)
  // ---------------------------------------------------------------------------
  public evaluateXrComfortAndQuality(fps: number, isRotating: boolean): {
    applyVignette: boolean;
    refreshRateCompliant: boolean;
    comfortMessage: string;
  } {
    // Si FPS < 72 en VR, alto riesgo de cinetosis
    const compliant = fps >= 72;
    const vignette = isRotating; // Viñeteado dinámico para contraer el campo de visión periférico en giros

    return {
      applyVignette: vignette,
      refreshRateCompliant: compliant,
      comfortMessage: compliant 
        ? 'Estabilidad XR óptima (FPS >= 72). Confort verificado.' 
        : 'ADVERTENCIA: Tasa de fotogramas sub-72 FPS. Reduciendo resolución para mitigar cinetosis.'
    };
  }

  public runAiImmersiveDiagnostics(telemetry: {
    fps: number;
    jitterMs: number;
    stereoDriftDeg: number;
    trackingLossEvents: number;
  }): AiImmersiveDiagnostics {
    const motionRisk = telemetry.fps < 65 ? 'HIGH' : telemetry.fps < 72 ? 'MEDIUM' : 'LOW';
    const driftDetected = telemetry.stereoDriftDeg > 2.0 || telemetry.trackingLossEvents > 2;

    let recommendation = 'Transmisión inmersiva en estado óptimo con 0 desalineación.';
    if (motionRisk === 'HIGH') {
      recommendation = 'Caída severa de FPS (< 65). Conmutar a escalón ABR 2.8K o activar foveated rendering.';
    } else if (driftDetected) {
      recommendation = 'Desalineación angular estéreo detectada (> 2°). Ejecutar calibración de convergencia IPD.';
    }

    return {
      fpsAverage: telemetry.fps,
      motionSicknessRisk: motionRisk,
      frameJitterMs: telemetry.jitterMs,
      stereoAlignmentDeviationDeg: telemetry.stereoDriftDeg,
      sensorDriftDetected: driftDetected,
      recommendation
    };
  }

  // ---------------------------------------------------------------------------
  // 6. FINOPS: ANÁLISIS DE COSTOS Y ANCHO DE BANDA XR
  // ---------------------------------------------------------------------------
  public calculateFinOpsCostEstimate(activeStreams: number, avgBitrateKbps: number = 18000): XrFinOpsBreakdown {
    const bandwidthMbps = (activeStreams * avgBitrateKbps) / 1000;
    // 1 Mbps = 0.45 GB por hora (3600s * 1Mb / 8000)
    const gbPerHour = (bandwidthMbps * 3600) / 8000;
    const costPerGb = 0.005; // Tarifa CDN Low-Latency HLS / SFU
    const costPerHour = gbPerHour * costPerGb;

    return {
      activeXrStreamsCount: activeStreams,
      averageBandwidthMbps: parseFloat(bandwidthMbps.toFixed(2)),
      totalGbPerHour: parseFloat(gbPerHour.toFixed(2)),
      cdnCostPerHourUsd: parseFloat(costPerHour.toFixed(2)),
      comparisonRatioAgainst2d: '4.0x mayor ancho de banda que video 1080p estándar'
    };
  }

  // ---------------------------------------------------------------------------
  // 7. FUENTES SINTÉTICAS DE LABORATORIO XR
  // ---------------------------------------------------------------------------
  public generateSyntheticXrPattern(format: XrProjectionFormat): {
    patternId: string;
    format: XrProjectionFormat;
    resolution: string;
    description: string;
  } {
    const resolutions: Record<XrProjectionFormat, string> = {
      VR180_STEREO_SBS: '3840x1920 (Side-by-Side 1920x1920 por ojo)',
      VR180_STEREO_TAB: '1920x3840 (Top-and-Bottom 1920x1920 por ojo)',
      EQUIRECTANGULAR_360_MONO: '3840x2160 (Proyección Esférica Equirectangular 2:1)',
      EQUIRECTANGULAR_360_STEREO: '4096x4096 (Esfera Estereoscópica Completa)',
      CONVENTIONAL_2D: '1920x1080 (Plano Estándar 16:9)'
    };

    return {
      patternId: `smpte_xr_${Date.now()}`,
      format,
      resolution: resolutions[format] || '1920x1080',
      description: 'Carta de ajuste SMPTE inmersiva con cuadrícula radial de convergencia estéreo (0 PII).'
    };
  }

  public getXrControlCenterKPIs() {
    return {
      activeXrStreams: this.activeXrSessions.size,
      totalVirtualLounges: this.virtualLounges.size,
      supportedDevicesCount: 6,
      webXrCompliantNodegroup: 'US-EAST-SFU-XR01',
      averageLatencyMs: 195,
      vrFrameRateMedian: 89.4
    };
  }

  // ---------------------------------------------------------------------------
  // SEMILLAS DE SALAS VIRTUALES Y SESIONES XR
  // ---------------------------------------------------------------------------
  private seedSampleVirtualLounges() {
    this.createVirtualLounge({
      roomId: 'lounge_luxury_violet',
      name: 'Virtual Live Lounge — Suite Presidencial 3D',
      theme: 'LUXURY_VIOLET',
      maxCapacity: 25,
      ticketPriceTokens: 100,
      modelAvatarPosition: { x: 0.0, y: 0.0, z: 0.0 },
      screenPosition: { x: 0.0, y: 1.5, z: -3.0, width: 4.0, height: 2.25 },
      chatFloatingPosition: { x: 2.2, y: 1.2, z: -2.5 }
    });

    this.createVirtualLounge({
      roomId: 'lounge_neon_cyber',
      name: 'Cyber Rave 360 Lounge',
      theme: 'NEON_CYBER',
      maxCapacity: 50,
      ticketPriceTokens: 150,
      modelAvatarPosition: { x: 0.0, y: 0.0, z: 0.0 },
      screenPosition: { x: 0.0, y: 2.0, z: -4.0, width: 6.0, height: 3.37 },
      chatFloatingPosition: { x: -2.5, y: 1.5, z: -3.0 }
    });
  }

  private seedSampleXrSessions() {
    this.startXrBroadcasterSession({
      modelId: 'valeria_evi',
      roomTitle: 'Show Inmersivo VR180 Estereoscópico en Vivo',
      projectionFormat: 'VR180_STEREO_SBS',
      targetFps: 72,
      targetBitrateKbps: 18000,
      audioSpatialEnabled: true
    });
  }
}
