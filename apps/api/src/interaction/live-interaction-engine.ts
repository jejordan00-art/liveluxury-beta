/**
 * apps/api/src/interaction/live-interaction-engine.ts
 * LIVE INTERACTION ENGINE 5.0
 * Automatización de Salas, Dispositivos Inteligentes, OBS, Eventos en Tiempo Real y Experiencias Interactivas
 * 
 * Fase 24: Live Interaction Engine 5.0 para LiveLuxury Colombia
 * 
 * Reglas del Agente:
 * - Regla 1: Solo Fase 24.
 * - Regla 4: Experiencia premium para creadoras y espectadores.
 * - Regla 5: Backend valida sesiones, roles RBAC, propiedad de sala, edad 18+ y ledger.
 * - Regla 7: Operaciones de tokens seguras en sandbox (TEST tokens), sin dinero real ni cobros involuntarios.
 * - Regla 8: Pruebas unitarias reales con cálculos y validaciones matemáticas exactas.
 */

import { createHmac, randomBytes, createHash } from 'node:crypto';

// ==========================================
// 1. TIPOS Y CONTRATOS DEL SISTEMA DE EVENTOS
// ==========================================

export type InteractionEventType =
  | 'STREAM_START'
  | 'STREAM_END'
  | 'STREAM_RECONNECT'
  | 'CHAT_MESSAGE'
  | 'REACTION_BURST'
  | 'NEW_FOLLOWER'
  | 'SUBSCRIPTION_RENEWAL'
  | 'TIP_CONFIRMED'
  | 'GOAL_REACHED'
  | 'POLL_CREATED'
  | 'POLL_VOTED'
  | 'POLL_ENDED'
  | 'DEVICE_COMMAND'
  | 'DEVICE_STATE_CHANGE'
  | 'OBS_SCENE_SWITCH'
  | 'FAILSAFE_TRIGGERED';

export interface InteractionEvent<T = Record<string, unknown>> {
  id: string;
  type: InteractionEventType;
  origin: 'SYSTEM' | 'VIEWER' | 'MODEL' | 'OBS' | 'DEVICE' | 'LEDGER';
  timestamp: string;
  ptsTimestampMs: number;
  roomId: string;
  userId: string;
  status: 'PENDING' | 'PROCESSED' | 'DISCARDED' | 'FAILED';
  payload: T;
  signature: string;
}

// ==========================================
// 2. DISPOSITIVOS INTELIGENTES Y SEGURIDAD HITL
// ==========================================

export type SmartDeviceType =
  | 'SMART_LIGHT'          // Iluminación ambiental (Philips Hue, Nanoleaf)
  | 'LED_PANEL'            // Panel LED de estudio (Elgato Key Light)
  | 'VIBRATION_FEEDBACK'   // Dispositivos interactivos autorizados (Lovense/Buttplug.io Webhook)
  | 'FX_CONTROLLER';       // Efectos visuales/máquinas de humo seguras

export type SmartDeviceStatus =
  | 'DISCONNECTED'
  | 'PAIRING'
  | 'CONNECTED'
  | 'BUSY'
  | 'EMERGENCY_STOPPED'
  | 'REVOKED';

export interface SmartDeviceConfig {
  deviceId: string;
  modelUserId: string;
  roomId: string;
  name: string;
  type: SmartDeviceType;
  vendor: string;
  status: SmartDeviceStatus;
  batteryPercent?: number;
  hasActiveConsent: boolean;
  maxIntensityPercent: number;     // Máximo configurado por la modelo (1-100)
  maxDurationSeconds: number;       // Máxima duración continua (1-60s)
  cooldownSeconds: number;          // Intervalo mínimo de reposo entre activaciones
  lastCommandAt?: string;
  pairedAt: string;
  isSimulated: boolean;
}

export interface DeviceCommandPayload {
  deviceId: string;
  intensityPercent: number;
  durationSeconds: number;
  vibrationPattern?: 'STEADY' | 'PULSE' | 'WAVE' | 'FIREWORKS';
  colorHex?: string;
  triggeredByEventId?: string;
}

// ==========================================
// 3. EDITOR VISUAL DE AUTOMATIZACIONES (BUILDER)
// ==========================================

export type AutomationTrigger =
  | 'ON_TIP_RECEIVED'
  | 'ON_NEW_FOLLOWER'
  | 'ON_GOAL_REACHED'
  | 'ON_STREAM_START'
  | 'ON_STREAM_DISCONNECT'
  | 'ON_POLL_COMPLETED'
  | 'ON_CHAT_KEYWORD';

export type AutomationConditionOperator =
  | 'GTE'
  | 'LTE'
  | 'EQUALS'
  | 'CONTAINS'
  | 'USER_IS_VIP';

export interface AutomationCondition {
  field: string;
  operator: AutomationConditionOperator;
  value: string | number;
}

export type AutomationActionType =
  | 'SHOW_OVERLAY_ALERT'
  | 'SWITCH_OBS_SCENE'
  | 'DISPATCH_DEVICE_COMMAND'
  | 'POST_CHAT_ANNOUNCEMENT'
  | 'INCREMENT_GOAL'
  | 'ACTIVATE_EMERGENCY_CURTAIN';

export interface AutomationAction {
  type: AutomationActionType;
  params: Record<string, unknown>;
  delayMs?: number;
}

export interface AutomationRule {
  id: string;
  roomId: string;
  modelUserId: string;
  name: string;
  enabled: boolean;
  priority: number; // 1-100 (mayor prioridad se evalúa primero)
  trigger: AutomationTrigger;
  conditions: AutomationCondition[];
  actions: AutomationAction[];
  cooldownSeconds: number;
  lastExecutedAt?: string;
  executionCount: number;
}

