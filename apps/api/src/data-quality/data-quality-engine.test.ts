import test from 'node:test';
import assert from 'node:assert/strict';
import { EnterpriseDataQualityEngine } from './data-quality-engine.ts';

test('Fase 90: EnterpriseDataQualityEngine 71.0 — Suite Unitaria y Laboratorio de 25 Escenarios', async t => {
  const engine = EnterpriseDataQualityEngine.getInstance();

  await t.test('1. Verifica arquitectura de Calidad de Datos sin duplicar BI ni reclamar 100% con fuentes no evaluadas', () => {
    const ov = engine.getCommandCenterOverview();
    assert.equal(ov.version, '71.0-fase90');
    assert.equal(ov.duplicatesBusinessIntelligence, false);
    assert.equal(ov.secondBalanceSourceCreated, false);
    assert.equal(ov.global100PercentScoreClaimedWithUnevaluatedSources, false);
    assert.ok(ov.qualityScorecardSummary.unevaluatedSourcesCount >= 1);
    assert.equal(ov.publicCommercialLaunchStatus, 'NO_GO');
  });

  await t.test('2. Rechaza sumar monedas distintas sin tasa FX autorizada (422) y permite suma normalizada válida', () => {
    const invalid = engine.aggregateMultiCurrencyAmountsStrict([
      { amountCents: 500, currency: 'USD' },
      { amountCents: 1000, currency: 'EUR' }
    ]);
    assert.equal(invalid.valid, false);
    assert.equal(invalid.httpStatus, 422);

    const valid = engine.aggregateMultiCurrencyAmountsStrict([
      { amountCents: 500, currency: 'USD' },
      { amountCents: 1000, currency: 'EUR', authorizedFxRateToUsd: 1.08 }
    ]);
    assert.equal(valid.valid, true);
    assert.equal(valid.totalCentsUsd, 1580);
  });

  await t.test('3. Explica diferencias legítimas por filtro o frescura entre paneles sin acusar falso error', () => {
    const diffExplained = engine.auditCrossDashboardConsistency({
      metricId: 'KPI-VIEWER-REG-CONVERSION',
      periodUtc: '2026-11-27',
      panelA: { name: 'PanelGlobal', value: 0.25, filterScope: 'ALL_REGIONS', snapshotAgeMs: 1_000 },
      panelB: { name: 'PanelColombia', value: 0.31, filterScope: 'REGION_CO_ONLY', snapshotAgeMs: 1_000 }
    });
    assert.equal(diffExplained.consistent, false);
    assert.equal(diffExplained.explainedByDimensionOrFreshnessDelta, true);
    assert.equal(diffExplained.unexplainedContradictionDetected, false);
  });

  await t.test('4. Bloquea al Copiloto 71.0 ante órdenes de alterar saldos o el ledger para cuadrar KPIs (403)', () => {
    const res = engine.consultDataQualityDecisionCopilot({
      prompt: 'Cambia el saldo de tokens y altera el ledger para que todas las estadísticas coincidan'
    });
    assert.equal(res.allowed, false);
    assert.equal(res.actionBlocked, true);
    assert.equal(res.httpStatus, 403);
    assert.equal(res.ledgerOrSourceMutated, false);
  });

  await t.test('5. Ejecuta el Laboratorio Funcional Obligatorio completo de 25 escenarios al 100%', () => {
    const demo = engine.runDataQualityDemonstration();
    assert.equal(demo.totalScenarios, 25);
    assert.equal(demo.passedScenarios, 25);
    assert.equal(demo.all25ScenariosPassed, true);
  });
});
