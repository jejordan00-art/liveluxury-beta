/**
 * apps/api/src/engagement/engagement-apps.ts
 * Motor Unificado de Gamificación e Ingeniería Inversa de 5 Plataformas:
 * - Chaturbate: Spin the Wheel (45 TEST), Roll the Dice (25 TEST), Galería PPV + Club de Fans
 * - Stripchat: Niveles Interactivos Lovense (Sonic Tiers), Modo Espía (Spy Mode 15 TEST/min), Caballeros de Sala (Room Knights)
 * - CamSoda: Cam2Cam Bidireccional con control de modelo y Cañón de Reacciones Rápidas
 * - BongaCams: Torneo Nacional en Vivo (Reina de la Semana / Live Contest Leaderboard)
 * - XloveCam: Termómetro de Intimidad de Sala (4 niveles térmicos) y Agenda de Citas Privadas con Escrow
 */

export interface WheelPrize {
  id: number;
  label: string;
  category: 'PHOTO' | 'AUDIO' | 'ACTION' | 'BADGE' | 'DANCE';
  probabilityWeight: number;
}

export interface WheelSpinResult {
  spinId: string;
  userId: string;
  userName: string;
  roomId: string;
  costTokens: number;
  prizeWon: WheelPrize;
  timestamp: string;
}

export interface DiceRollResult {
  rollId: string;
  userId: string;
  userName: string;
  roomId: string;
  costTokens: number;
  die1: number;
  die2: number;
  total: number;
  isDouble: boolean;
  prizeLabel: string;
  timestamp: string;
}

export type LovenseIntensityTier = 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA' | 'ECSTASY';

export interface LovenseActivationResult {
  activationId: string;
  roomId: string;
  userId: string;
  userName: string;
  tokensTipped: number;
  intensityTier: LovenseIntensityTier;
  durationSeconds: number;
  sonicWaveRpm: number;
  displayLabel: string;
  roomHeatPercent: number;
  roomHeatLevel: RoomHeatLevel;
}

export interface SpySessionResult {
  spySessionId: string;
  roomId: string;
  viewerUserId: string;
  ratePerMinuteTokens: number;
  canChat: boolean;
  canUseMic: boolean;
  status: 'ACTIVE';
  startedAt: string;
}

export interface RoomKnightAssignment {
  roomId: string;
  userId: string;
  userName: string;
  badgeLabel: string;
  canMuteSpammers: boolean;
  appointedAt: string;
}

export interface Cam2CamSession {
  sessionId: string;
  roomId: string;
  viewerUserId: string;
  creatorUserId: string;
  visibleOnlyToCreator: boolean;
  status: 'REQUESTED' | 'ACTIVE' | 'REVOKED';
  updatedAt: string;
}

export interface ContestLeaderboardEntry {
  creatorUserId: string;
  creatorName: string;
  city: string;
  points: number;
  rank: number;
  prizePoolBonusTokens: number;
}

export type RoomHeatLevel = 'TIBIO' | 'SENSUAL' | 'CALIENTE' | 'CLIMAX_VIP';

export interface RoomHeatState {
  roomId: string;
  accumulatedTokens: number;
  heatPercent: number;
  level: RoomHeatLevel;
  badgeText: string;
}

export interface PrivateShowAppointment {
  appointmentId: string;
  creatorUserId: string;
  viewerUserId: string;
  viewerName: string;
  scheduledIsoDate: string;
  durationMinutes: number;
  escrowTokensLocked: number;
  status: 'CONFIRMED_ESCROW' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
}

export interface PpvMediaItem {
  id: string;
  creatorUserId: string;
  type: 'PHOTO' | 'VIDEO';
  title: string;
  previewThumbnailUrl: string;
  highResUrl: string;
  priceTokens: number;
  allowsFanClubFreeAccess: boolean;
  createdAt: string;
}

export interface MediaUnlockResult {
  mediaId: string;
  userId: string;
  unlockType: 'PURCHASE' | 'FAN_CLUB_MEMBERSHIP';
  costTokens: number;
  contentUrl: string;
  unlockedAt: string;
}

