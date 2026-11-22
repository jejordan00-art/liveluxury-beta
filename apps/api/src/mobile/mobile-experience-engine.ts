/**
 * @file apps/api/src/mobile/mobile-experience-engine.ts
 * @description CREATOR MOBILE APP & PROGRESSIVE WEB EXPERIENCE 27.0 (Fase 46)
 * Motor central de experiencia móvil, gestión de PWA, matriz de políticas oficiales de tiendas,
 * estudio de transmisión móvil con cambio de cámara (frontal/trasera), diagnóstico de audio/video,
 * notificaciones Web Push discretas (iOS 16.4+ y Android) y panel remoto móvil para OBS Studio.
 */

import { createHash } from 'node:crypto';

export type DeviceFamily = 'IOS_IPHONE' | 'IOS_IPAD' | 'ANDROID_MOBILE' | 'ANDROID_TABLET' | 'DESKTOP';

export interface PolicyMatrixItem {
  platform: 'APPLE_APP_STORE' | 'GOOGLE_PLAY_STORE' | 'SAFARI_WEBKIT_IOS' | 'CHROME_ANDROID' | 'WEB_PUSH_API';
  feature: string;
  officialPolicy: string;
  status: 'OPERATIVO_Y_VERIFICADO' | 'BLOQUEADO_POR_POLITICA' | 'REQUIERE_PERMISOS' | 'EN_EVALUACION';
  actionableGuidance: string;
}

export interface DeviceDiagnosticResult {
  deviceFamily: DeviceFamily;
  browserEngine: 'WEBKIT' | 'BLINK' | 'GECKO' | 'OTHER';
  isPwaStandaloneEligible: boolean;
  supportsWebPush: boolean;
  supportsGetUserMedia: boolean;
  recommendedFacingMode: 'user' | 'environment';
  installationSteps: string[];
}

export interface MobileStreamingSessionRecord {
  sessionId: string;
  modelId: string;
  facingMode: 'user' | 'environment';
  resolution: { width: number; height: number };
  audioInputId?: string;
  orientation: 'PORTRAIT' | 'LANDSCAPE';
  status: 'PRE_FLIGHT' | 'STREAMING_ACTIVE' | 'PAUSED_INTERRUPTION' | 'ENDED_CLEAN';
  startedAt: number;
  endedAt?: number;
  tracksReleased: boolean;
}

export interface PushSubscriptionRecord {
  subscriptionId: string;
  userId: string;
  endpoint: string;
  keys: { p256dh: string; auth: string };
  deviceFamily: DeviceFamily;
  discreetModeActive: boolean;
  subscribedAt: number;
}

export interface DiscreetPushNotification {
  title: string;
  body: string;
  url: string;
  timestamp: number;
  isDiscreetCensored: boolean;
}

export class MobileExperienceEngine {
  private policyMatrix: PolicyMatrixItem[] = [];
  private pushSubscriptions: Map<string, PushSubscriptionRecord> = new Map();
  private streamingSessions: Map<string, MobileStreamingSessionRecord> = new Map();
  private verifiedKycModels: Set<string> = new Set();
  private pwaVersion = '27.0.0';

  constructor() {
    this.seedPolicyMatrix();
    this.verifiedKycModels.add('usr_model_valentina');
  }

  private seedPolicyMatrix(): void {
    this.policyMatrix = [
      {
        platform: 'APPLE_APP_STORE',
        feature: 'Publicación de App Nativa',
        officialPolicy: 'Guideline 1.1.4: Contenido abiertamente sexual o pornográfico estrictamente prohibido.',
        status: 'BLOQUEADO_POR_POLITICA',
        actionableGuidance: 'No prometer app en App Store. Desplegar PWA soberana en HTTPS propio.'
      },
      {
        platform: 'GOOGLE_PLAY_STORE',
        feature: 'Publicación de App Nativa',
        officialPolicy: 'Política de Contenido Sexual: Prohibición expresa de material explícito para adultos.',
        status: 'BLOQUEADO_POR_POLITICA',
        actionableGuidance: 'Descartar distribución en Play Store. Utilizar PWA instalable con beforeinstallprompt.'
      },
      {
        platform: 'SAFARI_WEBKIT_IOS',
        feature: 'PWA Añadida a Inicio & Web Push',
        officialPolicy: 'Web Push Notifications formalmente autorizadas en iOS 16.4+ para PWAs en pantalla de inicio.',
        status: 'OPERATIVO_Y_VERIFICADO',
        actionableGuidance: 'Guiar al usuario mediante botón "Compartir -> Añadir a pantalla de inicio".'
      },
      {
        platform: 'CHROME_ANDROID',
        feature: 'Instalación PWA Automática',
        officialPolicy: 'Soporte nativo para Web App Manifest y evento beforeinstallprompt con botón en 1 clic.',
        status: 'OPERATIVO_Y_VERIFICADO',
        actionableGuidance: 'Disparar modal de instalación cuando el navegador emita el evento oficial.'
      },
      {
        platform: 'WEB_PUSH_API',
        feature: 'Notificaciones en Dispositivo',
        officialPolicy: 'Requiere interacción explícita del usuario y contexto HTTPS. Permite modo discreto.',
        status: 'OPERATIVO_Y_VERIFICADO',
        actionableGuidance: 'Sanitizar títulos y textos para evitar filtraciones visuales en pantallas bloqueadas.'
      }
    ];
  }

