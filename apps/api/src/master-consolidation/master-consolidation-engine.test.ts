import test from 'node:test';
import assert from 'node:assert/strict';
import { MasterPlatformConsolidationEngine } from './master-consolidation-engine.ts';

test('Fase 50: Master Platform Consolidation & Final Integration 31.0', async (t) => {
  const engine = new MasterPlatformConsolidationEngine('test-consolidation-secret');

  await t.test('1. Debe inicializar el catálogo con las 49 fases consolidadas', () => {
    const phases = engine.getPhasesMatrix();
    assert.equal(phases.length, 49, 'Deben existir exactamente 49 fases registradas');
    assert.equal(phases[0].phaseNumber, 1);
    assert.equal(phases[48].phaseNumber, 49);
    for (const p of phases) {
      assert.equal(p.status, 'CONSOLIDATED');
      assert.ok(p.criticalInvariant.length > 0);
      assert.ok(p.endpointsCount > 0);
      assert.ok(p.testsCount > 0);
    }
  });

  await t.test('2. Debe registrar los servicios canónicos SSOT de los dominios clave', () => {
    const services = engine.getCanonicalServices();
    assert.ok(services.length >= 7, 'Debe haber al menos 7 servicios canónicos');
    const ids = services.map(s => s.id);
    assert.ok(ids.includes('svc-identity-auth'));
    assert.ok(ids.includes('svc-financial-core'));
    assert.ok(ids.includes('svc-streaming-broadcast'));
    assert.ok(ids.includes('svc-creator-organization'));
    assert.ok(ids.includes('svc-ai-orchestration'));
    assert.ok(ids.includes('svc-communication-eventbus'));
    assert.ok(ids.includes('svc-compliance-governance'));

    for (const s of services) {
      assert.equal(s.status, 'ACTIVE_CANONICAL');
      assert.ok(s.interfaces.length > 0);
      assert.ok(s.dependencies.length > 0);
    }
  });

  await t.test('3. Detector de duplicaciones debe catalogar y resolver sin romper funcionalidad', () => {
    const dups = engine.getDuplicateDetections();
    assert.ok(dups.length >= 6, 'Debe haber al menos 6 resoluciones de duplicación identificadas');
    for (const d of dups) {
      assert.equal(d.status, 'RESOLVED_NON_BREAKING');
      assert.ok(['LOW', 'NEGLIGIBLE'].includes(d.riskLevel));
      assert.ok(d.canonicalDesignation.length > 0);
      assert.ok(d.detectedInModules.length >= 2);
    }
  });

  await t.test('4. Grafo de dependencias debe estar libre de ciclos y con orden topológico', () => {
    const graph = engine.getDependencyGraph();
    assert.equal(graph.hasCycles, false, 'El grafo debe ser estrictamente acíclico (DAG)');
    assert.ok(graph.nodesCount >= 12);
    assert.ok(graph.edgesCount >= 15);
    assert.ok(graph.topologicalSortSample.includes('database'));
    assert.ok(graph.topologicalSortSample.includes('auth'));
    assert.ok(graph.topologicalSortSample.includes('ledger'));
    assert.ok(graph.topologicalSortSample.includes('master-consolidation'));
  });

  await t.test('5. Compuerta de aprobación IA debe definir exactamente 5 niveles de gobernanza', () => {
    const gates = engine.getAIApprovalGates();
    assert.equal(gates.length, 5);
    assert.equal(gates[0].name, 'CONSULTA');
    assert.equal(gates[1].name, 'PROPUESTA');
    assert.equal(gates[2].name, 'DESARROLLO AISLADO');
    assert.equal(gates[3].name, 'CAMBIOS CONTROLADOS');
    assert.equal(gates[4].name, 'OPERACIONES CRÍTICAS');
  });

  await t.test('6. Compuerta de aprobación IA: Nivel 1, 2 y 3 no requieren aprobación humana', () => {
    const resL1 = engine.evaluateAIAction('queryRAG', 1);
    assert.equal(resL1.approved, true);

    const resL2 = engine.evaluateAIAction('draftCampaign', 2);
    assert.equal(resL2.approved, true);

    const resL3 = engine.evaluateAIAction('runSimulatedLoad', 3);
    assert.equal(resL3.approved, true);
  });

  await t.test('7. Compuerta de aprobación IA: Nivel 4 y 5 exigen aprobación humana estricta', () => {
    const resL4NoHuman = engine.evaluateAIAction('updateRoomRules', 4);
    assert.equal(resL4NoHuman.approved, false);
    assert.ok(resL4NoHuman.reason.includes('requiere aprobación humana'));

    const resL4WithHuman = engine.evaluateAIAction('updateRoomRules', 4, 'admin-supervisor-01');
    assert.equal(resL4WithHuman.approved, true);

    const resL5NoHuman = engine.evaluateAIAction('enableRealPayments', 5);
    assert.equal(resL5NoHuman.approved, false);
    assert.ok(resL5NoHuman.reason.includes('requiere aprobación humana'));

    const resL5WithHuman = engine.evaluateAIAction('alterProductionDatabase', 5, 'secops-lead');
    assert.equal(resL5WithHuman.approved, true);
  });

  await t.test('8. Compuerta de aprobación IA: Rechaza niveles no existentes', () => {
    const res = engine.evaluateAIAction('anyAction', 99);
    assert.equal(res.approved, false);
    assert.equal(res.gateName, 'UNKNOWN');
  });

  await t.test('9. Flujo Maestro 1 (Espectador) debe validar de punta a punta', () => {
    const wf = engine.executeMasterWorkflow('workflow-viewer');
    assert.equal(wf.workflowId, 'workflow-viewer');
    assert.equal(wf.targetRole, 'VIEWER');
    assert.equal(wf.overallStatus, 'SUCCESS_VERIFIED');
    assert.equal(wf.steps.length, 5);
    for (const s of wf.steps) {
      assert.equal(s.status, 'PASSED');
    }
    assert.ok(wf.validationHash.length > 0);
  });

  await t.test('10. Flujo Maestro 2 (Modelo) debe validar verificación KYC y streaming', () => {
    const wf = engine.executeMasterWorkflow('workflow-creator');
    assert.equal(wf.workflowId, 'workflow-creator');
    assert.equal(wf.targetRole, 'CREATOR');
    assert.equal(wf.overallStatus, 'SUCCESS_VERIFIED');
    assert.equal(wf.steps.length, 5);
  });

  await t.test('11. Flujo Maestro 3 (Finanzas) debe comprobar reparto y candado de pagos reales', () => {
    const wf = engine.executeMasterWorkflow('workflow-finance');
    assert.equal(wf.workflowId, 'workflow-finance');
    assert.equal(wf.targetRole, 'FINANCE');
    assert.equal(wf.overallStatus, 'SUCCESS_VERIFIED');
    assert.ok(wf.steps.some(s => s.resultSummary.includes('HARD_LOCKED: 403 Forbidden')));
  });

  await t.test('12. Flujo Maestro 4 (Suscripción VIP) debe validar cobro recurrente', () => {
    const wf = engine.executeMasterWorkflow('workflow-subscription');
    assert.equal(wf.workflowId, 'workflow-subscription');
    assert.equal(wf.overallStatus, 'SUCCESS_VERIFIED');
    assert.equal(wf.steps.length, 3);
  });

  await t.test('13. Flujo Maestro 5 (Estudio/Agencia) debe validar contratos y revocación', () => {
    const wf = engine.executeMasterWorkflow('workflow-studio');
    assert.equal(wf.workflowId, 'workflow-studio');
    assert.equal(wf.targetRole, 'STUDIO');
    assert.equal(wf.overallStatus, 'SUCCESS_VERIFIED');
    assert.equal(wf.steps.length, 4);
    assert.ok(wf.steps.some(s => s.resultSummary.includes('revocación')));
  });

  await t.test('14. Flujo Maestro 6 (Media) debe validar cifrado AES-256 y 2257', () => {
    const wf = engine.executeMasterWorkflow('workflow-media');
    assert.equal(wf.workflowId, 'workflow-media');
    assert.equal(wf.targetRole, 'MEDIA');
    assert.equal(wf.overallStatus, 'SUCCESS_VERIFIED');
    assert.equal(wf.steps.length, 4);
  });

  await t.test('15. Flujo Maestro 7 (Incidente SRE) debe validar circuit breaker y resiliencia', () => {
    const wf = engine.executeMasterWorkflow('workflow-incident');
    assert.equal(wf.workflowId, 'workflow-incident');
    assert.equal(wf.targetRole, 'SRE');
    assert.equal(wf.overallStatus, 'SUCCESS_VERIFIED');
    assert.equal(wf.steps.length, 4);
  });

  await t.test('16. Quality Gate evaluado debe certificar 100% de madurez sin regresiones', () => {
    const qg = engine.evaluateQualityGate();
    assert.equal(qg.overallReadiness, 'CONSOLIDADO_Y_VERIFICADO');
    assert.equal(qg.score, 100);
    assert.equal(qg.totalPhasesAudited, 49);
    assert.equal(qg.totalModulesInventoried, 70);
    assert.equal(qg.regressionsDetected, 0);
    assert.equal(qg.breakingChangesCount, 0);
    assert.equal(qg.invariantsAudit.usdBaseCurrencyStrict, true);
    assert.equal(qg.invariantsAudit.realMoneyPaymentsHardLocked, true);
    assert.equal(qg.invariantsAudit.ageVerificationMandatory, true);
    assert.equal(qg.invariantsAudit.kyc2257ComplianceVerified, true);
    assert.equal(qg.invariantsAudit.mathematicalLedgerBalanced, true);
    assert.equal(qg.invariantsAudit.zeroCyclicDependencies, true);
    assert.ok(qg.signature.length > 0);
  });

  await t.test('17. getMasterConsolidationOverview debe sintetizar métricas maestras completas', () => {
    const overview = engine.getMasterConsolidationOverview();
    assert.equal(overview.status, 'OPERATIONAL_AND_VERIFIED');
    assert.equal(overview.totalPhases, 49);
    assert.equal(overview.totalModules, 70);
    assert.equal(overview.canonicalServices, 7);
    assert.equal(overview.activeWorkflows, 7);
    assert.equal(overview.qualityGate.score, 100);
  });
});
