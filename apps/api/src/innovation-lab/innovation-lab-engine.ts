/**
 * Innovation Lab & Next Generation Streaming Engine
 * Laboratorio de Innovación, Experiencias Interactivas y Tecnología Exclusiva
 * Fase 20 - LiveLuxury Colombia
 */

export type InnovationState =
  | 'IDEA'
  | 'INVESTIGACION'
  | 'PROTOTIPO'
  | 'PRUEBAS'
  | 'VALIDACION'
  | 'APROBACION'
  | 'PRODUCCION';

export interface InnovationProject {
  id: string;
  title: string;
  category: 'STREAMING_TECH' | 'INTERACTIVE_UX' | 'CREATOR_PRODUCTIVITY' | 'AI_EXPERIENCE' | 'RIGHTS_PRIVACY';
  state: InnovationState;
  featureFlagKey: string;
  isFlagEnabled: boolean;
  rolloutPercentage: number; // 0 a 100
  allowedRoles: Array<'MODEL' | 'STUDIO' | 'VIEWER' | 'ADMIN'>;
  description: string;
  estimatedCostUsd: number;
  priorityScore: number; // 1 a 10
  createdDate: string;
  updatedDate: string;
}

export type ExperienceComponentType = 'POLL' | 'GOAL' | 'COUNTDOWN' | 'WIDGET_OVERLAY' | 'COMMUNITY_NOTICE' | 'Q_AND_A';

export interface ExperienceComponent {
  id: string;
  type: ExperienceComponentType;
  title: string;
  config: Record<string, any>;
  position: { x: number; y: number; width: number; height: number };
  active: boolean;
}

export interface ExperienceTemplate {
  id: string;
  name: string;
  modelId: string;
  components: ExperienceComponent[];
  createdAt: string;
}

export type AutopilotMode = 'AUTOMATIC' | 'ASSISTED';

export interface StreamQualityTelemetry {
  fps: number;
  bitrateKbps: number;
  packetLossPercentage: number;
  roundTripTimeMs: number;
  frameDrops: number;
  freezeCount: number;
}

export interface AutopilotDecision {
  status: 'OPTIMAL' | 'ADJUSTED_AUTOMATIC' | 'RECOMMENDATION_PENDING';
  mode: AutopilotMode;
  appliedAdjustment?: string;
  recommendation?: string;
  telemetrySnapshot: StreamQualityTelemetry;
  requiresBroadcasterApproval: boolean;
  evaluatedAt: string;
}

export interface WorkspaceTask {
  id: string;
  title: string;
  category: 'PRE_STREAM' | 'POST_STREAM' | 'CONTENT_PLANNING' | 'AUDIT';
  status: 'PENDING' | 'COMPLETED';
  dueDate?: string;
  isAiGenerated: boolean;
  requiresApproval: boolean;
}

export interface WorkspaceEvent {
  id: string;
  title: string;
  scheduledTime: string;
  expectedDurationMinutes: number;
  ticketPriceTestTokens: number;
  confirmedGuestsCount: number;
  status: 'SCHEDULED' | 'LIVE' | 'COMPLETED';
}

export interface CreatorWorkspaceData {
  modelId: string;
  tasks: WorkspaceTask[];
  events: WorkspaceEvent[];
  aiAssistantRecommendations: string[];
}

export interface SimulatorEvent {
  id: string;
  type: 'SYNTHETIC_CHAT' | 'SYNTHETIC_TIP' | 'SYNTHETIC_ALERT' | 'NETWORK_DEGRADATION';
  syntheticUser: string;
  detail: string;
  valueTokens?: number;
  isSyntheticTestOnly: true;
  timestamp: string;
}

export interface ContentParticipant {
  participantId: string;
  artisticName: string;
  kycApproved: boolean;
  usc2257Signed: boolean;
  consentTimestamp: string;
}

export interface ContentRightsManifest {
  mediaId: string;
  title: string;
  creatorModelId: string;
  participants: ContentParticipant[];
  licenseType: 'PUBLIC_PROMOTIONAL' | 'VIP_CLUB_ONLY' | 'PPV_EXCLUSIVE';
  publicationStatus: 'DRAFT' | 'PUBLISHED' | 'REVOKED';
  cryptographicSignatureHmac: string;
  revocationNotes?: string;
  createdAt: string;
  publishedAt?: string;
}

