/**
 * apps/api/src/obs/obs-control-overlays-engine.ts
 * Motor Profesional de Integración con OBS Studio y Sistema de Overlays
 * Fase 7: Ecosistema Tecnológico, Integración OBS y Herramientas para Creadoras
 * 
 * Cumplimiento de Reglas:
 * - Regla 5: Backend valida sesiones, tokens, escenas autorizadas y seguridad loopback.
 * - Regla 7: Operaciones seguras sin dinero real.
 * - Regla 8: Pruebas unitarias reales y cálculos matemáticos exactos.
 */

import { createHmac, randomBytes, createHash } from 'node:crypto';

export type ObsConnectionStatus = 'DISCONNECTED' | 'CONNECTING' | 'AUTHENTICATED' | 'ERROR';

export interface ObsSessionConfig {
  modelUserId: string;
  roomId: string;
  wsHost: string;
  wsPort: number;
  isLoopbackSecure: boolean;
  status: ObsConnectionStatus;
  lastConnectedAt?: string;
  activeSceneId: string;
}

export interface ObsScene {
  id: string;
  name: string;
  description: string;
  isAuthorized: boolean;
  requiresPrivacyCurtain?: boolean;
}

export type OverlayType = 'ALERT_BOX' | 'TIP_GOAL' | 'FOLLOWER_COUNTER' | 'TOP_TIPSTERS' | 'CUSTOM_TIMER';

export interface ObsOverlayConfig {
  id: string;
  modelUserId: string;
  roomId: string;
  type: OverlayType;
  title: string;
  accentColor: string;
  animationEffect: 'BOUNCE' | 'FADE' | 'SLIDE_IN' | 'PULSE';
  soundAlertEnabled: boolean;
  fontSizePx: number;
  browserSourceWidth: number;
  browserSourceHeight: number;
  targetGoalTokens?: number;
  currentGoalTokens?: number;
  isRevoked: boolean;
  createdAt: string;
}

export interface OverlayEvent {
  eventId: string;
  overlayId: string;
  eventType: 'TIP_RECEIVED' | 'GOAL_UPDATED' | 'NEW_FOLLOWER' | 'NEW_FAN_CLUB_MEMBER';
  senderUsername: string;
  amountTokens?: number;
  message?: string;
  timestamp: string;
}

export interface ObsTelemetryStats {
  fps: number;
  bitrateKbps: number;
  droppedFramesPct: number;
  cpuUsagePct: number;
  streamDurationSeconds: number;
  healthState: 'EXCELLENT' | 'GOOD' | 'DEGRADED' | 'UNSTABLE';
  recommendation: string;
}

export class ObsControlAndOverlaysEngine {
  private secretKey: string;
  private sessions: Map<string, ObsSessionConfig> = new Map();
  private overlays: Map<string, ObsOverlayConfig> = new Map();
  private eventQueues: Map<string, OverlayEvent[]> = new Map();

  // Escenas oficialmente autorizadas para la creadora
  public readonly defaultScenes: ObsScene[] = [
    { id: 'SCENE_CHATTING', name: 'Charla Inicial / Bienvenida', description: 'Cámara en plano medio para interacción con el chat público', isAuthorized: true },
    { id: 'SCENE_MAIN_SHOW', name: 'Show Principal en Vivo', description: 'Plano completo con audio de alta fidelidad para baile o metas', isAuthorized: true },
    { id: 'SCENE_PRIVATE_VIP', name: 'Show Privado VIP (Exclusivo)', description: 'Escena protegida con notificación sonora de sala cerrada', isAuthorized: true, requiresPrivacyCurtain: true },
    { id: 'SCENE_BRB_PAUSE', name: 'Pausa / Volvemos en Breve', description: 'Pantalla de espera con música de fondo sin transmisión de video íntimo', isAuthorized: true, requiresPrivacyCurtain: true },
  ];

  constructor(secretKey?: string) {
    this.secretKey = secretKey || 'liveluxury_obs_secret_key_2026_default_salt';
  }

  // -------------------------------------------------------------
  // 1. GESTIÓN Y HANDSHAKE DE OBS WEBSOCKET (V5)
  // -------------------------------------------------------------

  /**
   * Inicializa o actualiza la vinculación local con OBS WebSocket v5
   * Restricción estricta de loopback: No expone el puerto de control a internet pública.
   */
  public registerObsSession(params: {
    modelUserId: string;
    roomId: string;
    wsHost?: string;
    wsPort?: number;
  }): ObsSessionConfig {
    const wsHost = (params.wsHost || '127.0.0.1').toLowerCase();
    const wsPort = params.wsPort || 4455;

    // Validación de seguridad de loopback (Regla de seguridad OBS)
    const isLoopback = ['127.0.0.1', 'localhost', '::1'].includes(wsHost);
    if (!isLoopback) {
      throw new Error(`SEGURIDAD CRÍTICA: No se permite vincular OBS WebSocket en dirección externa (${wsHost}). Use 127.0.0.1 o localhost.`);
    }

    const session: ObsSessionConfig = {
      modelUserId: params.modelUserId,
      roomId: params.roomId,
      wsHost,
      wsPort,
      isLoopbackSecure: true,
      status: 'AUTHENTICATED',
      lastConnectedAt: new Date().toISOString(),
      activeSceneId: 'SCENE_CHATTING',
    };

    this.sessions.set(params.modelUserId, session);
    return { ...session };
  }