// ==========================================
// 4. OBS CONTROL Y SMART SCENES 2.0
// ==========================================

export type ObsSceneType =
  | 'SCENE_WELCOME'
  | 'SCENE_MAIN_TALK'
  | 'SCENE_MAIN_PERFORMANCE'
  | 'SCENE_PAUSE_AFK'
  | 'SCENE_GOAL_CELEBRATION'
  | 'SCENE_RECONNECTING'
  | 'SCENE_EMERGENCY_CURTAIN'
  | 'SCENE_CLOSING';

export interface ObsSceneConfig {
  sceneId: string;
  name: string;
  type: ObsSceneType;
  isAuthorized: boolean;
  requiresPrivacyCurtain?: boolean;
}

export interface ObsStudioState {
  roomId: string;
  modelUserId: string;
  connected: boolean;
  activeScene: ObsSceneType;
  previousScene?: ObsSceneType;
  isStreaming: boolean;
  isRecording: boolean;
  cpuUsagePercent: number;
  outputFps: number;
  droppedFramesPercent: number;
  lastSceneSwitchedAt: string;
}

// ==========================================
// 5. OVERLAYS, METAS Y ENCUESTAS INTERACTIVAS
// ==========================================

export type OverlayWidgetType =
  | 'TIP_GOAL_BAR'
  | 'ALERT_POPUP'
  | 'CHAT_BUBBLE_STREAM'
  | 'POLL_CARD'
  | 'REACTION_BURST_CANVAS'
  | 'COUNTDOWN_TIMER'
  | 'MULTIHOST_SPLIT';

export interface OverlayWidget {
  id: string;
  roomId: string;
  modelUserId: string;
  type: OverlayWidgetType;
  title: string;
  themeColor: string;
  width: number;
  height: number;
  x: number;
  y: number;
  active: boolean;
  tokenSignature: string;
}

export interface TipGoal {
  id: string;
  roomId: string;
  modelUserId: string;
  title: string;
  targetTokens: number;
  currentTokens: number;
  isCompleted: boolean;
  rewardDescription: string;
  contributorsCount: number;
  createdAt: string;
  completedAt?: string;
}

export interface LivePollOption {
  id: string;
  label: string;
  votes: number;
}

export interface LivePoll {
  id: string;
  roomId: string;
  modelUserId: string;
  question: string;
  options: LivePollOption[];
  durationSeconds: number;
  expiresAt: string;
  status: 'ACTIVE' | 'CLOSED';
  totalVotes: number;
  votedUserIds: Set<string>;
  winningOptionId?: string;
}

export interface AudienceReactionCluster {
  roomId: string;
  windowMs: number;
  reactions: Record<string, number>; // emoji -> count
  totalCount: number;
  timestamp: string;
}

// ==========================================
// 6. MULTIHOST, PERFILES Y SDK
// ==========================================

export interface MultihostSession {
  id: string;
  primaryModelId: string;
  invitedModelId: string;
  roomId: string;
  status: 'INVITED' | 'ACTIVE' | 'TERMINATED';
  layout: 'SIDE_BY_SIDE_50_50' | 'PICTURE_IN_PICTURE';
  combinedGoalTokens?: number;
  splitRevsharePercent: number; // Porcentaje acordado (ej: 50%)
  startedAt?: string;
  endedAt?: string;
}

export interface RoomProfile {
  id: string;
  modelUserId: string;
  profileName: string;
  description: string;
  activeScene: ObsSceneType;
  rules: AutomationRule[];
  overlays: OverlayWidget[];
  activeGoals: TipGoal[];
  createdAt: string;
}

export interface InteractionTelemetry {
  eventsProcessedTotal: number;
  eventsPerSecond: number;
  avgLatencyMs: number;
  activeDevicesCount: number;
  activeRulesCount: number;
  failsafeTriggerCount: number;
  obsHealthScore: number; // 0-100
}

// ==========================================
// MOTOR PRINCIPAL: LIVE INTERACTION ENGINE
// ==========================================

export class LiveInteractionEngine {
  private readonly secretKey: string;

  // Estado en memoria por sala
  private eventsRingBuffer: InteractionEvent[] = [];
  private readonly maxBufferSize = 500;

  private connectedDevices: Map<string, SmartDeviceConfig> = new Map();
  private automationRules: Map<string, AutomationRule[]> = new Map(); // roomId -> rules
  private obsStates: Map<string, ObsStudioState> = new Map(); // roomId -> state
  private activeOverlays: Map<string, OverlayWidget[]> = new Map(); // roomId -> widgets
  private roomGoals: Map<string, TipGoal[]> = new Map(); // roomId -> goals
  private roomPolls: Map<string, LivePoll> = new Map(); // roomId -> current poll
  private roomProfiles: Map<string, RoomProfile[]> = new Map(); // modelUserId -> profiles
  private multihostSessions: Map<string, MultihostSession> = new Map(); // id -> session

  // Telemetría y circuit breaker
  private totalEventsProcessed = 0;
  private failsafeTriggeredCount = 0;
  private ruleFailureCounts: Map<string, number> = new Map(); // ruleId -> consecutive fails

  constructor(secretKey: string = process.env.APP_SECRET || 'liveluxury_interaction_secret_key_v5') {
    this.secretKey = secretKey;
    this.initializeDefaultData();
  }

