/**
 * @file apps/api/src/financial-risk/financial-risk-engine.test.ts
 * @description Pruebas unitarias de AI Anti-Fraud & Financial Risk Intelligence 25.0 (Fase 44)
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { FinancialRiskEngine } from './financial-risk-engine.ts';

describe('Fase 44: AI Anti-Fraud & Financial Risk Intelligence 25.0', () => {
  let engine: FinancialRiskEngine;

  beforeEach(() => {
    engine = new FinancialRiskEngine();
  });

  it('1. Debe registrar un evento financiero con clave de idempotencia única y hash SHA-256', () => {
    const record = engine.recordFinancialEvent({
      eventType: 'TOKEN_PURCHASE',
      userId: 'usr_viewer_01',
      amount: 100,
      currency: 'USD',
      idempotencyKey: 'idem_test_abc123',
      ipAddress: '190.25.10.1',
      deviceFingerprint: 'fp_chrome_win_01'
    });

    assert.ok(record.eventId.startsWith('fevt_'));
    assert.equal(record.userId, 'usr_viewer_01');
    assert.equal(record.amount, 100);
    assert.equal(record.idempotencyKey, 'idem_test_abc123');
    assert.ok(record.eventHash.length === 64, 'El hash del evento debe ser SHA-256 de 64 caracteres hex');
  });

  it('2. Debe rechazar el registro de eventos sin clave de idempotencia', () => {
    assert.throws(
      () => {
        engine.recordFinancialEvent({
          eventType: 'TIP_SENT',
          userId: 'usr_viewer_02',
          amount: 50,
          idempotencyKey: '   '
        });
      },
      /IDEMPOTENCY_KEY_REQUIRED/
    );
  });

  it('3. Debe rechazar eventos con clave de idempotencia duplicada para evitar doble gasto', () => {
    engine.recordFinancialEvent({
      eventType: 'TOKEN_PURCHASE',
      userId: 'usr_viewer_03',
      amount: 200,
      idempotencyKey: 'idem_duplicate_key_01'
    });

    assert.throws(
      () => {
        engine.recordFinancialEvent({
          eventType: 'TOKEN_PURCHASE',
          userId: 'usr_viewer_03',
          amount: 200,
          idempotencyKey: 'idem_duplicate_key_01'
        });
      },
      /DUPLICATE_IDEMPOTENCY_KEY/
    );
  });

  it('4. Debe verificar satisfactoriamente un webhook firmado con HMAC-SHA256 dentro de la ventana de tiempo', () => {
    const secret = 'webhook_secret_secure_key_123';
    const nowSec = Math.floor(Date.now() / 1000);
    const payload = JSON.stringify({ event: 'payment.completed', id: 'pay_12345', amount: 99 });
    const signature = createHmac('sha256', secret)
      .update(`${nowSec}.${payload}`)
      .digest('hex');

    const result = engine.verifyWebhookIntegrity({
      rawPayload: payload,
      signatureHeader: signature,
      timestampHeader: String(nowSec),
      webhookSecret: secret,
      eventIdHeader: 'evt_webhook_001'
    });

    assert.equal(result.valid, true);
    assert.equal(result.eventId, 'evt_webhook_001');
  });

  it('5. Debe detectar ataque de replay y rechazar webhook con marca de tiempo expirada (> 300 segundos)', () => {
    const secret = 'webhook_secret_secure_key_123';
    const oldSec = Math.floor(Date.now() / 1000) - 350; // 350s atrás
    const payload = JSON.stringify({ event: 'payment.completed', id: 'pay_old' });
    const signature = createHmac('sha256', secret)
      .update(`${oldSec}.${payload}`)
      .digest('hex');

    const result = engine.verifyWebhookIntegrity({
      rawPayload: payload,
      signatureHeader: signature,
      timestampHeader: String(oldSec),
      webhookSecret: secret
    });

    assert.equal(result.valid, false);
    assert.equal(result.reason, 'REPLAY_ATTACK_DETECTED_WEBHOOK_EXPIRED');
  });

  it('6. Debe rechazar webhooks cuya firma criptográfica HMAC sea inválida o alterada', () => {
    const secret = 'webhook_secret_secure_key_123';
    const nowSec = Math.floor(Date.now() / 1000);
    const payload = JSON.stringify({ event: 'payout.disbursed' });

    const result = engine.verifyWebhookIntegrity({
      rawPayload: payload,
      signatureHeader: 'fake_signature_hash_00000000000000000000000000000000000000000000000000',
      timestampHeader: String(nowSec),
      webhookSecret: secret
    });

    assert.equal(result.valid, false);
    assert.equal(result.reason, 'INVALID_HMAC_SIGNATURE');
  });

  it('7. Debe detectar y rechazar webhooks con eventId duplicado para neutralizar reenvíos maliciosos', () => {
    const secret = 'webhook_secret_secure_key_123';
    const nowSec = Math.floor(Date.now() / 1000);
    const payload = JSON.stringify({ event: 'token.credit' });
    const signature = createHmac('sha256', secret)
      .update(`${nowSec}.${payload}`)
      .digest('hex');

    // Primer despacho legítimo
    const firstAttempt = engine.verifyWebhookIntegrity({
      rawPayload: payload,
      signatureHeader: signature,
      timestampHeader: String(nowSec),
      webhookSecret: secret,
      eventIdHeader: 'evt_unique_replay_test'
    });
    assert.equal(firstAttempt.valid, true);

    // Segundo despacho con mismo eventId
    const secondAttempt = engine.verifyWebhookIntegrity({
      rawPayload: payload,
      signatureHeader: signature,
      timestampHeader: String(nowSec),
      webhookSecret: secret,
      eventIdHeader: 'evt_unique_replay_test'
    });
    assert.equal(secondAttempt.valid, false);
    assert.equal(secondAttempt.reason, 'DUPLICATE_WEBHOOK_EVENT_ID');
  });

  it('8. Debe calificar con score bajo (LOW risk) transacciones habituales de bajo monto', () => {
    const evaluation = engine.evaluateTransactionRisk({
      userId: 'usr_viewer_standard',
      amount: 50,
      isNewDevice: false,
      isCardCountryMismatch: false
    });

    assert.ok(evaluation.score < 30);
    assert.equal(evaluation.level, 'LOW');
    assert.equal(evaluation.actionRecommended, 'ALLOW');
    assert.equal(evaluation.triggeredRules.length, 0);
  });

  it('9. Debe calcular score crítico y recomendar bloqueo si concurren múltiples factores de alto riesgo', () => {
    // Generar ráfaga de velocidad previa
    for (let i = 0; i < 5; i++) {
      engine.recordFinancialEvent({
        eventType: 'TOKEN_PURCHASE',
        userId: 'usr_fraudster_burst',
        amount: 800,
        idempotencyKey: `idem_burst_${i}`
      });
    }

    const evaluation = engine.evaluateTransactionRisk({
      userId: 'usr_fraudster_burst',
      amount: 2500, // Alto valor
      isNewDevice: true, // Nuevo dispositivo
      isCardCountryMismatch: true, // Mismatch de país
      hoursSincePasswordChange: 2 // Cambio reciente de contraseña
    });

    assert.ok(evaluation.score >= 80, `El score (${evaluation.score}) debe ser CRITICAL >= 80`);
    assert.equal(evaluation.level, 'CRITICAL');
    assert.equal(evaluation.actionRecommended, 'BLOCK_TRANSACTION');
    assert.ok(evaluation.triggeredRules.some(r => r.ruleCode === 'VELOCITY_BURST'));
    assert.ok(evaluation.triggeredRules.some(r => r.ruleCode === 'HIGH_VALUE_THRESHOLD'));
    assert.ok(evaluation.triggeredRules.some(r => r.ruleCode === 'ATO_RECENT_PASSWORD_CHANGE'));
  });

  it('10. Debe garantizar explicabilidad de reglas y marcar la evaluación como sugerencia asesora (isAiPredictionOnly: true)', () => {
    const evaluation = engine.evaluateTransactionRisk({
      userId: 'usr_viewer_explainable',
      amount: 2200,
      isNewDevice: true
    });

    assert.equal(evaluation.isAiPredictionOnly, true, 'El análisis automatizado debe requerir confirmación humana para sanciones irreversibles');
    assert.ok(evaluation.explanation.includes('score'));
    assert.ok(evaluation.triggeredRules.length >= 2);
  });

  it('11. Debe aplicar cooling-off preventivo de 24 horas al modificar la cuenta bancaria de una modelo', () => {
    const guard = engine.requestPayoutDestinationChange({
      modelId: 'usr_model_elena',
      newDestination: 'Davivienda Ahorros ****9012',
      providedAuthPassword: 'PasswordSegura2026!',
      correctPasswordValidation: true
    });

    assert.equal(guard.status, 'COOLING_OFF');
    assert.equal(guard.pendingDestination, 'Davivienda Ahorros ****9012');
    assert.ok(guard.coolingOffUntil && guard.coolingOffUntil > Date.now());
    assert.equal(guard.requiresOtpReauth, true);
  });

  it('12. Debe bloquear desembolsos automáticos mientras el período de enfriamiento (cooling-off) esté activo', () => {
    engine.requestPayoutDestinationChange({
      modelId: 'usr_model_cooling_test',
      newDestination: 'Bancolombia Ahorros ****1122',
      providedAuthPassword: 'PasswordSegura2026!',
      correctPasswordValidation: true
    });

    const check = engine.evaluatePayoutEligibility('usr_model_cooling_test', 500);
    assert.equal(check.canDisburse, false);
    assert.ok(check.reason.includes('COOLING_OFF_ACTIVE'));
    assert.ok(check.coolingOffRemainingMinutes! > 0);
  });

  it('13. Debe bloquear a agentes de IA de tomar decisiones definitivas de fraude (Gobernanza HITL)', () => {
    const fraudCase = engine.createFraudCase({
      userId: 'usr_suspect_hitl',
      suspectedType: 'ACCOUNT_TAKEOVER',
      riskScore: 85,
      proportionalLevel: 4,
      evidenceSummary: ['Acceso desde IP tor y reseteo de credenciales']
    });

    assert.throws(
      () => {
        engine.decideFraudCase({
          caseId: fraudCase.caseId,
          decision: 'CONFIRM_FRAUD',
          investigatorRole: 'AI_AGENT',
          justification: 'Decisión tomada automáticamente por modelo de IA'
        });
      },
      /HITL_VIOLATION/
    );
  });

  it('14. Debe permitir a un analista o administrador humano dictaminar resolución y levantar falsos positivos', () => {
    const fraudCase = engine.createFraudCase({
      userId: 'usr_legit_traveler',
      suspectedType: 'PAYMENT_FRAUD',
      riskScore: 70,
      proportionalLevel: 3,
      evidenceSummary: ['Viaje internacional: compra desde IP de hotel en París']
    });

    const resolved = engine.decideFraudCase({
      caseId: fraudCase.caseId,
      decision: 'MARK_FALSE_POSITIVE',
      investigatorRole: 'HUMAN_SUPERVISOR',
      justification: 'Usuario acreditó itinerario de viaje y titularidad de la tarjeta.'
    });

    assert.equal(resolved.status, 'RESOLVED_FALSE_POSITIVE');
    assert.equal(resolved.resolvedByRole, 'HUMAN_SUPERVISOR');
    assert.ok(resolved.resolutionDecision!.includes('Falso positivo dictaminado'));
  });

  it('15. Debe gestionar el ciclo de apelaciones protegiendo IDOR y permitiendo a un admin restaurar la cuenta', () => {
    const fraudCase = engine.createFraudCase({
      userId: 'usr_appeal_owner',
      suspectedType: 'CHARGEBACK_ABUSE',
      riskScore: 75,
      proportionalLevel: 4,
      evidenceSummary: ['Contracargo notificado por procesador']
    });

    // Probar protección IDOR: otro usuario no puede apelar
    assert.throws(
      () => {
        engine.submitFraudAppeal({
          caseId: fraudCase.caseId,
          userId: 'usr_other_intruder',
          reason: 'Quiero apelar este caso que no es mío.'
        });
      },
      /IDOR_BLOCKED/
    );

    // Apelación legítima del titular
    const appeal = engine.submitFraudAppeal({
      caseId: fraudCase.caseId,
      userId: 'usr_appeal_owner',
      reason: 'El contracargo fue un error del banco ya subsanado con recibo oficial.',
      evidenceUrls: ['https://storage.liveluxury.com/appeals/bank_receipt.pdf']
    });
    assert.equal(appeal.status, 'SUBMITTED');

    // Resolución por supervisor humano
    const resolvedAppeal = engine.resolveFraudAppeal({
      appealId: appeal.appealId,
      reviewerRole: 'ADMIN',
      outcome: 'ACCEPT_RESTORE',
      reviewNotes: 'Comprobante bancario verificado contra entidad financiera emisora.'
    });

    assert.equal(resolvedAppeal.status, 'ACCEPTED_RESTORED');
    const updatedCase = engine.listFraudCases().find(c => c.caseId === fraudCase.caseId);
    assert.equal(updatedCase?.status, 'RESOLVED_FALSE_POSITIVE');
  });
});
