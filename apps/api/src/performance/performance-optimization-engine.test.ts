/**
 * @file apps/api/src/performance/performance-optimization-engine.test.ts
 * @description Pruebas unitarias para AI Platform Performance & Scalability Optimization 21.0 (Fase 40)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { PerformanceOptimizationEngine } from './performance-optimization-engine.ts';

describe('Fase 40: AI Platform Performance & Scalability Optimization 21.0', () => {
  const engine = new PerformanceOptimizationEngine();

  it('1. Debe inicializar el motor con métricas de línea base y optimizadas', () => {
    const metrics = engine.getAllMetrics();
    assert.ok(metrics.length >= 6);

    const apiMetric = metrics.find(m => m.id === 'metric_api_overview');
    assert.ok(apiMetric);
    assert.strictEqual(apiMetric.baselineValue, 18.5);
    assert.strictEqual(apiMetric.optimizedValue, 2.1);
    assert.ok(apiMetric.improvementPercent > 80);
    assert.strictEqual(apiMetric.status, 'APLICADA Y VERIFICADA');
  });

  it('2. Debe calcular correctamente el porcentaje de mejora según el tipo de métrica', () => {
    // Reducción de latencia: menor es mejor
    const m1 = engine.recordMetric({
      id: 'metric_test_latency',
      module: 'Test Module',
      category: 'API',
      name: 'Latencia Test',
      baselineValue: 100,
      optimizedValue: 20,
      unit: 'ms',
      status: 'APLICADA Y VERIFICADA',
      lastMeasuredAt: new Date().toISOString()
    });
    assert.strictEqual(m1.improvementPercent, 80);

    // Aumento de Throughput: mayor es mejor
    const m2 = engine.recordMetric({
      id: 'metric_test_throughput',
      module: 'Test Module',
      category: 'API',
      name: 'Throughput Test',
      baselineValue: 500,
      optimizedValue: 1500,
      unit: 'ops/seg',
      status: 'APLICADA Y VERIFICADA',
      lastMeasuredAt: new Date().toISOString()
    });
    assert.strictEqual(m2.improvementPercent, 200);
  });

  it('3. Perfilador de API: debe registrar muestras y calcular percentiles p50, p95 y p99', () => {
    const endpoint = 'GET /api/v1/test-route';
    for (let i = 1; i <= 100; i++) {
      engine.recordApiLatency(endpoint, i);
    }

    const profiles = engine.getApiLatencyProfiles();
    const target = profiles.find(p => p.endpoint === '/api/v1/test-route');
    assert.ok(target);
    assert.strictEqual(target.samplesCount, 100);
    assert.ok(target.p50Ms >= 48 && target.p50Ms <= 52);
    assert.ok(target.p95Ms >= 94 && target.p95Ms <= 96);
    assert.ok(target.p99Ms >= 98 && target.p99Ms <= 100);
  });

  it('4. Perfilador de API: debe clasificar adecuadamente el estado de degradación o salud', () => {
    const epSlow = 'POST /api/v1/slow-route';
    for (let i = 1; i <= 20; i++) {
      engine.recordApiLatency(epSlow, 120); // > 100ms
    }

    const profiles = engine.getApiLatencyProfiles();
    const slowProfile = profiles.find(p => p.endpoint === '/api/v1/slow-route');
    assert.ok(slowProfile);
    assert.strictEqual(slowProfile.status, 'CRITICAL');
  });

  it('5. Analizador SQL: debe evaluar consultas, detectar N+1 y sugerir índices', () => {
    const analysis = engine.analyzeSqlQuery(
      'sql_tags_fetch',
      'SELECT * FROM tags WHERE creator_id IN (1, 2, 3)',
      85.4,
      12.2
    );

    assert.strictEqual(analysis.queryId, 'sql_tags_fetch');
    assert.strictEqual(analysis.nPlusOneDetected, true);
    assert.ok(analysis.improvementPercent > 80);
    assert.ok(analysis.indexRecommended);

    const allAnalyses = engine.getSqlAnalyses();
    assert.ok(allAnalyses.length >= 2);
  });

  it('6. Caché Inteligente: debe almacenar valores con TTL y retornar aciertos', () => {
    engine.setCache('catalog:colombia:active', { count: 48 }, 10);
    const cached = engine.getCache<{ count: number }>('catalog:colombia:active');

    assert.ok(cached);
    assert.strictEqual(cached.count, 48);
  });

  it('7. Caché Inteligente: debe expirar claves vencidas y registrar fallo (miss)', (t) => {
    // Almacenar con TTL de -1 segundo (inmediatamente expirada)
    engine.setCache('temp_expired_key', 'val', -1);
    const res = engine.getCache('temp_expired_key');

    assert.strictEqual(res, null);
  });

  it('8. Métricas de Caché: debe calcular el hit ratio con precisión', () => {
    const metrics = engine.getCacheMetrics();
    assert.ok(metrics.hits >= 1);
    assert.ok(metrics.hitRatioPercent >= 0 && metrics.hitRatioPercent <= 100);
  });

  it('9. Invalidación de Caché: debe purgar entradas por patrón sin afectar otras claves', () => {
    engine.setCache('user:101:profile', { name: 'Carlos' }, 60);
    engine.setCache('user:101:session', { token: 'abc' }, 60);
    engine.setCache('user:202:profile', { name: 'Diana' }, 60);

    const purged = engine.invalidateCache('user:101');
    assert.strictEqual(purged, 2);

    assert.strictEqual(engine.getCache('user:101:profile'), null);
    assert.ok(engine.getCache('user:202:profile'));
  });

  it('10. Telemetría WebRTC: debe registrar métricas de transmisión de sala', () => {
    const record = engine.recordStreamingTelemetry('room_diana', {
      rttMs: 88,
      jitterMs: 6,
      packetLossPercent: 0.2,
      bitrateKbps: 4500,
      fps: 60,
      resolution: '1080p',
      sfuCpuPercent: 18.2,
      turnUsagePercent: 5.1,
      bufferHealth: 'EXCELLENT'
    });

    assert.strictEqual(record.roomId, 'room_diana');
    assert.strictEqual(record.rttMs, 88);

    const list = engine.getStreamingTelemetry('room_diana');
    assert.strictEqual(list.length, 1);
  });

  it('11. Overview de Streaming: debe calcular promedios de RTT y Jitter globales', () => {
    const overview = engine.getStreamingOverview();
    assert.ok(overview.averageRttMs < 150);
    assert.ok(overview.averageJitterMs < 15);
    assert.ok(overview.averagePacketLossPercent < 1.0);
    assert.strictEqual(overview.status, 'OPTIMAL');
  });

  it('12. Laboratorio de Carga: debe ejecutar simulación de 500 usuarios concurrentes sin fallos', () => {
    const result = engine.runControlledLoadTest('Escenario 500 Usuarios Concurrentes', 500, 300);

    assert.strictEqual(result.concurrentUsers, 500);
    assert.strictEqual(result.totalRequests, 300);
    assert.strictEqual(result.failedRequests, 0);
    assert.strictEqual(result.status, 'PASSED');
    assert.ok(result.throughputRps > 0);
    assert.strictEqual(result.memoryLeakDetected, false);
  });

  it('13. Historial de Carga: debe registrar y persistir los resultados de las pruebas', () => {
    const history = engine.getLoadTestHistory();
    assert.ok(history.length >= 1);
    assert.strictEqual(history[history.length - 1].status, 'PASSED');
  });

  it('14. Diagnósticos IA y Presupuestos: debe retornar diagnósticos accionables y verificar presupuestos', () => {
    const diagnostics = engine.getAiDiagnostics();
    assert.ok(diagnostics.length >= 2);
    assert.ok(diagnostics[0].suggestedChange);
    assert.ok(diagnostics[0].verifiedOutcome);

    const budgets = engine.getPerformanceBudgets();
    assert.ok(budgets.length >= 4);
    assert.strictEqual(budgets.every(b => b.isCompliant), true);
  });

  it('15. Validación de Invariantes de Seguridad: la optimización jamás debe degradar seguridad ni ledger', () => {
    const invariants = engine.validateSecurityInvariants();
    assert.strictEqual(invariants.ageGateProtected, true);
    assert.strictEqual(invariants.ledgerBalanceExact, true);
    assert.strictEqual(invariants.cacheIsolationEnforced, true);
    assert.strictEqual(invariants.allPassed, true);
  });
});