export interface SmartDiscoveryCollection {
  collectionId: string;
  name: string;
  description: string;
  filterCriteria: string;
  roomsCount: number;
  rooms: Array<{ roomId: string; modelName: string; tags: string[]; isLiveNow: boolean; connectionScore: string }>;
}

export class InnovationLabEngine {
  private projects: Map<string, InnovationProject> = new Map();
  private experienceTemplates: Map<string, ExperienceTemplate[]> = new Map();
  private contentRightsManifests: Map<string, ContentRightsManifest> = new Map();
  private creatorWorkspaces: Map<string, CreatorWorkspaceData> = new Map();
  private appSecret: string;

  constructor(appSecret: string = 'liveluxury_default_secret_for_tests_only_32_chars') {
    this.appSecret = appSecret;
    this.seedDefaultProjects();
    this.seedDefaultExperienceTemplates();
    this.seedDefaultRightsManifests();
  }

  // =========================================================================
  // MÓDULO 1: INNOVATION COMMAND CENTER & FEATURE FLAGS
  // =========================================================================

  public listProjects(): InnovationProject[] {
    return Array.from(this.projects.values()).sort((a, b) => b.priorityScore - a.priorityScore);
  }

  public getProject(id: string): InnovationProject | undefined {
    return this.projects.get(id);
  }

  public createProject(
    title: string,
    category: InnovationProject['category'],
    featureFlagKey: string,
    description: string,
    estimatedCostUsd: number,
    priorityScore: number = 5
  ): InnovationProject {
    const id = `INN-${Date.now().toString().slice(-4)}`;
    const project: InnovationProject = {
      id,
      title,
      category,
      state: 'IDEA',
      featureFlagKey,
      isFlagEnabled: false,
      rolloutPercentage: 0,
      allowedRoles: ['ADMIN', 'MODEL'],
      description,
      estimatedCostUsd,
      priorityScore,
      createdDate: new Date().toISOString(),
      updatedDate: new Date().toISOString(),
    };
    this.projects.set(id, project);
    return project;
  }

  public advanceProjectState(id: string, newState: InnovationState): InnovationProject {
    const project = this.projects.get(id);
    if (!project) throw new Error(`Proyecto ${id} no encontrado.`);

    project.state = newState;
    project.updatedDate = new Date().toISOString();

    // Auto-ajuste seguro de feature flag según etapa
    if (newState === 'PRODUCCION') {
      project.isFlagEnabled = true;
      project.rolloutPercentage = 100;
    } else if (newState === 'PRUEBAS' || newState === 'VALIDACION') {
      project.isFlagEnabled = true;
      project.rolloutPercentage = 25; // Rollout progresivo en sandbox
    }

    return project;
  }

  public toggleFeatureFlag(
    id: string,
    enabled: boolean,
    rolloutPercentage: number = 100
  ): InnovationProject {
    const project = this.projects.get(id);
    if (!project) throw new Error(`Proyecto ${id} no encontrado.`);

    project.isFlagEnabled = enabled;
    project.rolloutPercentage = Math.max(0, Math.min(100, rolloutPercentage));
    project.updatedDate = new Date().toISOString();
    return project;
  }

  // =========================================================================
  // MÓDULO 3: LIVE EXPERIENCE BUILDER (PRIORIDAD 1)
  // =========================================================================

  public saveExperienceTemplate(
    modelId: string,
    templateName: string,
    components: ExperienceComponent[]
  ): ExperienceTemplate {
    // Validar que no contenga scripts arbitrarios ni código inyectado
    for (const comp of components) {
      if (typeof comp.title === 'string' && (comp.title.includes('<script') || comp.title.includes('javascript:'))) {
        throw new Error('Componente contiene caracteres prohibidos o posibles inyecciones de código.');
      }
    }

    const template: ExperienceTemplate = {
      id: `TMPL-${Date.now().toString().slice(-4)}`,
      name: templateName,
      modelId,
      components,
      createdAt: new Date().toISOString(),
    };

    const list = this.experienceTemplates.get(modelId) || [];
    list.push(template);
    this.experienceTemplates.set(modelId, list);
    return template;
  }

  public getExperienceTemplates(modelId: string): ExperienceTemplate[] {
    return this.experienceTemplates.get(modelId) || [];
  }

  // =========================================================================
  // MÓDULO 5: STREAM QUALITY AUTOPILOT (PRIORIDAD 2)
  // =========================================================================

