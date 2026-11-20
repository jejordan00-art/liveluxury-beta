/**
 * apps/api/src/pilot-rollout/pilot-rollout-engine.test.ts
 * Pruebas unitarias para el motor de orquestación de piloto controlado y compuertas de salud - Fase 24.A
 */

import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { PilotRolloutEngine } from './pilot-rollout-engine.ts';

describe('Fase 24.A - Motor de Orquestación de Piloto Controlado y Compuertas de Salud', () => {
  let engine: PilotRolloutEngine;

  beforeEach(() => {
    engine = new PilotRolloutEngine();
    engine.clearAll();
  });

  it('evaluateUserEligibility bloquea usuarios fuera de Colombia o sin mayoría de edad', () => {
    // 1. Usuario fuera de Colombia (ES)
    const resForeign = engine.evaluateUserEligibility('usr_es', true, false, 'VIEWER', 'ES');
    assert.equal(resForeign.isEligible, false);
    assert.ok(resForeign.reason.includes('TERRITORIAL_RESTRICTION_ACTIVE'));

    // 2. Usuario sin verificación de mayoría de edad en Colombia
    const resUnderage = engine.evaluateUserEligibility('usr_underage', false, false, 'VIEWER', 'CO');
    assert.equal(resUnderage.isEligible, false);
    assert.ok(resUnderage.reason.includes('AGE_VERIFICATION_REQUIRED'));

    // 3. Creadora sin KYC verificado
    const resModelNoKyc = engine.evaluateUserEligibility('usr_model_nokyc', true, false, 'MODEL', 'CO');
    assert.equal(resModelNoKyc.isEligible, false);
    assert.ok(resModelNoKyc.reason.includes('KYC_VERIFICATION_REQUIRED'));
  });

  it('evaluateUserEligibility asigna cohortes y funcionalidades para creadoras y espectadores válidos en Colombia', () => {
    // 1. Creadora con KYC verificado en Colombia
    const resModel = engine.evaluateUserEligibility('usr_model_approved', true, true, 'MODEL', 'CO');
    assert.equal(resModel.isEligible, true);
    assert.equal(resModel.cohort, 'ALPHA_CREATORS');
    assert.ok(resModel.assignedFeatures.includes('FEATURE_LIVE_STREAM'));
    assert.ok(resModel.assignedFeatures.includes('FEATURE_PRIVATE_SHOWS'));

    // 2. Espectador adulto verificado en Colombia
    const resViewer = engine.evaluateUserEligibility('usr_viewer_col', true, false, 'VIEWER', 'CO');
    assert.equal(resViewer.isEligible, true);
    assert.ok(resViewer.assignedFeatures.length > 0);

    // 3. Verificación de funcionalidad específica asignada
    const checkStream = engine.evaluateUserEligibility(
      'usr_model_approved',
      true,
      true,
      'MODEL',
      'CO',
      'FEATURE_LIVE_STREAM'
    );
    assert.equal(checkStream.isEligible, true);

    // 4. Lista blanca explícita
    const customFlag = engine.getFeatureFlag('FEATURE_SANDBOX_CHECKOUT')!;
    customFlag.allowlistedUserIds = ['usr_special_tester'];
    engine.setFeatureFlag(customFlag);

    const checkAllowlist = engine.evaluateUserEligibility(
      'usr_special_tester',
      true,
      false,
      'VIEWER',
      'CO',
      'FEATURE_SANDBOX_CHECKOUT'
    );
    assert.equal(checkAllowlist.isEligible, true);
  });

  it('evaluateHealthGates evalúa estados HEALTHY, DEGRADED y activa auto-rollback ante transgresiones críticas', () => {
    // 1. Estado óptimo (HEALTHY)
    const summaryHealthy = engine.evaluateHealthGates({
      errorRatePercent: 0.2,
      streamDropPercent: 1.5,
      supportEscalationsCount: 3,
      avgLatencyMs: 250,
    });
    assert.equal(summaryHealthy.overallHealth, 'HEALTHY');
    assert.equal(summaryHealthy.autoRollbackTriggered, false);
    assert.equal(summaryHealthy.gates.length, 4);
    assert.ok(summaryHealthy.gates.every((g) => g.status === 'HEALTHY'));

    // 2. Estado con advertencias menores (DEGRADED)
    const summaryDegraded = engine.evaluateHealthGates({
      errorRatePercent: 1.2, // Advertencia (>= 1.0%)
      streamDropPercent: 2.0,
      supportEscalationsCount: 18, // Advertencia (>= 15)
      avgLatencyMs: 420,
    });
    assert.equal(summaryDegraded.overallHealth, 'DEGRADED');
    assert.equal(summaryDegraded.autoRollbackTriggered, false);

    // 3. Transgresión de compuerta crítica (tasa de errores >= 2.0% activa auto-rollback)
    const summaryCritical = engine.evaluateHealthGates({
      errorRatePercent: 2.8, // Transgresión crítica
      streamDropPercent: 3.0,
      supportEscalationsCount: 5,
      avgLatencyMs: 300,
    });
    assert.equal(summaryCritical.overallHealth, 'EMERGENCY_ROLLBACK');
    assert.equal(summaryCritical.autoRollbackTriggered, true);
    assert.ok(engine.isAutoRollbackActive());

    // 4. Restablecimiento manual de rollback
    engine.resetRollback();
    assert.equal(engine.isAutoRollbackActive(), false);
  });
});