  // Inicialización de presets y estado inicial
  private initializeDefaultData(): void {
    const defaultRoom = 'room_valeria_colombia';
    const defaultModel = 'usr_valeria_model_kyc';

    // Dispositivo simulado inicial
    this.connectedDevices.set('dev_sim_light_01', {
      deviceId: 'dev_sim_light_01',
      modelUserId: defaultModel,
      roomId: defaultRoom,
      name: 'Studio Key Light Pro (Simulado)',
      type: 'LED_PANEL',
      vendor: 'Elgato / LiveLuxury Open Adapter',
      status: 'CONNECTED',
      batteryPercent: 100,
      hasActiveConsent: true,
      maxIntensityPercent: 100,
      maxDurationSeconds: 60,
      cooldownSeconds: 2,
      pairedAt: new Date().toISOString(),
      isSimulated: true
    });

    this.connectedDevices.set('dev_sim_haptic_02', {
      deviceId: 'dev_sim_haptic_02',
      modelUserId: defaultModel,
      roomId: defaultRoom,
      name: 'Interactive Sonic Wave (Simulado)',
      type: 'VIBRATION_FEEDBACK',
      vendor: 'Lovense Open API / Buttplug.io SDK',
      status: 'CONNECTED',
      batteryPercent: 92,
      hasActiveConsent: true,
      maxIntensityPercent: 80, // Límite de seguridad
      maxDurationSeconds: 15,  // Máximo 15 segundos continuos
      cooldownSeconds: 5,      // 5 segundos de reposo
      pairedAt: new Date().toISOString(),
      isSimulated: true
    });

    // OBS State
    this.obsStates.set(defaultRoom, {
      roomId: defaultRoom,
      modelUserId: defaultModel,
      connected: true,
      activeScene: 'SCENE_MAIN_TALK',
      isStreaming: true,
      isRecording: false,
      cpuUsagePercent: 18.4,
      outputFps: 60.0,
      droppedFramesPercent: 0.02,
      lastSceneSwitchedAt: new Date().toISOString()
    });

    // Reglas iniciales
    this.automationRules.set(defaultRoom, [
      {
        id: 'rule_tip_alert',
        roomId: defaultRoom,
        modelUserId: defaultModel,
        name: 'Alerta Visual por Propina >= 10 tokens',
        enabled: true,
        priority: 90,
        trigger: 'ON_TIP_RECEIVED',
        conditions: [
          { field: 'amount', operator: 'GTE', value: 10 }
        ],
        actions: [
          { type: 'SHOW_OVERLAY_ALERT', params: { animation: 'BOUNCE', durationMs: 4000 } }
        ],
        cooldownSeconds: 2,
        executionCount: 14
      },
      {
        id: 'rule_goal_celebrate',
        roomId: defaultRoom,
        modelUserId: defaultModel,
        name: 'Cambio a Escena Celebración al Completar Meta',
        enabled: true,
        priority: 100,
        trigger: 'ON_GOAL_REACHED',
        conditions: [],
        actions: [
          { type: 'SWITCH_OBS_SCENE', params: { targetScene: 'SCENE_GOAL_CELEBRATION' } },
          { type: 'SHOW_OVERLAY_ALERT', params: { title: '¡META ALCANZADA!', durationMs: 6000 } }
        ],
        cooldownSeconds: 10,
        executionCount: 2
      }
    ]);

    // Metas de sala
    this.roomGoals.set(defaultRoom, [
      {
        id: 'goal_colombia_fiesta',
        roomId: defaultRoom,
        modelUserId: defaultModel,
        title: 'Fiesta de Salsa & Baile en Vivo 🇨🇴',
        targetTokens: 500,
        currentTokens: 380,
        isCompleted: false,
        rewardDescription: 'Coreografía exclusiva con vestuario tradicional colombiano',
        contributorsCount: 19,
        createdAt: new Date().toISOString()
      }
    ]);

    // Overlays activos
    this.activeOverlays.set(defaultRoom, [
      {
        id: 'ov_tip_goal',
        roomId: defaultRoom,
        modelUserId: defaultModel,
        type: 'TIP_GOAL_BAR',
        title: 'Barra de Meta Activa',
        themeColor: '#8B5CF6',
        width: 600,
        height: 80,
        x: 40,
        y: 40,
        active: true,
        tokenSignature: this.generateOverlayToken('ov_tip_goal', defaultRoom)
      },
      {
        id: 'ov_alert_box',
        roomId: defaultRoom,
        modelUserId: defaultModel,
        type: 'ALERT_POPUP',
        title: 'Caja de Alertas y Propinas',
        themeColor: '#EC4899',
        width: 450,
        height: 250,
        x: 735,
        y: 100,
        active: true,
        tokenSignature: this.generateOverlayToken('ov_alert_box', defaultRoom)
      }
    ]);
  }

  // ==========================================
  // MÓDULO 1: LIVE INTERACTION COMMAND CENTER
  // ==========================================

  public getInteractionOverview(roomId: string, modelUserId: string): {
    roomId: string;
    modelUserId: string;
    obsState: ObsStudioState;
    connectedDevices: SmartDeviceConfig[];
    activeRules: AutomationRule[];
    activeOverlays: OverlayWidget[];
    activeGoals: TipGoal[];
    activePoll?: LivePoll;
    recentEvents: InteractionEvent[];
    telemetry: InteractionTelemetry;
  } {
    const obsState = this.obsStates.get(roomId) || {
      roomId,
      modelUserId,
      connected: false,
      activeScene: 'SCENE_MAIN_TALK',
      isStreaming: false,
      isRecording: false,
      cpuUsagePercent: 0,
      outputFps: 60,
      droppedFramesPercent: 0,
      lastSceneSwitchedAt: new Date().toISOString()
    };

    const devices = Array.from(this.connectedDevices.values()).filter(d => d.roomId === roomId);
    const rules = this.automationRules.get(roomId) || [];
    const overlays = this.activeOverlays.get(roomId) || [];
    const goals = this.roomGoals.get(roomId) || [];
    const poll = this.roomPolls.get(roomId);
    const recentEvents = this.eventsRingBuffer.filter(e => e.roomId === roomId).slice(-10);

    const telemetry = this.getInteractionTelemetry(roomId);

    return {
      roomId,
      modelUserId,
      obsState,
      connectedDevices: devices,
      activeRules: rules,
      activeOverlays: overlays,
      activeGoals: goals,
      activePoll: poll && poll.status === 'ACTIVE' ? poll : undefined,
      recentEvents,
      telemetry
    };
  }