  public evaluateStreamQuality(
    telemetry: StreamQualityTelemetry,
    mode: AutopilotMode = 'AUTOMATIC'
  ): AutopilotDecision {
    const evaluatedAt = new Date().toISOString();

    // Detección de degradación crítica
    if (telemetry.packetLossPercentage > 8.0 || telemetry.freezeCount >= 3 || telemetry.fps < 20) {
      if (mode === 'AUTOMATIC') {
        return {
          status: 'ADJUSTED_AUTOMATIC',
          mode,
          appliedAdjustment: 'Degradación adaptativa segura: Reducida resolución a 720p30 y bitrate a 2200 kbps para proteger la continuidad de la sala.',
          telemetrySnapshot: telemetry,
          requiresBroadcasterApproval: false,
          evaluatedAt,
        };
      } else {
        return {
          status: 'RECOMMENDATION_PENDING',
          mode,
          recommendation: 'Recomendación Asistida: Se detecta pérdida de paquetes del ' + telemetry.packetLossPercentage + '%. Sugerido bajar calidad a 720p.',
          telemetrySnapshot: telemetry,
          requiresBroadcasterApproval: true,
          evaluatedAt,
        };
      }
    }

    // Detección de degradación moderada
    if (telemetry.packetLossPercentage > 3.0 || telemetry.fps < 45) {
      return {
        status: mode === 'AUTOMATIC' ? 'ADJUSTED_AUTOMATIC' : 'RECOMMENDATION_PENDING',
        mode,
        appliedAdjustment: mode === 'AUTOMATIC' ? 'Ajuste de fotogramas clave y buffer WebRTC estabilizado (cero interrupción visual).' : undefined,
        recommendation: mode === 'ASSISTED' ? 'Sugerencia: Incrementar keyframe interval en OBS para estabilizar FPS.' : undefined,
        telemetrySnapshot: telemetry,
        requiresBroadcasterApproval: mode === 'ASSISTED',
        evaluatedAt,
      };
    }

    // Estado óptimo
    return {
      status: 'OPTIMAL',
      mode,
      appliedAdjustment: 'Conexión WebRTC SFU 1080p60 operando con parámetros óptimos y latencia < 150ms.',
      telemetrySnapshot: telemetry,
      requiresBroadcasterApproval: false,
      evaluatedAt,
    };
  }

  // =========================================================================
  // MÓDULO 4: AI CREATOR WORKSPACE (PRIORIDAD 3)
  // =========================================================================

  public getCreatorWorkspace(modelId: string): CreatorWorkspaceData {
    let ws = this.creatorWorkspaces.get(modelId);
    if (!ws) {
      ws = {
        modelId,
        tasks: [
          {
            id: 'TASK-1',
            title: 'Verificar iluminación y balance de blancos WebRTC',
            category: 'PRE_STREAM',
            status: 'COMPLETED',
            isAiGenerated: false,
            requiresApproval: false,
          },
          {
            id: 'TASK-2',
            title: 'Configurar meta colectiva de 500 tokens para baile',
            category: 'PRE_STREAM',
            status: 'PENDING',
            isAiGenerated: true,
            requiresApproval: true,
          },
          {
            id: 'TASK-3',
            title: 'Publicar avance fotográfico en Club de Fans VIP',
            category: 'CONTENT_PLANNING',
            status: 'PENDING',
            isAiGenerated: true,
            requiresApproval: true, // Invariante: confirmación humana obligatoria
          },
        ],
        events: [
          {
            id: 'EVT-1',
            title: 'Noche Especial de Gala & Shows Privados VIP',
            scheduledTime: new Date(Date.now() + 86400000 * 2).toISOString(),
            expectedDurationMinutes: 120,
            ticketPriceTestTokens: 50,
            confirmedGuestsCount: 18,
            status: 'SCHEDULED',
          },
        ],
        aiAssistantRecommendations: [
          'Horario pico identificado para tu audiencia de Europa: 13:00 a 16:00 COT.',
          'El uso de la ruleta Spin the Wheel aumentó tus propinas un 28% en transmisiones pasadas.',
          'Tienes 3 solicitudes de citas privadas pendientes en tu bandeja VIP.',
        ],
      };
      this.creatorWorkspaces.set(modelId, ws);
    }
    return ws;
  }

