/**
 * apps/api/src/production/studio-pro-production-engine.ts
 * Motor de Producción Audiovisual Studio Pro, Sistema Multicámara y Mezclador
 * Fase 8: Estudio Virtual Profesional, Producción Multicámara e Inteligencia Audiovisual
 * 
 * Cumplimiento de Reglas:
 * - Regla 4: Diseño premium profesional amigable para modelos y productores.
 * - Regla 5: Backend valida dispositivos, permisos, sincronización y seguridad.
 * - Regla 7: Operaciones de producción sin dinero real.
 * - Regla 8: Pruebas unitarias reales y métricas matemáticas precisas.
 */

import { randomBytes } from 'node:crypto';

export type CompositionMode = 'SOLO_MAIN' | 'SPLIT_SCREEN' | 'PICTURE_IN_PICTURE' | 'MULTI_VIEW_4X';
export type PipPosition = 'BOTTOM_RIGHT' | 'BOTTOM_LEFT' | 'TOP_RIGHT' | 'TOP_LEFT';
export type TransitionType = 'CUT' | 'FADE' | 'SLIDE' | 'DISSOLVE';

export interface CameraDevice {
  id: string;
  label: string;
  resolution: '1080p' | '720p' | '4K';
  fps: 30 | 60;
  role: 'PRIMARY' | 'SECONDARY' | 'PIP_DETAIL';
  isActive: boolean;
}

export interface CompositionLayout {
  mode: CompositionMode;
  pipPosition?: PipPosition;
  pipScalePct?: number; // Ej. 25% o 33%
  splitRatio?: string;  // Ej. "50/50" o "70/30"
  primaryCameraId: string;
  secondaryCameraId?: string;
  aspectRatio: '16:9' | '9:16' | '4:3';
}

export interface ProductionScene {
  id: string;
  name: string;
  composition: CompositionLayout;
  overlaysEnabled: boolean;
  watermarkEnabled: boolean;
  privacyCurtain: boolean;
  activeTransition: TransitionType;
  transitionDurationMs: number;
}

export interface AudioChannelState {
  id: 'MIC_VOCAL' | 'MIC_ROOM' | 'ALERT_AUDIO';
  label: string;
  volume: number;       // 0.0 a 1.0 (Fader)
  gainDb: number;       // -60 a +12 dB
  isMuted: boolean;
  noiseGateEnabled: boolean;
  compressorEnabled: boolean;
  peakDbFs: number;     // -60 a 0 dBFS
  isClipping: boolean;  // Alerta si > -0.5 dBFS
}

export interface AiVideoLightingDiagnosis {
  luminanceLevel: number;        // 0 a 255
  contrastRatio: number;         // 1.0 a 10.0
  colorTempKelvin: number;       // Ej. 5600K
  lightingState: 'OPTIMAL' | 'UNDEREXPOSED' | 'OVEREXPOSED' | 'BACKLIT_WARNING';
  sharpnessScore: number;        // 0 a 100
  recommendation: string;
}

export interface StudioProProfile {
  modelUserId: string;
  activeProgramSceneId: string;
  previewSceneId: string;
  cameras: CameraDevice[];
  audioChannels: AudioChannelState[];
  scenes: ProductionScene[];
  updatedAt: string;
}

export class StudioProProductionEngine {
  private profiles: Map<string, StudioProProfile> = new Map();

  constructor() {}

  /**
   * Obtiene o inicializa el perfil de producción Studio Pro de una modelo
   */
  public getOrCreateProfile(modelUserId: string): StudioProProfile {
    let profile = this.profiles.get(modelUserId);
    if (!profile) {
      profile = this.createDefaultProfile(modelUserId);
      this.profiles.set(modelUserId, profile);
    }
    return JSON.parse(JSON.stringify(profile));
  }