export class EngagementAppsEngine {
  private readonly defaultWheelPrizes: WheelPrize[] = [
    { id: 1, label: 'Beso con Nombre Dedicado en Vivo', category: 'ACTION', probabilityWeight: 15 },
    { id: 2, label: 'Foto Exclusiva de Galería Secreta', category: 'PHOTO', probabilityWeight: 12 },
    { id: 3, label: 'Audio Saludo Personalizado por Whisper', category: 'AUDIO', probabilityWeight: 10 },
    { id: 4, label: 'Baile Sensual Acústico (1 Minuto)', category: 'DANCE', probabilityWeight: 8 },
    { id: 5, label: 'Insignia Dorada de la Ruleta por 24h', category: 'BADGE', probabilityWeight: 15 },
    { id: 6, label: 'Elección de Pista Musical Favorita', category: 'ACTION', probabilityWeight: 12 },
    { id: 7, label: 'Giro 360° en Cámara con Agradecimiento', category: 'ACTION', probabilityWeight: 10 },
    { id: 8, label: 'Flash Sorpresa Especial', category: 'ACTION', probabilityWeight: 8 },
    { id: 9, label: 'Activación Lovense Nivel Máximo 15s', category: 'ACTION', probabilityWeight: 5 },
    { id: 10, label: 'Petición de Pose Personalizada', category: 'ACTION', probabilityWeight: 3 },
    { id: 11, label: 'Dedicatoria Escrita en Tablero en Vivo', category: 'ACTION', probabilityWeight: 1 },
    { id: 12, label: 'Minuto Privado Gratuito 1-a-1', category: 'ACTION', probabilityWeight: 1 }
  ];

  private readonly dicePrizesByTotal: Record<number, string> = {
    2: '💎 Jackpot Ojos de Serpiente: 2 Minutos de Show Privado Gratis',
    3: '🔥 Activación Lovense Pulso Intenso (15s)',
    4: '💋 Beso Especial al Lente + Saludo VIP',
    5: '🎵 Tu Canción Favorita en la Sala',
    6: '📸 Foto Polaroid Secreta por Mensaje Privado',
    7: '⭐ Número de la Suerte: Baile Sensual Dedicado',
    8: '🍒 Flash Rápido de Agradecimiento',
    9: '🎙️ Audio Susurrado con tu Nombre',
    10: '💃 Giro 360° Modelando Outfit Completo',
    11: '⚡ Vibración Lovense Nivel Ultra (25s)',
    12: '👑 Doble Seis Real: Insignia Rey de los Dados + Video Exclusivo'
  };

  private wheelWinners = new Map<string, WheelSpinResult[]>(); // key: roomId
  private diceRolls = new Map<string, DiceRollResult[]>(); // key: roomId
  private ppvMedia = new Map<string, PpvMediaItem>();
  private unlockedUserMedia = new Set<string>(); // key: `${userId}:${mediaId}`
  private fanClubMembers = new Set<string>(); // key: `${userId}:${creatorUserId}`
  private roomHeatTokens = new Map<string, number>(); // key: roomId
  private roomKnights = new Map<string, RoomKnightAssignment[]>(); // key: roomId
  private cam2CamSessions = new Map<string, Cam2CamSession>(); // key: `${roomId}:${viewerUserId}`
  private contestScores = new Map<string, { creatorName: string; city: string; points: number }>();
  private appointments = new Map<string, PrivateShowAppointment[]>(); // key: creatorUserId

  constructor() {
    this.seedDefaultPpvMedia();
    this.seedDefaultContestLeaderboard();
    this.roomHeatTokens.set('room_valentina', 680); // Estado inicial Caliente (68%)
  }

  // -------------------------------------------------------------
  // 1. CHATURBATE: SPIN THE WHEEL (RULETA DE LA FORTUNA - 45 TEST)
  // -------------------------------------------------------------