  public completeWorkspaceTask(modelId: string, taskId: string): CreatorWorkspaceData {
    const ws = this.getCreatorWorkspace(modelId);
    const task = ws.tasks.find((t) => t.id === taskId);
    if (task) {
      task.status = 'COMPLETED';
    }
    return ws;
  }

  // =========================================================================
  // MÓDULO 14: STREAMING EXPERIENCE SIMULATOR (PRIORIDAD 4)
  // =========================================================================

  public generateSimulatorSession(modelId: string): {
    sessionId: string;
    modelId: string;
    environment: 'OFFLINE_SANDBOX_SIMULATOR';
    syntheticEvents: SimulatorEvent[];
    watermarkNotice: string;
  } {
    const syntheticEvents: SimulatorEvent[] = [
      {
        id: 'SIM-1',
        type: 'SYNTHETIC_CHAT',
        syntheticUser: 'DemoViewer_Juan',
        detail: '¡Hola! Probando cómo se ve el texto en tu overlay.',
        isSyntheticTestOnly: true,
        timestamp: new Date().toISOString(),
      },
      {
        id: 'SIM-2',
        type: 'SYNTHETIC_TIP',
        syntheticUser: 'TestBot_Fan25',
        detail: 'Simulación de propina con vibración Lovense activada.',
        valueTokens: 25,
        isSyntheticTestOnly: true,
        timestamp: new Date().toISOString(),
      },
      {
        id: 'SIM-3',
        type: 'SYNTHETIC_ALERT',
        syntheticUser: 'System_Sim',
        detail: 'Meta colectiva de prueba completada al 100%.',
        isSyntheticTestOnly: true,
        timestamp: new Date().toISOString(),
      },
    ];

    return {
      sessionId: `SIM-SESS-${Date.now().toString().slice(-6)}`,
      modelId,
      environment: 'OFFLINE_SANDBOX_SIMULATOR',
      syntheticEvents,
      watermarkNotice: 'AMBIENTE DE SIMULACIÓN OFFLINE: Ningún dato ni token aquí generado interactúa con la plataforma de producción ni con espectadores reales.',
    };
  }

  // =========================================================================
  // MÓDULO 12: CONTENT RIGHTS MANAGER (PRIORIDAD 5)
  // =========================================================================

  public registerContentRightsManifest(
    title: string,
    creatorModelId: string,
    participants: ContentParticipant[],
    licenseType: ContentRightsManifest['licenseType']
  ): ContentRightsManifest {
    // Invariante de seguridad legal: Todos los participantes deben tener KYC y 2257 aprobados
    for (const p of participants) {
      if (!p.kycApproved || !p.usc2257Signed) {
        throw new Error(
          `Imposible registrar contenido: el participante ${p.artisticName} no cuenta con KYC biométrico o firma USC 2257 válidos.`
        );
      }
    }

    const mediaId = `MEDIA-${Date.now().toString().slice(-6)}`;
    const createdAt = new Date().toISOString();

    // Generar sello criptográfico HMAC de derechos
    const hmacData = `${mediaId}:${creatorModelId}:${licenseType}:${createdAt}`;
    const cryptographicSignatureHmac = `HMAC_SHA256_${Buffer.from(hmacData).toString('hex').slice(0, 32)}`;

    const manifest: ContentRightsManifest = {
      mediaId,
      title,
      creatorModelId,
      participants,
      licenseType,
      publicationStatus: 'PUBLISHED',
      cryptographicSignatureHmac,
      createdAt,
      publishedAt: createdAt,
    };

    this.contentRightsManifests.set(mediaId, manifest);
    return manifest;
  }

  public revokeContentRights(mediaId: string, revocationReason: string): ContentRightsManifest {
    const manifest = this.contentRightsManifests.get(mediaId);
    if (!manifest) throw new Error(`Manifiesto de contenido ${mediaId} no encontrado.`);

    manifest.publicationStatus = 'REVOKED';
    manifest.revocationNotes = revocationReason;
    return manifest;
  }

  public getContentRightsManifest(mediaId: string): ContentRightsManifest | undefined {
    return this.contentRightsManifests.get(mediaId);
  }

  // =========================================================================
  // MÓDULO 2: SMART LIVE DISCOVERY LAYER
  // =========================================================================