  // =========================================================================
  // 1. MATRIZ DE POLÍTICAS Y DIAGNÓSTICO DE DISPOSITIVOS
  // =========================================================================

  public getPolicyMatrix(): PolicyMatrixItem[] {
    return this.policyMatrix;
  }

  public diagnoseDevice(userAgent: string): DeviceDiagnosticResult {
    const ua = userAgent.toLowerCase();

    let family: DeviceFamily = 'DESKTOP';
    let engine: 'WEBKIT' | 'BLINK' | 'GECKO' | 'OTHER' = 'BLINK';
    let isIos = false;

    if (ua.includes('iphone')) {
      family = 'IOS_IPHONE';
      engine = 'WEBKIT';
      isIos = true;
    } else if (ua.includes('ipad')) {
      family = 'IOS_IPAD';
      engine = 'WEBKIT';
      isIos = true;
    } else if (ua.includes('android')) {
      family = ua.includes('mobile') ? 'ANDROID_MOBILE' : 'ANDROID_TABLET';
      engine = 'BLINK';
    } else if (ua.includes('safari') && !ua.includes('chrome')) {
      engine = 'WEBKIT';
    } else if (ua.includes('firefox')) {
      engine = 'GECKO';
    }

    const installationSteps: string[] = isIos
      ? [
          '1. Abre la plataforma desde Safari en tu iPhone o iPad.',
          '2. Toca el botón "Compartir" (ícono de cuadrado con flecha hacia arriba).',
          '3. Desplázate hacia abajo y selecciona "Añadir a pantalla de inicio".',
          '4. Toca "Añadir" en la esquina superior derecha.',
          '5. Abre LiveLuxury desde el ícono de tu pantalla de inicio para habilitar notificaciones push (iOS 16.4+).'
        ]
      : [
          '1. Abre la plataforma desde Google Chrome en tu dispositivo Android.',
          '2. Toca el banner "Instalar LiveLuxury" o el menú de tres puntos.',
          '3. Selecciona "Instalar aplicación".',
          '4. Confirma la instalación. LiveLuxury aparecerá en tu cajón de aplicaciones.'
        ];

    return {
      deviceFamily: family,
      browserEngine: engine,
      isPwaStandaloneEligible: true,
      supportsWebPush: true,
      supportsGetUserMedia: true,
      recommendedFacingMode: 'user',
      installationSteps
    };
  }

  // =========================================================================
  // 2. MOBILE CREATOR BROADCAST STUDIO & CAMERA ENGINE
  // =========================================================================