  public spinWheel(input: {
    roomId: string;
    userId: string;
    userName: string;
    costTokens?: number;
  }): WheelSpinResult {
    const cost = input.costTokens ?? 45;
    const totalWeight = this.defaultWheelPrizes.reduce((sum, p) => sum + p.probabilityWeight, 0);
    let randomNum = Math.random() * totalWeight;
    let selectedPrize = this.defaultWheelPrizes[0];

    for (const prize of this.defaultWheelPrizes) {
      if (randomNum < prize.probabilityWeight) {
        selectedPrize = prize;
        break;
      }
      randomNum -= prize.probabilityWeight;
    }

    const spinResult: WheelSpinResult = {
      spinId: `spin_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: input.userId,
      userName: input.userName,
      roomId: input.roomId,
      costTokens: cost,
      prizeWon: selectedPrize,
      timestamp: new Date().toISOString()
    };

    const list = this.wheelWinners.get(input.roomId) ?? [];
    list.unshift(spinResult);
    if (list.length > 20) list.pop();
    this.wheelWinners.set(input.roomId, list);

    this.addRoomHeat(input.roomId, cost);
    return spinResult;
  }

  public getRecentWinners(roomId: string): WheelSpinResult[] {
    return this.wheelWinners.get(roomId) ?? [];
  }

  public getWheelPrizelist(): WheelPrize[] {
    return [...this.defaultWheelPrizes];
  }

  // -------------------------------------------------------------
  // 2. CHATURBATE & BONGACAMS: ROLL THE DICE (DADOS 2D6 - 25 TEST)
  // -------------------------------------------------------------

  public rollDice(input: {
    roomId: string;
    userId: string;
    userName: string;
    costTokens?: number;
    forcedDice?: [number, number];
  }): DiceRollResult {
    const cost = input.costTokens ?? 25;
    const die1 = input.forcedDice ? input.forcedDice[0] : Math.floor(Math.random() * 6) + 1;
    const die2 = input.forcedDice ? input.forcedDice[1] : Math.floor(Math.random() * 6) + 1;
    const total = die1 + die2;
    const isDouble = die1 === die2;
    const basePrize = this.dicePrizesByTotal[total] ?? '⭐ Premio Sorpresa de Sala';
    const prizeLabel = isDouble ? `${basePrize} + ¡BONO DOBLES 2X!` : basePrize;

    const result: DiceRollResult = {
      rollId: `dice_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: input.userId,
      userName: input.userName,
      roomId: input.roomId,
      costTokens: cost,
      die1,
      die2,
      total,
      isDouble,
      prizeLabel,
      timestamp: new Date().toISOString()
    };

    const list = this.diceRolls.get(input.roomId) ?? [];
    list.unshift(result);
    if (list.length > 20) list.pop();
    this.diceRolls.set(input.roomId, list);

    this.addRoomHeat(input.roomId, cost);
    return result;
  }

  // -------------------------------------------------------------
  // 3. STRIPCHAT: NIVELES INTERACTIVOS LOVENSE & MODO ESPÍA
  // -------------------------------------------------------------

  public triggerLovenseTip(input: {
    roomId: string;
    userId: string;
    userName: string;
    tokensTipped: number;
  }): LovenseActivationResult {
    if (input.tokensTipped <= 0) {
      throw new Error('INVALID_TIP_AMOUNT');
    }

    let intensityTier: LovenseIntensityTier = 'LOW';
    let durationSeconds = 3;
    let sonicWaveRpm = 1200;
    let displayLabel = 'Vibración Suave (Nivel 1)';

    if (input.tokensTipped >= 500) {
      intensityTier = 'ECSTASY';
      durationSeconds = 60;
      sonicWaveRpm = 6000;
      displayLabel = '🌋 Éxtasis Total Lovense (Nivel 5 Máximo)';
    } else if (input.tokensTipped >= 100) {
      intensityTier = 'ULTRA';
      durationSeconds = 30;
      sonicWaveRpm = 4800;
      displayLabel = '⚡ Terremoto Ultra Lovense (Nivel 4)';
    } else if (input.tokensTipped >= 50) {
      intensityTier = 'HIGH';
      durationSeconds = 15;
      sonicWaveRpm = 3500;
      displayLabel = '🔥 Ola Intensa Lovense (Nivel 3)';
    } else if (input.tokensTipped >= 15) {
      intensityTier = 'MEDIUM';
      durationSeconds = 7;
      sonicWaveRpm = 2400;
      displayLabel = '💗 Pulso Medio Lovense (Nivel 2)';
    }

    const heat = this.addRoomHeat(input.roomId, input.tokensTipped);

    return {
      activationId: `lov_${Date.now()}`,
      roomId: input.roomId,
      userId: input.userId,
      userName: input.userName,
      tokensTipped: input.tokensTipped,
      intensityTier,
      durationSeconds,
      sonicWaveRpm,
      displayLabel,
      roomHeatPercent: heat.heatPercent,
      roomHeatLevel: heat.level
    };
  }

