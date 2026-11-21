/**
 * Pruebas unitarias para Commercial Launch & Deployment Engine
 * Fase 18 - LiveLuxury Colombia
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CommercialLaunchEngine } from './commercial-launch-engine.ts';

describe('Fase 18 - Commercial Launch & Deployment', () => {
  it('1. Genera el dashboard comercial con estado READY_FOR_CLOSED_BETA y métricas de infraestructura', () => {
    const engine = new CommercialLaunchEngine();
    const dash = engine.getCommercialDashboard();

    assert.equal(dash.gatekeeperStatus, 'READY_FOR_CLOSED_BETA');
    assert.ok(dash.activeInvitationsCount > 0);
    assert.ok(dash.redeemedBetaUsersCount > 0);
    assert.equal(dash.configuredGatewaysCount, 2);
    assert.ok(dash.infrastructureHealthPercent >= 99);
  });

  it('2. Launch Gatekeeper autoriza Beta Cerrada pero bloquea Producción Pública si faltan contratos', () => {
    const engine = new CommercialLaunchEngine();
    const gk = engine.getGatekeeperStatus();

    assert.equal(gk.status, 'READY_FOR_CLOSED_BETA');
    assert.equal(gk.canDeployClosedBeta, true);
    assert.equal(gk.canDeployPublicProduction, false);
    assert.ok(gk.blockersForPublicProduction.length >= 3);
    assert.ok(gk.blockersForPublicProduction[0].includes('CCBill o Segpay'));
  });

  it('3. Lista invitaciones activas de Beta Cerrada para modelos, espectadores y estudios', () => {
    const engine = new CommercialLaunchEngine();
    const invs = engine.listInvitations();

    assert.ok(invs.length >= 3);
    const types = invs.map(i => i.accountType);
    assert.ok(types.includes('MODEL'));
    assert.ok(types.includes('VIEWER'));
    assert.ok(types.includes('STUDIO'));
  });

  it('4. Crea nuevas invitaciones con expiración y rechaza códigos duplicados', () => {
    const engine = new CommercialLaunchEngine();

    const created = engine.createInvitation({
      code: 'BETA-EXCLUSIVE-2026',
      accountType: 'MODEL',
      maxUses: 25,
      daysValid: 15,
      createdBy: 'admin_santiago'
    });

    assert.equal(created.code, 'BETA-EXCLUSIVE-2026');
    assert.equal(created.status, 'ACTIVE');
    assert.equal(created.maxUses, 25);
    assert.equal(created.usedCount, 0);

    assert.throws(() => {
      engine.createInvitation({
        code: 'BETA-EXCLUSIVE-2026',
        accountType: 'VIEWER',
        maxUses: 10,
        daysValid: 5,
        createdBy: 'admin_test'
      });
    }, /ya existe/);
  });

  it('5. Valida y canjea invitaciones incrementando el contador de usos autorizados', () => {
    const engine = new CommercialLaunchEngine();

    const res = engine.validateAndRedeemInvitation('BETA-COL-MODEL-2026', 'MODEL');
    assert.equal(res.valid, true);
    assert.equal(res.accountType, 'MODEL');
    assert.ok(res.message.includes('Acceso a Beta Cerrada concedido'));

    // Verificar incremento
    const inv = engine.listInvitations().find(i => i.code === 'BETA-COL-MODEL-2026');
    assert.equal(inv?.usedCount, 19);
  });

  it('6. Rechaza canje de invitaciones si el tipo de cuenta no coincide o el código es inválido', () => {
    const engine = new CommercialLaunchEngine();

    const invalid = engine.validateAndRedeemInvitation('CODIGO-FALSO-99');
    assert.equal(invalid.valid, false);
    assert.ok(invalid.message.includes('inexistente'));

    const mismatch = engine.validateAndRedeemInvitation('BETA-COL-MODEL-2026', 'VIEWER');
    assert.equal(mismatch.valid, false);
    assert.ok(mismatch.message.includes('exclusivo para cuentas de tipo MODEL'));
  });

  it('7. Lista pasarelas comerciales CCBill y Segpay en modo Sandbox seguro sin acuerdos firmados', () => {
    const engine = new CommercialLaunchEngine();
    const gateways = engine.listGateways();

    assert.equal(gateways.length, 2);
    gateways.forEach(gw => {
      assert.equal(gw.mode, 'SANDBOX');
      assert.equal(gw.approvalStatus, 'SANDBOX_ACTIVE');
      assert.equal(gw.hasSignedMerchantAgreement, false);
      assert.ok(gw.supportedCurrencies.includes('USD'));
      assert.ok(gw.feePercentage > 10);
    });
  });

  it('8. Simula pagos en Sandbox acreditando tokens sin realizar cobros a tarjetas reales', () => {
    const engine = new CommercialLaunchEngine();

    const tx = engine.simulateSandboxPayment({
      provider: 'CCBILL',
      amountTokens: 500,
      amountUsd: 25.0,
      testCardToken: 'tok_test_ccbill_sandbox_valid',
      userId: 'usr_viewer_beta_01'
    });

    assert.equal(tx.success, true);
    assert.equal(tx.mode, 'SANDBOX');
    assert.equal(tx.tokensCredited, 500);
    assert.ok(tx.transactionId.startsWith('SBX-CCBILL-'));
    assert.ok(tx.message.includes('sin cobro real'));
  });

  it('9. Calcula escenarios FinOps de hosting (A: $270/mes, B: $1,115/mes, C: $4,170/mes)', () => {
    const engine = new CommercialLaunchEngine();
    const scenarios = engine.getHostingScenarios();

    assert.equal(scenarios.length, 3);
    const [scenA, scenB, scenC] = scenarios;

    assert.equal(scenA.totalMonthlyCostUsd, 270);
    assert.equal(scenA.activeModelsCapacity, 15);

    assert.equal(scenB.totalMonthlyCostUsd, 1115);
    assert.equal(scenB.concurrentViewersCapacity, 1000);

    assert.equal(scenC.totalMonthlyCostUsd, 4170);
    assert.equal(scenC.concurrentViewersCapacity, 10000);
  });
});
