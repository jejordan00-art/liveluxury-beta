import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ProductionLaunchEngine, productionLaunchEngine } from './production-launch-engine.ts';

describe('Fase 32 — Production Launch & Operations 13.0 Engine', () => {
  it('1. Retorna panorama consolidado del Command Center con 26 componentes monitoreados', () => {
    const engine = new ProductionLaunchEngine();
    const overview = engine.getCommandCenterOverview();

    assert.equal(overview.totalComponents, 26, 'Debe monitorear exactamente 26 componentes clave');
    assert.ok(overview.verifiedCount >= 24, 'La gran mayoría de componentes deben estar VERIFICADOS');
    assert.equal(overview.monorepoTestsPassed, 815, 'Debe reflejar las 815 pruebas automatizadas');
    assert.equal(overview.ledgerInvarianceVerified, true);
    assert.equal(overview.readinessVerdict, 'PREPARADO PARA STAGING');
  });

  it('2. Verifica que el catálogo incluya componentes de Streaming, Seguridad, Finanzas y Compliance', () => {
    const engine = new ProductionLaunchEngine();
    const components = engine.getComponents();

    const whip = components.find(c => c.id === 'COMP-01');
    assert.ok(whip, 'Debe incluir componente WebRTC SFU WHIP/WHEP');
    assert.equal(whip?.status, 'VERIFICADO');

    const ledger = components.find(c => c.id === 'COMP-03');
    assert.ok(ledger, 'Debe incluir Token Ledger');
    assert.equal(ledger?.status, 'VERIFICADO');

    const payments = components.find(c => c.id === 'COMP-26');
    assert.ok(payments, 'Debe incluir pasarelas de pago');
    assert.equal(payments?.status, 'CONFIGURADO SIN VALIDAR');
  });

  it('3. Retorna configuraciones aisladas e independientes para DESARROLLO, STAGING y PRODUCCIÓN', () => {
    const engine = new ProductionLaunchEngine();

    const dev = engine.getEnvironmentConfig('DESARROLLO');
    assert.equal(dev.environment, 'DESARROLLO');
    assert.equal(dev.domain, 'localhost:3000');
    assert.equal(dev.realMoneyEnabled, false);

    const staging = engine.getEnvironmentConfig('STAGING');
    assert.equal(staging.environment, 'STAGING');
    assert.equal(staging.domain, 'staging.liveluxury.co');
    assert.equal(staging.realMoneyEnabled, false);

    const prod = engine.getEnvironmentConfig('PRODUCCION');
    assert.equal(prod.environment, 'PRODUCCION');
    assert.equal(prod.domain, 'liveluxury.co');
    assert.equal(prod.realMoneyEnabled, false);
  });

  it('4. Garantiza aislamiento estricto y prohíbe dinero real en Staging', () => {
    const engine = new ProductionLaunchEngine();
    const staging = engine.getEnvironmentConfig('STAGING');

    assert.equal(staging.isolationVerified, true);
    assert.equal(staging.realMoneyEnabled, false);
    assert.equal(staging.externalKycProduction, false);
  });

  it('5. Bloquea conmutación a PRODUCCIÓN si existen bloqueadores críticos activos', () => {
    const engine = new ProductionLaunchEngine();
    const res = engine.switchEnvironment('PRODUCCION', 'ADMIN-TEST');

    assert.equal(res.success, false);
    assert.match(res.message, /TRANSICIÓN RECHAZADA/);
    assert.equal(res.activeEnvironment, 'STAGING');
  });

  it('6. Permite conmutar limpiamente a STAGING con registro de auditoría', () => {
    const engine = new ProductionLaunchEngine();
    engine.switchEnvironment('DESARROLLO', 'DEV-USER');
    assert.equal(engine.getCommandCenterOverview().activeEnvironment, 'DESARROLLO');

    const res = engine.switchEnvironment('STAGING', 'SRE-LEAD');
    assert.equal(res.success, true);
    assert.equal(res.activeEnvironment, 'STAGING');
  });

  it('7. Evalúa los 3 planes de infraestructura cloud (A, B, C) con presupuestos transparentes', () => {
    const engine = new ProductionLaunchEngine();
    const plans = engine.getInfrastructurePlans();

    assert.equal(plans.length, 3, 'Debe ofrecer 3 planes de infraestructura');
    const planA = plans.find(p => p.id === 'PLAN_A_BETA');
    assert.equal(planA?.monthlyCostUsd, 340);
    assert.ok(planA?.providers.some(p => p.includes('Bunny.net')));

    const planB = plans.find(p => p.id === 'PLAN_B_LAUNCH');
    assert.equal(planB?.monthlyCostUsd, 1450);

    const planC = plans.find(p => p.id === 'PLAN_C_GROWTH');
    assert.equal(planC?.monthlyCostUsd, 5800);
  });

  it('8. Evalúa las 10 reglas del Launch Blocker Engine', () => {
    const engine = new ProductionLaunchEngine();
    const blockers = engine.evaluateLaunchBlockers();

    assert.equal(blockers.length, 10, 'Debe evaluar exactamente 10 reglas de detención');
    const ledger = blockers.find(b => b.id === 'BLK-01');
    assert.equal(ledger?.isTriggered, false);

    const age = blockers.find(b => b.id === 'BLK-02');
    assert.equal(age?.isTriggered, false);
  });

  it('9. Launch Blocker detecta y bloquea cobros reales sin contrato (Regla 7)', () => {
    const engine = new ProductionLaunchEngine();
    const blockers = engine.evaluateLaunchBlockers();

    const moneyBlocker = blockers.find(b => b.id === 'BLK-04');
    assert.ok(moneyBlocker);
    assert.equal(moneyBlocker?.isTriggered, true);
    assert.match(moneyBlocker?.reason || '', /Regla 7/);
  });

  it('10. Crea, lista y canjea invitaciones para la Beta Cerrada de Espectadores', () => {
    const engine = new ProductionLaunchEngine();
    const invite = engine.createBetaInvite('VIEWER', 5, 'INVITE-TEST-123');

    assert.equal(invite.code, 'INVITE-TEST-123');
    assert.equal(invite.maxClaims, 5);
    assert.equal(invite.claimedCount, 0);

    const claim = engine.validateAndClaimInvite('INVITE-TEST-123');
    assert.equal(claim.valid, true);
    assert.equal(claim.role, 'VIEWER');

    const invites = engine.getBetaInvites();
    const found = invites.find(i => i.code === 'INVITE-TEST-123');
    assert.equal(found?.claimedCount, 1);
  });

  it('11. Rechaza canjes de invitaciones inexistentes o con cupo agotado', () => {
    const engine = new ProductionLaunchEngine();
    engine.createBetaInvite('MODEL', 1, 'INVITE-ONE-SHOT');

    const firstClaim = engine.validateAndClaimInvite('INVITE-ONE-SHOT');
    assert.equal(firstClaim.valid, true);

    const secondClaim = engine.validateAndClaimInvite('INVITE-ONE-SHOT');
    assert.equal(secondClaim.valid, false);
    assert.match(secondClaim.message, /agotado/);

    const invalidClaim = engine.validateAndClaimInvite('NO-EXISTE');
    assert.equal(invalidClaim.valid, false);
  });

  it('12. Registra y consulta reportes de calidad y feedback en el Closed Beta Center', () => {
    const engine = new ProductionLaunchEngine();
    const fdbk = engine.submitBetaFeedback({
      category: 'STREAMING',
      severity: 'HIGH',
      reporterRole: 'MODEL',
      description: 'Latencia WHIP se mantuvo en 190ms durante prueba de 2 horas.'
    });

    assert.ok(fdbk.id.startsWith('FDBK-'));
    assert.equal(fdbk.status, 'RECEIVED');

    const list = engine.getBetaFeedbacks();
    assert.ok(list.some(f => f.id === fdbk.id));
  });

  it('13. Solicitud de acción privilegiada en Launch Approval Center inicia en PENDING_FIRST', () => {
    const engine = new ProductionLaunchEngine();
    const req = engine.requestPrivilegedApproval('ACTIVATE_REAL_MONEY_GATEWAY', 'DEV_LEAD', 'Solicitud de paso a pasarela real');

    assert.ok(req.id.startsWith('APPR-'));
    assert.equal(req.status, 'PENDING_FIRST');
  });

  it('14. Exige principio de aprobación dual: rechaza si el mismo usuario intenta firmar dos veces', () => {
    const engine = new ProductionLaunchEngine();
    const req = engine.requestPrivilegedApproval('ENABLE_NEW_COUNTRY_MARKET', 'DEV_LEAD', 'Habilitación de mercado España');

    const firstSign = engine.approvePrivilegedAction(req.id, 'USER_ALPHA');
    assert.equal(firstSign.success, true);
    assert.equal(firstSign.approval?.status, 'PENDING_SECOND');

    const secondSignSameUser = engine.approvePrivilegedAction(req.id, 'USER_ALPHA');
    assert.equal(secondSignSameUser.success, false);
    assert.match(secondSignSameUser.message, /Aprobación Dual/);
  });

  it('15. Aprueba formalmente la acción sensible cuando firman dos usuarios independientes', () => {
    const engine = new ProductionLaunchEngine();
    const req = engine.requestPrivilegedApproval('PROMOTE_TO_PRODUCTION', 'DEV_LEAD', 'Despliegue de versión certificada');

    engine.approvePrivilegedAction(req.id, 'SUPER_ADMIN_1');
    const finalSign = engine.approvePrivilegedAction(req.id, 'COMPLIANCE_OFFICER');

    assert.equal(finalSign.success, true);
    assert.equal(finalSign.approval?.status, 'APPROVED');
    assert.equal(finalSign.approval?.firstApprover, 'SUPER_ADMIN_1');
    assert.equal(finalSign.approval?.secondApprover, 'COMPLIANCE_OFFICER');
  });
});