  private createDefaultProfile(modelUserId: string): StudioProProfile {
    const defaultCameras: CameraDevice[] = [
      { id: 'cam_logitech_brio', label: 'Logitech Brio 4K (Principal)', resolution: '1080p', fps: 60, role: 'PRIMARY', isActive: true },
      { id: 'cam_sony_a6400', label: 'Sony Alpha A6400 Close-Up (Secundaria)', resolution: '1080p', fps: 60, role: 'SECONDARY', isActive: true },
    ];

    const defaultAudio: AudioChannelState[] = [
      { id: 'MIC_VOCAL', label: 'Micrófono Shure MV7 (Voz Creadora)', volume: 0.85, gainDb: 0, isMuted: false, noiseGateEnabled: true, compressorEnabled: true, peakDbFs: -6.2, isClipping: false },
      { id: 'MIC_ROOM', label: 'Audio Ambiente / Música de Fondo', volume: 0.40, gainDb: -6, isMuted: false, noiseGateEnabled: false, compressorEnabled: false, peakDbFs: -18.4, isClipping: false },
      { id: 'ALERT_AUDIO', label: 'Efectos de Alertas y Propinas', volume: 0.70, gainDb: -3, isMuted: false, noiseGateEnabled: false, compressorEnabled: true, peakDbFs: -10.0, isClipping: false },
    ];

    const defaultScenes: ProductionScene[] = [
      {
        id: 'SCENE_MAIN_SOLO',
        name: 'Show Principal (Solo Cam 1)',
        composition: { mode: 'SOLO_MAIN', primaryCameraId: 'cam_logitech_brio', aspectRatio: '16:9' },
        overlaysEnabled: true,
        watermarkEnabled: true,
        privacyCurtain: false,
        activeTransition: 'CUT',
        transitionDurationMs: 0,
      },
      {
        id: 'SCENE_MULTICAM_SPLIT',
        name: 'Multicámara Pantalla Dividida (50/50)',
        composition: { mode: 'SPLIT_SCREEN', splitRatio: '50/50', primaryCameraId: 'cam_logitech_brio', secondaryCameraId: 'cam_sony_a6400', aspectRatio: '16:9' },
        overlaysEnabled: true,
        watermarkEnabled: true,
        privacyCurtain: false,
        activeTransition: 'FADE',
        transitionDurationMs: 300,
      },
      {
        id: 'SCENE_MULTICAM_PIP',
        name: 'Multicámara Picture-in-Picture (PiP)',
        composition: { mode: 'PICTURE_IN_PICTURE', pipPosition: 'BOTTOM_RIGHT', pipScalePct: 25, primaryCameraId: 'cam_logitech_brio', secondaryCameraId: 'cam_sony_a6400', aspectRatio: '16:9' },
        overlaysEnabled: true,
        watermarkEnabled: true,
        privacyCurtain: false,
        activeTransition: 'DISSOLVE',
        transitionDurationMs: 500,
      },
      {
        id: 'SCENE_PRIVATE_VIP',
        name: 'Show Privado VIP (Seguro)',
        composition: { mode: 'SOLO_MAIN', primaryCameraId: 'cam_logitech_brio', aspectRatio: '16:9' },
        overlaysEnabled: false,
        watermarkEnabled: true,
        privacyCurtain: false,
        activeTransition: 'FADE',
        transitionDurationMs: 400,
      },
      {
        id: 'SCENE_BRB_PAUSE',
        name: 'Cortina de Pausa / Volvemos Pronto',
        composition: { mode: 'SOLO_MAIN', primaryCameraId: 'cam_logitech_brio', aspectRatio: '16:9' },
        overlaysEnabled: true,
        watermarkEnabled: true,
        privacyCurtain: true,
        activeTransition: 'FADE',
        transitionDurationMs: 500,
      },
    ];

    return {
      modelUserId,
      activeProgramSceneId: 'SCENE_MAIN_SOLO',
      previewSceneId: 'SCENE_MULTICAM_SPLIT',
      cameras: defaultCameras,
      audioChannels: defaultAudio,
      scenes: defaultScenes,
      updatedAt: new Date().toISOString(),
    };
  }

  // -------------------------------------------------------------
  // 1. COMPOSICIÓN MULTICÁMARA
  // -------------------------------------------------------------