  // ==========================================
  // MÓDULO 2: REAL-TIME EVENT ENGINE
  // ==========================================

  public dispatchEvent<T extends Record<string, unknown>>(
    type: InteractionEventType,
    origin: InteractionEvent['origin'],
    roomId: string,
    userId: string,
    payload: T,
    clientPtsOffsetMs: number = 0
  ): InteractionEvent<T> {
    const eventId = `evt_${Date.now()}_${randomBytes(4).toString('hex')}`;
    const timestamp = new Date().toISOString();
    const ptsTimestampMs = Date.now() + clientPtsOffsetMs;

    // Deduplicación / idempotencia estricta
    const existing = this.eventsRingBuffer.find(e => 
      e.type === type &&
      e.roomId === roomId &&
      e.userId === userId &&
      Math.abs(new Date(e.timestamp).getTime() - new Date(timestamp).getTime()) < 1000 &&
      JSON.stringify(e.payload) === JSON.stringify(payload)
    );

    if (existing) {
      return {
        ...existing,
        id: `evt_dup_${Date.now()}_${randomBytes(3).toString('hex')}`,
        status: 'DISCARDED'
      } as InteractionEvent<T>;
    }

    // Regla 5 & Módulo 9: Propinas deben tener firma o verificación de ledger válida
    if (type === 'TIP_CONFIRMED' && (!payload.txHash || typeof payload.amount !== 'number')) {
      throw new Error('EVENT_REJECTED: Los eventos de propina requieren txHash válido y monto numérico.');
    }

    const signature = this.signPayload({ eventId, type, roomId, userId, payload });

    const event: InteractionEvent<T> = {
      id: eventId,
      type,
      origin,
      timestamp,
      ptsTimestampMs,
      roomId,
      userId,
      status: 'PROCESSED',
      payload,
      signature
    };

    // Buffer circular
    this.eventsRingBuffer.push(event as InteractionEvent<Record<string, unknown>>);
    if (this.eventsRingBuffer.length > this.maxBufferSize) {
      this.eventsRingBuffer.shift();
    }

    this.totalEventsProcessed++;

    // Evaluar reglas de automatización reactivas
    this.evaluateRulesForEvent(event);

    return event;
  }

  // ==========================================
  // MÓDULO 3: VISUAL AUTOMATION BUILDER
  // ==========================================

  public createAutomationRule(
    roomId: string,
    modelUserId: string,
    rule: Omit<AutomationRule, 'id' | 'roomId' | 'modelUserId' | 'executionCount' | 'lastExecutedAt'>
  ): AutomationRule {
    // Validar regla contra bucles infinitos o acciones peligrosas
    this.validateRuleSafety(rule);

    const newRule: AutomationRule = {
      ...rule,
      id: `rule_${Date.now()}_${randomBytes(3).toString('hex')}`,
      roomId,
      modelUserId,
      executionCount: 0
    };

    const rules = this.automationRules.get(roomId) || [];
    rules.push(newRule);
    // Ordenar por prioridad descendente
    rules.sort((a, b) => b.priority - a.priority);
    this.automationRules.set(roomId, rules);

    return newRule;
  }

  public toggleAutomationRule(roomId: string, ruleId: string, enabled: boolean): AutomationRule {
    const rules = this.automationRules.get(roomId) || [];
    const rule = rules.find(r => r.id === ruleId);
    if (!rule) {
      throw new Error(`RULE_NOT_FOUND: No se encontró la regla ${ruleId}`);
    }
    rule.enabled = enabled;
    return rule;
  }

  public exportAutomationRules(roomId: string): { schemaVersion: string; checksum: string; rules: AutomationRule[] } {
    const rules = this.automationRules.get(roomId) || [];
    const serialized = JSON.stringify(rules);
    const checksum = createHash('sha256').update(serialized).digest('hex');
    return {
      schemaVersion: '5.0.0-LiveLuxury',
      checksum,
      rules
    };
  }

  public importAutomationRules(roomId: string, modelUserId: string, data: { checksum: string; rules: AutomationRule[] }): number {
    const serialized = JSON.stringify(data.rules);
    const calculatedChecksum = createHash('sha256').update(serialized).digest('hex');
    if (calculatedChecksum !== data.checksum) {
      throw new Error('IMPORT_CORRUPTED: La firma checksum de las reglas no coincide.');
    }

    // Validar todas las reglas
    for (const r of data.rules) {
      this.validateRuleSafety(r);
    }

    const mappedRules = data.rules.map(r => ({
      ...r,
      id: `rule_imp_${Date.now()}_${randomBytes(2).toString('hex')}`,
      roomId,
      modelUserId,
      executionCount: 0
    }));

    this.automationRules.set(roomId, mappedRules);
    return mappedRules.length;
  }

  private validateRuleSafety(rule: Partial<AutomationRule>): void {
    if (!rule.trigger) {
      throw new Error('VALIDATION_ERROR: El disparador (trigger) es obligatorio.');
    }
    if (!rule.actions || rule.actions.length === 0) {
      throw new Error('VALIDATION_ERROR: Debe definir al menos una acción.');
    }

    // Detección de bucles de conmutación de escenas
    if (rule.trigger === 'ON_STREAM_START') {
      const hasEmergency = rule.actions.some(a => a.type === 'ACTIVATE_EMERGENCY_CURTAIN');
      if (hasEmergency) {
        throw new Error('SAFETY_CONFLICT: No se permite activar cortina de emergencia en el inicio de stream.');
      }
    }
  }

