import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { UltimateValidationEngine, ultimateValidationEngine } from './ultimate-validation-engine.ts';

describe('Fase 31 — Ultimate Platform Validation 12.0 Engine', () => {
  it('1. Retorna resumen forense con las 31 fases registradas y operativas', () => {
    const engine = new UltimateValidationEngine();
    const audit = engine.runCompleteAudit();

    assert.equal(audit.totalPhasesAudited, 31, 'Debe auditar exactamente las 31 fases');
    assert.equal(audit.operationalPhases, 31, 'Todas las fases deben registrarse como operativas');
    assert.equal(audit.ledgerDiscrepancy, 0.0, 'La discrepancia contable debe ser cero');
    assert.ok(audit.productionReadinessScore >= 95.0, 'El puntaje debe ser superior a 95');
    assert.equal(audit.totalAutomatedTestsMonorepo, 800, 'Debe reflejar 800 tests automatizados');
  });

  it('2. Verifica que los endpoints catalogados incluyan streaming, auth, ledger y admin', () => {
    const engine = new UltimateValidationEngine();
    const audit = engine.runCompleteAudit();

    const phase1 = audit.phases.find(p => p.phase === 1);
    assert.ok(phase1?.verifiedEndpoints.includes('/api/v1/whip'));

    const phase3 = audit.phases.find(p => p.phase === 3);
    assert.ok(phase3?.verifiedEndpoints.includes('/api/v1/ledger/balance'));

    const phase30 = audit.phases.find(p => p.phase === 30);
    assert.ok(phase30?.verifiedEndpoints.includes('/api/v1/master-control/cockpit'));
  });

  it('3. Valida que cada fase cuente con suites de pruebas verificadas y firma de integridad', () => {
    const engine = new UltimateValidationEngine();
    const audit = engine.runCompleteAudit();

    for (const phase of audit.phases) {
      assert.ok(phase.testSuitesPassed > 0, `Fase ${phase.phase} debe tener tests verificados`);
      assert.match(phase.integritySignature, /^SHA256:/, `Fase ${phase.phase} debe poseer firma SHA256`);
    }
  });

  it('4. Evalúa las 19 áreas técnicas del scorecard con pesos sumando 1.0 (100%)', () => {
    const engine = new UltimateValidationEngine();
    const scorecard = engine.getScorecard();

    assert.equal(scorecard.totalAreas, 19, 'Debe evaluar exactamente 19 áreas técnicas');
    const totalWeight = scorecard.areas.reduce((acc, a) => acc + a.weight, 0);
    assert.ok(Math.abs(totalWeight - 1.0) < 0.001, 'La suma de pesos debe ser exactamente 1.0');
  });

  it('5. Confirma que el puntaje global alcance nivel de certificación técnica superior a 98', () => {
    const engine = new UltimateValidationEngine();
    const scorecard = engine.getScorecard();

    assert.ok(scorecard.overallScore >= 98.0, 'El puntaje global ponderado debe superar 98');
    assert.equal(scorecard.technicalReadiness, 'CERTIFIED');
  });

  it('6. Detecta y clasifica componentes reales vs adaptadores aislados en sandbox', () => {
    const engine = new UltimateValidationEngine();
    const simulations = engine.detectSimulations();

    assert.ok(simulations.length >= 7, 'Debe clasificar al menos 7 subsistemas principales');
    const realCore = simulations.filter(s => s.type === 'REAL_PRODUCTION');
    const sandboxed = simulations.filter(s => s.type === 'SANDBOX_ISOLATED');

    assert.ok(realCore.length >= 4, 'La mayoría de subsistemas deben ser producción real');
    assert.ok(sandboxed.length >= 2, 'Pasarelas y KYC deben figurar en modo sandbox');
  });

  it('7. Garantiza cumplimiento de Regla 7: Pasarelas de adultos en sandbox sin dinero real activo', () => {
    const engine = new UltimateValidationEngine();
    const simulations = engine.detectSimulations();

    const payments = simulations.find(s => s.subsystem.includes('Pasarelas'));
    assert.ok(payments, 'Debe existir clasificación de pasarelas');
    assert.equal(payments?.type, 'SANDBOX_ISOLATED');
    assert.equal(payments?.rule7Compliant, true);
    assert.match(payments?.reason || '', /Regla 7/);
  });

  it('8. Simula viaje de usuario E2E exitoso para el rol VIEWER (Espectador)', () => {
    const engine = new UltimateValidationEngine();
    const journey = engine.simulateE2EJourney('VIEWER');

    assert.equal(journey.role, 'VIEWER');
    assert.equal(journey.completed, true);
    assert.equal(journey.totalSteps, 5);
    assert.ok(journey.steps.some(s => s.name.includes('+18')));
    assert.ok(journey.steps.some(s => s.name.includes('tokens')));
    assert.ok(journey.steps.some(s => s.name.includes('propina')));
  });

  it('9. Simula viaje de usuario E2E exitoso para el rol MODEL (Modelo)', () => {
    const engine = new UltimateValidationEngine();
    const journey = engine.simulateE2EJourney('MODEL');

    assert.equal(journey.role, 'MODEL');
    assert.equal(journey.completed, true);
    assert.equal(journey.totalSteps, 5);
    assert.ok(journey.steps.some(s => s.name.includes('Identity Shield')));
    assert.ok(journey.steps.some(s => s.name.includes('WHIP')));
    assert.ok(journey.steps.some(s => s.name.includes('OBS WebSocket')));
  });

  it('10. Simula viaje de usuario E2E exitoso para el rol STUDIO (Estudio)', () => {
    const engine = new UltimateValidationEngine();
    const journey = engine.simulateE2EJourney('STUDIO');

    assert.equal(journey.role, 'STUDIO');
    assert.equal(journey.completed, true);
    assert.equal(journey.totalSteps, 4);
    assert.ok(journey.steps.some(s => s.name.includes('liquidación')));
    assert.ok(journey.steps.some(s => s.name.includes('DIAN')));
  });

  it('11. Simula viaje de usuario E2E exitoso para el rol ADMIN (Superadministrador)', () => {
    const engine = new UltimateValidationEngine();
    const journey = engine.simulateE2EJourney('ADMIN');

    assert.equal(journey.role, 'ADMIN');
    assert.equal(journey.completed, true);
    assert.equal(journey.totalSteps, 5);
    assert.ok(journey.steps.some(s => s.name.includes('Master Control')));
    assert.ok(journey.steps.some(s => s.name.includes('Circuit Breakers')));
    assert.ok(journey.steps.some(s => s.name.includes('invarianza contable')));
  });

  it('12. Verifica inventario de bloqueadores comerciales para lanzamiento en vivo', () => {
    const engine = new UltimateValidationEngine();
    const blockers = engine.checkReleaseBlockers();

    const commercial = blockers.filter(b => b.category === 'COMMERCIAL_ACQUIRING');
    assert.equal(commercial.length, 1);
    assert.equal(commercial[0].severity, 'BLOCKING');

    const kyc = blockers.filter(b => b.category === 'LEGAL_COMPLIANCE');
    assert.equal(kyc.length, 1);
    assert.equal(kyc[0].severity, 'BLOCKING');
  });

  it('13. Confirma que los hitos del núcleo técnico figuren como RESOLVED', () => {
    const engine = new UltimateValidationEngine();
    const blockers = engine.checkReleaseBlockers();

    const resolved = blockers.filter(b => b.severity === 'RESOLVED');
    assert.ok(resolved.length >= 2);
    assert.ok(resolved.some(r => r.title.includes('Invarianza Contable')));
  });

  it('14. Valida invarianza contable matemática: retorna válido con discrepancia 0.00', () => {
    const engine = new UltimateValidationEngine();
    const check = engine.verifyLedgerInvariance(45000, 3000, 2000, 50000);

    assert.equal(check.valid, true);
    assert.equal(check.discrepancy, 0);
  });

  it('15. Valida invarianza contable matemática: detecta y rechaza discrepancia contable', () => {
    const engine = new UltimateValidationEngine();
    const check = engine.verifyLedgerInvariance(45000, 3000, 2000, 50500);

    assert.equal(check.valid, false);
    assert.equal(check.discrepancy, 500);
  });
});
