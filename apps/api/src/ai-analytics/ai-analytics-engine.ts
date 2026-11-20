/**
 * apps/api/src/ai-analytics/ai-analytics-engine.ts
 * Motor de analítica agregada, alertas tempranas de calidad y recomendaciones de IA para creadores.
 */

import type {
  AiRecommendation,
  AnalyticsPeriod,
  CreatorPerformanceSummary,
  EarlyQualityAlert,
  LiveTelemetryPayload,
  PlatformMacroAnalytics,
  StreamSessionMetric,
  TagPerformance,
} from './types.ts';

export class AiAnalyticsEngine {
  private sessions: StreamSessionMetric[] = [];
  private dismissedRecommendations = new Map<string, Set<string>>(); // creatorId -> Set<recommendationId>

  /**
   * Registra una métrica de sesión de transmisión completada.
   */
  public recordSessionMetric(metric: StreamSessionMetric): void {
    this.sessions.push({ ...metric });
  }

  /**
   * Obtiene el resumen de rendimiento agregado para una creadora en un periodo dado.
   * Sin exposición de datos de espectadores individuales (PII).
   */
  public getCreatorPerformanceSummary(
    creatorId: string,
    period: AnalyticsPeriod = '30d'
  ): CreatorPerformanceSummary {
    const now = Date.now();
    const periodDays = period === '7d' ? 7 : period === '30d' ? 30 : Infinity;
    const periodCutoff = now - periodDays * 24 * 60 * 60 * 1000;

    const filtered = this.sessions.filter((s) => {
      if (s.creatorId !== creatorId) return false;
      if (periodDays === Infinity) return true;
      const started = new Date(s.startedAt).getTime();
      return started >= periodCutoff;
    });

    if (filtered.length === 0) {
      return {
        creatorId,
        period,
        totalStreams: 0,
        totalStreamTimeMinutes: 0,
        avgConcurrence: 0,
        retentionRate: 100,
        totalEarningsCredits: 0,
        topPerformingTags: [],
        optimalStreamingHours: [20, 21, 22, 23], // Horario estelar Colombia por defecto
        qualityScore: 100,
      };
    }

    const totalStreams = filtered.length;
    const totalDurationSeconds = filtered.reduce((acc, s) => acc + s.durationSeconds, 0);
    const totalStreamTimeMinutes = Math.round(totalDurationSeconds / 60);

    const totalAvgViewers = filtered.reduce((acc, s) => acc + s.avgViewers, 0);
    const avgConcurrence = Math.round((totalAvgViewers / totalStreams) * 10) / 10;

    const avgDropOff = filtered.reduce((acc, s) => acc + s.dropOffRate, 0) / totalStreams;
    const retentionRate = Math.max(0, Math.min(100, Math.round((1 - avgDropOff) * 100)));

    const totalEarningsCredits = filtered.reduce((acc, s) => acc + s.totalTipsCredits, 0);

    // Conteo y agregación de etiquetas
    const tagMap = new Map<string, { count: number; totalEarnings: number }>();
    for (const s of filtered) {
      for (const t of s.tags) {
        const norm = t.toLowerCase().trim();
        const existing = tagMap.get(norm) || { count: 0, totalEarnings: 0 };
        existing.count += 1;
        existing.totalEarnings += s.totalTipsCredits;
        tagMap.set(norm, existing);
      }
    }

    const topPerformingTags: TagPerformance[] = Array.from(tagMap.entries())
      .map(([tag, data]) => ({
        tag,
        count: data.count,
        avgEarnings: Math.round(data.totalEarnings / data.count),
      }))
      .sort((a, b) => b.count - a.count || b.avgEarnings - a.avgEarnings)
      .slice(0, 5);

    // Calcular horas con mayor afluencia/ingresos o predeterminadas de Colombia (20h a 23h)
    const hourMap = new Map<number, number>();
    for (const s of filtered) {
      const h = new Date(s.startedAt).getHours();
      hourMap.set(h, (hourMap.get(h) || 0) + s.totalTipsCredits + s.peakViewers * 10);
    }

    let optimalStreamingHours = Array.from(hourMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([h]) => h)
      .slice(0, 4);

    if (optimalStreamingHours.length === 0) {
      optimalStreamingHours = [20, 21, 22, 23];
    } else {
      optimalStreamingHours.sort((a, b) => a - b);
    }

    // Puntuación de calidad de transmisión (0-100)
    const avgBitrate =
      filtered.reduce((acc, s) => acc + s.streamQuality.avgBitrateKbps, 0) / totalStreams;
    const avgFps = filtered.reduce((acc, s) => acc + s.streamQuality.avgFps, 0) / totalStreams;
    const avgLoss =
      filtered.reduce((acc, s) => acc + s.streamQuality.packetLossPercent, 0) / totalStreams;

    let qualityScore = 100;
    if (avgBitrate < 2000) qualityScore -= 20;
    else if (avgBitrate < 3000) qualityScore -= 10;

    if (avgFps < 24) qualityScore -= 25;
    else if (avgFps < 30) qualityScore -= 10;

    if (avgLoss > 5) qualityScore -= 30;
    else if (avgLoss > 2) qualityScore -= 15;

    qualityScore = Math.max(0, Math.min(100, Math.round(qualityScore)));

    return {
      creatorId,
      period,
      totalStreams,
      totalStreamTimeMinutes,
      avgConcurrence,
      retentionRate,
      totalEarningsCredits,
      topPerformingTags,
      optimalStreamingHours,
      qualityScore,
    };
  }