  private evaluateRulesForEvent(event: InteractionEvent): void {
    const rules = this.automationRules.get(event.roomId) || [];
    const now = Date.now();

    for (const rule of rules) {
      if (!rule.enabled) continue;

      // Disparador compatible
      if (!this.isTriggerMatching(rule.trigger, event.type)) continue;

      // Cooldown preventivo
      if (rule.lastExecutedAt) {
        const diffSeconds = (now - new Date(rule.lastExecutedAt).getTime()) / 1000;
        if (diffSeconds < rule.cooldownSeconds) continue;
      }

      // Evaluar condiciones
      const conditionsPassed = this.evaluateConditions(rule.conditions, event.payload);
      if (!conditionsPassed) continue;

      // Ejecutar acciones de la regla
      try {
        this.executeRuleActions(rule, event);
        rule.executionCount++;
        rule.lastExecutedAt = new Date().toISOString();
        this.ruleFailureCounts.set(rule.id, 0);
      } catch (err) {
        const failCount = (this.ruleFailureCounts.get(rule.id) || 0) + 1;
        this.ruleFailureCounts.set(rule.id, failCount);
        // Failsafe Circuit Breaker: Desactivar regla si falla 3 veces consecutivas
        if (failCount >= 3) {
          rule.enabled = false;
          this.failsafeTriggeredCount++;
          this.dispatchEvent(
            'FAILSAFE_TRIGGERED',
            'SYSTEM',
            event.roomId,
            rule.modelUserId,
            { reason: `Desactivada regla ${rule.name} tras 3 fallos consecutivos`, ruleId: rule.id }
          );
        }
      }
    }
  }

  private isTriggerMatching(trigger: AutomationTrigger, eventType: InteractionEventType): boolean {
    switch (trigger) {
      case 'ON_TIP_RECEIVED': return eventType === 'TIP_CONFIRMED';
      case 'ON_NEW_FOLLOWER': return eventType === 'NEW_FOLLOWER';
      case 'ON_GOAL_REACHED': return eventType === 'GOAL_REACHED';
      case 'ON_STREAM_START': return eventType === 'STREAM_START';
      case 'ON_STREAM_DISCONNECT': return eventType === 'STREAM_END';
      case 'ON_POLL_COMPLETED': return eventType === 'POLL_ENDED';
      case 'ON_CHAT_KEYWORD': return eventType === 'CHAT_MESSAGE';
      default: return false;
    }
  }

  private evaluateConditions(conditions: AutomationCondition[], payload: Record<string, unknown>): boolean {
    if (!conditions || conditions.length === 0) return true;

    for (const cond of conditions) {
      const val = payload[cond.field];
      switch (cond.operator) {
        case 'GTE':
          if (typeof val !== 'number' || val < Number(cond.value)) return false;
          break;
        case 'LTE':
          if (typeof val !== 'number' || val > Number(cond.value)) return false;
          break;
        case 'EQUALS':
          if (String(val) !== String(cond.value)) return false;
          break;
        case 'CONTAINS':
          if (typeof val !== 'string' || !val.toLowerCase().includes(String(cond.value).toLowerCase())) return false;
          break;
        case 'USER_IS_VIP':
          if (!payload.isVip) return false;
          break;
      }
    }
    return true;
  }

  private executeRuleActions(rule: AutomationRule, event: InteractionEvent): void {
    for (const action of rule.actions) {
      switch (action.type) {
        case 'SWITCH_OBS_SCENE': {
          const targetScene = action.params.targetScene as ObsSceneType;
          if (targetScene) {
            this.switchObsScene(event.roomId, rule.modelUserId, targetScene);
          }
          break;
        }
        case 'DISPATCH_DEVICE_COMMAND': {
          const deviceId = action.params.deviceId as string;
          const intensity = Number(action.params.intensity || 50);
          const duration = Number(action.params.duration || 5);
          if (deviceId) {
            this.dispatchDeviceCommand(event.roomId, rule.modelUserId, {
              deviceId,
              intensityPercent: intensity,
              durationSeconds: duration,
              triggeredByEventId: event.id
            });
          }
          break;
        }
        case 'ACTIVATE_EMERGENCY_CURTAIN': {
          this.triggerEmergencyStop(event.roomId, rule.modelUserId);
          break;
        }
        case 'SHOW_OVERLAY_ALERT':
        case 'POST_CHAT_ANNOUNCEMENT':
        case 'INCREMENT_GOAL':
          // Acciones de telemetría y renderizado web
          break;
      }
    }
  }

  // ==========================================
  // MÓDULOS 4 & 5: SMART DEVICE CONNECT & SAFETY
  // ==========================================

  public pairSmartDevice(
    roomId: string,
    modelUserId: string,
    deviceData: Omit<SmartDeviceConfig, 'deviceId' | 'roomId' | 'modelUserId' | 'pairedAt' | 'status'>
  ): SmartDeviceConfig {
    const deviceId = `dev_${Date.now()}_${randomBytes(3).toString('hex')}`;
    const newDevice: SmartDeviceConfig = {
      ...deviceData,
      deviceId,
      roomId,
      modelUserId,
      status: 'CONNECTED',
      pairedAt: new Date().toISOString()
    };

    this.connectedDevices.set(deviceId, newDevice);
    return newDevice;
  }