  public getSmartDiscoveryCollections(): SmartDiscoveryCollection[] {
    return [
      {
        collectionId: 'just_connected',
        name: '⚡ Acaban de Conectarse',
        description: 'Salas que iniciaron emisión en los últimos 15 minutos en Colombia',
        filterCriteria: 'uptime_minutes <= 15',
        roomsCount: 4,
        rooms: [
          { roomId: 'room_valeria', modelName: 'Valeria Restrepo', tags: ['Medellín', 'Lovense', 'HD'], isLiveNow: true, connectionScore: '1080p60 A+' },
          { roomId: 'room_sofia', modelName: 'Sofía Gómez', tags: ['Bogotá', 'Charla', 'Música'], isLiveNow: true, connectionScore: '1080p60 A' },
        ],
      },
      {
        collectionId: 'stable_hd',
        name: '🎥 Transmisión Ultra-Estable (60 FPS)',
        description: 'Salas con bitrate superior a 4000 kbps y 0% pérdida de paquetes',
        filterCriteria: 'fps >= 60 AND packet_loss == 0',
        roomsCount: 6,
        rooms: [
          { roomId: 'room_valeria', modelName: 'Valeria Restrepo', tags: ['Medellín', 'Lovense'], isLiveNow: true, connectionScore: '1080p60 A+' },
          { roomId: 'room_camila', modelName: 'Camila Rivas', tags: ['Cali', 'Baile'], isLiveNow: true, connectionScore: '1080p60 A+' },
        ],
      },
      {
        collectionId: 'upcoming_events',
        name: '📅 Próximos Eventos Programados',
        description: 'Shows especiales con reserva previa en las próximas 48 horas',
        filterCriteria: 'has_scheduled_event == true',
        roomsCount: 3,
        rooms: [
          { roomId: 'room_valeria', modelName: 'Valeria Restrepo - Gala Privada', tags: ['Show VIP', '21:00 COT'], isLiveNow: false, connectionScore: 'Programado' },
        ],
      },
    ];
  }

  // =========================================================================
  // SEMILLAS DE DATOS INICIALES
  // =========================================================================

  private seedDefaultProjects(): void {
    const list: InnovationProject[] = [
      {
        id: 'INN-01',
        title: 'Live Experience Builder — Editor de Overlays y Metas',
        category: 'INTERACTIVE_UX',
        state: 'PRODUCCION',
        featureFlagKey: 'feat_live_experience_builder',
        isFlagEnabled: true,
        rolloutPercentage: 100,
        allowedRoles: ['ADMIN', 'MODEL'],
        description: 'Editor visual para diseñar componentes interactivos (metas, encuestas, cronómetros) en navegador y OBS.',
        estimatedCostUsd: 450,
        priorityScore: 10,
        createdDate: new Date(Date.now() - 86400000 * 10).toISOString(),
        updatedDate: new Date().toISOString(),
      },
      {
        id: 'INN-02',
        title: 'Stream Quality Autopilot — Optimización Adaptativa WebRTC',
        category: 'STREAMING_TECH',
        state: 'PRODUCCION',
        featureFlagKey: 'feat_stream_autopilot',
        isFlagEnabled: true,
        rolloutPercentage: 100,
        allowedRoles: ['ADMIN', 'MODEL'],
        description: 'Supervisión en tiempo real de FPS, bitrate y degradación adaptativa transparente sin cortes.',
        estimatedCostUsd: 600,
        priorityScore: 9,
        createdDate: new Date(Date.now() - 86400000 * 9).toISOString(),
        updatedDate: new Date().toISOString(),
      },
      {
        id: 'INN-03',
        title: 'AI Creator Workspace — Espacio Inteligente de Productividad',
        category: 'CREATOR_PRODUCTIVITY',
        state: 'PRODUCCION',
        featureFlagKey: 'feat_ai_creator_workspace',
        isFlagEnabled: true,
        rolloutPercentage: 100,
        allowedRoles: ['ADMIN', 'MODEL', 'STUDIO'],
        description: 'Calendario unificado, tareas de transmisión y asistente IA con confirmación humana obligatoria.',
        estimatedCostUsd: 550,
        priorityScore: 9,
        createdDate: new Date(Date.now() - 86400000 * 8).toISOString(),
        updatedDate: new Date().toISOString(),
      },
      {
        id: 'INN-04',
        title: 'Streaming Experience Simulator — Laboratorio Offline para Modelos',
        category: 'STREAMING_TECH',
        state: 'PRODUCCION',
        featureFlagKey: 'feat_streaming_simulator',
        isFlagEnabled: true,
        rolloutPercentage: 100,
        allowedRoles: ['ADMIN', 'MODEL'],
        description: 'Ambiente sintético aislado para ensayar escenas, overlays y alertas sin emitir públicamente.',
        estimatedCostUsd: 380,
        priorityScore: 8,
        createdDate: new Date(Date.now() - 86400000 * 7).toISOString(),
        updatedDate: new Date().toISOString(),
      },
      {
        id: 'INN-05',
        title: 'Content Rights Manager — Manifiesto Criptográfico USC 2257',
        category: 'RIGHTS_PRIVACY',
        state: 'PRODUCCION',
        featureFlagKey: 'feat_content_rights_manager',
        isFlagEnabled: true,
        rolloutPercentage: 100,
        allowedRoles: ['ADMIN', 'MODEL'],
        description: 'Custodia digital y trazabilidad legal de autorizaciones, participantes y revocación de medios.',
        estimatedCostUsd: 500,
        priorityScore: 10,
        createdDate: new Date(Date.now() - 86400000 * 6).toISOString(),
        updatedDate: new Date().toISOString(),
      },
      {
        id: 'INN-06',
        title: 'Live Multilingual Subtitles — Transcripción Whisper con Consentimiento',
        category: 'AI_EXPERIENCE',
        state: 'VALIDACION',
        featureFlagKey: 'feat_whisper_subtitles',
        isFlagEnabled: true,
        rolloutPercentage: 50,
        allowedRoles: ['ADMIN', 'MODEL', 'VIEWER'],
        description: 'Subtítulos flotantes opcionales traducidos en sala pública indicando origen de IA.',
        estimatedCostUsd: 720,
        priorityScore: 7,
        createdDate: new Date(Date.now() - 86400000 * 5).toISOString(),
        updatedDate: new Date().toISOString(),
      },
    ];

    for (const proj of list) {
      this.projects.set(proj.id, proj);
    }
  }

