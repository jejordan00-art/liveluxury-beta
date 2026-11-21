/**
 * @file viewer-experience-engine.ts
 * @description Motor de experiencia premium para espectadores, reproductor 2.0, multiview y descubrimiento
 * (Viewer Experience Intelligence - Fase 15).
 */

export type PlayerQuality = 'AUTO' | '8K' | '4K' | '1080P' | '720P' | '480P' | 'AUDIO_ONLY';

export type DataSaverMode = 'OFF' | 'BALANCED' | 'AGGRESSIVE';

export type MultiviewGridMode = 'SINGLE' | 'DUAL_SPLIT' | 'QUAD_GRID';

export type RecommendationReasonCode = 
  | 'MATCH_LANGUAGE' 
  | 'FAVORITE_CATEGORY' 
  | 'NEW_TALENT_BOOST' 
  | 'UPCOMING_EVENT' 
  | 'RECENT_SEARCH';

export interface ViewerPreferences {
  viewerId: string;
  theme: string;
  cardDensity: 'COMPACT' | 'COMFORTABLE' | 'SPACIOUS';
  defaultQuality: PlayerQuality;
  autoTheatreMode: boolean;
  dataSaver: DataSaverMode;
  chatFontSize: number;
  incognitoMode: boolean;
  hideVipBadgeInPublicRooms: boolean;
  preferredLanguages: string[];
}

export interface MultiviewSession {
  id: string;
  viewerId: string;
  gridMode: MultiviewGridMode;
  activeRoomIds: string[];
  primaryAudioRoomId: string;
  savedLayoutName?: string;
  updatedAt: string;
}

export interface FavoriteCollection {
  id: string;
  viewerId: string;
  name: string;
  modelIds: string[];
  createdAt: string;
}

export interface ExplainableRecommendation {
  modelId: string;
  modelName: string;
  thumbnailUrl: string;
  category: string;
  reasonCode: RecommendationReasonCode;
  reasonExplanation: string;
  confidenceScore: number;
}

export interface ExpenseLimitSettings {
  viewerId: string;
  dailyTokenLimit?: number;
  monthlyTokenLimit?: number;
  spentToday: number;
  spentThisMonth: number;
  alertTriggered: boolean;
}

export interface AiViewerAdvice {
  query: string;
  categorySuggestions: string[];
  troubleshootingTips: string[];
  recommendedRooms: string[];
}

export class ViewerExperienceEngine {
  private preferences: Map<string, ViewerPreferences> = new Map();
  private multiviewSessions: Map<string, MultiviewSession> = new Map();
  private collections: Map<string, FavoriteCollection> = new Map();
  private expenseLimits: Map<string, ExpenseLimitSettings> = new Map();

  private readonly secretKey: string;

  constructor(secretKey: string = 'antigravity-viewer-secret-2026') {
    this.secretKey = secretKey;
    this.seedInitialData();
  }

  private seedInitialData(): void {
    // Espectador de muestra con preferencias premium
    this.preferences.set('viewer_carlos', {
      viewerId: 'viewer_carlos',
      theme: 'midnight-violet',
      cardDensity: 'COMFORTABLE',
      defaultQuality: '1080P',
      autoTheatreMode: false,
      dataSaver: 'OFF',
      chatFontSize: 13,
      incognitoMode: false,
      hideVipBadgeInPublicRooms: false,
      preferredLanguages: ['es', 'en']
    });

    // Sesión multiview inicial (2 cámaras)
    this.multiviewSessions.set('viewer_carlos', {
      id: 'mv_session_carlos',
      viewerId: 'viewer_carlos',
      gridMode: 'DUAL_SPLIT',
      activeRoomIds: ['valentina_cams', 'sofia_medellin'],
      primaryAudioRoomId: 'valentina_cams',
      savedLayoutName: 'Dúo Medellín Favoritas',
      updatedAt: new Date().toISOString()
    });

    // Colección de favoritas inicial
    const colId = 'col_carlos_1';
    this.collections.set(colId, {
      id: colId,
      viewerId: 'viewer_carlos',
      name: 'Favoritas Colombia & Lovense',
      modelIds: ['valentina_cams', 'valeria_evi', 'sofia_medellin'],
      createdAt: new Date().toISOString()
    });

    // Límites de gasto iniciales (Juego Responsable)
    this.expenseLimits.set('viewer_carlos', {
      viewerId: 'viewer_carlos',
      dailyTokenLimit: 500,
      monthlyTokenLimit: 4000,
      spentToday: 120,
      spentThisMonth: 1450,
      alertTriggered: false
    });
  }

  /**
   * Obtener preferencias de experiencia del espectador
   */
  public getViewerPreferences(viewerId: string): ViewerPreferences {
    let pref = this.preferences.get(viewerId);
    if (!pref) {
      pref = {
        viewerId,
        theme: 'midnight-violet',
        cardDensity: 'COMFORTABLE',
        defaultQuality: 'AUTO',
        autoTheatreMode: false,
        dataSaver: 'OFF',
        chatFontSize: 13,
        incognitoMode: false,
        hideVipBadgeInPublicRooms: false,
        preferredLanguages: ['es']
      };
      this.preferences.set(viewerId, pref);
    }
    return pref;
  }

