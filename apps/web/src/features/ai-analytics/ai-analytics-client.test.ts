/**
 * apps/web/src/features/ai-analytics/ai-analytics-client.test.ts
 * Pruebas unitarias para el cliente frontend de analítica y recomendaciones IA - Fase 21.C
 */

import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { AiAnalyticsController } from '../../../../api/src/ai-analytics/ai-analytics-controller.ts';
import { AiAnalyticsEngine } from '../../../../api/src/ai-analytics/ai-analytics-engine.ts';
import type { StreamSessionMetric } from '../../../../api/src/ai-analytics/types.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';
import { AiAnalyticsClient } from './ai-analytics-client.ts';

describe('Fase 21.C - Cliente Frontend de Analítica Agregada y Recomendaciones IA', () => {
  let engine: AiAnalyticsEngine;
  let controller: AiAnalyticsController;
  let client: AiAnalyticsClient;

  const mockModel: AuthSessionPayload = {
    userId: 'usr_model_test',
    email: 'model@platform.test',
    role: 'MODEL',
    isAgeVerified: true,
    country: 'CO',
  };

  const mockViewer: AuthSessionPayload = {
    userId: 'usr_viewer_test',
    email: 'viewer@platform.test',
    role: 'VIEWER',
    isAgeVerified: true,
    country: 'CO',
  };

  const mockAdmin: AuthSessionPayload = {
    userId: 'usr_admin_test',
    email: 'admin@platform.test',
    role: 'ADMIN',
    isAgeVerified: true,
    country: 'CO',
  };

  beforeEach(() => {
    engine = new AiAnalyticsEngine();
    controller = new AiAnalyticsController(engine);
    client = new AiAnalyticsClient({ controller, session: mockModel });
  });

  it('fetchCreatorSummary obtiene el resumen agregado y gestiona errores reactivos para roles no autorizados', async () => {
    // Registrar métricas de sesión de prueba
    const metric: StreamSessionMetric = {
      sessionId: 'sess_1',
      creatorId: 'usr_model_test',
      durationSeconds: 3600,
      peakViewers: 45,
      avgViewers: 28,
      dropOffRate: 0.2,
      totalTipsCredits: 800,
      privateSessionsCount: 2,
      privateMinutesCount: 20,
      startedAt: new Date().toISOString(),
      endedAt: new Date().toISOString(),
      streamQuality: { avgBitrateKbps: 3200, avgFps: 30, packetLossPercent: 0.5 },
      tags: ['musica', 'baile'],
    };
    engine.recordSessionMetric(metric);

    // Consulta exitosa como MODEL
    const summary = await client.fetchCreatorSummary('30d');
    assert.ok(summary);
    assert.equal(summary.creatorId, 'usr_model_test');
    assert.equal(summary.totalStreams, 1);
    assert.equal(summary.avgConcurrence, 28);
    assert.equal(summary.totalEarningsCredits, 800);

    // Consulta con rol no autorizado (VIEWER) dispara error reactivo
    let caughtError = '';
    client.setSession(mockViewer);
    client.onError((err) => {
      caughtError = err;
    });

    const unauthSummary = await client.fetchCreatorSummary('30d');
    assert.equal(unauthSummary, null);
    assert.ok(caughtError.includes('exclusivas para creadoras'));
  });

  it('sendTelemetry notifica alertas tempranas reactivamente a suscriptores', async () => {
    const receivedAlerts: any[] = [];
    const unsubscribe = client.onAlert((alert) => {
      receivedAlerts.push(alert);
    });

    // Envío de telemetría con bitrate crítico y pérdida de paquetes
    const alerts = await client.sendTelemetry({
      sessionId: 'sess_live_test',
      currentBitrateKbps: 600,
      currentFps: 16,
      packetLossPercent: 8,
      currentViewers: 20,
      previousViewers: 20,
      minutesSinceLastChat: 2,
    });

    assert.ok(alerts.length >= 2);
    assert.equal(receivedAlerts.length, alerts.length);
    assert.ok(receivedAlerts.some((a) => a.type === 'BITRATE_DROP'));
    assert.ok(receivedAlerts.some((a) => a.type === 'FPS_DROP'));

    unsubscribe();
  });

  it('fetchRecommendations y dismissRecommendation gestionan el ciclo de vida de sugerencias', async () => {
    const recs = await client.fetchRecommendations();
    assert.equal(recs.length, 4);

    const toDismiss = recs[0].id;
    const dismissed = await client.dismissRecommendation(toDismiss);
    assert.equal(dismissed, true);

    const updated = await client.fetchRecommendations();
    assert.equal(updated.length, 3);
    assert.ok(!updated.some((r) => r.id === toDismiss));
  });

  it('fetchPlatformMacro restringe el acceso a ADMIN y entrega métricas globales', async () => {
    client.setSession(mockAdmin);
    const macro = await client.fetchPlatformMacro(10, 320);
    assert.ok(macro);
    assert.equal(macro.totalActiveRooms, 10);
    assert.equal(macro.totalConcurrentViewers, 320);
    assert.equal(macro.systemQualityHealth, 'EXCELLENT');
  });

  it('renderCreatorAnalyticsWidgetHtml y renderAdminMacroAnalyticsHtml cumplen criterios de accesibilidad WCAG 2.2 AA', async () => {
    const summary = (await client.fetchCreatorSummary('30d'))!;
    const recs = await client.fetchRecommendations();
    const alerts = [
      {
        id: 'alt_1',
        creatorId: 'usr_model_test',
        sessionId: 'sess_1',
        type: 'BITRATE_DROP' as const,
        severity: 'ALERT' as const,
        message: 'Bitrate crítico detectado',
        suggestedAction: 'Baja la resolución a 720p',
        detectedAt: new Date().toISOString(),
      },
    ];

    // Render del widget de creadora
    const widgetHtml = client.renderCreatorAnalyticsWidgetHtml(summary, recs, alerts);
    assert.ok(widgetHtml.includes('role="region"'));
    assert.ok(widgetHtml.includes('aria-label="Rendimiento y recomendaciones del canal"'));
    assert.ok(widgetHtml.includes('role="alert"'));
    assert.ok(widgetHtml.includes('aria-live="assertive"'));
    assert.ok(widgetHtml.includes('role="list"'));
    assert.ok(widgetHtml.includes('role="listitem"'));
    assert.ok(widgetHtml.includes('aria-label="Descartar recomendación:'));

    // Render del panel de administración
    engine.recordSessionMetric({
      sessionId: 'sess_admin_test',
      creatorId: 'usr_model_test',
      durationSeconds: 1800,
      peakViewers: 30,
      avgViewers: 20,
      dropOffRate: 0.1,
      totalTipsCredits: 400,
      privateSessionsCount: 1,
      privateMinutesCount: 5,
      startedAt: new Date().toISOString(),
      endedAt: new Date().toISOString(),
      streamQuality: { avgBitrateKbps: 3000, avgFps: 30, packetLossPercent: 0.1 },
      tags: ['charla', 'danza'],
    });
    client.setSession(mockAdmin);
    const macro = (await client.fetchPlatformMacro(12, 450))!;
    const adminHtml = client.renderAdminMacroAnalyticsHtml(macro);
    assert.ok(adminHtml.includes('role="region"'));
    assert.ok(adminHtml.includes('aria-label="Macro analítica global de la plataforma"'));
    assert.ok(adminHtml.includes('role="table"'));
    assert.ok(adminHtml.includes('scope="col"'));
    assert.ok(adminHtml.includes('scope="row"'));
    assert.ok(adminHtml.includes('Cero PII garantizado'));
  });
});