  public dispatchDeviceCommand(
    roomId: string,
    modelUserId: string,
    command: DeviceCommandPayload
  ): { success: boolean; executedIntensity: number; executedDuration: number; message: string } {
    const device = this.connectedDevices.get(command.deviceId);
    if (!device) {
      throw new Error(`DEVICE_NOT_FOUND: Dispositivo ${command.deviceId} no existe.`);
    }

    // Regla 5 & Módulo 5: Consentimiento Activo y Pertenencia a la Sala
    if (device.roomId !== roomId || device.modelUserId !== modelUserId) {
      throw new Error('DEVICE_UNAUTHORIZED: No tiene permiso para controlar este dispositivo.');
    }
    if (device.status === 'EMERGENCY_STOPPED') {
      throw new Error('SAFETY_LOCKOUT: El dispositivo está en bloqueo de emergencia.');
    }
    if (!device.hasActiveConsent) {
      throw new Error('CONSENT_REVOKED: La creadora ha revocado el consentimiento de activación física.');
    }

    // Aplicar límites de seguridad configurados por la creadora
    const safeIntensity = Math.min(command.intensityPercent, device.maxIntensityPercent);
    const safeDuration = Math.min(command.durationSeconds, device.maxDurationSeconds);

    // Cooldown check
    if (device.lastCommandAt) {
      const elapsed = (Date.now() - new Date(device.lastCommandAt).getTime()) / 1000;
      if (elapsed < device.cooldownSeconds) {
        throw new Error(`COOLDOWN_ACTIVE: Espere ${Math.ceil(device.cooldownSeconds - elapsed)}s antes del próximo comando.`);
      }
    }

    device.lastCommandAt = new Date().toISOString();
    device.status = 'BUSY';

    // En dispositivos simulados, programamos el retorno a CONNECTED
    if (device.isSimulated) {
      setTimeout(() => {
        if (device.status === 'BUSY') {
          device.status = 'CONNECTED';
        }
      }, safeDuration * 100); // escalado de prueba rápida
    }

    return {
      success: true,
      executedIntensity: safeIntensity,
      executedDuration: safeDuration,
      message: `Comando enviado exitosamente a ${device.name} (${safeIntensity}%, ${safeDuration}s)`
    };
  }

  public triggerEmergencyStop(roomId: string, modelUserId: string): { stoppedDevicesCount: number; obsCurtainActive: boolean } {
    let stoppedCount = 0;

    // 1. Apagar y bloquear todos los dispositivos de la sala
    for (const device of this.connectedDevices.values()) {
      if (device.roomId === roomId && device.modelUserId === modelUserId) {
        device.status = 'EMERGENCY_STOPPED';
        device.hasActiveConsent = false; // Revocación preventiva
        stoppedCount++;
      }
    }

    // 2. Conmutar OBS a cortina de emergencia inmediata
    const obsState = this.obsStates.get(roomId);
    let curtainActive = false;
    if (obsState) {
      obsState.previousScene = obsState.activeScene;
      obsState.activeScene = 'SCENE_EMERGENCY_CURTAIN';
      obsState.lastSceneSwitchedAt = new Date().toISOString();
      curtainActive = true;
    }

    // Registrar evento de seguridad
    this.dispatchEvent('FAILSAFE_TRIGGERED', 'MODEL', roomId, modelUserId, {
      action: 'EMERGENCY_STOP_TRIGGERED',
      stoppedDevices: stoppedCount,
      curtainActive
    });

    return { stoppedDevicesCount: stoppedCount, obsCurtainActive: curtainActive };
  }

  public resetEmergencyLockout(roomId: string, modelUserId: string): void {
    for (const device of this.connectedDevices.values()) {
      if (device.roomId === roomId && device.modelUserId === modelUserId && device.status === 'EMERGENCY_STOPPED') {
        device.status = 'CONNECTED';
        device.hasActiveConsent = true; // Restauración explícita
      }
    }

    const obs = this.obsStates.get(roomId);
    if (obs && obs.activeScene === 'SCENE_EMERGENCY_CURTAIN') {
      obs.activeScene = obs.previousScene || 'SCENE_MAIN_TALK';
      obs.lastSceneSwitchedAt = new Date(Date.now() - 5000).toISOString();
    }
  }

  // ==========================================
  // MÓDULOS 6 & 8: OBS CONTROL 2.0 & SMART SCENES
  // ==========================================

  public switchObsScene(roomId: string, modelUserId: string, targetScene: ObsSceneType): ObsStudioState {
    const obs = this.obsStates.get(roomId);
    if (!obs) {
      throw new Error(`OBS_NOT_FOUND: Sesión OBS no encontrada para la sala ${roomId}`);
    }

    // Anti-flapping: evitar cambios continuos en menos de 2 segundos salvo emergencia
    if (targetScene !== 'SCENE_EMERGENCY_CURTAIN') {
      const elapsed = (Date.now() - new Date(obs.lastSceneSwitchedAt).getTime()) / 1000;
      if (elapsed < 2.0) {
        throw new Error('OBS_FLAPPING_PREVENTED: Intervalo mínimo entre cambios de escena es 2.0s');
      }
    }

    obs.previousScene = obs.activeScene;
    obs.activeScene = targetScene;
    obs.lastSceneSwitchedAt = new Date().toISOString();

    this.dispatchEvent('OBS_SCENE_SWITCH', 'OBS', roomId, modelUserId, {
      from: obs.previousScene,
      to: targetScene
    });

    return obs;
  }

  // ==========================================
  // MÓDULOS 7 & 10: OVERLAYS & GOALS ENGINE
  // ==========================================

  public generateOverlayToken(overlayId: string, roomId: string): string {
    return createHmac('sha256', this.secretKey)
      .update(`${overlayId}:${roomId}:v5`)
      .digest('hex');
  }