  public startSpySession(input: {
    roomId: string;
    viewerUserId: string;
    isRoomInPrivateShow: boolean;
    modelAllowsSpy: boolean;
    spyRateTokensPerMin?: number;
  }): SpySessionResult {
    if (!input.isRoomInPrivateShow) {
      throw new Error('ROOM_NOT_IN_PRIVATE_SHOW');
    }
    if (!input.modelAllowsSpy) {
      throw new Error('SPY_MODE_DISABLED_BY_MODEL');
    }

    return {
      spySessionId: `spy_${Date.now()}_${input.viewerUserId}`,
      roomId: input.roomId,
      viewerUserId: input.viewerUserId,
      ratePerMinuteTokens: input.spyRateTokensPerMin ?? 15,
      canChat: false,
      canUseMic: false,
      status: 'ACTIVE',
      startedAt: new Date().toISOString()
    };
  }

  public assignRoomKnight(input: {
    roomId: string;
    userId: string;
    userName: string;
  }): RoomKnightAssignment {
    const knights = this.roomKnights.get(input.roomId) ?? [];
    const existing = knights.find(k => k.userId === input.userId);
    if (existing) return existing;

    const assignment: RoomKnightAssignment = {
      roomId: input.roomId,
      userId: input.userId,
      userName: input.userName,
      badgeLabel: '⚔️ Caballero Real de la Sala',
      canMuteSpammers: true,
      appointedAt: new Date().toISOString()
    };
    knights.push(assignment);
    this.roomKnights.set(input.roomId, knights);
    return assignment;
  }

  public getRoomKnights(roomId: string): RoomKnightAssignment[] {
    return this.roomKnights.get(roomId) ?? [];
  }

  // -------------------------------------------------------------
  // 4. CAMSODA: CAM2CAM BIDIRECCIONAL PRIVADO
  // -------------------------------------------------------------

  public toggleCam2CamSession(input: {
    roomId: string;
    viewerUserId: string;
    creatorUserId: string;
    action: 'REQUEST' | 'APPROVE' | 'REVOKE';
  }): Cam2CamSession {
    const key = `${input.roomId}:${input.viewerUserId}`;
    const statusMap: Record<'REQUEST' | 'APPROVE' | 'REVOKE', Cam2CamSession['status']> = {
      REQUEST: 'REQUESTED',
      APPROVE: 'ACTIVE',
      REVOKE: 'REVOKED'
    };

    const session: Cam2CamSession = {
      sessionId: `c2c_${input.roomId}_${input.viewerUserId}`,
      roomId: input.roomId,
      viewerUserId: input.viewerUserId,
      creatorUserId: input.creatorUserId,
      visibleOnlyToCreator: true, // Invariante de privacidad: ningún otro espectador puede ver Cam2Cam
      status: statusMap[input.action],
      updatedAt: new Date().toISOString()
    };

    this.cam2CamSessions.set(key, session);
    return session;
  }

  // -------------------------------------------------------------
  // 5. BONGACAMS: TORNEO REINA DE LA SEMANA (LIVE CONTEST)
  // -------------------------------------------------------------

  public recordContestPoints(creatorUserId: string, pointsToAdd: number): ContestLeaderboardEntry[] {
    const current = this.contestScores.get(creatorUserId);
    if (current) {
      current.points += pointsToAdd;
      this.contestScores.set(creatorUserId, current);
    }
    return this.getContestLeaderboard();
  }