  public startMobileBroadcast(params: {
    modelId: string;
    facingMode?: 'user' | 'environment';
    orientation?: 'PORTRAIT' | 'LANDSCAPE';
  }): MobileStreamingSessionRecord {
    if (!this.verifiedKycModels.has(params.modelId)) {
      throw new Error('KYC_REQUIRED: La transmisión móvil requiere verificación de identidad 18+ aprobada.');
    }

    const sessionId = `mbcast_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const record: MobileStreamingSessionRecord = {
      sessionId,
      modelId: params.modelId,
      facingMode: params.facingMode || 'user',
      resolution: params.orientation === 'LANDSCAPE' ? { width: 1280, height: 720 } : { width: 720, height: 1280 },
      orientation: params.orientation || 'PORTRAIT',
      status: 'STREAMING_ACTIVE',
      startedAt: Date.now(),
      tracksReleased: false
    };

    this.streamingSessions.set(sessionId, record);
    return record;
  }

  public switchCameraFacingMode(sessionId: string): MobileStreamingSessionRecord {
    const session = this.streamingSessions.get(sessionId);
    if (!session || session.status !== 'STREAMING_ACTIVE') {
      throw new Error(`SESSION_NOT_ACTIVE: No se puede cambiar de cámara en una sesión inactiva (${sessionId}).`);
    }

    session.facingMode = session.facingMode === 'user' ? 'environment' : 'user';
    this.streamingSessions.set(sessionId, session);
    return session;
  }

  public endMobileBroadcast(sessionId: string): MobileStreamingSessionRecord {
    const session = this.streamingSessions.get(sessionId);
    if (!session) {
      throw new Error(`SESSION_NOT_FOUND: Sesión ${sessionId} no encontrada.`);
    }

    session.status = 'ENDED_CLEAN';
    session.endedAt = Date.now();
    session.tracksReleased = true; // Simulación de track.stop() para apagar hardware de cámara/mic
    this.streamingSessions.set(sessionId, session);
    return session;
  }

  // =========================================================================
  // 3. WEB PUSH NOTIFICATIONS DISCRETAS Y RESPETUOSAS
  // =========================================================================

  public registerPushSubscription(params: {
    userId: string;
    endpoint: string;
    keys: { p256dh: string; auth: string };
    deviceFamily?: DeviceFamily;
    discreetModeActive?: boolean;
  }): PushSubscriptionRecord {
    if (!params.endpoint || !params.keys?.p256dh || !params.keys?.auth) {
      throw new Error('INVALID_SUBSCRIPTION: Se requieren endpoint, p256dh y auth válidos para Web Push.');
    }

    const subscriptionId = `sub_${createHash('sha256').update(params.endpoint).digest('hex').slice(0, 16)}`;
    const record: PushSubscriptionRecord = {
      subscriptionId,
      userId: params.userId,
      endpoint: params.endpoint,
      keys: params.keys,
      deviceFamily: params.deviceFamily || 'ANDROID_MOBILE',
      discreetModeActive: params.discreetModeActive ?? true,
      subscribedAt: Date.now()
    };

    this.pushSubscriptions.set(subscriptionId, record);
    return record;
  }

  public formatDiscreetPush(params: {
    eventType: 'TIP_RECEIVED' | 'PRIVATE_INVITE' | 'NEW_FOLLOWER' | 'PAYOUT_SENT';
    rawDetails: { amount?: number; senderName?: string; roomName?: string };
    isDiscreet: boolean;
  }): DiscreetPushNotification {
    if (params.isDiscreet) {
      // Modo discreto: Título y mensaje censurados para no exponer privacidad en pantalla de bloqueo
      return {
        title: 'LiveLuxury Notificación',
        body: 'Tienes 1 nueva actualización en tu panel de creadora.',
        url: './platform_showcase.html#studio',
        timestamp: Date.now(),
        isDiscreetCensored: true
      };
    }

    // Modo explícito (solo si el usuario desactivó voluntariamente el modo discreto)
    let body = 'Nueva actividad en tu cuenta.';
    if (params.eventType === 'TIP_RECEIVED') {
      body = `Has recibido una propina de ${params.rawDetails.amount || 50} tokens de ${params.rawDetails.senderName || 'un fan'}.`;
    } else if (params.eventType === 'PRIVATE_INVITE') {
      body = `Invitación a Show Privado de ${params.rawDetails.senderName || 'un espectador'}.`;
    }

    return {
      title: 'LiveLuxury Studio Alerta',
      body,
      url: './platform_showcase.html#studio',
      timestamp: Date.now(),
      isDiscreetCensored: false
    };
  }

  // =========================================================================
  // 4. OBS REMOTE MOBILE PANEL
  // =========================================================================

  public getObsRemoteStatus(): {
    connected: boolean;
    currentScene: string;
    availableScenes: string[];
    bitrateKbps: number;
    fps: number;
    droppedFramesPct: number;
    uptimeSeconds: number;
  } {
    return {
      connected: true,
      currentScene: 'Escena Principal (Solo)',
      availableScenes: [
        'Escena Principal (Solo)',
        'Cámara de Detalle (Macro)',
        'Pausa / Volvemos Pronto',
        'Show Privado VIP'
      ],
      bitrateKbps: 4500,
      fps: 60,
      droppedFramesPct: 0.1,
      uptimeSeconds: 3840
    };
  }

  // =========================================================================
  // 5. ASISTENTE MÓVIL IA (CREATOR MOBILE AI ASSISTANT)
  // =========================================================================

  public consultMobileAiAssistant(query: string): {
    answer: string;
    quickActions: string[];
    hardwareTip: string;
  } {
    return {
      answer: 'Para optimizar tu transmisión móvil, mantén el celular conectado al cargador, utiliza la cámara trasera si buscas mayor nitidez con sensor de 48MP o la frontal para monitorear el chat en tiempo real. Activa el modo no molestar para evitar pausas por llamadas.',
      quickActions: [
        'Probar cámara frontal y trasera',
        'Comprobar vúmetro de micrófono',
        'Verificar estado de PWA en pantalla de inicio',
        'Activar notificaciones discretas'
      ],
      hardwareTip: 'Consejo térmico: Reduce el brillo de pantalla al 50% durante shows largos para evitar calentamiento de la batería.'
    };
  }

  // =========================================================================
  // 6. ESTADO GENERAL DEL CENTRO MÓVIL
  // =========================================================================

  public getMobileExperienceOverview(): {
    pwaVersion: string;
    activeSessionsCount: number;
    registeredPushSubscriptions: number;
    policyCount: number;
    generatedAt: number;
  } {
    return {
      pwaVersion: this.pwaVersion,
      activeSessionsCount: Array.from(this.streamingSessions.values()).filter(s => s.status === 'STREAMING_ACTIVE').length,
      registeredPushSubscriptions: this.pushSubscriptions.size,
      policyCount: this.policyMatrix.length,
      generatedAt: Date.now()
    };
  }
}

export const mobileExperienceEngine = new MobileExperienceEngine();
