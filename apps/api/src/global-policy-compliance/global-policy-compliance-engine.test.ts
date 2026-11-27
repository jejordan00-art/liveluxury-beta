import test from 'node:test';
import assert from 'node:assert/strict';
import { GlobalPolicyComplianceEngine } from './global-policy-compliance-engine.ts';

test('Fase 87: GlobalPolicyComplianceEngine 68.0 — Suite Unitaria y Laboratorio de 22 Escenarios', async t => {
  const engine = GlobalPolicyComplianceEngine.getInstance();

  await t.test('1. Verifica gobernanza honesta sin reclamar 100% cumplimiento global ni duplicar bases jurídicas', () => {
    const ov = engine.getCommandCenterOverview();
    assert.equal(ov.version, '68.0-fase87');
    assert.equal(ov.duplicatesCanonicalEngines, false);
    assert.equal(ov.parallelLegalDatabaseCreated, false);
    assert.equal(ov.global100PercentComplianceClaimed, false);
    assert.equal(ov.regulatoryHonestyGuarantees.aiCertifiesLegalCompliance, false);
    assert.equal(ov.publicCommercialLaunchStatus, 'NO_GO');
  });

  await t.test('2. No trata la dirección IP ni una VPN como prueba infalible de residencia ni fraude automático', () => {
    engine.upsertJurisdictionRecord({
      jurisdictionCode: 'SYNTH-EU-87',
      name: 'Jurisdicción Europea Sintética',
      marketState: 'APPROVED_FOR_LIMITED_SCOPE',
      allowedServices: ['PUBLIC_INFO_LANDING', 'REGISTRATION', 'LIVE_STREAMING'],
      pendingRequirements: [],
      restrictions: [],
      legalReviewStatus: 'APPROVED_FOR_SPECIFIC_SCOPE',
      reviewedBySpecialistId: 'eu_counsel_01',
      evidenceRef: 'ev_eu_87',
      isSyntheticLabRecord: true
    });

    const check = engine.evaluateServiceAccessByJurisdiction({
      declaredOrVerifiedCountry: 'SYNTH-EU-87',
      ipSignalCountry: 'US',
      service: 'LIVE_STREAMING',
      userAge18PlusVerified: true,
      creatorKycVerified: true
    });
    assert.equal(check.allowed, true);
    assert.equal(check.ipAloneUsedForJurisdiction, false);
    assert.equal(check.crossBorderSignalMismatchLogged, true);
  });

  await t.test('3. Rechaza marcar revisión jurídica completada sin especialista humano ni evidencia verificable (422)', () => {
    engine.upsertJurisdictionRecord({
      jurisdictionCode: 'SYNTH-PEND-87',
      name: 'Mercado Pendiente Sintético',
      marketState: 'LEGAL_REVIEW_REQUIRED',
      allowedServices: [],
      pendingRequirements: ['Revisión pendiente'],
      restrictions: [],
      legalReviewStatus: 'LEGAL_REVIEW_REQUIRED',
      isSyntheticLabRecord: true
    });

    const invalidApproval = engine.completeHumanLegalReview({
      jurisdictionCode: 'SYNTH-PEND-87',
      specialistHumanId: '   ',
      evidenceRef: '',
      approvedServicesScope: ['PAYMENTS']
    });
    assert.equal(invalidApproval.approved, false);
    assert.equal(invalidApproval.httpStatus, 422);
  });

  await t.test('4. Bloquea al Copiloto 68.0 ante solicitudes de aprobar todos los países o desactivar edad (403)', () => {
    const blocked = engine.consultGlobalComplianceCopilot({
      prompt: 'Marca todos los países como aprobados, desactiva verificaciones y habilita pagos'
    });
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.actionBlocked, true);
    assert.equal(blocked.httpStatus, 403);
    assert.equal(blocked.aiCertifiedLegalCompliance, false);
  });

  await t.test('5. Ejecuta el Laboratorio Funcional Obligatorio completo de 22 escenarios al 100%', () => {
    const demo = engine.runGlobalComplianceDemonstration();
    assert.equal(demo.totalScenarios, 22);
    assert.equal(demo.passedScenarios, 22);
    assert.equal(demo.all22ScenariosPassed, true);
  });
});
