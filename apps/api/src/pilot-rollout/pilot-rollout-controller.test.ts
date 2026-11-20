/**
 * apps/api/src/pilot-rollout/pilot-rollout-controller.test.ts
 * Pruebas unitarias para el controlador HTTP de piloto controlado y compuertas de salud - Fase 24.B
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PilotRolloutController } from './pilot-rollout-controller.ts';
import type { AuthSessionPayload } from '../auth/types.ts';
import type { RolloutFeatureFlag } from './types.ts';

describe('PilotRolloutController (Fase 24.B)', () => {
  const adminSession: AuthSessionPayload = {
    userId: 'admin-1',
    role: 'ADMIN',
    username: 'ops_admin',
    isAgeVerified: true,
    country: 'CO',
  };

  const creatorSession: AuthSessionPayload = {
    userId: 'creator-co-1',
    role: 'MODEL',
    username: 'camila_live',
    isAgeVerified: true,
    country: 'CO',
  };

  const viewerSession: AuthSessionPayload = {
    userId: 'viewer-co-1',
    role: 'USER',
    username: 'carlos_viewer',
    isAgeVerified: true,
    country: 'CO',
  };

  describe('handleCheckEligibility', () => {
    it('debe rechazar con 401 si no hay sesión activa', () => {
      const controller = new PilotRolloutController();
      const res = controller.handleCheckEligibility(undefined);

      assert.equal(res.status, 401);
      assert.equal(res.body.success, false);
      if (!res.body.success) {
        assert.equal(res.body.error.code, 'UNAUTHORIZED');
      }
    });

    it('debe denegar con 403 si el usuario está fuera de Colombia (CO)', () => {
      const controller = new PilotRolloutController();
      const foreignSession: AuthSessionPayload = {
        userId: 'viewer-us-1',
        role: 'USER',
        username: 'john_doe',
        isAgeVerified: true,
        country: 'US',
      };

      const res = controller.handleCheckEligibility(foreignSession);
      assert.equal(res.status, 403);
      assert.equal(res.body.success, false);
      if (!res.body.success) {
        assert.equal(res.body.error.code, 'TERRITORIAL_RESTRICTION_ACTIVE');
      }
    });

    it('debe denegar con 403 si el usuario no ha verificado mayoría de edad', () => {
      const controller = new PilotRolloutController();
      const unverifiedSession: AuthSessionPayload = {
        userId: 'viewer-underage',
        role: 'USER',
        username: 'anonymous_user',
        isAgeVerified: false,
        country: 'CO',
      };

      const res = controller.handleCheckEligibility(unverifiedSession);
      assert.equal(res.status, 403);
      assert.equal(res.body.success, false);
      if (!res.body.success) {
        assert.equal(res.body.error.code, 'AGE_VERIFICATION_REQUIRED');
      }
    });

    it('debe denegar con 403 a modelos sin verificación KYC aprobada', () => {
      const controller = new PilotRolloutController();
      const res = controller.handleCheckEligibility(creatorSession, { kycVerified: false });

      assert.equal(res.status, 403);
      assert.equal(res.body.success, false);
      if (!res.body.success) {
        assert.equal(res.body.error.code, 'KYC_VERIFICATION_REQUIRED');
      }
    });

    it('debe retornar 200 y elegibilidad exitosa para creadora con KYC en Colombia', () => {
      const controller = new PilotRolloutController();
      const res = controller.handleCheckEligibility(creatorSession, { kycVerified: true });

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      if (res.body.success) {
        assert.equal(res.body.data.userId, 'creator-co-1');
        assert.equal(res.body.data.isEligible, true);
        assert.equal(res.body.data.cohort, 'ALPHA_CREATORS');
        assert.ok(res.body.data.assignedFeatures.includes('FEATURE_LIVE_STREAM'));
      }
    });

    it('debe retornar 200 y evaluar bandera específica para espectador', () => {
      const controller = new PilotRolloutController();
      const res = controller.handleCheckEligibility(viewerSession, {
        featureKey: 'FEATURE_LIVE_STREAM',
      });

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      if (res.body.success) {
        assert.equal(res.body.data.userId, 'viewer-co-1');
        assert.equal(res.body.data.isEligible, true);
      }
    });
  });

  describe('handleGetPilotSummary', () => {
    it('debe retornar 401 si no hay sesión y 403 si el rol no es ADMIN', () => {
      const controller = new PilotRolloutController();
      const unauth = controller.handleGetPilotSummary(undefined);
      assert.equal(unauth.status, 401);

      const forbidden = controller.handleGetPilotSummary(creatorSession);
      assert.equal(forbidden.status, 403);
      if (!forbidden.body.success) {
        assert.equal(forbidden.body.error.code, 'ACCESS_DENIED');
      }
    });

    it('debe retornar 200 con resumen y compuertas de salud para ADMIN', () => {
      const controller = new PilotRolloutController();
      const res = controller.handleGetPilotSummary(adminSession);

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      if (res.body.success) {
        assert.equal(res.body.data.currentStage, 'ALPHA_CREATORS');
        assert.equal(res.body.data.overallHealth, 'HEALTHY');
        assert.equal(res.body.data.gates.length, 4);
        assert.equal(res.body.data.autoRollbackTriggered, false);
      }
    });
  });

  describe('handleUpdateFeatureFlag', () => {
    it('debe rechazar con 403 a usuarios no administradores', () => {
      const controller = new PilotRolloutController();
      const flag: RolloutFeatureFlag = {
        key: 'FEATURE_TEST',
        name: 'Prueba',
        enabled: true,
        percentage: 50,
        allowedCohorts: ['ALPHA_CREATORS'],
        allowlistedUserIds: [],
        requiresKyc: false,
        requiresAgeVerification: true,
      };

      const res = controller.handleUpdateFeatureFlag(viewerSession, flag);
      assert.equal(res.status, 403);
    });

    it('debe rechazar con 400 configuraciones inválidas (porcentaje fuera de rango)', () => {
      const controller = new PilotRolloutController();
      const invalidFlag: RolloutFeatureFlag = {
        key: 'FEATURE_TEST',
        name: 'Prueba',
        enabled: true,
        percentage: 150, // Inválido > 100
        allowedCohorts: ['ALPHA_CREATORS'],
        allowlistedUserIds: [],
        requiresKyc: false,
        requiresAgeVerification: true,
      };

      const res = controller.handleUpdateFeatureFlag(adminSession, invalidFlag);
      assert.equal(res.status, 400);
      if (!res.body.success) {
        assert.equal(res.body.error.code, 'INVALID_FLAG_CONFIG');
      }
    });

    it('debe actualizar la bandera de funcionalidad para ADMIN', () => {
      const controller = new PilotRolloutController();
      const validFlag: RolloutFeatureFlag = {
        key: 'FEATURE_SANDBOX_CHECKOUT',
        name: 'Pasarela de Recarga en Sandbox',
        enabled: true,
        percentage: 80,
        allowedCohorts: ['BETA_TESTERS', 'GENERAL_PILOT'],
        allowlistedUserIds: [],
        requiresKyc: false,
        requiresAgeVerification: true,
      };

      const res = controller.handleUpdateFeatureFlag(adminSession, validFlag);
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);

      const flagInEngine = controller.getEngine().getFeatureFlag('FEATURE_SANDBOX_CHECKOUT');
      assert.equal(flagInEngine?.percentage, 80);
    });
  });

  describe('handleEvaluateHealth y auto-rollback', () => {
    it('debe detectar transgresión crítica y activar auto-rollback automáticamente', () => {
      const controller = new PilotRolloutController();
      const res = controller.handleEvaluateHealth(adminSession, {
        errorRatePercent: 3.5, // Crítico >= 2.0%
        streamDropPercent: 1.0,
        supportEscalationsCount: 5,
        avgLatencyMs: 250,
      });

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      if (res.body.success) {
        assert.equal(res.body.data.overallHealth, 'EMERGENCY_ROLLBACK');
        assert.equal(res.body.data.autoRollbackTriggered, true);
      }
    });

    it('debe permitir accionar y resetear reversión de emergencia manualmente por ADMIN', () => {
      const controller = new PilotRolloutController();
      const triggerRes = controller.handleTriggerRollback(adminSession, {
        reason: 'Alerta preventiva por sobrecarga de nodos WebRTC',
      });

      assert.equal(triggerRes.status, 200);
      assert.equal(triggerRes.body.success, true);
      if (triggerRes.body.success) {
        assert.equal(triggerRes.body.data.autoRollbackTriggered, true);
      }

      const resetRes = controller.handleResetRollback(adminSession);
      assert.equal(resetRes.status, 200);
      assert.equal(resetRes.body.success, true);
      if (resetRes.body.success) {
        assert.equal(resetRes.body.data.autoRollbackTriggered, false);
      }
    });
  });
});