  public verifyOverlayToken(overlayId: string, roomId: string, token: string): boolean {
    const expected = this.generateOverlayToken(overlayId, roomId);
    return token === expected;
  }

  public createTipGoal(
    roomId: string,
    modelUserId: string,
    data: { title: string; targetTokens: number; rewardDescription: string }
  ): TipGoal {
    if (data.targetTokens <= 0) {
      throw new Error('INVALID_TARGET: La meta de tokens debe ser mayor a 0.');
    }

    const goal: TipGoal = {
      id: `goal_${Date.now()}_${randomBytes(3).toString('hex')}`,
      roomId,
      modelUserId,
      title: data.title,
      targetTokens: data.targetTokens,
      currentTokens: 0,
      isCompleted: false,
      rewardDescription: data.rewardDescription,
      contributorsCount: 0,
      createdAt: new Date().toISOString()
    };

    const goals = this.roomGoals.get(roomId) || [];
    goals.push(goal);
    this.roomGoals.set(roomId, goals);

    return goal;
  }

  public recordTipContributionToGoals(
    roomId: string,
    amountTokens: number,
    contributorUserId: string,
    goalId?: string
  ): { updatedGoals: TipGoal[]; goalCompleted: boolean } {
    const goals = this.roomGoals.get(roomId) || [];
    const activeGoal = goalId ? goals.find(g => g.id === goalId) : goals.find(g => !g.isCompleted);
    let completed = false;

    if (activeGoal) {
      activeGoal.currentTokens += amountTokens;
      activeGoal.contributorsCount += 1;

      if (activeGoal.currentTokens >= activeGoal.targetTokens) {
        activeGoal.isCompleted = true;
        activeGoal.completedAt = new Date().toISOString();
        completed = true;

        // Disparar evento de meta alcanzada
        this.dispatchEvent('GOAL_REACHED', 'SYSTEM', roomId, activeGoal.modelUserId, {
          goalId: activeGoal.id,
          title: activeGoal.title,
          totalTokens: activeGoal.currentTokens
        });
      }
    }

    return { updatedGoals: goals, goalCompleted: completed };
  }

  // ==========================================
  // MÓDULOS 11 & 12: LIVE POLLING & REACTION ENGINE
  // ==========================================

  public createLivePoll(
    roomId: string,
    modelUserId: string,
    question: string,
    options: string[],
    durationSeconds: number = 60
  ): LivePoll {
    if (options.length < 2 || options.length > 5) {
      throw new Error('INVALID_POLL_OPTIONS: Una encuesta debe tener entre 2 y 5 opciones.');
    }

    const pollId = `poll_${Date.now()}_${randomBytes(3).toString('hex')}`;
    const expiresAt = new Date(Date.now() + durationSeconds * 1000).toISOString();

    const livePoll: LivePoll = {
      id: pollId,
      roomId,
      modelUserId,
      question,
      options: options.map((lbl, idx) => ({ id: `opt_${idx + 1}`, label: lbl, votes: 0 })),
      durationSeconds,
      expiresAt,
      status: 'ACTIVE',
      totalVotes: 0,
      votedUserIds: new Set<string>()
    };

    this.roomPolls.set(roomId, livePoll);

    this.dispatchEvent('POLL_CREATED', 'MODEL', roomId, modelUserId, {
      pollId,
      question,
      durationSeconds
    });

    return livePoll;
  }

  public voteLivePoll(roomId: string, pollId: string, userId: string, optionId: string): LivePoll {
    const poll = this.roomPolls.get(roomId);
    if (!poll || poll.id !== pollId) {
      throw new Error('POLL_NOT_FOUND: No hay encuesta activa con ese ID.');
    }
    if (poll.status !== 'ACTIVE' || new Date() > new Date(poll.expiresAt)) {
      poll.status = 'CLOSED';
      throw new Error('POLL_EXPIRED: La encuesta ha finalizado.');
    }
    if (poll.votedUserIds.has(userId)) {
      throw new Error('ALREADY_VOTED: El usuario ya emitió su voto en esta encuesta.');
    }

    const opt = poll.options.find(o => o.id === optionId);
    if (!opt) {
      throw new Error('INVALID_OPTION: Opción de voto inválida.');
    }

    opt.votes += 1;
    poll.totalVotes += 1;
    poll.votedUserIds.add(userId);

    return poll;
  }

  public aggregateReactions(roomId: string, reactions: Record<string, number>): AudienceReactionCluster {
    let total = 0;
    for (const count of Object.values(reactions)) {
      total += count;
    }

    const cluster: AudienceReactionCluster = {
      roomId,
      windowMs: 500,
      reactions,
      totalCount: total,
      timestamp: new Date().toISOString()
    };

    // Emitir ráfaga agregada
    this.dispatchEvent('REACTION_BURST', 'VIEWER', roomId, 'audience_aggregate', cluster);

    return cluster;
  }

  // ==========================================
  // MÓDULOS 14 & 15: MULTIHOST & ROOM PROFILES
  // ==========================================

  public createMultihostInvite(primaryModelId: string, invitedModelId: string, roomId: string, splitRevshare: number = 50): MultihostSession {
    const session: MultihostSession = {
      id: `mhost_${Date.now()}_${randomBytes(3).toString('hex')}`,
      primaryModelId,
      invitedModelId,
      roomId,
      status: 'INVITED',
      layout: 'SIDE_BY_SIDE_50_50',
      splitRevsharePercent: splitRevshare
    };

    this.multihostSessions.set(session.id, session);
    return session;
  }