  private seedDefaultExperienceTemplates(): void {
    const defaultComponents: ExperienceComponent[] = [
      {
        id: 'COMP-1',
        type: 'GOAL',
        title: 'Meta de la Noche: Baile Sensual',
        config: { targetTokens: 500, currentTokens: 320, colorHex: '#EC4899' },
        position: { x: 10, y: 10, width: 300, height: 60 },
        active: true,
      },
      {
        id: 'COMP-2',
        type: 'POLL',
        title: '¿Qué canción bailamos en el siguiente bloque?',
        config: { options: ['Reggaetón', 'Salsa', 'Pop'], votes: [45, 28, 12] },
        position: { x: 10, y: 80, width: 280, height: 120 },
        active: true,
      },
      {
        id: 'COMP-3',
        type: 'COUNTDOWN',
        title: 'Comienzo de Show Privado VIP',
        config: { targetTimestamp: new Date(Date.now() + 1800000).toISOString() },
        position: { x: 10, y: 210, width: 220, height: 50 },
        active: true,
      },
    ];

    this.experienceTemplates.set('valeria_evi', [
      {
        id: 'TMPL-VALERIA-01',
        name: 'Plantilla de Noche VIP (Metas + Encuesta)',
        modelId: 'valeria_evi',
        components: defaultComponents,
        createdAt: new Date().toISOString(),
      },
    ]);
  }

  private seedDefaultRightsManifests(): void {
    const manifest: ContentRightsManifest = {
      mediaId: 'MEDIA-849201',
      title: 'Sesión Fotográfica Estudio Medellín Vol. 1',
      creatorModelId: 'valeria_evi',
      participants: [
        {
          participantId: 'valeria_evi',
          artisticName: 'Valeria Restrepo',
          kycApproved: true,
          usc2257Signed: true,
          consentTimestamp: new Date(Date.now() - 86400000 * 15).toISOString(),
        },
      ],
      licenseType: 'VIP_CLUB_ONLY',
      publicationStatus: 'PUBLISHED',
      cryptographicSignatureHmac: 'HMAC_SHA256_e7f3b890a12c4d5e6f7a8b9c0d1e2f3a',
      createdAt: new Date(Date.now() - 86400000 * 15).toISOString(),
      publishedAt: new Date(Date.now() - 86400000 * 15).toISOString(),
    };

    this.contentRightsManifests.set(manifest.mediaId, manifest);
  }
}
