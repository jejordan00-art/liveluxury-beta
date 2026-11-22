import test from 'node:test';
import assert from 'node:assert/strict';
import { AICodebaseIntelligenceEngine } from './codebase-intel-engine.ts';

test('Fase 51: AI Codebase Intelligence & Autonomous Maintenance 32.0', async (t) => {
  const engine = new AICodebaseIntelligenceEngine('test-codebase-intel-secret');

  await t.test('1. Debe inicializar el motor con métricas saludables y 0% de deriva', () => {
    const overview = engine.getCodebaseOverview();
    assert.equal(overview.status, 'HEALTHY_AND_MONITORED');
    assert.equal(overview.healthScore, 100);
    assert.equal(overview.architectureDriftScore, 0);
    assert.ok(overview.totalIndexedFiles >= 150);
    assert.ok(overview.totalSymbols >= 8);
    assert.equal(overview.vulnerabilitiesDetected, 0);
    assert.equal(overview.flakyTestsDetected, 0);
  });

  await t.test('2. Debe consultar el Grafo de Conocimiento del Monorepo con relaciones reales', () => {
    const graph = engine.getKnowledgeGraph();
    assert.ok(graph.totalNodes >= 8);
    assert.ok(graph.totalEdges >= 10);
    const ids = graph.nodes.map(n => n.id);
    assert.ok(ids.includes('sym-auth-engine'));
    assert.ok(ids.includes('sym-ledger-engine'));
    assert.ok(ids.includes('sym-streaming-engine'));
    assert.ok(ids.includes('sym-production-ops-engine'));

    const ledgerNode = graph.nodes.find(n => n.id === 'sym-ledger-engine');
    assert.ok(ledgerNode);
    assert.equal(ledgerNode?.criticality, 'CRITICAL_FINANCIAL');
    assert.ok(ledgerNode?.exportedSymbols.includes('executeTransaction'));
  });

  await t.test('3. Buscador semántico: localiza validación de edad y 2257', () => {
    const results = engine.searchCodeSemantic('¿Dónde se valida la edad de un modelo y 2257?');
    assert.ok(results.length >= 1);
    const match = results.find(r => r.filePath.includes('compliance-engine.ts'));
    assert.ok(match);
    assert.ok(match?.explanation.includes('18+'));
    assert.equal(match?.status, 'OPERATIONAL');
  });

  await t.test('4. Buscador semántico: localiza orquestador de streaming y WebRTC', () => {
    const results = engine.searchCodeSemantic('¿Qué servicio controla el inicio de transmisión WebRTC y OBS?');
    assert.ok(results.length >= 1);
    const match = results.find(r => r.filePath.includes('streaming-engine.ts'));
    assert.ok(match);
    assert.ok(match?.functionName.includes('startStreamSession'));
  });

  await t.test('5. Buscador semántico: localiza cálculo de comisiones y libro mayor (Ledger)', () => {
    const results = engine.searchCodeSemantic('¿Dónde se calculan las comisiones y saldo de creadoras?');
    assert.ok(results.length >= 1);
    const match = results.find(r => r.filePath.includes('ledger-engine.ts'));
    assert.ok(match);
    assert.ok(match?.explanation.includes('80%'));
  });

  await t.test('6. Buscador semántico: localiza contratos y revocación de agencias', () => {
    const results = engine.searchCodeSemantic('¿Qué módulo gestiona los contratos y desvinculación de agencias?');
    assert.ok(results.length >= 1);
    const match = results.find(r => r.filePath.includes('agency-talent-engine.ts'));
    assert.ok(match);
    assert.ok(match?.explanation.includes('voluntaria'));
  });

  await t.test('7. Buscador semántico: localiza archivos privados y bóveda PPV', () => {
    const results = engine.searchCodeSemantic('¿Dónde se almacenan los archivos privados y bóveda PPV?');
    assert.ok(results.length >= 1);
    const match = results.find(r => r.filePath.includes('media-vault-engine.ts'));
    assert.ok(match);
    assert.ok(match?.explanation.includes('AES-256'));
  });

  await t.test('8. Debe listar inventario de dependencias auditadas (SBOM) sin CVEs activos', () => {
    const deps = engine.getDependenciesInventory();
    assert.ok(deps.length >= 5);
    for (const d of deps) {
      assert.equal(d.vulnerabilityStatus, 'SECURE');
      assert.ok(d.license.length > 0);
      assert.ok(d.installedVersion.length > 0);
    }
  });

  await t.test('9. Debe catalogar 5 niveles estrictos de permisos de agentes autónomos', () => {
    const tiers = engine.getAgentPermissionTiers();
    assert.equal(tiers.length, 5);
    assert.equal(tiers[0].name, 'OBSERVATION');
    assert.equal(tiers[1].name, 'PROPOSAL');
    assert.equal(tiers[2].name, 'ISOLATED_DEV');
    assert.equal(tiers[3].name, 'TEST_RUNNER');
    assert.equal(tiers[4].name, 'SENSITIVE_ACTIONS');
    assert.equal(tiers[4].humanSignOffMandatory, true);
  });

  await t.test('10. Sandbox de agentes: autoriza capacidades dentro del tier y bloquea excesos', () => {
    const resObs = engine.evaluateAgentCapability('readSourceCode', 1);
    assert.equal(resObs.authorized, true);

    const resOverflow = engine.evaluateAgentCapability('createMaintenanceBranch', 1);
    assert.equal(resOverflow.authorized, false);
    assert.ok(resOverflow.message.includes('excede'));
  });

  await t.test('11. Sandbox de agentes: acciones sensibles requieren aprobación humana obligatoria', () => {
    const resNoHuman = engine.evaluateAgentCapability('modifyFinancialLedger', 5);
    assert.equal(resNoHuman.authorized, false);
    assert.ok(resNoHuman.message.includes('aprobación humana'));

    const resWithHuman = engine.evaluateAgentCapability('modifyFinancialLedger', 5, 'secops-admin');
    assert.equal(resWithHuman.authorized, true);
    assert.ok(resWithHuman.message.includes('autorizada'));
  });

  await t.test('12. Debe ejecutar ciclo de mantenimiento autónomo generando rama y Pull Request', () => {
    const pr = engine.runMaintenanceCycle('BUG-INTEL-001');
    assert.ok(pr.prNumber >= 101);
    assert.ok(pr.branchName.startsWith('fix/ai-maintenance-'));
    assert.ok(pr.diffSummary.includes('--- a/'));
    assert.equal(pr.regressionTestsRun, 18);
    assert.equal(pr.regressionTestsPassed, 18);
    assert.equal(pr.securityApprovalStatus, 'PENDING_HUMAN_REVIEW');
    assert.ok(pr.rollbackProcedure.includes('git checkout master'));
  });

  await t.test('13. Debe permitir revisión y firma humana (HITL) sobre Pull Request', () => {
    const prs = engine.getPullRequests();
    assert.ok(prs.length > 0);
    const pr = prs[0];
    const signOff = engine.signOffPullRequest(pr.prNumber, 'principal-architect');
    assert.equal(signOff.approved, true);
    assert.equal(signOff.status, 'APPROVED_HITL');
    assert.equal(signOff.reviewer, 'principal-architect');
  });

  await t.test('14. Debe rechazar firma de Pull Request inexistente', () => {
    assert.throws(() => {
      engine.signOffPullRequest(9999, 'admin');
    }, /no encontrado/);
  });
});