  public getObsSession(modelUserId: string): ObsSessionConfig | null {
    const s = this.sessions.get(modelUserId);
    return s ? { ...s } : null;
  }

  /**
   * Cambia la escena activa en OBS mediante conexión autorizada
   */
  public switchScene(modelUserId: string, targetSceneId: string): { success: boolean; activeScene: ObsScene; timestamp: string } {
    const session = this.sessions.get(modelUserId);
    if (!session) {
      throw new Error(`No hay sesión activa de OBS para la modelo ${modelUserId}. Vincule OBS primero.`);
    }

    const scene = this.defaultScenes.find(s => s.id === targetSceneId && s.isAuthorized);
    if (!scene) {
      throw new Error(`Escena ${targetSceneId} no autorizada o no reconocida en OBS Control Center.`);
    }

    session.activeSceneId = scene.id;
    return {
      success: true,
      activeScene: scene,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Genera URLs firmadas para Custom Browser Docks de OBS Studio
   * Permite incrustar paneles web nativos dentro de la interfaz de OBS
   */
  public generateCustomBrowserDockUrl(params: {
    modelUserId: string;
    dockType: 'CHAT_DOCK' | 'TIPS_GOALS_DOCK' | 'SCENE_CONTROL_DOCK';
  }): { dockUrl: string; dockTitle: string; expiresAt: string } {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const payload = `${params.modelUserId}:${params.dockType}:${expiresAt}`;
    const token = createHmac('sha256', this.secretKey).update(payload).digest('hex').substring(0, 32);

    const dockTitles: Record<string, string> = {
      CHAT_DOCK: 'LiveLuxury Chat en Vivo (OBS Dock)',
      TIPS_GOALS_DOCK: 'LiveLuxury Metas & Propinas (OBS Dock)',
      SCENE_CONTROL_DOCK: 'LiveLuxury Control de Escenas (OBS Dock)',
    };

    return {
      dockUrl: `https://stream.liveluxury.co/obs-dock/${params.dockType.toLowerCase()}?modelId=${params.modelUserId}&token=${token}&exp=${encodeURIComponent(expiresAt)}`,
      dockTitle: dockTitles[params.dockType] || 'LiveLuxury Dock',
      expiresAt,
    };
  }

  // -------------------------------------------------------------
  // 2. SISTEMA DE OVERLAYS PROFESIONALES PARA OBS BROWSER SOURCE
  // -------------------------------------------------------------

  /**
   * Crea una nueva superposición visual configurable para OBS
   */
  public createOverlay(params: {
    modelUserId: string;
    roomId: string;
    type: OverlayType;
    title: string;
    accentColor?: string;
    animationEffect?: 'BOUNCE' | 'FADE' | 'SLIDE_IN' | 'PULSE';
    soundAlertEnabled?: boolean;
    fontSizePx?: number;
    browserSourceWidth?: number;
    browserSourceHeight?: number;
    targetGoalTokens?: number;
    currentGoalTokens?: number;
  }): ObsOverlayConfig {
    const id = `ovl_${randomBytes(6).toString('hex')}`;
    const overlay: ObsOverlayConfig = {
      id,
      modelUserId: params.modelUserId,
      roomId: params.roomId,
      type: params.type,
      title: params.title,
      accentColor: params.accentColor || '#EC4899',
      animationEffect: params.animationEffect || 'BOUNCE',
      soundAlertEnabled: params.soundAlertEnabled ?? true,
      fontSizePx: params.fontSizePx || 24,
      browserSourceWidth: params.browserSourceWidth || (params.type === 'TIP_GOAL' ? 800 : 600),
      browserSourceHeight: params.browserSourceHeight || (params.type === 'TIP_GOAL' ? 120 : 400),
      targetGoalTokens: params.targetGoalTokens || 1000,
      currentGoalTokens: params.currentGoalTokens || 0,
      isRevoked: false,
      createdAt: new Date().toISOString(),
    };

    this.overlays.set(id, overlay);
    this.eventQueues.set(id, []);
    return { ...overlay };
  }

  public getOverlaysByModel(modelUserId: string): ObsOverlayConfig[] {
    return Array.from(this.overlays.values())
      .filter(o => o.modelUserId === modelUserId && !o.isRevoked)
      .map(o => ({ ...o }));
  }

  /**
   * Genera una URL firmada con HMAC para insertar en OBS como Browser Source
   */
  public generateBrowserSourceUrl(overlayId: string, modelUserId: string): { url: string; token: string; width: number; height: number } {
    const overlay = this.overlays.get(overlayId);
    if (!overlay || overlay.isRevoked) {
      throw new Error(`Overlay ${overlayId} no existe o ha sido revocado.`);
    }
    if (overlay.modelUserId !== modelUserId) {
      throw new Error('No autorizado para generar URL de este overlay.');
    }

    const token = createHmac('sha256', this.secretKey)
      .update(`${overlayId}:${modelUserId}:${overlay.createdAt}`)
      .digest('hex');

    return {
      url: `https://stream.liveluxury.co/overlays/render/${overlayId}?auth=${token}`,
      token,
      width: overlay.browserSourceWidth,
      height: overlay.browserSourceHeight,
    };
  }

  /**
   * Valida el token criptográfico al momento de renderizar en el Browser Source de OBS
   */
  public validateBrowserSourceToken(overlayId: string, token: string): boolean {
    const overlay = this.overlays.get(overlayId);
    if (!overlay || overlay.isRevoked) return false;

    const expected = createHmac('sha256', this.secretKey)
      .update(`${overlayId}:${overlay.modelUserId}:${overlay.createdAt}`)
      .digest('hex');

    return token === expected;
  }

  /**
   * Emite un evento en vivo al overlay (ej. Alerta de propina recibida)
   */
  public dispatchOverlayEvent(params: {
    overlayId: string;
    eventType: 'TIP_RECEIVED' | 'GOAL_UPDATED' | 'NEW_FOLLOWER' | 'NEW_FAN_CLUB_MEMBER';
    senderUsername: string;
    amountTokens?: number;
    message?: string;
  }): OverlayEvent {
    const overlay = this.overlays.get(params.overlayId);
    if (!overlay || overlay.isRevoked) {
      throw new Error(`Overlay ${params.overlayId} no disponible.`);
    }

    const event: OverlayEvent = {
      eventId: `evt_${Date.now()}_${randomBytes(4).toString('hex')}`,
      overlayId: params.overlayId,
      eventType: params.eventType,
      senderUsername: params.senderUsername,
      amountTokens: params.amountTokens,
      message: params.message,
      timestamp: new Date().toISOString(),
    };

    // Actualizar progreso de meta si aplica
    if (overlay.type === 'TIP_GOAL' && params.amountTokens) {
      overlay.currentGoalTokens = (overlay.currentGoalTokens || 0) + params.amountTokens;
    }

    const queue = this.eventQueues.get(params.overlayId) || [];
    queue.push(event);
    if (queue.length > 50) queue.shift(); // Mantener buffer circular de 50 eventos
    this.eventQueues.set(params.overlayId, queue);

    return { ...event };
  }

  public getPendingEvents(overlayId: string): OverlayEvent[] {
    return (this.eventQueues.get(overlayId) || []).map(e => ({ ...e }));
  }

  /**
   * Revoca inmediatamente la URL de un overlay ante compromiso o rotación
   */
  public revokeOverlay(overlayId: string, modelUserId: string): boolean {
    const overlay = this.overlays.get(overlayId);
    if (!overlay || overlay.modelUserId !== modelUserId) return false;
    overlay.isRevoked = true;
    return true;
  }

  // -------------------------------------------------------------
  // 3. TELEMETRÍA Y DIAGNÓSTICO EN TIEMPO REAL DE OBS
  // -------------------------------------------------------------

  public evaluateObsTelemetry(stats: {
    fps: number;
    bitrateKbps: number;
    droppedFramesPct: number;
    cpuUsagePct: number;
    streamDurationSeconds: number;
  }): ObsTelemetryStats {
    let healthState: 'EXCELLENT' | 'GOOD' | 'DEGRADED' | 'UNSTABLE' = 'EXCELLENT';
    let recommendation = 'Transmisión estable y fluida a 60 FPS.';

    if (stats.droppedFramesPct > 5.0 || stats.fps < 30 || stats.cpuUsagePct > 85.0) {
      healthState = 'UNSTABLE';
      recommendation = '🚨 ALERTA CRÍTICA: Cuadros perdidos elevados (>5%) o sobrecarga de CPU. Reduzca la resolución a 720p60 o disminuya el bitrate a 3500 kbps.';
    } else if (stats.droppedFramesPct > 1.5 || stats.fps < 50 || stats.cpuUsagePct > 70.0) {
      healthState = 'DEGRADED';
      recommendation = '⚠️ Leve inestabilidad de red. Verifique que no haya descargas simultáneas en la red local del estudio.';
    } else if (stats.bitrateKbps < 3000) {
      healthState = 'GOOD';
      recommendation = 'Calidad estándar. Puede aumentar el bitrate a 6000 kbps si cuenta con conexión de fibra simétrica.';
    }

    return {
      fps: stats.fps,
      bitrateKbps: stats.bitrateKbps,
      droppedFramesPct: stats.droppedFramesPct,
      cpuUsagePct: stats.cpuUsagePct,
      streamDurationSeconds: stats.streamDurationSeconds,
      healthState,
      recommendation,
    };
  }
}