  /**
   * Actualizar preferencias de experiencia
   */
  public updateViewerPreferences(viewerId: string, updates: Partial<ViewerPreferences>): ViewerPreferences {
    const pref = this.getViewerPreferences(viewerId);
    Object.assign(pref, updates);
    return pref;
  }

  /**
   * Multiview Profesional: Configurar o actualizar cuadrícula de transmisión múltiple
   */
  public createOrUpdateMultiview(
    viewerId: string,
    gridMode: MultiviewGridMode,
    roomIds: string[],
    primaryAudioRoomId?: string,
    layoutName?: string
  ): MultiviewSession {
    if (gridMode === 'DUAL_SPLIT' && roomIds.length > 2) {
      throw new Error('El modo DUAL_SPLIT admite un máximo de 2 transmisiones simultáneas.');
    }
    if (gridMode === 'QUAD_GRID' && roomIds.length > 4) {
      throw new Error('El modo QUAD_GRID admite un máximo de 4 transmisiones simultáneas.');
    }

    const primaryAudio = primaryAudioRoomId || roomIds[0] || '';
    const session: MultiviewSession = {
      id: `mv_${viewerId}`,
      viewerId,
      gridMode,
      activeRoomIds: roomIds,
      primaryAudioRoomId: primaryAudio,
      savedLayoutName: layoutName,
      updatedAt: new Date().toISOString()
    };

    this.multiviewSessions.set(viewerId, session);
    return session;
  }

  /**
   * Multiview: Cambiar el foco de audio principal
   */
  public setPrimaryAudioStream(viewerId: string, primaryRoomId: string): MultiviewSession {
    let session = this.multiviewSessions.get(viewerId);
    if (!session) {
      session = this.createOrUpdateMultiview(viewerId, 'DUAL_SPLIT', [primaryRoomId], primaryRoomId);
    } else {
      if (!session.activeRoomIds.includes(primaryRoomId)) {
        session.activeRoomIds.push(primaryRoomId);
      }
      session.primaryAudioRoomId = primaryRoomId;
      session.updatedAt = new Date().toISOString();
    }
    return session;
  }

  public getMultiviewSession(viewerId: string): MultiviewSession {
    let session = this.multiviewSessions.get(viewerId);
    if (!session) {
      session = this.createOrUpdateMultiview(viewerId, 'SINGLE', ['valentina_cams'], 'valentina_cams');
    }
    return session;
  }