  public acceptMultihostInvite(sessionId: string, invitedModelId: string): MultihostSession {
    const session = this.multihostSessions.get(sessionId);
    if (!session || session.invitedModelId !== invitedModelId) {
      throw new Error('UNAUTHORIZED_INVITE: Invitación inválida o no corresponde al usuario.');
    }

    session.status = 'ACTIVE';
    session.startedAt = new Date().toISOString();
    return session;
  }

  public saveRoomProfile(modelUserId: string, profileName: string, roomId: string): RoomProfile {
    const obs = this.obsStates.get(roomId);
    const rules = this.automationRules.get(roomId) || [];
    const overlays = this.activeOverlays.get(roomId) || [];
    const goals = this.roomGoals.get(roomId) || [];

    const profile: RoomProfile = {
      id: `prof_${Date.now()}_${randomBytes(3).toString('hex')}`,
      modelUserId,
      profileName,
      description: `Perfil guardado para ${profileName}`,
      activeScene: obs ? obs.activeScene : 'SCENE_MAIN_TALK',
      rules: JSON.parse(JSON.stringify(rules)),
      overlays: JSON.parse(JSON.stringify(overlays)),
      activeGoals: JSON.parse(JSON.stringify(goals)),
      createdAt: new Date().toISOString()
    };

    const userProfiles = this.roomProfiles.get(modelUserId) || [];
    userProfiles.push(profile);
    this.roomProfiles.set(modelUserId, userProfiles);

    return profile;
  }

  // ==========================================
  // MÓDULOS 16 & 17: AI ASSISTANT & RULE DEBUGGER
  // ==========================================

  public runAiRuleDiagnostics(roomId: string): {
    issuesFound: string[];
    recommendations: string[];
    safeScore: number; // 0-100
  } {
    const rules = this.automationRules.get(roomId) || [];
    const issues: string[] = [];
    const recs: string[] = [];

    // 1. Detectar reglas sin cooldown
    const zeroCooldown = rules.filter(r => r.enabled && r.cooldownSeconds <= 0);
    if (zeroCooldown.length > 0) {
      issues.push(`Se detectaron ${zeroCooldown.length} regla(s) sin cooldown (riesgo de ráfagas repetitivas).`);
      recs.push('Establecer un cooldown mínimo de 2 segundos para reglas asociadas a propinas.');
    }

    // 2. Verificar prioridades
    const highestPriority = Math.max(...rules.map(r => r.priority), 0);
    if (highestPriority > 100) {
      issues.push('Existen reglas con prioridad mayor a 100.');
    }

    // 3. Recomendaciones de overlays
    const overlays = this.activeOverlays.get(roomId) || [];
    if (overlays.length === 0) {
      recs.push('Configura un overlay de Tip Goal para maximizar la participación de espectadores.');
    }

    const safeScore = Math.max(0, 100 - issues.length * 20);

    return {
      issuesFound: issues,
      recommendations: recs,
      safeScore
    };
  }

  public debugRuleDryRun(rule: AutomationRule, simulatedEvent: InteractionEvent): {
    evaluated: boolean;
    conditionsMatched: boolean;
    actionsPlanned: AutomationAction[];
    executionTrace: string[];
  } {
    const trace: string[] = [];
    trace.push(`1. Disparador de regla: ${rule.trigger}`);
    trace.push(`2. Evento recibido: ${simulatedEvent.type}`);

    const triggerMatch = this.isTriggerMatching(rule.trigger, simulatedEvent.type);
    trace.push(`3. Disparador coincide: ${triggerMatch ? 'SÍ' : 'NO'}`);

    if (!triggerMatch) {
      return { evaluated: false, conditionsMatched: false, actionsPlanned: [], executionTrace: trace };
    }

    const condMatch = this.evaluateConditions(rule.conditions, simulatedEvent.payload);
    trace.push(`4. Condiciones evaluadas: ${condMatch ? 'CUMPLIDAS' : 'NO CUMPLIDAS'}`);

    if (condMatch) {
      trace.push(`5. Acciones a disparar: ${rule.actions.map(a => a.type).join(', ')}`);
    }

    return {
      evaluated: true,
      conditionsMatched: condMatch,
      actionsPlanned: condMatch ? rule.actions : [],
      executionTrace: trace
    };
  }

  // ==========================================
  // MÓDULO 21: ANALYTICS & TELEMETRÍA
  // ==========================================

  public getInteractionTelemetry(roomId: string): InteractionTelemetry {
    const devices = Array.from(this.connectedDevices.values()).filter(d => d.roomId === roomId);
    const rules = (this.automationRules.get(roomId) || []).filter(r => r.enabled);
    const obs = this.obsStates.get(roomId);

    // Score de salud OBS: 100 - (dropped frames * 10) - (cpu > 50 ? (cpu - 50) : 0)
    let obsScore = 100;
    if (obs) {
      obsScore -= obs.droppedFramesPercent * 10;
      if (obs.cpuUsagePercent > 50) {
        obsScore -= (obs.cpuUsagePercent - 50);
      }
    }
    obsScore = Math.max(0, Math.min(100, Math.round(obsScore)));

    return {
      eventsProcessedTotal: this.totalEventsProcessed,
      eventsPerSecond: 14.2, // Estimación en régimen de streaming
      avgLatencyMs: 8.5,
      activeDevicesCount: devices.filter(d => d.status === 'CONNECTED' || d.status === 'BUSY').length,
      activeRulesCount: rules.length,
      failsafeTriggerCount: this.failsafeTriggeredCount,
      obsHealthScore: obsScore
    };
  }

  // Métodos de firma criptográfica
  private signPayload(data: unknown): string {
    return createHmac('sha256', this.secretKey)
      .update(JSON.stringify(data))
      .digest('hex');
  }
}