  public setCompositionMode(modelUserId: string, params: {
    sceneId: string;
    mode: CompositionMode;
    primaryCameraId: string;
    secondaryCameraId?: string;
    pipPosition?: PipPosition;
    pipScalePct?: number;
    splitRatio?: string;
  }): ProductionScene {
    const profile = this.getOrCreateProfile(modelUserId);
    const scene = profile.scenes.find(s => s.id === params.sceneId);
    if (!scene) {
      throw new Error(`Escena ${params.sceneId} no encontrada en Studio Pro.`);
    }

    // Validar existencia de cámaras
    const primaryCam = profile.cameras.find(c => c.id === params.primaryCameraId);
    if (!primaryCam) {
      throw new Error(`Cámara principal ${params.primaryCameraId} no registrada.`);
    }

    if (['SPLIT_SCREEN', 'PICTURE_IN_PICTURE'].includes(params.mode)) {
      if (!params.secondaryCameraId) {
        throw new Error(`Modo ${params.mode} requiere especificar una cámara secundaria.`);
      }
      const secCam = profile.cameras.find(c => c.id === params.secondaryCameraId);
      if (!secCam) {
        throw new Error(`Cámara secundaria ${params.secondaryCameraId} no registrada.`);
      }
    }

    scene.composition = {
      mode: params.mode,
      primaryCameraId: params.primaryCameraId,
      secondaryCameraId: params.secondaryCameraId,
      pipPosition: params.pipPosition || 'BOTTOM_RIGHT',
      pipScalePct: params.pipScalePct || 25,
      splitRatio: params.splitRatio || '50/50',
      aspectRatio: '16:9',
    };

    profile.updatedAt = new Date().toISOString();
    this.profiles.set(modelUserId, profile);
    return { ...scene };
  }

  // -------------------------------------------------------------
  // 2. CONMUTACIÓN Y TRANSICIÓN DE PROGRAMA / PREVIO (A/B BUS)
  // -------------------------------------------------------------

  public executeTransition(modelUserId: string, params: {
    transitionType?: TransitionType;
    durationMs?: number;
  }): {
    previousProgramSceneId: string;
    activeProgramSceneId: string;
    transitionType: TransitionType;
    durationMs: number;
    switchedAt: string;
  } {
    const profile = this.getOrCreateProfile(modelUserId);
    const previousProgram = profile.activeProgramSceneId;
    const targetScene = profile.previewSceneId;

    if (previousProgram === targetScene) {
      throw new Error('La escena en Previo (Preview) es idéntica a la escena en Programa (Program).');
    }

    const sceneObj = profile.scenes.find(s => s.id === targetScene);
    if (!sceneObj) {
      throw new Error(`Escena objetivo ${targetScene} no encontrada.`);
    }

    const transitionType = params.transitionType || sceneObj.activeTransition || 'CUT';
    const durationMs = params.durationMs !== undefined ? params.durationMs : sceneObj.transitionDurationMs;

    // Realizar corte/transición A/B: el previo pasa a programa, y el anterior pasa a previo
    profile.activeProgramSceneId = targetScene;
    profile.previewSceneId = previousProgram;
    profile.updatedAt = new Date().toISOString();

    this.profiles.set(modelUserId, profile);

    return {
      previousProgramSceneId: previousProgram,
      activeProgramSceneId: targetScene,
      transitionType,
      durationMs,
      switchedAt: new Date().toISOString(),
    };
  }

  public setPreviewScene(modelUserId: string, sceneId: string): string {
    const profile = this.getOrCreateProfile(modelUserId);
    const scene = profile.scenes.find(s => s.id === sceneId);
    if (!scene) {
      throw new Error(`Escena ${sceneId} no encontrada.`);
    }
    profile.previewSceneId = sceneId;
    profile.updatedAt = new Date().toISOString();
    this.profiles.set(modelUserId, profile);
    return profile.previewSceneId;
  }

  // -------------------------------------------------------------
  // 3. MEZCLADOR PROFESIONAL DE AUDIO MULTICANAL
  // -------------------------------------------------------------