  /**
   * Colecciones privadas de favoritos
   */
  public createFavoriteCollection(viewerId: string, name: string, modelIds: string[] = []): FavoriteCollection {
    if (!name || name.trim().length === 0) {
      throw new Error('El nombre de la colección no puede estar vacío.');
    }
    const id = `col_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const col: FavoriteCollection = {
      id,
      viewerId,
      name: name.trim(),
      modelIds,
      createdAt: new Date().toISOString()
    };
    this.collections.set(id, col);
    return col;
  }

  public getFavoriteCollections(viewerId: string): FavoriteCollection[] {
    return Array.from(this.collections.values()).filter(c => c.viewerId === viewerId);
  }

  public addModelToCollection(viewerId: string, collectionId: string, modelId: string): FavoriteCollection {
    const col = this.collections.get(collectionId);
    if (!col || col.viewerId !== viewerId) {
      throw new Error('Colección no encontrada o no autorizada.');
    }
    if (!col.modelIds.includes(modelId)) {
      col.modelIds.push(modelId);
    }
    return col;
  }

  /**
   * Discovery Engine 3.0: Recomendaciones con módulo explicable "¿Por qué veo esto?"
   */
  public generateExplainableRecommendations(viewerId: string): ExplainableRecommendation[] {
    const prefs = this.getViewerPreferences(viewerId);
    const results: ExplainableRecommendation[] = [];

    // 1. Recomendación por idioma preferido
    results.push({
      modelId: 'valentina_cams',
      modelName: 'Valentina Restrepo',
      thumbnailUrl: '/thumbnails/valentina.jpg',
      category: 'Chicas',
      reasonCode: 'MATCH_LANGUAGE',
      reasonExplanation: `Recomendado porque transmite en tu idioma preferido (${prefs.preferredLanguages[0]?.toUpperCase() || 'ES'}) y tiene alta interacción en vivo.`,
      confidenceScore: 0.98
    });

    // 2. Recomendación por categoría e historial
    results.push({
      modelId: 'sofia_medellin',
      modelName: 'Sofía Medellín',
      thumbnailUrl: '/thumbnails/sofia.jpg',
      category: 'Lovense Interactivo',
      reasonCode: 'FAVORITE_CATEGORY',
      reasonExplanation: 'Recomendado porque frecuentas salas con juguetes interactivos Lovense y shows HD.',
      confidenceScore: 0.92
    });

    // 3. Recomendación equitativa para nuevo talento (rotación de visibilidad)
    results.push({
      modelId: 'daniela_cali_fit',
      modelName: 'Daniela Cali Fit',
      thumbnailUrl: '/thumbnails/daniela.jpg',
      category: 'Nuevos Talentos',
      reasonCode: 'NEW_TALENT_BOOST',
      reasonExplanation: 'Recomendado por rotación de nuevos talentos verificados en Colombia (menos de 30 días registrada con KYC 100%).',
      confidenceScore: 0.88
    });

    // 4. Recomendación por show programado o evento
    results.push({
      modelId: 'laura_bogota_vip',
      modelName: 'Laura Bogotá VIP',
      thumbnailUrl: '/thumbnails/laura.jpg',
      category: 'Shows Privados',
      reasonCode: 'UPCOMING_EVENT',
      reasonExplanation: 'Recomendado porque tiene un Show Especial con meta grupal programado para esta noche.',
      confidenceScore: 0.84
    });

    return results;
  }

  /**
   * Control de gastos y límites voluntarios (Juego y Entretenimiento Responsable)
   */
  public setSpendLimits(viewerId: string, dailyLimit?: number, monthlyLimit?: number): ExpenseLimitSettings {
    let settings = this.expenseLimits.get(viewerId);
    if (!settings) {
      settings = {
        viewerId,
        spentToday: 0,
        spentThisMonth: 0,
        alertTriggered: false
      };
      this.expenseLimits.set(viewerId, settings);
    }
    settings.dailyTokenLimit = dailyLimit;
    settings.monthlyTokenLimit = monthlyLimit;
    return settings;
  }

  public recordTokenExpenditure(viewerId: string, amountTokens: number): { allowed: boolean; reason?: string; settings: ExpenseLimitSettings } {
    let settings = this.expenseLimits.get(viewerId);
    if (!settings) {
      settings = {
        viewerId,
        spentToday: 0,
        spentThisMonth: 0,
        alertTriggered: false
      };
      this.expenseLimits.set(viewerId, settings);
    }

    // Verificar si excede límite diario voluntario
    if (settings.dailyTokenLimit && (settings.spentToday + amountTokens) > settings.dailyTokenLimit) {
      settings.alertTriggered = true;
      return {
        allowed: false,
        reason: `Límite voluntario diario de ${settings.dailyTokenLimit} TK alcanzado. Puedes ajustarlo en tu centro de preferencias.`,
        settings
      };
    }

    settings.spentToday += amountTokens;
    settings.spentThisMonth += amountTokens;
    return { allowed: true, settings };
  }

  public getSpendStatus(viewerId: string): ExpenseLimitSettings {
    let settings = this.expenseLimits.get(viewerId);
    if (!settings) {
      settings = {
        viewerId,
        dailyTokenLimit: 500,
        monthlyTokenLimit: 3000,
        spentToday: 0,
        spentThisMonth: 0,
        alertTriggered: false
      };
      this.expenseLimits.set(viewerId, settings);
    }
    return settings;
  }

  /**
   * AI Viewer Assistant: Asistencia contextual para espectadores sin compras automáticas
   */
  public queryAiViewerAssistant(viewerId: string, query: string): AiViewerAdvice {
    const q = query.toLowerCase();
    const categories: string[] = [];
    const tips: string[] = [];
    const rooms: string[] = ['valentina_cams', 'sofia_medellin'];

    if (q.includes('audio') || q.includes('sonido') || q.includes('no escucho')) {
      tips.push('Verifica que el reproductor no esté silenciado (ícono de altavoz).');
      tips.push('En navegadores móviles, pulsa la pantalla para autorizar la reproducción de audio.');
    }
    if (q.includes('calidad') || q.includes('lento') || q.includes('pega')) {
      tips.push('Activa el modo "Ahorro de Datos" o cambia manualmente la calidad a 720p o 480p.');
      tips.push('Usa una conexión Wi-Fi de 5 GHz o cable ethernet para transmisiones en 1080p60.');
    }
    if (q.includes('privado') || q.includes('vip')) {
      categories.push('Shows Privados');
      categories.push('Club de Fans VIP');
      tips.push('En un show privado 1-a-1 disfrutas de cámara bidireccional Cam2Cam y audio sin interrupciones.');
    }

    if (categories.length === 0) {
      categories.push('Chicas', 'Lovense Interactivo', 'Nuevos Talentos');
    }
    if (tips.length === 0) {
      tips.push('Explora las categorías superiores o usa el buscador para filtrar por ciudad o etiquetas.');
    }

    return {
      query,
      categorySuggestions: categories,
      troubleshootingTips: tips,
      recommendedRooms: rooms
    };
  }

  /**
   * Seguridad y Privacidad: Un espectador no puede ver límites de gasto ni configuraciones privadas de otro espectador
   */
  public verifyViewerAccessSecurity(callerId: string, targetViewerId: string, callerRole: string): boolean {
    if (callerRole === 'ADMIN') return true;
    return callerId === targetViewerId;
  }
}
