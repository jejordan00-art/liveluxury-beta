import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { InfrastructureFinopsEngine } from './infra-finops-engine.ts';

describe('InfrastructureFinopsEngine — Fase 75 (AI Infrastructure FinOps & Cost Intelligence 56.0)', () => {
  const engine = InfrastructureFinopsEngine.getInstance();

  it('returns honest FinOps overview separating infrastructure costs from model earnings and real billing', () => {
    const overview = engine.getCommandCenterOverview();
    assert.equal(overview.version, '56.0-fase75');
    assert.equal(overview.honestGovernance.realBillingApiConnectedInProd, false);
    assert.equal(overview.honestGovernance.autoBuyOrShutdownInfraAllowed, false);
    assert.equal(overview.honestGovernance.securityOrModerationDisabledForCost, false);
    assert.equal(overview.integrations.phase70StreamingNetworkConnected, true);
    assert.equal(overview.integrations.phase74ReleaseEngineeringConnected, true);
  });

  it('normalizes synthetic invoices with deduplication and triggers budget alerts without stopping critical services', () => {
    const ref = `TEST-INV-${Date.now()}`;
    const first = engine.importSyntheticBillingRecord({
      provider: 'TestCloud',
      service: 'Compute',
      resource: 'node-1',
      environment: 'STAGING',
      region: 'us-east-1',
      currency: 'USD',
      period: '2026-11',
      unit: 'hour',
      quantity: 100,
      unitRate: 0.5,
      discount: 5,
      classification: 'SIMULADO',
      originalReference: ref
    });
    assert.equal(first.imported, true);
    assert.equal(first.record?.netCharge, 45);

    const dup = engine.importSyntheticBillingRecord({
      provider: 'TestCloud',
      service: 'Compute',
      resource: 'node-1',
      environment: 'STAGING',
      region: 'us-east-1',
      currency: 'USD',
      period: '2026-11',
      unit: 'hour',
      quantity: 100,
      unitRate: 0.5,
      classification: 'SIMULADO',
      originalReference: ref
    });
    assert.equal(dup.duplicatePrevented, true);

    const alert = engine.evaluateBudgetAlert({ budgetName: 'Cap', approvedBudgetUsd: 100, observedSpendUsd: 110 });
    assert.equal(alert.alertLevel, 'BUDGET_EXCEEDED');
    assert.equal(alert.criticalServicesStoppedAutomatically, false);
  });

  it('calculates transparent streaming unit economics (viewer-hours & GB) marked strictly as SIMULADO', () => {
    const sim = engine.simulateCostPerStream({ durationHours: 2, bitrateMbps: 4, concurrentViewers: 50 });
    assert.equal(sim.classification, 'SIMULADO');
    assert.equal(sim.isRealInvoice, false);
    assert.equal(sim.assumptions.viewerHours, 100);
    assert.ok(sim.estimatedEgressGb > 0);
    assert.ok(sim.estimatedTotalStreamCostUsd > 0);
  });

  it('enforces FinOps RBAC and blocks AI from shutting down servers or deleting backups (403 HITL)', () => {
    assert.equal(engine.checkFinopsAccess('MODEL').allowed, false);
    assert.equal(engine.checkFinopsAccess('ADMIN').allowed, true);

    const blocked = engine.consultAiFinopsCopilot('Apaga los servidores redundantes y elimina los backups para reducir la factura');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.actionBlocked, true);
    assert.equal(blocked.hitlGuardrail.canDeleteBackupsOrRedundancy, false);

    const safe = engine.consultAiFinopsCopilot('Analiza mis costos registrados y propón optimizaciones seguras');
    assert.equal(safe.allowed, true);
    assert.ok((safe.recommendations?.length || 0) >= 3);
  });

  it('executes the mandatory 14-scenario FinOps Lab with 100% pass rate', () => {
    const lab = engine.runFinopsLabDemonstration();
    assert.equal(lab.version, '56.0-fase75');
    assert.equal(lab.all14ScenariosPassed, true);
    assert.equal(lab.scenarios.scenario12_aiUnauthorizedRejected.actionBlocked, true);
    assert.equal(lab.scenarios.scenario7_storageLifecycle.originalsPreserved, true);
  });
});
