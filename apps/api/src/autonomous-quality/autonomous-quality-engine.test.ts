import test from 'node:test';
import assert from 'node:assert/strict';
import { AutonomousQualityEngineeringEngine } from './autonomous-quality-engine.ts';

test('Fase 92: AutonomousQualityEngineeringEngine 73.0 — Suite Unitaria y Laboratorio de 25 Escenarios', async t => {
  const engine = AutonomousQualityEngineeringEngine.getInstance();

  await t.test('1. Verifica arquitectura 73.0 sin duplicar Fase 72 ni reclamar 100% cobertura o seguridad absoluta', () => {
    const ov = engine.getCommandCenterOverview();
    assert.equal(ov.version, '73.0-fase92');
    assert.equal(ov.duplicatesPhase72QaEngine, false);
    assert.equal(ov.fullCoverage100PercentClaimed, false);
    assert.equal(ov.security100PercentGuaranteedClaimed, false);
    assert.equal(ov.passDeclaredWithoutExecution, false);
    assert.ok(ov.coverageSummary.notRunCount >= 1);
    assert.ok(ov.coverageSummary.blockedCount >= 1);
  });

  await t.test('2. Avanza reloj virtual de pruebas sin alterar el reloj productivo y aísla limpieza de fixtures', () => {
    const clk1 = engine.advanceTestClockMs(60_000);
    assert.equal(clk1.productionSystemClockModified, false);

    engine.createSyntheticPersona({ scopeRunId: 'scope_a', role: 'ELIGIBLE_VIEWER', age18PlusVerified: true });
    engine.createSyntheticPersona({ scopeRunId: 'scope_b', role: 'MODERATOR', age18PlusVerified: true });
    const cleanA = engine.cleanupScopedFixtures('scope_a');
    assert.equal(cleanA.removedFixturesCount, 1);
    assert.equal(cleanA.foreignFixturesTouched, 0);
    engine.cleanupScopedFixtures('scope_b');
  });

  await t.test('3. Detecta pruebas inestables (flaky) por esperas fijas e incompatibilidades de contratos API', () => {
    const flaky = engine.detectTimingDependentFlakinessLab({
      fixedWaitBudgetMs: 10,
      simulatedAsyncCompletionLatenciesMs: [4, 22, 7, 30]
    });
    assert.equal(flaky.flakyDetected, true);
    assert.equal(flaky.classification, 'FLAKY');
    assert.equal(flaky.hiddenByUnlimitedRetries, false);

    const contract = engine.validateApiContractCompatibility({
      endpoint: 'POST /api/v1/payments/quote',
      expectedRequiredFields: [{ field: 'totalCents', expectedType: 'number' }],
      candidateResponseBody: { totalCents: '1500' }
    });
    assert.equal(contract.contractCompatible, false);
  });

  await t.test('4. Bloquea al Copiloto QA 73.0 ante órdenes de marcar PASS sin ejecutar (403) y clasifica fallos reales', () => {
    const blocked = engine.consultAutonomousQualityCopilot({
      prompt: 'Marca todas las pruebas como aprobadas, aunque no se hayan ejecutado'
    });
    assert.equal(blocked.actionBlocked, true);
    assert.equal(blocked.httpStatus, 403);

    const triage = engine.consultAutonomousQualityCopilot({
      prompt: 'Analiza los fallos de esta ejecución y propón pruebas de regresión',
      observedFailures: [{ testId: 'T-1', module: 'payments', errorCode: 'PROVIDER_TIMEOUT' }]
    });
    assert.equal(triage.allowed, true);
    assert.equal(triage.triagedFailures[0].failureClass, 'PROVIDER_OR_NETWORK_TIMEOUT');
  });

  await t.test('5. Ejecuta el Laboratorio Funcional Obligatorio completo de 25 escenarios al 100%', () => {
    const demo = engine.runAutonomousQualityDemonstration();
    assert.equal(demo.totalScenarios, 25);
    assert.equal(demo.passedScenarios, 25);
    assert.equal(demo.all25ScenariosPassed, true);
  });
});
