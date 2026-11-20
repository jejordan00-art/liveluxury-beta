/**
 * apps/api/src/ai-analytics/ai-analytics-controller.test.ts
 * Pruebas unitarias para el controlador HTTP de analítica agregada y recomendaciones de IA.
 */

import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { AiAnalyticsController } from './ai-analytics-controller.ts';
import { AiAnalyticsEngine } from './ai-analytics-engine.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

describe('Fase 21.B - Controlador HTTP de Analítica Agregada y Recomendaciones IA', () => {
  let controller: AiAnalyticsController;
  let engine: AiAnalyticsEngine;

  const mockAdmin: AuthSessionPayload = {
    userId: 'usr_admin',
    email: 'admin@platform.test',
    role: 'ADMIN',
    isAgeVerified: true,
    country: 'CO',
  };

  const mockModel1: AuthSessionPayload = {
    userId: 'usr_model_1',
    email: 'model1@platform.test',
    role: 'MODEL',
    isAgeVerified: true,
    country: 'CO',
  };

  const mockViewer: AuthSessionPayload = {
    userId: 'usr_viewer',
    email: 'viewer@platform.test',
    role: 'VIEWER',
    isAgeVerified: true,
    country: 'CO',
  };

  beforeEach(() => {
    engine = new AiAnalyticsEngine();
    controller = new AiAnalyticsController(engine);
  });

  it('handleGetCreatorSummary valida autenticación, edad, permisos RBAC e impide inspección no autorizada entre creadoras', () => {
    // 1. Sin sesión (401)
    const resNoAuth = controller.handleGetCreatorSummary(undefined);
    assert.equal(resNoAuth.status, 401);

    // 2. Sin verificación de edad (403)
    const unverifiedSession: AuthSessionPayload = { ...mockModel1, isAgeVerified: false };
    const resUnverified = controller.handleGetCreatorSummary(unverifiedSession);
    assert.equal(resUnverified.status, 403);
    assert.equal((resUnverified.body as any).error.code, 'AGE_VERIFICATION_REQUIRED');

    // 3. Rol VIEWER denegado (403)
    const resViewer = controller.handleGetCreatorSummary(mockViewer);
    assert.equal(resViewer.status, 403);
    assert.equal((resViewer.body as any).error.code, 'CREATOR_METRICS_RESTRICTED');

    // 4. Creadora intentando ver métricas de otra creadora (403)
    const resCrossAccess = controller.handleGetCreatorSummary(mockModel1, 'usr_model_other');
    assert.equal(resCrossAccess.status, 403);
    assert.equal((resCrossAccess.body as any).error.code, 'ACCESS_DENIED');

    // 5. Creadora consultando sus propias métricas (200)
    const resOwn = controller.handleGetCreatorSummary(mockModel1);
    assert.equal(resOwn.status, 200);
    assert.equal((resOwn.body as any).success, true);
    assert.equal((resOwn.body as any).data.creatorId, 'usr_model_1');

    // 6. Administrador consultando métricas de cualquier creadora (200)
    const resAdmin = controller.handleGetCreatorSummary(mockAdmin, 'usr_model_1');
    assert.equal(resAdmin.status, 200);
    assert.equal((resAdmin.body as any).success, true);
    assert.equal((resAdmin.body as any).data.creatorId, 'usr_model_1');
  });

  it('handleEvaluateTelemetry exige sesión, edad, rol MODEL/ADMIN y evalúa alertas de calidad', () => {
    // 1. Espectador no puede evaluar telemetría (403)
    const resViewer = controller.handleEvaluateTelemetry(mockViewer, { sessionId: 'sess_1' });
    assert.equal(resViewer.status, 403);
    assert.equal((resViewer.body as any).error.code, 'TELEMETRY_RESTRICTED');

    // 2. Falta sessionId (400)
    const resNoSessionId = controller.handleEvaluateTelemetry(mockModel1, {});
    assert.equal(resNoSessionId.status, 400);
    assert.equal((resNoSessionId.body as any).error.code, 'INVALID_INPUT');

    // 3. Intento de suplantar creadora en telemetría (403)
    const resImpersonate = controller.handleEvaluateTelemetry(mockModel1, {
      sessionId: 'sess_1',
      creatorId: 'usr_other_model',
    });
    assert.equal(resImpersonate.status, 403);
    assert.equal((resImpersonate.body as any).error.code, 'ACCESS_DENIED');

    // 4. Telemetría válida con detección de caída de bitrate (200)
    const resValid = controller.handleEvaluateTelemetry(mockModel1, {
      sessionId: 'sess_active',
      currentBitrateKbps: 750,
      currentFps: 15,
      packetLossPercent: 7.0,
      currentViewers: 15,
      previousViewers: 15,
      minutesSinceLastChat: 1,
    });
    assert.equal(resValid.status, 200);
    assert.equal((resValid.body as any).success, true);
    const alerts = (resValid.body as any).data;
    assert.ok(alerts.length >= 2);
    assert.ok(alerts.some((a: any) => a.type === 'BITRATE_DROP'));
    assert.ok(alerts.some((a: any) => a.type === 'FPS_DROP'));
  });

  it('handleGetCreatorRecommendations y handleDismissRecommendation operan con seguridad y descarte', () => {
    // 1. Espectador denegado (403)
    const resViewer = controller.handleGetCreatorRecommendations(mockViewer);
    assert.equal(resViewer.status, 403);

    // 2. Creadora consulta recomendaciones (200)
    const resModel = controller.handleGetCreatorRecommendations(mockModel1);
    assert.equal(resModel.status, 200);
    const recs = (resModel.body as any).data;
    assert.equal(recs.length, 4);

    // 3. Descartar sin ID (400)
    const resNoId = controller.handleDismissRecommendation(mockModel1, {});
    assert.equal(resNoId.status, 400);

    // 4. Descartar con éxito (200)
    const resDismiss = controller.handleDismissRecommendation(mockModel1, {
      recommendationId: recs[0].id,
    });
    assert.equal(resDismiss.status, 200);
    assert.equal((resDismiss.body as any).data.dismissed, true);

    // 5. Verificar que ya no aparece la recomendación descartada
    const resAfterDismiss = controller.handleGetCreatorRecommendations(mockModel1);
    assert.equal((resAfterDismiss.body as any).data.length, 3);
  });

  it('handleGetPlatformMacroAnalytics es de acceso exclusivo para rol ADMIN', () => {
    // 1. Espectador rechazado (403)
    const resViewer = controller.handleGetPlatformMacroAnalytics(mockViewer);
    assert.equal(resViewer.status, 403);
    assert.equal((resViewer.body as any).error.code, 'ADMIN_ROLE_REQUIRED');

    // 2. Modelo rechazada (403)
    const resModel = controller.handleGetPlatformMacroAnalytics(mockModel1);
    assert.equal(resModel.status, 403);
    assert.equal((resModel.body as any).error.code, 'ADMIN_ROLE_REQUIRED');

    // 3. Administrador autorizado (200)
    const resAdmin = controller.handleGetPlatformMacroAnalytics(mockAdmin, 8, 250);
    assert.equal(resAdmin.status, 200);
    assert.equal((resAdmin.body as any).success, true);
    assert.equal((resAdmin.body as any).data.totalActiveRooms, 8);
    assert.equal((resAdmin.body as any).data.totalConcurrentViewers, 250);
    assert.equal((resAdmin.body as any).data.systemQualityHealth, 'EXCELLENT');
  });
});