  public getContestLeaderboard(): ContestLeaderboardEntry[] {
    const sorted = Array.from(this.contestScores.entries())
      .map(([creatorUserId, data]) => ({
        creatorUserId,
        creatorName: data.creatorName,
        city: data.city,
        points: data.points,
        rank: 0,
        prizePoolBonusTokens: 0
      }))
      .sort((a, b) => b.points - a.points);

    const bonuses = [5000, 3000, 1500, 500];
    return sorted.map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
      prizePoolBonusTokens: bonuses[idx] ?? 100
    }));
  }

  private seedDefaultContestLeaderboard() {
    this.contestScores.set('usr_model_camila', { creatorName: 'Camila Osorio', city: 'Bogotá', points: 18400 });
    this.contestScores.set('usr_model_salome', { creatorName: 'Salomé Vargas', city: 'Cali', points: 16200 });
    this.contestScores.set('usr_model_valentina', { creatorName: 'Valentina Restrepo', city: 'Medellín', points: 14850 });
    this.contestScores.set('usr_model_mariana', { creatorName: 'Mariana Duarte', city: 'Barranquilla', points: 11900 });
  }

  // -------------------------------------------------------------
  // 6. XLOVECAM: TERMÓMETRO DE AMBIENTE Y CITAS PRIVADAS VIP
  // -------------------------------------------------------------

  public addRoomHeat(roomId: string, tokensAdded: number): RoomHeatState {
    const current = this.roomHeatTokens.get(roomId) ?? 0;
    const updated = current + Math.max(0, tokensAdded);
    this.roomHeatTokens.set(roomId, updated);
    return this.getRoomHeatState(roomId);
  }

  public getRoomHeatState(roomId: string): RoomHeatState {
    const accumulatedTokens = this.roomHeatTokens.get(roomId) ?? 0;
    const heatPercent = Math.min(100, Math.round((accumulatedTokens / 1000) * 100));

    let level: RoomHeatLevel = 'TIBIO';
    let badgeText = '❄️ Tibio · Charla & Coqueteo';

    if (accumulatedTokens >= 1000) {
      level = 'CLIMAX_VIP';
      badgeText = '🌋 Clímax VIP · Show al Máximo';
    } else if (accumulatedTokens >= 500) {
      level = 'CALIENTE';
      badgeText = '🔥 Caliente · Ambiente Intenso';
    } else if (accumulatedTokens >= 200) {
      level = 'SENSUAL';
      badgeText = '🌸 Sensual · Subiendo Temperatura';
    }

    return {
      roomId,
      accumulatedTokens,
      heatPercent,
      level,
      badgeText
    };
  }

  public schedulePrivateAppointment(input: {
    creatorUserId: string;
    viewerUserId: string;
    viewerName: string;
    scheduledIsoDate: string;
    durationMinutes: number;
    ratePerMinuteTokens?: number;
  }): PrivateShowAppointment {
    if (input.durationMinutes < 10 || input.durationMinutes > 120) {
      throw new Error('INVALID_APPOINTMENT_DURATION');
    }
    const rate = input.ratePerMinuteTokens ?? 60;
    const escrowTokensLocked = input.durationMinutes * rate;

    const appointment: PrivateShowAppointment = {
      appointmentId: `apt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      creatorUserId: input.creatorUserId,
      viewerUserId: input.viewerUserId,
      viewerName: input.viewerName,
      scheduledIsoDate: input.scheduledIsoDate,
      durationMinutes: input.durationMinutes,
      escrowTokensLocked,
      status: 'CONFIRMED_ESCROW',
      createdAt: new Date().toISOString()
    };

    const list = this.appointments.get(input.creatorUserId) ?? [];
    list.push(appointment);
    this.appointments.set(input.creatorUserId, list);
    return appointment;
  }

  public getModelAppointments(creatorUserId: string): PrivateShowAppointment[] {
    return this.appointments.get(creatorUserId) ?? [];
  }

  // -------------------------------------------------------------
  // 7. GALERÍA PPV Y MEMBRESÍA AL CLUB DE FANS
  // -------------------------------------------------------------

  public setFanClubMembership(userId: string, creatorUserId: string, isActive: boolean) {
    const key = `${userId}:${creatorUserId}`;
    if (isActive) {
      this.fanClubMembers.add(key);
    } else {
      this.fanClubMembers.delete(key);
    }
  }

  public isFanClubMember(userId: string, creatorUserId: string): boolean {
    return this.fanClubMembers.has(`${userId}:${creatorUserId}`);
  }

  public unlockMediaItem(userId: string, mediaId: string): MediaUnlockResult {
    const item = this.ppvMedia.get(mediaId);
    if (!item) throw new Error('MEDIA_NOT_FOUND');

    const unlockKey = `${userId}:${mediaId}`;
    const isFan = this.isFanClubMember(userId, item.creatorUserId);

    if (isFan && item.allowsFanClubFreeAccess) {
      this.unlockedUserMedia.add(unlockKey);
      return {
        mediaId: item.id,
        userId,
        unlockType: 'FAN_CLUB_MEMBERSHIP',
        costTokens: 0,
        contentUrl: item.highResUrl,
        unlockedAt: new Date().toISOString()
      };
    }

    this.unlockedUserMedia.add(unlockKey);
    return {
      mediaId: item.id,
      userId,
      unlockType: 'PURCHASE',
      costTokens: item.priceTokens,
      contentUrl: item.highResUrl,
      unlockedAt: new Date().toISOString()
    };
  }

  public isMediaUnlocked(userId: string, mediaId: string): boolean {
    const item = this.ppvMedia.get(mediaId);
    if (!item) return false;
    if (this.unlockedUserMedia.has(`${userId}:${mediaId}`)) return true;
    if (item.allowsFanClubFreeAccess && this.isFanClubMember(userId, item.creatorUserId)) return true;
    return false;
  }

  public getCreatorGallery(creatorUserId: string): PpvMediaItem[] {
    const items: PpvMediaItem[] = [];
    for (const item of this.ppvMedia.values()) {
      if (item.creatorUserId === creatorUserId) {
        items.push(item);
      }
    }
    return items;
  }

  private seedDefaultPpvMedia() {
    const creator = 'usr_model_valentina';
    const sampleItems: PpvMediaItem[] = [
      {
        id: 'vid_01',
        creatorUserId: creator,
        type: 'VIDEO',
        title: 'Baile Exclusivo Noche de Medellín HD (12 min)',
        previewThumbnailUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400',
        highResUrl: 'https://cdn.liveluxury.co/videos/valentina_night_dance_1080p.mp4',
        priceTokens: 255,
        allowsFanClubFreeAccess: true,
        createdAt: '2026-11-10T12:00:00Z'
      },
      {
        id: 'vid_02',
        creatorUserId: creator,
        type: 'VIDEO',
        title: 'Detrás de Cámaras: Sesión de Fotos en El Poblado',
        previewThumbnailUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
        highResUrl: 'https://cdn.liveluxury.co/videos/valentina_bts_poblado.mp4',
        priceTokens: 120,
        allowsFanClubFreeAccess: true,
        createdAt: '2026-11-12T14:30:00Z'
      },
      {
        id: 'pic_01',
        creatorUserId: creator,
        type: 'PHOTO',
        title: 'Álbum "Tu Enfermera" - 15 Fotos en Alta Definición',
        previewThumbnailUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400',
        highResUrl: 'https://cdn.liveluxury.co/photos/valentina_enfermera_album.zip',
        priceTokens: 35,
        allowsFanClubFreeAccess: true,
        createdAt: '2026-11-14T18:00:00Z'
      },
      {
        id: 'pic_02',
        creatorUserId: creator,
        type: 'PHOTO',
        title: 'Retrato Íntimo al Atardecer Paisa',
        previewThumbnailUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400',
        highResUrl: 'https://cdn.liveluxury.co/photos/valentina_sunset_portrait.jpg',
        priceTokens: 15,
        allowsFanClubFreeAccess: true,
        createdAt: '2026-11-16T19:00:00Z'
      }
    ];

    sampleItems.forEach(item => this.ppvMedia.set(item.id, item));
  }
}
