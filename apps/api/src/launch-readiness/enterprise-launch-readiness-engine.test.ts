import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { enterpriseLaunchReadinessEngine } from './enterprise-launch-readiness-engine.ts';

describe('Fase 47: Enterprise Launch Readiness & Real-World Validation 28.0', () => {
  it('1. Debe retornar el resumen macro con métricas de preparación y 1042 tests base', () => {
    const overview = enterpriseLaunchReadinessEngine.getLaunchReadinessOverview();
    assert.equal(overview.version, 'v28.0');
    assert.equal(overview.totalFasesAuditadas, 47);
    assert.equal(overview.totalPruebasAutomatizadas, 1042);
    assert.equal(overview.tasaExitoPruebas, '100.0%');
    assert.equal(overview.bloqueadoresP0Criticos, 3);
    assert.equal(overview.metricasPorArea.seguridadOwasp.porcentaje, 100);
    assert.equal(overview.metricasPorArea.integridadLedger.discrepancia, 0);
  });

  it('2. Debe retornar la matriz de auditoría de fases con estados obligatorios válidos', () => {
    const matrix = enterpriseLaunchReadinessEngine.getPhasesAuditMatrix();
    assert.ok(Array.isArray(matrix));
    assert.ok(matrix.length >= 8);

    const validStates = [
      'IMPLEMENTADO Y VERIFICADO',
      'IMPLEMENTADO PARCIALMENTE',
      'SOLO INTERFAZ',
      'SOLO BACKEND',
      'SIMULADO O MOCK',
      'REQUIERE SERVICIO EXTERNO',
      'BLOQUEADO',
      'NO IMPLEMENTADO',
      'NO EVALUADO',
    ];

    for (const item of matrix) {
      assert.ok(validStates.includes(item.estado), `Estado no válido: ${item.estado}`);
      assert.ok(item.funcionalidadesExistentes.length > 5);
      assert.ok(item.archivosRelacionados.length > 5);
    }
  });

  it('3. Detector de mocks debe clasificar correctamente producción real y sandboxes justificados', () => {
    const report = enterpriseLaunchReadinessEngine.detectMocksAndSimulations();
    assert.equal(report.resumen.mocksInsegurosEnProduccion, 0);
    assert.ok(report.resumen.produccionReal >= 5);
    assert.ok(report.resumen.sandboxJustificado >= 2);

    const ledger = report.sistemas.find(s => s.nombre.includes('Ledger'));
    assert.ok(ledger);
    assert.equal(ledger.tipo, 'PRODUCCIÓN_REAL');
    assert.equal(ledger.esSeguroParaProduccion, true);

    const gateways = report.sistemas.find(s => s.nombre.includes('Pasarelas'));
    assert.ok(gateways);
    assert.equal(gateways.tipo, 'SANDBOX_JUSTIFICADO');
  });

  it('4. Debe verificar el flujo E2E de Onboarding y Compra del Espectador', () => {
    const flow = enterpriseLaunchReadinessEngine.verifyE2EFlow('viewer_onboarding');
    assert.equal(flow.success, true);
    assert.equal(flow.stepsPassed, 5);
    assert.equal(flow.totalSteps, 5);
    assert.ok(flow.details[0].includes('18+'));
    assert.ok(flow.details[4].includes('ledger_entries'));
  });

  it('5. Debe verificar el flujo E2E de Onboarding y Emisión de la Creadora', () => {
    const flow = enterpriseLaunchReadinessEngine.verifyE2EFlow('creator_onboarding');
    assert.equal(flow.success, true);
    assert.equal(flow.stepsPassed, 5);
    assert.equal(flow.totalSteps, 5);
    assert.ok(flow.details[1].includes('HMAC SHA-256'));
    assert.ok(flow.details[3].includes('stream key'));
  });

  it('6. Debe verificar el flujo E2E de Show Privado con reparto 80/20 y corte por saldo', () => {
    const flow = enterpriseLaunchReadinessEngine.verifyE2EFlow('private_show_billing');
    assert.equal(flow.success, true);
    assert.equal(flow.stepsPassed, 5);
    assert.ok(flow.details[2].includes('48 TK a la creadora (80%)'));
    assert.ok(flow.details[2].includes('12 TK a plataforma (20%)'));
    assert.ok(flow.details[4].includes('corte inmediato'));
  });

  it('7. Debe verificar el flujo E2E de seguridad de retiros con cooling-off 72h y regla de 4 ojos', () => {
    const flow = enterpriseLaunchReadinessEngine.verifyE2EFlow('payout_security');
    assert.equal(flow.success, true);
    assert.equal(flow.stepsPassed, 4);
    assert.ok(flow.details[1].includes('Cooling-Off 72h'));
    assert.ok(flow.details[2].includes('aprobación dual (4-ojos)'));
  });

  it('8. Debe rechazar identificadores de flujo E2E desconocidos con fallo controlado', () => {
    const flow = enterpriseLaunchReadinessEngine.verifyE2EFlow('non_existent_flow');
    assert.equal(flow.success, false);
    assert.equal(flow.stepsPassed, 0);
  });

  it('9. Debe calcular con realismo los escenarios de capacidad de streaming (local, Plan A, B y C)', () => {
    const local = enterpriseLaunchReadinessEngine.evaluateStreamingCapacity('local');
    assert.equal(local.scenario, 'local');
    assert.equal(local.modelosSimultaneas, 15);
    assert.equal(local.costoEstimadoMensualUsd, 0);

    const planB = enterpriseLaunchReadinessEngine.evaluateStreamingCapacity('plan_b');
    assert.equal(planB.scenario, 'plan_b');
    assert.equal(planB.modelosSimultaneas, 150);
    assert.equal(planB.espectadoresConcurrentes, 5000);
    assert.equal(planB.costoEstimadoMensualUsd, 1450);
    assert.ok(planB.costoViewerHoraUsd < 0.005);
  });

  it('10. Debe auditar pasarelas y prohibir estrictamente Stripe y PayPal para contenido adulto', () => {
    const gateways = enterpriseLaunchReadinessEngine.getGatewaysReadiness();
    assert.ok(Array.isArray(gateways));

    const stripe = gateways.find(g => g.pasarela.includes('Stripe'));
    assert.ok(stripe);
    assert.equal(stripe.compatibleAdulto, false);
    assert.equal(stripe.estado, 'PROHIBIDO_ESTRICTO');
  });

  it('11. Debe clasificar CCBill y Segpay como PENDIENTE_CONTRATO para dinero real', () => {
    const gateways = enterpriseLaunchReadinessEngine.getGatewaysReadiness();
    const ccbill = gateways.find(g => g.pasarela === 'CCBill');
    const segpay = gateways.find(g => g.pasarela === 'Segpay');

    assert.ok(ccbill);
    assert.equal(ccbill.compatibleAdulto, true);
    assert.equal(ccbill.pruebasSandbox, true);
    assert.equal(ccbill.activacionProductiva, false);
    assert.equal(ccbill.estado, 'PENDIENTE_CONTRATO');

    assert.ok(segpay);
    assert.equal(segpay.compatibleAdulto, true);
    assert.equal(segpay.estado, 'PENDIENTE_CONTRATO');
  });

  it('12. Debe clasificar y filtrar bloqueadores de lanzamiento por severidad (P0 y P1)', () => {
    const p0Blockers = enterpriseLaunchReadinessEngine.getLaunchBlockers('P0');
    assert.ok(p0Blockers.length >= 2);
    for (const b of p0Blockers) {
      assert.equal(b.severidad, 'P0');
      assert.ok(b.causaRaiz.length > 10);
    }

    const p1Blockers = enterpriseLaunchReadinessEngine.getLaunchBlockers('P1');
    assert.ok(p1Blockers.length >= 2);
    for (const b of p1Blockers) {
      assert.equal(b.severidad, 'P1');
    }
  });

  it('13. Debe dictaminar categóricamente NO-GO para lanzamiento comercial público abierto', () => {
    const decision = enterpriseLaunchReadinessEngine.evaluateGoNoGoDecision();
    assert.equal(decision.dictamenComercialAbierto, 'NO-GO');
    assert.ok(decision.bloqueadoresP0Abiertos > 0);
    assert.ok(decision.justificacion.includes('NO-GO'));
  });

  it('14. Debe dictaminar GO CONDICIONADO para Beta Cerrada (Stage 3) con invitaciones', () => {
    const decision = enterpriseLaunchReadinessEngine.evaluateGoNoGoDecision();
    assert.equal(decision.dictamenBetaCerrada, 'GO CONDICIONADO');
    assert.ok(decision.evaluacionAreas.length >= 6);
    assert.ok(decision.alcanceMvp.length >= 10);
  });

  it('15. El alcance MVP debe mantener deshabilitado el cobro real hasta contratos aprobados (Regla 7)', () => {
    const mvp = enterpriseLaunchReadinessEngine.getMinimumViableScope();
    assert.ok(mvp.featuresHabilitadas.includes('AUTH_AGE_GATE_18_PLUS'));
    assert.ok(mvp.featuresHabilitadas.includes('LEDGER_DOUBLE_ENTRY'));
    assert.ok(mvp.featuresHabilitadas.includes('WALLET_SANDBOX_FAUCET'));
    assert.ok(mvp.featuresDesactivadasEnMvp.includes('REAL_MONEY_CREDIT_CARD_CHARGES'));
  });
});
