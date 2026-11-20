/**
 * apps/web/src/features/pilot-rollout/pilot-rollout-client.test.ts
 * Pruebas unitarias para el cliente frontend de piloto controlado y compuertas de salud - Fase 24.C
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PilotRolloutController } from '../../../../api/src/pilot-rollout/pilot-rollout-controller.ts';
import { PilotRolloutClient } from './pilot-rollout-client.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';
import type { UserPilotEligibility } from '../../../../api/src/pilot-rollout/types.ts';

describe('PilotRolloutClient (Fase 24.C)', () => {
  const adminSession: AuthSessionPayload = {
    userId: 'admin-1',
    role: 'ADMIN',
    username: 'ops_admin',
    isAgeVerified: true,
    country: 'CO',
  };

  const creatorSession: AuthSessionPayload = {
    userId: 'creator-1',
    role: 'MODEL',
    username: 'valentina_live',
    isAgeVerified: true,
    country: 'CO',
  };

  it('checkEligibility debe notificar a los oyentes y retornar datos de elegibilidad', async () => {
    const controller = new PilotRolloutController();
    const client = new PilotRolloutClient({ controller, session: creatorSession });

    let notifiedEligibility: UserPilotEligibility | null = null;
    client.onEligibilityChanged((data) => {
      notifiedEligibility = data;
    });

    const eligibility = await client.checkEligibility({ kycVerified: true });
    assert.ok(eligibility);
    assert.equal(eligibility.userId, 'creator-1');
    assert.equal(eligibility.isEligible, true);
    assert.equal(eligibility.cohort, 'ALPHA_CREATORS');
    assert.ok(notifiedEligibility);
    assert.equal((notifiedEligibility as UserPilotEligibility).userId, 'creator-1');
  });

  it('checkEligibility debe emitir error si no hay sesión o incumple requisitos', async () => {
    const controller = new PilotRolloutController();
    const client = new PilotRolloutClient({ controller, session: undefined });

    let capturedError = '';
    client.onError((err) => {
      capturedError = err;
    });

    const eligibility = await client.checkEligibility();
    assert.equal(eligibility, null);
    assert.ok(capturedError.includes('Se requiere sesión activa'));
  });

  it('fetchPilotSummary debe retornar métricas del piloto para ADMIN y bloquear a no-ADMIN', async () => {
    const controller = new PilotRolloutController();
    const creatorClient = new PilotRolloutClient({ controller, session: creatorSession });

    let creatorError = '';
    creatorClient.onError((err) => {
      creatorError = err;
    });

    const forbiddenSummary = await creatorClient.fetchPilotSummary();
    assert.equal(forbiddenSummary, null);
    assert.ok(creatorError.includes('Solo administradores autorizados'));

    const adminClient = new PilotRolloutClient({ controller, session: adminSession });
    const adminSummary = await adminClient.fetchPilotSummary();
    assert.ok(adminSummary);
    assert.equal(adminSummary.currentStage, 'ALPHA_CREATORS');
    assert.equal(adminSummary.overallHealth, 'HEALTHY');
  });

  it('updateFeatureFlag debe modificar configuración de bandera en el backend para ADMIN', async () => {
    const controller = new PilotRolloutController();
    const client = new PilotRolloutClient({ controller, session: adminSession });

    const updated = await client.updateFeatureFlag({
      key: 'FEATURE_SANDBOX_CHECKOUT',
      name: 'Pasarela de Recarga en Sandbox',
      enabled: true,
      percentage: 95,
      allowedCohorts: ['BETA_TESTERS', 'GENERAL_PILOT'],
      allowlistedUserIds: [],
      requiresKyc: false,
      requiresAgeVerification: true,
    });

    assert.ok(updated);
    assert.equal(updated.percentage, 95);
  });

  it('evaluateHealth y triggerRollback deben activar oyente onRollback', async () => {
    const controller = new PilotRolloutController();
    const client = new PilotRolloutClient({ controller, session: adminSession });

    let rollbackReasonReceived = '';
    client.onRollback((reason) => {
      rollbackReasonReceived = reason;
    });

    // Evaluación con error crítico que dispara auto-rollback
    const degradedSummary = await client.evaluateHealth({
      errorRatePercent: 4.0,
      streamDropPercent: 12.0,
      supportEscalationsCount: 10,
      avgLatencyMs: 300,
    });

    assert.ok(degradedSummary);
    assert.equal(degradedSummary.overallHealth, 'EMERGENCY_ROLLBACK');
    assert.equal(degradedSummary.autoRollbackTriggered, true);
    assert.ok(rollbackReasonReceived.length > 0);

    // Resetear rollback
    const resetSummary = await client.resetRollback();
    assert.ok(resetSummary);
    assert.equal(resetSummary.autoRollbackTriggered, false);
  });

  it('renderEarlyAccessBannerHtml debe cumplir con accesibilidad WCAG 2.2 AA', () => {
    const controller = new PilotRolloutController();
    const client = new PilotRolloutClient({ controller, session: creatorSession });

    const bannerHtml = client.renderEarlyAccessBannerHtml({
      userId: 'creator-1',
      isEligible: true,
      cohort: 'ALPHA_CREATORS',
      reason: 'Elegible',
      assignedFeatures: ['FEATURE_LIVE_STREAM', 'FEATURE_PRIVATE_SHOWS'],
    });

    assert.ok(bannerHtml.includes('role="region"'));
    assert.ok(bannerHtml.includes('aria-label="Estado de acceso anticipado al piloto"'));
    assert.ok(bannerHtml.includes('role="status"'));
    assert.ok(bannerHtml.includes('aria-live="polite"'));
    assert.ok(bannerHtml.includes('role="list"'));
    assert.ok(bannerHtml.includes('role="listitem"'));
    assert.ok(bannerHtml.includes('Creadora Pionera (Alpha)'));
    assert.ok(bannerHtml.includes('Colombia (CO)'));
  });

  it('renderInvitationModalHtml debe estructurar diálogo accesible WCAG 2.2 AA', () => {
    const controller = new PilotRolloutController();
    const client = new PilotRolloutClient({ controller, session: creatorSession });

    const modalHtml = client.renderInvitationModalHtml('ALPHA_CREATORS');

    assert.ok(modalHtml.includes('role="dialog"'));
    assert.ok(modalHtml.includes('aria-modal="true"'));
    assert.ok(modalHtml.includes('aria-labelledby="pilot-invite-title"'));
    assert.ok(modalHtml.includes('aria-describedby="pilot-invite-desc"'));
    assert.ok(modalHtml.includes('role="list"'));
    assert.ok(modalHtml.includes('role="listitem"'));
    assert.ok(modalHtml.includes('créditos TEST simulados'));
  });

  it('renderHealthGatesDashboardHtml debe incluir alertas de emergencia y compuertas semánticas', () => {
    const controller = new PilotRolloutController();
    const client = new PilotRolloutClient({ controller, session: adminSession });

    // Estado normal
    const normalSummary = controller.getEngine().evaluateHealthGates({
      errorRatePercent: 0.1,
      streamDropPercent: 1.0,
      supportEscalationsCount: 2,
      avgLatencyMs: 200,
    });

    const normalHtml = client.renderHealthGatesDashboardHtml(normalSummary);
    assert.ok(normalHtml.includes('role="region"'));
    assert.ok(normalHtml.includes('role="list"'));
    assert.ok(normalHtml.includes('role="listitem"'));
    assert.ok(!normalHtml.includes('pilot-emergency-alert'));

    // Estado con reversión de emergencia
    controller.getEngine().triggerEmergencyRollback('Falla en compuerta crítica');
    const emergencySummary = controller.getEngine().evaluateHealthGates({
      errorRatePercent: 0.1,
      streamDropPercent: 1.0,
      supportEscalationsCount: 2,
      avgLatencyMs: 200,
    });

    const emergencyHtml = client.renderHealthGatesDashboardHtml(emergencySummary);
    assert.ok(emergencyHtml.includes('role="alert"'));
    assert.ok(emergencyHtml.includes('aria-live="assertive"'));
    assert.ok(emergencyHtml.includes('¡REVERSIÓN DE EMERGENCIA ACTIVA!'));
    assert.ok(emergencyHtml.includes('btn-reset-rollback'));
  });
});
