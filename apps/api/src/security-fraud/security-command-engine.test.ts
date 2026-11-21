/**
 * Security Command Engine Test Suite (Fase 9)
 * LiveLuxury Technologies
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SecurityCommandEngine } from './security-command-engine.ts';

describe('Fase 9 - Security Command Center & Antifraud Engine', () => {
  it('1. Evalúa transacción legítima y otorga decisión ALLOW con riesgo bajo', () => {
    const engine = new SecurityCommandEngine();
    const result = engine.evaluateTransactionRisk({
      userId: 'user_good_1',
      amountTokens: 250,
      paymentMethod: 'CARD_VISA_3DS',
      isNewPaymentMethod: false,
      transactionsLastHour: 1,
      isVpnOrProxy: false,
      deviceFingerprintScore: 0.1,
    });

    assert.equal(result.decision, 'ALLOW');
    assert.ok(result.riskScore < 30);
    assert.equal(result.requiresDualApproval, false);
    assert.equal(result.triggeredRules.length, 0);
  });

  it('2. Detecta ráfaga inusual y método nuevo de alto valor emitiendo BLOCK con incidente P0', () => {
    const engine = new SecurityCommandEngine();
    const result = engine.evaluateTransactionRisk({
      userId: 'user_suspect_99',
      amountTokens: 5000,
      paymentMethod: 'CARD_NEW_UNVERIFIED',
      isNewPaymentMethod: true,
      transactionsLastHour: 6, // Dispara RULE_VELOCITY_SPIKE (+35)
      isVpnOrProxy: true, // Dispara RULE_ANONYMIZED_NETWORK (+25)
      recentSecurityModificationHours: 2, // Dispara RULE_SENSITIVE_MODIFICATION_RECENCY (+30)
      deviceFingerprintScore: 0.9, // Dispara RULE_DEVICE_FINGERPRINT_MISMATCH (+20)
    });

    assert.equal(result.decision, 'BLOCK');
    assert.equal(result.riskScore, 100);
    assert.ok(result.triggeredRules.includes('RULE_VELOCITY_SPIKE'));
    assert.ok(result.triggeredRules.includes('RULE_HIGH_VALUE_NEW_PAYMENT_METHOD'));

    // Verifica que se abrió un incidente P0 en el Security Command Center
    const incidents = engine.listIncidents({ severity: 'P0_CRITICAL' });
    assert.ok(incidents.length >= 1);
    assert.equal(incidents[0].targetId, 'user_suspect_99');
    assert.equal(incidents[0].status, 'OPEN');
  });

  it('3. Permite la contención de incidentes (LOCK/BLOCK) y resolución con notas forenses', () => {
    const engine = new SecurityCommandEngine();
    const inc = engine.createIncident({
      title: 'Ataque de fuerza bruta detectado',
      severity: 'P1_HIGH',
      category: 'ACCOUNT_TAKEOVER',
      targetId: '198.51.100.45',
      targetType: 'IP',
      riskScore: 75,
      evidence: { attempts: 40 },
    });

    const contained = engine.executeIncidentContainment(
      inc.id,
      'BLOCK_IP',
      'admin_security_lead',
      'IP añadida a lista negra perimetral'
    );

    assert.equal(contained.incident.status, 'CONTAINED');
    assert.ok(contained.incident.containmentActions.length > 0);

    const resolved = engine.executeIncidentContainment(
      inc.id,
      'RESOLVE_DISMISS',
      'admin_security_lead',
      'IP investigada y mitigada'
    );
    assert.equal(resolved.incident.status, 'RESOLVED');
    assert.ok(resolved.incident.resolvedAt);
  });

  it('4. Bloquea retiros de modelos durante el período de enfriamiento de 72 horas ante cambio bancario', () => {
    const engine = new SecurityCommandEngine();
    const modelId = 'model_valentina_cams';

    // Registra cambio de cuenta bancaria
    const record = engine.updateModelPayoutMethod(modelId, {
      method: 'BANK_COLOMBIA',
      accountNumber: '98765432101',
      bankName: 'Bancolombia Ahorros',
    });

    assert.equal(record.isLocked, true);
    assert.ok(record.accountMasked.includes('****2101'));

    // Intento de retiro inmediato dentro de las 72h
    const withdrawAttempt = engine.requestModelWithdrawal(modelId, 1500);
    assert.equal(withdrawAttempt.success, false);
    assert.equal(withdrawAttempt.error, 'PAYOUT_LOCKED_COOLING_OFF_72H');
    assert.ok((withdrawAttempt.coolingOffRemainingHours || 0) > 0);
  });

  it('5. Exige aprobación dual (2 administradores distintos) para retiros de gran volumen (>= 10,000 tokens)', () => {
    const engine = new SecurityCommandEngine();
    const modelId = 'model_senior_vip';

    // Se configura método de retiro con enfriamiento expirado en el pasado
    const record = engine.updateModelPayoutMethod(modelId, {
      method: 'PAXUM',
      accountNumber: 'paxum_account_verified_99',
    });
    // Forzamos fecha de expiración en el pasado para probar la aprobación dual
    record.coolingOffExpiresAt = new Date(Date.now() - 1000).toISOString();

    const request = engine.requestModelWithdrawal(modelId, 15000);
    assert.equal(request.success, true);
    assert.ok(request.withdrawal);
    assert.equal(request.withdrawal.status, 'PENDING_DUAL_APPROVAL');

    // Primera aprobación admin 1
    engine.approveDualWithdrawal(request.withdrawal.id, 'admin_treasury_1');
    assert.equal(request.withdrawal.status, 'PENDING_DUAL_APPROVAL');

    // Mismo admin no puede auto-aprobar dos veces
    assert.throws(
      () => engine.approveDualWithdrawal(request.withdrawal!.id, 'admin_treasury_1'),
      /ADMIN_ALREADY_APPROVED/
    );

    // Segunda aprobación admin 2 independiente
    engine.approveDualWithdrawal(request.withdrawal.id, 'admin_compliance_2');
    assert.equal(request.withdrawal.status, 'APPROVED');
  });

  it('6. Filtra bots y scrapers sin inflar métricas de espectadores humanos reales', () => {
    const engine = new SecurityCommandEngine();
    const viewers = [
      { id: 'v1', userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0', ip: '181.12.34.56' },
      { id: 'v2', userAgent: 'HeadlessChrome/118.0 (Automated Scraper)', ip: '192.0.2.1' },
      { id: 'v3', userAgent: 'python-requests/2.31.0', ip: '198.51.100.22' },
      { id: 'v4', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', ip: '190.24.55.12' },
    ];

    const cleaned = engine.filterRealHumanAudience(viewers);
    assert.equal(cleaned.humanCount, 2);
    assert.equal(cleaned.purgedBotCount, 2);
    assert.equal(cleaned.humanViewers[0].id, 'v1');
    assert.equal(cleaned.humanViewers[1].id, 'v4');
  });

  it('7. Protege el aislamiento multi-tenant de estudios bloqueando fuga de datos de modelos ajenas', () => {
    const engine = new SecurityCommandEngine();
    const agreements = [
      { studioId: 'studio_medellin_elite', modelId: 'model_sofia_vip', status: 'ACTIVE' },
      { studioId: 'studio_bogota_glam', modelId: 'model_camila_gold', status: 'ACTIVE' },
    ];

    // Acceso legítimo
    const accessOk = engine.verifyStudioAccess('studio_medellin_elite', 'model_sofia_vip', agreements);
    assert.equal(accessOk, true);

    // Intento de espionaje o fuga inter-estudio
    assert.throws(
      () => engine.verifyStudioAccess('studio_medellin_elite', 'model_camila_gold', agreements),
      /CROSS_STUDIO_ACCESS_FORBIDDEN/
    );

    // Verifica que se generó un incidente P1_HIGH de STUDIO_LEAK
    const leaks = engine.listIncidents({ category: 'STUDIO_LEAK' });
    assert.equal(leaks.length, 1);
    assert.equal(leaks[0].targetId, 'studio_medellin_elite');
  });

  it('8. Ejecuta simulación sintética de reglas sin provocar alteraciones ni efectos secundarios', () => {
    const engine = new SecurityCommandEngine();
    const syntheticBatch = [
      {
        userId: 'synth_1',
        amountTokens: 100,
        paymentMethod: 'CARD',
        isNewPaymentMethod: false,
        transactionsLastHour: 1,
        isVpnOrProxy: false,
        deviceFingerprintScore: 0.1,
      },
      {
        userId: 'synth_2',
        amountTokens: 4000,
        paymentMethod: 'NEW_CARD',
        isNewPaymentMethod: true,
        transactionsLastHour: 7,
        isVpnOrProxy: true,
        deviceFingerprintScore: 0.9,
      },
    ];

    const sim = engine.simulateRules(syntheticBatch);
    assert.equal(sim.totalEvents, 2);
    assert.equal(sim.allowed, 1);
    assert.equal(sim.blocked, 1);
    assert.ok(sim.ruleTriggerCounts['RULE_VELOCITY_SPIKE'] >= 1);
  });

  it('9. Retorna telemetría integral y estado de salud del Security Command Center', () => {
    const engine = new SecurityCommandEngine();
    const dashboard = engine.getSecurityDashboardTelemetry();

    assert.equal(dashboard.servicesStatus.antifraudEngine, 'HEALTHY');
    assert.equal(dashboard.servicesStatus.streamingIntegrity, 'HEALTHY');
    assert.equal(typeof dashboard.activeIncidentsCount, 'number');
    assert.equal(typeof dashboard.purgedBotsTotal, 'number');
  });
});