  /**
   * Evalúa la telemetría en tiempo real de una transmisión activa y genera alertas tempranas.
   */
  public evaluateLiveTelemetry(telemetry: LiveTelemetryPayload): EarlyQualityAlert[] {
    const alerts: EarlyQualityAlert[] = [];
    const nowIso = new Date().toISOString();

    // 1. Caída de bitrate
    if (telemetry.currentBitrateKbps < 800) {
      alerts.push({
        id: `alert_bitrate_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        creatorId: telemetry.creatorId,
        sessionId: telemetry.sessionId,
        type: 'BITRATE_DROP',
        severity: 'ALERT',
        message: `Bitrate crítico (${telemetry.currentBitrateKbps} kbps). Riesgo severo de corte o pixelado.`,
        suggestedAction: 'Baja temporalmente la resolución a 720p o cambia a una conexión por cable.',
        detectedAt: nowIso,
      });
    } else if (telemetry.currentBitrateKbps < 1500) {
      alerts.push({
        id: `alert_bitrate_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        creatorId: telemetry.creatorId,
        sessionId: telemetry.sessionId,
        type: 'BITRATE_DROP',
        severity: 'WARNING',
        message: `Bitrate bajo (${telemetry.currentBitrateKbps} kbps). Calidad de video reducida.`,
        suggestedAction: 'Verifica la estabilidad de la red y cierra descargas en segundo plano.',
        detectedAt: nowIso,
      });
    }

    // 2. Pérdida de paquetes o caída de FPS
    if (telemetry.packetLossPercent > 5 || telemetry.currentFps < 20) {
      alerts.push({
        id: `alert_fps_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        creatorId: telemetry.creatorId,
        sessionId: telemetry.sessionId,
        type: 'FPS_DROP',
        severity: 'WARNING',
        message: `Inestabilidad de cuadros (${telemetry.currentFps} FPS, ${telemetry.packetLossPercent}% pérdida).`,
        suggestedAction: 'Reinicia el encoder o reduce la tasa de cuadros a 30 FPS en la configuración del Studio.',
        detectedAt: nowIso,
      });
    }

    // 3. Alta tasa de abandono de sala
    if (telemetry.previousViewers >= 10) {
      const dropOffFraction =
        (telemetry.previousViewers - telemetry.currentViewers) / telemetry.previousViewers;
      if (dropOffFraction >= 0.4) {
        const dropPercent = Math.round(dropOffFraction * 100);
        alerts.push({
          id: `alert_dropoff_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          creatorId: telemetry.creatorId,
          sessionId: telemetry.sessionId,
          type: 'HIGH_DROPOFF',
          severity: 'ALERT',
          message: `Abandono rápido detectado: ${dropPercent}% de espectadores abandonaron la sala.`,
          suggestedAction: 'Revisa que el micrófono y cámara sigan transmitiendo y saluda a tu audiencia.',
          detectedAt: nowIso,
        });
      }
    }

    // 4. Baja interacción o silencio prolongado en el chat
    if (telemetry.minutesSinceLastChat >= 10 && telemetry.currentViewers >= 3) {
      alerts.push({
        id: `alert_interaction_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        creatorId: telemetry.creatorId,
        sessionId: telemetry.sessionId,
        type: 'LOW_INTERACTION',
        severity: 'INFO',
        message: 'Llevas más de 10 minutos sin actividad de chat en vivo.',
        suggestedAction: 'Lanza una pregunta al público o establece una meta de propinas para activar la conversación.',
        detectedAt: nowIso,
      });
    }

    return alerts;
  }

  /**
   * Genera recomendaciones inteligentes y no invasivas para optimizar el canal de la creadora.
   */
  public generateCreatorRecommendations(creatorId: string): AiRecommendation[] {
    const summary = this.getCreatorPerformanceSummary(creatorId, '30d');
    const dismissed = this.dismissedRecommendations.get(creatorId) || new Set<string>();
    const recs: AiRecommendation[] = [];
    const nowIso = new Date().toISOString();

    // 1. Recomendación de Horario
    const scheduleId = `rec_sched_${creatorId}`;
    if (!dismissed.has(scheduleId)) {
      const hoursStr = summary.optimalStreamingHours.map((h) => `${h}:00`).join(', ');
      recs.push({
        id: scheduleId,
        creatorId,
        category: 'SCHEDULE',
        title: 'Horario pico de audiencia en Colombia',
        description: `Tus mayores picos de propinas y espectadores ocurren en las horas: ${hoursStr} (hora Bogotá).`,
        impactScore: 8,
        actionableAdvice: `Programa tu próxima transmisión en vivo entre las ${hoursStr} para maximizar retención.`,
        isDismissed: false,
        generatedAt: nowIso,
      });
    }

    // 2. Recomendación de Etiquetas y Contenido
    const tagId = `rec_tags_${creatorId}`;
    if (!dismissed.has(tagId)) {
      const topTag = summary.topPerformingTags[0]?.tag || 'charla';
      recs.push({
        id: tagId,
        creatorId,
        category: 'CONTENT_TAGS',
        title: `Etiqueta destacada: #${topTag}`,
        description: `Las transmisiones con la etiqueta #${topTag} generan el mejor promedio de propinas en tu canal.`,
        impactScore: 7,
        actionableAdvice: `Mantén la etiqueta #${topTag} visible en el título y combínala con temas de conversación afines.`,
        isDismissed: false,
        generatedAt: nowIso,
      });
    }

