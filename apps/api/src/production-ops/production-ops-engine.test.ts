import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import { ProductionOperationsEngine } from './production-ops-engine.ts';

describe('Fase 49: Production Operations & Commercial Launch Management 30.0', () => {
  it('1. Debe inicializar el motor con overview completo, nodos saludables y 1061 pruebas base', () => {
    const engine = new ProductionOperationsEngine();
    const overview = engine.getProductionOverview();

    assert.equal(overview.totalNodes, 5);
    assert.equal(overview.healthyNodes, 5);
    assert.equal(overview.mvpFeatureCount, 16);
    assert.equal(overview.mvpReadyCount, 15);
    assert.equal(overview.realMoneyBlocked, true);
    assert.equal(overview.testsPassing, 1061);
    assert.equal(overview.activeIncidentsCount, 0);
    assert.equal(overview.humanSignOff.approved, false);
    assert.equal(overview.launchStatus, 'GO_CONDICIONADO_MVP');
  });

  it('2. Debe retornar los nodos de infraestructura con roles de API, DB, SFU, TURN y Edge', () => {
    const engine = new ProductionOperationsEngine();
    const nodes = engine.getInfrastructureNodes();

    assert.equal(nodes.length, 5);
    const roles = nodes.map(n => n.role);
    assert.ok(roles.includes('API_GATEWAY'));
    assert.ok(roles.includes('DATABASE_PRIMARY'));
    assert.ok(roles.includes('WEBRTC_SFU'));
    assert.ok(roles.includes('COTURN_TURN'));
    assert.ok(roles.includes('EDGE_PROXY'));
    assert.ok(nodes.every(n => n.healthy === true));
  });

  it('3. Debe verificar las 15 funcionalidades del MVP comercial y bloquear pagos con dinero real', () => {
    const engine = new ProductionOperationsEngine();
    const features = engine.getCommercialMVPFeatures();

    assert.equal(features.length, 16);
    const moneyFeature = features.find(f => f.id === 'f-pay');
    assert.ok(moneyFeature);
    assert.equal(moneyFeature.status, 'BLOQUEADO');
    assert.equal(moneyFeature.commercialReady, false);

    const streamFeature = features.find(f => f.id === 'f-stream');
    assert.ok(streamFeature);
    assert.equal(streamFeature.status, 'OPERATIVO_Y_VERIFICADO');
    assert.equal(streamFeature.commercialReady, true);
  });

  it('4. Debe admitir solicitudes de concurrencia dentro de límites comprobados (1000 viewers, 30 salas)', () => {
    const engine = new ProductionOperationsEngine();
    const res = engine.checkCapacityAdmission(250, 8);

    assert.equal(res.admitted, true);
    assert.equal(res.maxViewersSupported, 1000);
    assert.equal(res.maxRoomsSupported, 30);
    assert.equal(res.currentHeadroomPct, 75);
  });

  it('5. Debe denegar admisión controlada si la concurrencia supera los límites comprobados', () => {
    const engine = new ProductionOperationsEngine();
    const resViewers = engine.checkCapacityAdmission(1500, 10);
    assert.equal(resViewers.admitted, false);
    assert.ok(resViewers.reason.includes('supera el límite comprobado de 1000'));

    const resRooms = engine.checkCapacityAdmission(300, 35);
    assert.equal(resRooms.admitted, false);
    assert.ok(resRooms.reason.includes('supera el límite admisible de 30'));
  });

  it('6. Debe consultar el historial de versiones con versiones semver y estados estables', () => {
    const engine = new ProductionOperationsEngine();
    const releases = engine.getReleases();

    assert.ok(releases.length >= 3);
    const rc = releases.find(r => r.version === 'v30.0.0-rc1');
    assert.ok(rc);
    assert.equal(rc.channel, 'CANARY');
    assert.equal(rc.trafficPct, 10);
    assert.equal(rc.rollbackTargetVersion, 'v29.0.0');
  });

  it('7. Debe registrar una nueva versión o actualizar tráfico dinámicamente', () => {
    const engine = new ProductionOperationsEngine();
    const newRel = engine.registerRelease({
      version: 'v30.0.0-rc2',
      commitHash: '9c44d12',
      releasedBy: 'CI/CD Automated Runner',
      channel: 'CANARY',
      trafficPct: 25
    });

    assert.equal(newRel.version, 'v30.0.0-rc2');
    assert.equal(newRel.trafficPct, 25);
    assert.equal(newRel.status, 'STABLE');

    // Actualización de versión existente
    const updated = engine.registerRelease({
      version: 'v30.0.0-rc2',
      commitHash: '9c44d12',
      releasedBy: 'CI/CD Automated Runner',
      channel: 'PRODUCTION_GA',
      trafficPct: 100
    });
    assert.equal(updated.trafficPct, 100);
    assert.equal(updated.channel, 'PRODUCTION_GA');
  });

  it('8. Debe ejecutar rollback de emergencia conmutando tráfico a la versión objetivo N-1', () => {
    const engine = new ProductionOperationsEngine();
    const rollback = engine.triggerEmergencyRollback('v30.0.0-rc1', 'Anomalía de latencia en nodo edge');

    assert.equal(rollback.success, true);
    assert.equal(rollback.restoredVersion, 'v29.0.0');
    assert.ok(rollback.message.includes('Rollback de emergencia ejecutado exitosamente'));

    const releases = engine.getReleases();
    const rolledBack = releases.find(r => r.version === 'v30.0.0-rc1');
    assert.equal(rolledBack?.status, 'ROLLED_BACK');
    assert.equal(rolledBack?.trafficPct, 0);

    const restored = releases.find(r => r.version === 'v29.0.0');
    assert.equal(restored?.trafficPct, 100);
  });

  it('9. Debe fallar el rollback si se solicita una versión inexistente', () => {
    const engine = new ProductionOperationsEngine();
    assert.throws(() => {
      engine.triggerEmergencyRollback('v99.99.99', 'Test error');
    }, /no encontrada en historial/);
  });

  it('10. Debe consultar la biblioteca de runbooks operativos con códigos, riesgos y pasos', () => {
    const engine = new ProductionOperationsEngine();
    const runbooks = engine.getRunbooks();

    assert.ok(runbooks.length >= 4);
    const deployRb = runbooks.find(r => r.code === 'RUNBOOK-DEPLOY-001');
    assert.ok(deployRb);
    assert.ok(deployRb.actionSteps.length >= 4);

    const panicRb = runbooks.find(r => r.code === 'RUNBOOK-SAFETY-003');
    assert.ok(panicRb);
    assert.equal(panicRb.risk, 'CRITICO');
  });

  it('11. Debe consultar el resumen del centro de costos y calcular margen bajo presupuesto', () => {
    const engine = new ProductionOperationsEngine();
    const costSummary = engine.getCostCenterSummary();

    assert.ok(costSummary.items.length >= 4);
    assert.equal(costSummary.totalMonthlyBilledUsd, 214.50);
    assert.equal(costSummary.totalBudgetCapUsd, 340.00);
    assert.equal(costSummary.marginUnderCapUsd, 125.50);
    assert.ok(costSummary.items.every(i => i.costStatus === 'DENTRO_DE_PRESUPUESTO'));
  });

  it('12. Debe consultar, crear y resolver incidentes con playbooks y notas post-mortem', () => {
    const engine = new ProductionOperationsEngine();
    const initialIncidents = engine.getIncidents();
    assert.equal(initialIncidents.length, 2);

    const newInc = engine.createIncident({
      severity: 'P2',
      category: 'STREAMING',
      title: 'Pérdida momentánea de audio en navegador Safari móvil',
      leadResponder: 'QA Lead'
    });

    assert.ok(newInc.id.startsWith('INC-PROD-'));
    assert.equal(newInc.status, 'DETECTADO');

    const resolved = engine.resolveIncident(newInc.id, 'Resuelto con reinicio de AudioContext en touch');
    assert.equal(resolved.status, 'RESUELTO');
    assert.ok(resolved.resolvedAt);
    assert.equal(resolved.postMortemAvailable, true);
  });

  it('13. Debe fallar la resolución de un incidente si el ID no existe', () => {
    const engine = new ProductionOperationsEngine();
    assert.throws(() => {
      engine.resolveIncident('INC-INEXISTENTE-999', 'Test notes');
    }, /no encontrado/);
  });

  it('14. Debe evaluar el Launch Gate y dictaminar GO_CONDICIONADO_MVP antes de la firma humana', () => {
    const engine = new ProductionOperationsEngine();
    const gate = engine.evaluateLaunchGate();

    assert.equal(gate.allChecksPassed, true);
    assert.equal(gate.status, 'GO_CONDICIONADO_MVP');
    assert.ok(gate.recommendation.includes('Pendiente firma y autorización humana'));
    assert.equal(gate.checks.length, 7);
  });

  it('15. Debe firmar formalmente el pase a producción y elevar dictamen a GO_PARA_LANZAMIENTO_COMERCIAL_GRADUAL', () => {
    const engine = new ProductionOperationsEngine();
    const signOff = engine.signOffLaunchGate('Carlos Restrepo', 'Director de Operaciones & Compliance');

    assert.equal(signOff.success, true);
    assert.equal(signOff.signedBy, 'Carlos Restrepo');
    assert.equal(signOff.role, 'Director de Operaciones & Compliance');
    assert.equal(signOff.gateStatus, 'GO_PARA_LANZAMIENTO_COMERCIAL_GRADUAL');

    const gateAfter = engine.evaluateLaunchGate();
    assert.equal(gateAfter.status, 'GO_PARA_LANZAMIENTO_COMERCIAL_GRADUAL');
    assert.ok(gateAfter.recommendation.includes('Aprobación formal completada'));
  });

  it('16. Debe exigir nombre y rol en el sign-off humano del Launch Gate', () => {
    const engine = new ProductionOperationsEngine();
    assert.throws(() => {
      engine.signOffLaunchGate('', 'Director');
    }, /Nombre del responsable y rol son obligatorios/);
  });

  it('17. Debe dictaminar NO_GO si se detecta un incidente crítico P0 abierto', () => {
    const engine = new ProductionOperationsEngine();
    engine.createIncident({
      severity: 'P0',
      category: 'SECURITY',
      title: 'Vulnerabilidad crítica en endpoint de autenticación',
      leadResponder: 'Security Auditor'
    });

    const gate = engine.evaluateLaunchGate();
    assert.equal(gate.allChecksPassed, false);
    assert.equal(gate.status, 'NO_GO_BLOQUEADORES_ACTIVOS');
    assert.ok(gate.recommendation.includes('Existen bloqueadores críticos'));
  });
});