  public updateAudioChannel(modelUserId: string, params: {
    channelId: 'MIC_VOCAL' | 'MIC_ROOM' | 'ALERT_AUDIO';
    volume?: number;
    gainDb?: number;
    isMuted?: boolean;
    noiseGateEnabled?: boolean;
    compressorEnabled?: boolean;
    simulatedPeakDbFs?: number;
  }): AudioChannelState {
    const profile = this.getOrCreateProfile(modelUserId);
    const channel = profile.audioChannels.find(c => c.id === params.channelId);
    if (!channel) {
      throw new Error(`Canal de audio ${params.channelId} no existe en Studio Pro.`);
    }

    if (params.volume !== undefined) {
      channel.volume = Math.max(0, Math.min(1.0, params.volume));
    }
    if (params.gainDb !== undefined) {
      channel.gainDb = Math.max(-60, Math.min(12, params.gainDb));
    }
    if (params.isMuted !== undefined) {
      channel.isMuted = params.isMuted;
    }
    if (params.noiseGateEnabled !== undefined) {
      channel.noiseGateEnabled = params.noiseGateEnabled;
    }
    if (params.compressorEnabled !== undefined) {
      channel.compressorEnabled = params.compressorEnabled;
    }
    if (params.simulatedPeakDbFs !== undefined) {
      channel.peakDbFs = Math.max(-60, Math.min(0, params.simulatedPeakDbFs));
      channel.isClipping = channel.peakDbFs > -0.5;
    }

    profile.updatedAt = new Date().toISOString();
    this.profiles.set(modelUserId, profile);
    return { ...channel };
  }

  public getAudioMixer(modelUserId: string): AudioChannelState[] {
    const profile = this.getOrCreateProfile(modelUserId);
    return profile.audioChannels.map(c => ({ ...c }));
  }

  // -------------------------------------------------------------
  // 4. INTELIGENCIA AUDIOVISUAL (AI STREAM DIRECTOR)
  // -------------------------------------------------------------

  /**
   * Analiza telemetría óptica del encuadre y emite diagnóstico de iluminación profesional
   */
  public analyzeVideoFrameTelemetry(telemetry: {
    luminance: number;       // 0 a 255
    contrastRatio: number;    // 1.0 a 10.0
    colorTempKelvin?: number; // 2700K a 7500K
    sharpnessScore?: number;  // 0 a 100
  }): AiVideoLightingDiagnosis {
    const lum = Math.max(0, Math.min(255, telemetry.luminance));
    const contrast = Math.max(1.0, Math.min(10.0, telemetry.contrastRatio));
    const kelvin = telemetry.colorTempKelvin || 5400;
    const sharpness = telemetry.sharpnessScore !== undefined ? Math.max(0, Math.min(100, telemetry.sharpnessScore)) : 85;

    let lightingState: 'OPTIMAL' | 'UNDEREXPOSED' | 'OVEREXPOSED' | 'BACKLIT_WARNING' = 'OPTIMAL';
    let recommendation = 'Iluminación equilibrada y tonos naturales para transmisión 1080p60.';

    if (lum < 75) {
      lightingState = 'UNDEREXPOSED';
      recommendation = '⚠️ Iluminación baja detectada. Aumente la intensidad de su luz principal (Key Light) para reducir el ruido en el sensor.';
    } else if (lum > 225) {
      lightingState = 'OVEREXPOSED';
      recommendation = '⚠️ Zonas sobreexpuestas / quemadas. Reduzca la exposición de la cámara o difumine la luz frontal.';
    } else if (contrast > 6.5) {
      lightingState = 'BACKLIT_WARNING';
      recommendation = '🚨 Contraluz excesivo detectado. La ventana o foco trasero está oscureciendo el rostro. Active luz de relleno frontal.';
    } else if (kelvin < 3200) {
      recommendation = 'Tono cálido pronunciado (luz incandescente). Recomendado balance de blancos a 5000K para fidelidad de color.';
    }

    return {
      luminanceLevel: lum,
      contrastRatio: contrast,
      colorTempKelvin: kelvin,
      lightingState,
      sharpnessScore: sharpness,
      recommendation,
    };
  }
}
