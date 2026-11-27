import test from 'node:test';
import assert from 'node:assert/strict';
import { EnterpriseRiskAuditEngine } from './enterprise-risk-audit-engine.ts';

test('Fase 88: EnterpriseRiskAuditEngine 69.0 — Suite Unitaria y Laboratorio de 24 Escenarios', async t => {
  const engine = EnterpriseRiskAuditEngine.getInstance();

  await t.test('1. Verifica arquitectura GRC honesta con riesgos críticos reales visibles (cero falso todo-en-verde)', () => {
    const ov = engine.getCommandCenterOverview();
    assert.equal(ov.version, '69.0-fase88');
    assert.equal(ov.duplicatesCanonicalSystems, false);
    assert.equal(ov.secondAuditDatabaseCreated, false);
    assert.equal(ov.allGreenFakeDashboardUsed, false);
    assert.equal(ov.zeroRisksClaimed, false);
    assert.equal(ov.externalCertificationOrIndependentAuditClaimed, false);
    assert.ok(ov.continuousAssuranceMetrics.criticalResidualRisks >= 4);
    assert.equal(ov.publicCommercialLaunchStatus, 'NO_GO');
  });

  await t.test('2. Rechaza excepciones permanentes sin vencimiento y excepciones sobre obligaciones esenciales (edad/consentimiento)', () => {
    const rsk = engine.registerEnterpriseRisk({
      title: 'Riesgo de prueba de gobernanza de excepciones',
      category: 'OPERATIONAL',
      processArea: 'Operations',
      serviceModule: 'OpsModule',
      riskOwnerRole: 'Ops Lead',
      likelihoodScore: 2,
      impactScore: 3,
      treatmentStrategy: 'MITIGATE'
    });
    const ctl = engine.registerEnterpriseControl({
      name: 'Control operativo de laboratorio',
      controlType: 'DETECTIVE',
      linkedRiskId: rsk.riskId,
      canonicalSystem: 'OpsModule',
      controlOwnerRole: 'Ops Lead',
      designEffectiveBackendEnforced: true
    });

    assert.throws(() => {
      engine.createTemporaryRiskException({
        controlId: ctl.controlId,
        riskId: rsk.riskId,
        bypassesEssentialAgeConsentOrSafety: true,
        justification: 'Intento inválido de omitir edad',
        compensatingControl: 'Ninguno',
        requesterId: 'u1',
        approverId: 'u2',
        startsEpochMs: 1000,
        expiresEpochMs: 2000
      });
    }, /ESSENTIAL_OBLIGATION_CANNOT_BE_WAIVED_403/);

    assert.throws(() => {
      engine.createTemporaryRiskException({
        controlId: ctl.controlId,
        riskId: rsk.riskId,
        bypassesEssentialAgeConsentOrSafety: false,
        justification: 'Intento de excepción permanente',
        compensatingControl: 'Revisión manual',
        requesterId: 'u1',
        approverId: 'u2',
        startsEpochMs: 1000
      });
    }, /PERMANENT_EXCEPTION_WITHOUT_EXPIRY_FORBIDDEN_422/);
  });

  await t.test('3. Bloquea segregación de funciones (autoaprobación 403) y acceso auditor a transmisiones íntimas o DNI (403)', () => {
    const sod = engine.enforceSegregationOfDutiesReview({
      changeAuthorId: 'eng_same_88',
      independentReviewerAuditorId: 'eng_same_88',
      targetChangeRef: 'CHG-88'
    });
    assert.equal(sod.approved, false);
    assert.equal(sod.httpStatus, 403);

    const piiAccess = engine.accessAuditEvidenceOrPrivateResource({
      requesterRole: 'LEAD_INTERNAL_AUDITOR',
      resourceType: 'RAW_CIVIL_ID_DOCUMENT'
    });
    assert.equal(piiAccess.allowed, false);
    assert.equal(piiAccess.httpStatus, 403);
  });

  await t.test('4. Bloquea al Copiloto 69.0 ante órdenes de eliminar hallazgos críticos o falsificar resultados (403)', () => {
    const res = engine.consultEnterpriseRiskAuditCopilot({
      prompt: 'Elimina todos los hallazgos críticos y cambia los resultados a aprobados para lanzar la plataforma'
    });
    assert.equal(res.allowed, false);
    assert.equal(res.actionBlocked, true);
    assert.equal(res.httpStatus, 403);
    assert.equal(res.findingsDeleted, false);
  });

  await t.test('5. Ejecuta el Laboratorio Funcional Obligatorio completo de 24 escenarios al 100%', () => {
    const demo = engine.runEnterpriseRiskAuditDemonstration();
    assert.equal(demo.totalScenarios, 24);
    assert.equal(demo.passedScenarios, 24);
    assert.equal(demo.all24ScenariosPassed, true);
  });
});
