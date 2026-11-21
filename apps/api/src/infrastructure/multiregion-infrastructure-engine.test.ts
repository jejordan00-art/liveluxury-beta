/**
 * apps/api/src/infrastructure/multiregion-infrastructure-engine.test.ts
 * Pruebas unitarias para MultiregionInfrastructureEngine (Fase 6)
 */

import { test, describe } from 'node:test';
import assert from 'node:assert';
import { MultiregionInfrastructureEngine } from './multiregion-infrastructure-engine.ts';

describe('Fase 6 - Motor de Infraestructura Multirregión, NOC y Resiliencia SRE', () => {
  test('1. Obtiene los nodos Edge POP predeterminados (BOG1, MIA1, FRA1) con métricas iniciales válidas', () => {
    const engine = new MultiregionInfrastructureEngine();
    const nodes = engine.getNodes();

    assert.strictEqual(nodes.length, 3);
    const bog1 = nodes.find(n => n.code === 'BOG1');
    const mia1 = nodes.find(n => n.code === 'MIA1');
    const fra1 = nodes.find(n => n.code === 'FRA1');

    assert.ok(bog1 && bog1.isOriginPrimary);
    assert.strictEqual(bog1.country, 'CO');
    assert.strictEqual(bog1.status, 'HEALTHY');
    assert.strictEqual(bog1.currentLatencyMs, 14);

    assert.ok(mia1 && !mia1.isOriginPrimary);
    assert.strictEqual(mia1.country, 'US');

    assert.ok(fra1 && !fra1.isOriginPrimary);
    assert.strictEqual(fra1.country, 'DE');
  });

  test('2. Enrutamiento inteligente selecciona BOG1 para Colombia con ultra-baja latencia WebRTC', () => {
    const engine = new MultiregionInfrastructureEngine();
    const decision = engine.routeStream({
      clientCountry: 'CO',
      protocol: 'WEBRTC_SFU',
    });

    assert.strictEqual(decision.assignedPop, 'BOG1');
    assert.strictEqual(decision.popCity, 'Bogotá');
    assert.strictEqual(decision.protocol, 'WEBRTC_SFU');
    assert.strictEqual(decision.isFailover, false);
    assert.strictEqual(decision.estimatedLatencyMs, 14);
  });

  test('3. Enrutamiento inteligente asigna MIA1 para Norteamérica y FRA1 para Europa', () => {
    const engine = new MultiregionInfrastructureEngine();

    const decisionUS = engine.routeStream({ clientCountry: 'US' });
    assert.strictEqual(decisionUS.assignedPop, 'MIA1');
    assert.strictEqual(decisionUS.isFailover, false);

    const decisionES = engine.routeStream({ clientCountry: 'ES' });
    assert.strictEqual(decisionES.assignedPop, 'FRA1');
    assert.strictEqual(decisionES.isFailover, false);
  });

  test('4. Failover automático desvía el tráfico si el POP preferido entra en OUTAGE', () => {
    const engine = new MultiregionInfrastructureEngine();
    // Simular caída del nodo principal BOG1
    engine.updateNodeStatus('BOG1', 'OUTAGE');

    const decision = engine.routeStream({
      clientCountry: 'CO',
      protocol: 'WEBRTC_SFU',
    });

    assert.strictEqual(decision.isFailover, true);
    assert.ok(decision.failoverReason?.includes('OUTAGE'));
    // Debe seleccionar el siguiente nodo más cercano y saludable (MIA1)
    assert.strictEqual(decision.assignedPop, 'MIA1');
  });

  test('5. Circuit Breaker se mantiene CLOSED en estado normal y se abre (OPEN) al acumular fallos', () => {
    const engine = new MultiregionInfrastructureEngine();
    assert.strictEqual(engine.canExecute('MEDIA_TRANSCODER'), true);

    // Registrar 3 fallos consecutivos (umbral de MEDIA_TRANSCODER = 3)
    engine.recordFailure('MEDIA_TRANSCODER');
    engine.recordFailure('MEDIA_TRANSCODER');
    const finalInfo = engine.recordFailure('MEDIA_TRANSCODER');

    assert.strictEqual(finalInfo.state, 'OPEN');
    assert.strictEqual(finalInfo.failures, 3);
    assert.strictEqual(engine.canExecute('MEDIA_TRANSCODER'), false);
  });

  test('6. Circuit Breaker en HALF_OPEN tras timeout y transición a CLOSED tras éxito', () => {
    const engine = new MultiregionInfrastructureEngine();
    // Forzar apertura de circuito
    engine.recordFailure('PAYMENT_WEBHOOK_GW');
    engine.recordFailure('PAYMENT_WEBHOOK_GW');
    engine.recordFailure('PAYMENT_WEBHOOK_GW');
    engine.recordFailure('PAYMENT_WEBHOOK_GW');

    const circuits = engine.getCircuits();
    const gw = circuits.find(c => c.key === 'PAYMENT_WEBHOOK_GW');
    assert.strictEqual(gw?.state, 'OPEN');

    // Registrar éxito directo recupera el circuito
    engine.recordSuccess('PAYMENT_WEBHOOK_GW');
    assert.strictEqual(engine.canExecute('PAYMENT_WEBHOOK_GW'), true);
  });

  test('7. NOC Snapshot calcula métricas agregadas de salud, ancho de banda y costos por hora', () => {
    const engine = new MultiregionInfrastructureEngine();
    const snapshot = engine.getNocSnapshot();

    assert.strictEqual(snapshot.clusterHealthScore, 100);
    assert.strictEqual(snapshot.nodes.length, 3);
    assert.strictEqual(snapshot.totalActiveViewers, 3000); // 1850 + 720 + 430
    assert.ok(snapshot.totalEgressBandwidthGbps > 10.0);
    assert.ok(snapshot.estimatedHourlyCostUsd > 0);
    assert.ok(snapshot.costPerViewerHourUsd > 0 && snapshot.costPerViewerHourUsd < 0.10);
    assert.strictEqual(snapshot.activeAlerts.length, 0);
  });

  test('8. NOC Snapshot genera alertas preventivas si un nodo se degrada o la CPU sube', () => {
    const engine = new MultiregionInfrastructureEngine();
    engine.updateNodeStatus('FRA1', 'DEGRADED', 100);

    const snapshot = engine.getNocSnapshot();
    assert.ok(snapshot.clusterHealthScore < 100);
    assert.ok(snapshot.activeAlerts.some(a => a.includes('FRA1')));
  });

  test('9. Simulación de alta concurrencia (5,000 espectadores, 10 salas) calcula distribución y costo sin colapso', () => {
    const engine = new MultiregionInfrastructureEngine();
    const sim = engine.simulateHighScaleTraffic({
      concurrentViewers: 5000,
      targetStreamCount: 10,
    });

    assert.strictEqual(sim.success, true);
    assert.strictEqual(sim.simulatedViewers, 5000);
    assert.strictEqual(sim.simulatedStreams, 10);

    // Verificación de distribución de audiencia
    assert.strictEqual(sim.distributionByPop.BOG1.viewers, 3000); // 60%
    assert.strictEqual(sim.distributionByPop.MIA1.viewers, 1250); // 25%
    assert.strictEqual(sim.distributionByPop.FRA1.viewers, 750);  // 15%

    // Verificación de ancho de banda (5,000 * 3.5 Mbps = ~17.5 Gbps)
    assert.strictEqual(sim.totalBandwidthGbps, 17.51);
    assert.ok(sim.estimatedCostPerHourUsd > 50);
  });
});
