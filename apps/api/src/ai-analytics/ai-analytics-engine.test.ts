/**
 * apps/api/src/ai-analytics/ai-analytics-engine.test.ts
 * Pruebas unitarias para el motor de analítica agregada y recomendaciones de IA.
 */

import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { AiAnalyticsEngine } from './ai-analytics-engine.ts';
import type { LiveTelemetryPayload, StreamSessionMetric } from './types.ts';

describe('Fase 21.A - Motor de Analítica Agregada, Alertas de Calidad y Recomendaciones IA', () => {
  let engine: AiAnalyticsEngine;

  beforeEach(() => {
    engine = new AiAnalyticsEngine();
    engine.clearAll();
  });

  it('calcula resumen agregado de creadora con métricas seguras y valores predeterminados para cuentas nuevas', () => {
    // Caso de creadora sin transmisiones registradas
    const emptySummary = engine.getCreatorPerformanceSummary('model_new', '30d');
    assert.equal(emptySummary.totalStreams, 0);
    assert.equal(emptySummary.totalStreamTimeMinutes, 0);
    assert.equal(emptySummary.avgConcurrence, 0);
    assert.equal(emptySummary.retentionRate, 100);
    assert.equal(emptySummary.qualityScore, 100);
    assert.deepEqual(emptySummary.optimalStreamingHours, [20, 21, 22, 23]);

    // Registrar dos transmisiones de prueba
    const metric1: StreamSessionMetric = {
      sessionId: 'sess_1',
      creatorId: 'model_val',
      durationSeconds: 3600, // 60 min
      peakViewers: 50,
      avgViewers: 30,
      dropOffRate: 0.15, // 85% retención
      totalTipsCredits: 500,
      privateSessionsCount: 2,
      privateMinutesCount: 15,
      startedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      endedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 3600000).toISOString(),
      streamQuality: {
        avgBitrateKbps: 3500,
        avgFps: 30,
        packetLossPercent: 0.5,
      },
      tags: ['charla', 'baile'],
    };

    const metric2: StreamSessionMetric = {
      sessionId: 'sess_2',
      creatorId: 'model_val',
      durationSeconds: 1800, // 30 min
      peakViewers: 70,
      avgViewers: 40,
      dropOffRate: 0.25, // 75% retención
      totalTipsCredits: 700,
      privateSessionsCount: 1,
      privateMinutesCount: 10,
      startedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      endedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 + 1800000).toISOString(),
      streamQuality: {
        avgBitrateKbps: 3200,
        avgFps: 30,
        packetLossPercent: 0.8,
      },
      tags: ['charla', 'musica'],
    };

    engine.recordSessionMetric(metric1);
    engine.recordSessionMetric(metric2);

    const summary = engine.getCreatorPerformanceSummary('model_val', '7d');
    assert.equal(summary.totalStreams, 2);
    assert.equal(summary.totalStreamTimeMinutes, 90);
    assert.equal(summary.avgConcurrence, 35);
    assert.equal(summary.retentionRate, 80); // 100 - avg(15, 25) = 80
    assert.equal(summary.totalEarningsCredits, 1200);
    assert.equal(summary.qualityScore, 100);
    assert.ok(summary.topPerformingTags.length >= 2);
    assert.equal(summary.topPerformingTags[0].tag, 'charla');
    assert.equal(summary.topPerformingTags[0].count, 2);
  });

  it('evalúa telemetría en vivo y detecta caídas de bitrate, FPS, abandono acelerado e inactividad de chat', () => {
    // 1. Telemetría óptima (sin alertas)
    const optimal: LiveTelemetryPayload = {
      sessionId: 'sess_live_1',
      creatorId: 'model_1',
      currentBitrateKbps: 3500,
      currentFps: 30,
      packetLossPercent: 0.2,
      currentViewers: 25,
      previousViewers: 26,
      minutesSinceLastChat: 2,
    };
    const noAlerts = engine.evaluateLiveTelemetry(optimal);
    assert.equal(noAlerts.length, 0);

    // 2. Caída de bitrate (< 800 ALERT) y pérdida de paquetes (> 5% WARNING)
    const degradedNetwork: LiveTelemetryPayload = {
      sessionId: 'sess_live_2',
      creatorId: 'model_1',
      currentBitrateKbps: 650,
      currentFps: 18,
      packetLossPercent: 6.5,
      currentViewers: 20,
      previousViewers: 22,
      minutesSinceLastChat: 3,
    };
    const networkAlerts = engine.evaluateLiveTelemetry(degradedNetwork);
    assert.equal(networkAlerts.length, 2);
    assert.ok(networkAlerts.some((a) => a.type === 'BITRATE_DROP' && a.severity === 'ALERT'));
    assert.ok(networkAlerts.some((a) => a.type === 'FPS_DROP' && a.severity === 'WARNING'));

    // 3. Abandono masivo súbito (> 40% de salida rápida)
    const massDrop: LiveTelemetryPayload = {
      sessionId: 'sess_live_3',
      creatorId: 'model_1',
      currentBitrateKbps: 3000,
      currentFps: 30,
      packetLossPercent: 0,
      currentViewers: 12,
      previousViewers: 30, // 18 salieron = 60% abandono
      minutesSinceLastChat: 1,
    };
    const dropAlerts = engine.evaluateLiveTelemetry(massDrop);
    assert.ok(dropAlerts.some((a) => a.type === 'HIGH_DROPOFF' && a.severity === 'ALERT'));

    // 4. Inactividad prolongada de chat (> 10 min)
    const quietRoom: LiveTelemetryPayload = {
      sessionId: 'sess_live_4',
      creatorId: 'model_1',
      currentBitrateKbps: 3000,
      currentFps: 30,
      packetLossPercent: 0,
      currentViewers: 10,
      previousViewers: 10,
      minutesSinceLastChat: 12,
    };
    const chatAlerts = engine.evaluateLiveTelemetry(quietRoom);
    assert.ok(chatAlerts.some((a) => a.type === 'LOW_INTERACTION' && a.severity === 'INFO'));
  });

  it('genera recomendaciones inteligentes no invasivas y permite a la creadora descartarlas', () => {
    const recs = engine.generateCreatorRecommendations('model_star');
    assert.equal(recs.length, 4);

    const categories = recs.map((r) => r.category);
    assert.ok(categories.includes('SCHEDULE'));
    assert.ok(categories.includes('CONTENT_TAGS'));
    assert.ok(categories.includes('ENGAGEMENT'));
    assert.ok(categories.includes('GOAL_SETTING'));

    // Descartar recomendación de horario
    const scheduleRec = recs.find((r) => r.category === 'SCHEDULE')!;
    const dismissed = engine.dismissRecommendation('model_star', scheduleRec.id);
    assert.equal(dismissed, true);

    // Al solicitar de nuevo, ya no debe incluirse la recomendación descartada
    const updatedRecs = engine.generateCreatorRecommendations('model_star');
    assert.equal(updatedRecs.length, 3);
    assert.ok(!updatedRecs.some((r) => r.id === scheduleRec.id));
  });

  it('calcula telemetría macro de plataforma agregada para administradores sin exponer PII', () => {
    engine.recordSessionMetric({
      sessionId: 'sess_macro_1',
      creatorId: 'model_a',
      durationSeconds: 3600,
      peakViewers: 100,
      avgViewers: 50,
      dropOffRate: 0.1,
      totalTipsCredits: 2000,
      privateSessionsCount: 5,
      privateMinutesCount: 30,
      startedAt: new Date().toISOString(),
      endedAt: new Date().toISOString(),
      streamQuality: { avgBitrateKbps: 3500, avgFps: 30, packetLossPercent: 0.1 },
      tags: ['cosplay', 'charla'],
    });

    const macro = engine.getPlatformMacroAnalytics(5, 120);
    assert.equal(macro.totalActiveRooms, 5);
    assert.equal(macro.totalConcurrentViewers, 120);
    assert.equal(macro.totalCompletedStreams, 1);
    assert.equal(macro.totalSimulatedVolumeCredits, 2000);
    assert.equal(macro.averageRetentionMinutes, 60);
    assert.equal(macro.systemQualityHealth, 'EXCELLENT');
    assert.ok(macro.topPlatformTags.some((t) => t.tag === 'cosplay'));
    assert.ok(macro.timestamp.length > 0);
  });
});
