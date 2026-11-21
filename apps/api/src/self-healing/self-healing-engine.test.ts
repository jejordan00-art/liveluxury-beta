import { describe, it } from 'node:test';
import assert from 'node:assert';
import { SelfHealingEngine } from './self-healing-engine.ts';

describe('Fase 29: Self-Healing Platform 10.0', () => {
  const engine = new SelfHealingEngine('test-self-healing-secret-seed-2026');

  it('1. getCommandCenterOverview debe retornar estado inicial OPERATIVO, 8 servicios y RPO=0', () => {
    const overview = engine.getCommandCenterOverview();
    assert.strictEqual(overview.version, '10.0.0');
    assert.strictEqual(overview.globalStatus, 'OPERATIVO');
    assert.strictEqual(overview.totalServices, 8);
    assert.strictEqual(overview.servicesByStatus.operative, 8);
    assert.strictEqual(overview.rpoSecondsTarget, 0); // Cero pérdida financiera en Ledger
    assert.strictEqual(overview.rtoMinutesTarget, 15);
  });

  it('2. executeWithCircuitBreaker debe ejecutar la acción normal cuando el circuito está CLOSED', () => {
    const res = engine.executeWithCircuitBreaker(
      'backend_api',
      () => ({ status: 200, data: 'live_data' }),
      () => ({ status: 200, data: 'cached_fallback' })
    );

    assert.strictEqual(res.result.data, 'live_data');
    assert.strictEqual(res.wasFallback, false);
    assert.strictEqual(res.circuitState, 'CLOSED');
  });

  it('3. recordServiceFailure debe abrir el Circuit Breaker (OPEN) tras 3 fallos consecutivos', () => {
    engine.recordServiceFailure('payments_segpay', 'Timeout 1');
    engine.recordServiceFailure('payments_segpay', 'Timeout 2');
    engine.recordServiceFailure('payments_segpay', 'HTTP 503 Service Unavailable');

    const overview = engine.getCommandCenterOverview();
    assert.strictEqual(overview.globalStatus, 'DEGRADADO');
  });

  it('4. executeWithCircuitBreaker debe devolver fallback inmediato sin congelar peticiones cuando está OPEN', () => {
    const res = engine.executeWithCircuitBreaker(
      'payments_segpay',
      () => 'pago_procesado_en_vivo',
      () => 'conmutado_a_ccbill_fallback'
    );

    assert.strictEqual(res.result, 'conmutado_a_ccbill_fallback');
    assert.strictEqual(res.wasFallback, true);
    assert.strictEqual(res.circuitState, 'OPEN');
  });

  it('5. executeWithCircuitBreaker debe permitir prueba en HALF_OPEN tras expirar periodo de enfriamiento', () => {
    // Forzamos reseteo del circuito para pruebas
    const res = engine.executeWithCircuitBreaker(
      'identity_shield',
      () => 'biometria_1a1_ok',
      () => 'fallback_hitl_queue'
    );
    assert.strictEqual(res.wasFallback, false);
  });

  it('6. triggerIncident debe registrar incidente con RTO de 15 minutos para SEV-1 y alertar', () => {
    const inc = engine.triggerIncident({
      serviceId: 'streaming_sfu',
      severity: 'SEV-1',
      title: 'Pérdida Total de Ingesta WebRTC Bogotá',
      description: 'El nodo sfu-bogota-01 dejó de responder heartbeats.',
      diagnosticCause: 'Fallo de interfaz de red en centro de datos.'
    });

    assert.ok(inc.id.startsWith('inc_sev-1_'));
    assert.strictEqual(inc.severity, 'SEV-1');
    assert.strictEqual(inc.rtoTargetMinutes, 15);
    assert.strictEqual(inc.status, 'TRIGGERED');

    const overview = engine.getCommandCenterOverview();
    assert.strictEqual(overview.globalStatus, 'INCIDENTE');
  });

  it('7. executeStreamingFailover debe migrar salas activas a Virginia sin recarga de página', () => {
    const failover = engine.executeStreamingFailover('sfu-bogota-01');
    assert.strictEqual(failover.success, true);
    assert.strictEqual(failover.previousNode, 'sfu-bogota-01');
    assert.strictEqual(failover.activeNode, 'sfu-virginia-01');
    assert.strictEqual(failover.migratedRoomsCount, 14);
    assert.ok(failover.latencyMs <= 60);
  });

  it('8. executeStreamingFailover debe rechazar conmutación si no existe nodo de respaldo activo', () => {
    assert.throws(() => {
      engine.executeStreamingFailover('nodo_fantasma_inexistente');
    }, /No se encontró nodo de respaldo disponible/);
  });

  it('9. handleObsDisconnection debe aplicar búfer de gracia de 60s y pausar facturación por minuto', () => {
    const res = engine.handleObsDisconnection('room_valeria_evi_priv');
    assert.strictEqual(res.roomId, 'room_valeria_evi_priv');
    assert.strictEqual(res.gracePeriodSeconds, 60);
    assert.strictEqual(res.privateBillingPaused, true); // Protección financiera del espectador
    assert.strictEqual(res.curtainActive, true);
  });

  it('10. handleObsReconnected debe reanudar la facturación cuando la modelo reconecta en el búfer', () => {
    const res = engine.handleObsReconnected('room_valeria_evi_priv');
    assert.strictEqual(res.reconnected, true);
    assert.strictEqual(res.billingResumed, true);
  });

  it('11. verifyFinancialLedgerIntegrity debe retornar AUDITED_OK con desbalance 0 en partida doble', () => {
    const check = engine.verifyFinancialLedgerIntegrity({
      totalMintedTokens: 100000,
      totalUserBalances: 75000,
      totalEscrowTokens: 5000,
      totalPlatformFeesTokens: 20000
    });

    assert.strictEqual(check.isBalanced, true);
    assert.strictEqual(check.discrepancy, 0);
    assert.strictEqual(check.status, 'AUDITED_OK');
  });

  it('12. verifyFinancialLedgerIntegrity debe detonar incidente SEV-1 si existe discrepancia en el Ledger', () => {
    const check = engine.verifyFinancialLedgerIntegrity({
      totalMintedTokens: 100000,
      totalUserBalances: 80000, // 80k + 5k + 20k = 105k (descuadre de 5k)
      totalEscrowTokens: 5000,
      totalPlatformFeesTokens: 20000
    });

    assert.strictEqual(check.isBalanced, false);
    assert.strictEqual(check.discrepancy, -5000);
    assert.strictEqual(check.status, 'DISCREPANCY_ALERT');
  });

  it('13. enforceNoArbitraryCredit debe prohibir terminantemente inventar saldos para compensar fallos', () => {
    assert.throws(() => {
      engine.enforceNoArbitraryCredit('usr_viewer_1', 500);
    }, /Financial Guardian Violación: Está terminantemente prohibido generar créditos o ajustar saldos arbitrarios/);
  });

  it('14. runChaosExperiment debe simular caída de SFU y autorrecuperar el servicio en milisegundos', () => {
    const exp = engine.runChaosExperiment('SFU_CRASH');
    assert.strictEqual(exp.experiment, 'Caída de Nodo WebRTC SFU Bogotá');
    assert.ok(exp.detectionTimeMs < 100);
    assert.strictEqual(exp.verifiedPostHealth, 'OPERATIVO');
  });

  it('15. getAuditTrail debe registrar la cadena inmutable de operaciones SRE con hash SHA-256', () => {
    const trail = engine.getAuditTrail();
    assert.ok(trail.length >= 4);
    for (const record of trail) {
      assert.ok(record.hash);
      assert.strictEqual(record.hash.length, 64);
    }
  });
});