    // 3. Recomendación de Engagement / Activación
    const engagementId = `rec_eng_${creatorId}`;
    if (!dismissed.has(engagementId)) {
      recs.push({
        id: engagementId,
        creatorId,
        category: 'ENGAGEMENT',
        title: 'Dinamiza la bienvenida en el chat',
        description: 'Las salas con mensajes de bienvenida y metas visibles retienen hasta un 35% más de espectadores.',
        impactScore: 9,
        actionableAdvice: 'Configura un mensaje de saludo automático e invita a los espectadores a tu show privado.',
        isDismissed: false,
        generatedAt: nowIso,
      });
    }

    // 4. Meta de propinas alcanzable
    const goalId = `rec_goal_${creatorId}`;
    if (!dismissed.has(goalId)) {
      const suggestedGoal = Math.max(100, Math.round((summary.totalEarningsCredits / (summary.totalStreams || 1)) * 1.25));
      recs.push({
        id: goalId,
        creatorId,
        category: 'GOAL_SETTING',
        title: `Meta sugerida de propinas: ${suggestedGoal} créditos`,
        description: `Basado en tu historial reciente, una meta de ${suggestedGoal} créditos estimula el apoyo de tus fans.`,
        impactScore: 6,
        actionableAdvice: `Establece la meta de ${suggestedGoal} créditos en el widget de propinas del Studio.`,
        isDismissed: false,
        generatedAt: nowIso,
      });
    }

    return recs;
  }

  /**
   * Permite a la creadora descartar una recomendación para no volver a recibirla.
   */
  public dismissRecommendation(creatorId: string, recommendationId: string): boolean {
    if (!this.dismissedRecommendations.has(creatorId)) {
      this.dismissedRecommendations.set(creatorId, new Set<string>());
    }
    this.dismissedRecommendations.get(creatorId)!.add(recommendationId);
    return true;
  }

  /**
   * Retorna métricas macro agregadas de la plataforma para administración.
   * Cero datos personales o PII de espectadores.
   */
  public getPlatformMacroAnalytics(
    activeRoomsCount = 0,
    currentLiveViewers = 0
  ): PlatformMacroAnalytics {
    const totalCompletedStreams = this.sessions.length;
    const totalSimulatedVolumeCredits = this.sessions.reduce((acc, s) => acc + s.totalTipsCredits, 0);

    const totalDuration = this.sessions.reduce((acc, s) => acc + s.durationSeconds, 0);
    const averageRetentionMinutes =
      totalCompletedStreams > 0 ? Math.round(totalDuration / totalCompletedStreams / 60) : 0;

    // Conteo global de etiquetas
    const globalTagMap = new Map<string, number>();
    for (const s of this.sessions) {
      for (const t of s.tags) {
        const norm = t.toLowerCase().trim();
        globalTagMap.set(norm, (globalTagMap.get(norm) || 0) + 1);
      }
    }

    const topPlatformTags = Array.from(globalTagMap.entries())
      .map(([tag, roomCount]) => ({ tag, roomCount }))
      .sort((a, b) => b.roomCount - a.roomCount)
      .slice(0, 5);

    // Salud general de la plataforma
    let systemQualityHealth: 'EXCELLENT' | 'GOOD' | 'DEGRADED' = 'EXCELLENT';
    if (totalCompletedStreams > 0) {
      const avgBitrate =
        this.sessions.reduce((acc, s) => acc + s.streamQuality.avgBitrateKbps, 0) /
        totalCompletedStreams;
      if (avgBitrate < 1500) {
        systemQualityHealth = 'DEGRADED';
      } else if (avgBitrate < 2500) {
        systemQualityHealth = 'GOOD';
      }
    }

    return {
      totalActiveRooms: activeRoomsCount,
      totalConcurrentViewers: currentLiveViewers,
      averageRetentionMinutes,
      topPlatformTags,
      systemQualityHealth,
      totalCompletedStreams,
      totalSimulatedVolumeCredits,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Limpia datos en memoria (utilizado para aislar pruebas).
   */
  public clearAll(): void {
    this.sessions = [];
    this.dismissedRecommendations.clear();
  }
}
