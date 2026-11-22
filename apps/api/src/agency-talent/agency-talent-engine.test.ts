import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AgencyTalentEngine } from './agency-talent-engine.ts';

describe('Fase 37: Creator Talent & Agency Management 18.0', () => {
  it('1. Debe inicializar el motor con agencia semilla, contrato activo y registro de comisiones', () => {
    const engine = new AgencyTalentEngine();
    const overview = engine.getOverview();

    assert.ok(overview.totalAgencies >= 1);
    assert.ok(overview.totalVerifiedAgencies >= 1);
    assert.ok(overview.activeContracts >= 1);

    const agency = engine.getAgency('ag_lux_talent_01');
    assert.ok(agency);
    assert.equal(agency!.commercialName, 'Elite Creator Talent & Management Colombia');
    assert.equal(agency!.verificationStatus, 'VERIFIED');
  });

  it('2. Debe exigir nombre comercial, NIT y representante legal en el registro de agencia', () => {
    const engine = new AgencyTalentEngine();
    const result = engine.registerAgency({
      commercialName: '',
      taxId: '900.123.456-1',
      legalRepresentative: 'Carlos Mendoza',
      country: 'Colombia',
      languages: ['es'],
      specialties: ['Booking'],
      description: 'Agencia'
    });

    assert.equal(result.success, false);
    assert.match(result.error!, /requeridos/);
  });

  it('3. Debe registrar agencia con estado PENDING y permitir verificación empresarial', () => {
    const engine = new AgencyTalentEngine();
    const reg = engine.registerAgency({
      commercialName: 'Bogotá Talent Network SAS',
      taxId: '901.888.999-0',
      legalRepresentative: 'Andrea Castillo',
      country: 'Colombia',
      languages: ['es', 'en'],
      specialties: ['Marketing Digital', 'Coaching'],
      description: 'Representación integral de talentos'
    });

    assert.equal(reg.success, true);
    assert.ok(reg.agencyId);

    const pending = engine.getAgency(reg.agencyId!);
    assert.equal(pending!.verificationStatus, 'PENDING');
    assert.equal(pending!.isApproved, false);

    const verified = engine.verifyAgency(reg.agencyId!, true);
    assert.equal(verified.verificationStatus, 'VERIFIED');
    assert.equal(verified.isApproved, true);
  });

  it('4. Solo agencias verificadas deben poder emitir invitaciones de representación a modelos', () => {
    const engine = new AgencyTalentEngine();
    const reg = engine.registerAgency({
      commercialName: 'Agencia No Verificada',
      taxId: '900.000.000-1',
      legalRepresentative: 'Falso Representante',
      country: 'Colombia',
      languages: ['es'],
      specialties: ['Scouting'],
      description: 'Pendiente'
    });

    assert.throws(() => {
      engine.sendTalentInvitation({
        agencyId: reg.agencyId!,
        modelId: 'USR-MOD-202',
        modelName: 'Daniela VIP',
        offeredCommissionRate: 0.20,
        servicesDescription: 'Representación comercial',
        requestedPermissions: {
          canViewAggregatedMetrics: true,
          canProposeCalendarEvents: true,
          canScheduleCollaborations: true,
          canPrepareContentDrafts: false,
          canManageMarketplaceProjects: false
        }
      });
    }, /Solo agencias verificadas y aprobadas pueden invitar talentos/);
  });

  it('5. Debe rechazar invitaciones con tasas de comisión abusivas (< 5% o > 35%)', () => {
    const engine = new AgencyTalentEngine();

    assert.throws(() => {
      engine.sendTalentInvitation({
        agencyId: 'ag_lux_talent_01',
        modelId: 'USR-MOD-202',
        modelName: 'Daniela VIP',
        offeredCommissionRate: 0.50, // 50% abusivo
        servicesDescription: 'Representación',
        requestedPermissions: {
          canViewAggregatedMetrics: true,
          canProposeCalendarEvents: true,
          canScheduleCollaborations: true,
          canPrepareContentDrafts: false,
          canManageMarketplaceProjects: false
        }
      });
    }, /porcentaje de comisión debe estar entre el 5% y el 35%/);
  });

  it('6. El modelo debe poder rechazar voluntariamente una invitación sin penalidad', () => {
    const engine = new AgencyTalentEngine();
    const inv = engine.sendTalentInvitation({
      agencyId: 'ag_lux_talent_01',
      modelId: 'USR-MOD-303',
      modelName: 'Camila Cams',
      offeredCommissionRate: 0.18,
      servicesDescription: 'Desarrollo de marca',
      requestedPermissions: {
        canViewAggregatedMetrics: true,
        canProposeCalendarEvents: true,
        canScheduleCollaborations: false,
        canPrepareContentDrafts: false,
        canManageMarketplaceProjects: false
      }
    });

    const res = engine.respondTalentInvitation(inv.id, 'USR-MOD-303', false);
    assert.equal(res.invitation.status, 'REJECTED');
    assert.equal(res.contract, undefined);
  });

  it('7. La aceptación voluntaria debe generar un contrato digital inmutable con hash SHA-256', () => {
    const engine = new AgencyTalentEngine();
    const inv = engine.sendTalentInvitation({
      agencyId: 'ag_lux_talent_01',
      modelId: 'USR-MOD-404',
      modelName: 'Valentina Star',
      offeredCommissionRate: 0.15,
      servicesDescription: 'Booking y relaciones públicas',
      requestedPermissions: {
        canViewAggregatedMetrics: true,
        canProposeCalendarEvents: true,
        canScheduleCollaborations: true,
        canPrepareContentDrafts: true,
        canManageMarketplaceProjects: true
      }
    });

    const res = engine.respondTalentInvitation(inv.id, 'USR-MOD-404', true);
    assert.equal(res.invitation.status, 'ACCEPTED');
    assert.ok(res.contract);
    assert.equal(res.contract!.status, 'ACTIVE');
    assert.equal(res.contract!.commissionRate, 0.15);
    assert.equal(res.contract!.digitalSignatureHashSha256 || res.contract!.contractHashSha256.length, 64);
  });

  it('8. Centro de Control de la Modelo: debe permitir modificar y revocar permisos granulares en cualquier momento', () => {
    const engine = new AgencyTalentEngine();
    const contracts = engine.getModelContracts('USR-MOD-101');
    assert.ok(contracts.length >= 1);
    const contractId = contracts[0].id;

    // Modelo revoca el permiso de preparar borradores de contenido
    const updated = engine.updateModelPermissions(contractId, 'USR-MOD-101', {
      canPrepareContentDrafts: false,
      canManageMarketplaceProjects: false
    });

    assert.equal(updated.grantedPermissions.canPrepareContentDrafts, false);
    assert.equal(updated.grantedPermissions.canManageMarketplaceProjects, false);
    assert.equal(updated.grantedPermissions.canViewAggregatedMetrics, true);
  });

  it('9. Offboarding & Exit Center: la modelo puede solicitar desvinculación inmediata revocando todos los permisos', () => {
    const engine = new AgencyTalentEngine();
    const contracts = engine.getModelContracts('USR-MOD-101');
    const contractId = contracts[0].id;

    const terminated = engine.requestOffboarding(contractId, 'USR-MOD-101');

    assert.equal(terminated.status, 'TERMINATED');
    assert.ok(terminated.terminatedAt);
    assert.equal(terminated.grantedPermissions.canViewAggregatedMetrics, false);
    assert.equal(terminated.grantedPermissions.canScheduleCollaborations, false);
    assert.equal(terminated.grantedPermissions.canPrepareContentDrafts, false);
  });

  it('10. La desvinculación no debe permitir que otra modelo termine contratos ajenos (IDOR protection)', () => {
    const engine = new AgencyTalentEngine();
    const contracts = engine.getModelContracts('USR-MOD-101');
    const contractId = contracts[0].id;

    assert.throws(() => {
      engine.requestOffboarding(contractId, 'USR-MOD-999'); // Tercero no autorizado
    }, /No autorizado/);
  });

  it('11. Colaboraciones: requiere consentimiento explícito voluntario de ambos creadores para confirmarse', () => {
    const engine = new AgencyTalentEngine();
    const collab = engine.proposeCollaboration({
      initiatorAgencyId: 'ag_lux_talent_01',
      modelAId: 'USR-MOD-101',
      modelBId: 'USR-MOD-505',
      title: 'Dúo Transmisión Especial Viernes VIP',
      description: 'Show temático conjunto con ruleta de premios y tips compartidos',
      proposedDate: '2026-12-05T22:00:00Z'
    });

    assert.equal(collab.status, 'PENDING_CONSENT');
    assert.equal(collab.modelAConsent, true);
    assert.equal(collab.modelBConsent, false);

    // Modelo B otorga consentimiento
    const confirmed = engine.respondCollaborationConsent(collab.id, 'USR-MOD-505', true);
    assert.equal(confirmed.modelBConsent, true);
    assert.equal(confirmed.status, 'CONFIRMED');
  });

  it('12. Colaboraciones: si un modelo rechaza la propuesta, el estado pasa a REJECTED', () => {
    const engine = new AgencyTalentEngine();
    const collab = engine.proposeCollaboration({
      initiatorAgencyId: 'ag_lux_talent_01',
      modelAId: 'USR-MOD-101',
      modelBId: 'USR-MOD-606',
      title: 'Sesión Fotográfica Estudio Conjunta',
      description: 'Fotos para banners',
      proposedDate: '2026-12-10T15:00:00Z'
    });

    const rejected = engine.respondCollaborationConsent(collab.id, 'USR-MOD-606', false);
    assert.equal(rejected.status, 'REJECTED');
  });

  it('13. Flujo de Aprobación de Contenido: la agencia sube borradores y la modelo decide aprobación o rechazo', () => {
    const engine = new AgencyTalentEngine();
    const draft = engine.submitContentDraft({
      agencyId: 'ag_lux_talent_01',
      modelId: 'USR-MOD-101',
      title: 'Banner Promocional Navidad 2026',
      mediaUrl: 'https://cdn.liveluxury.co/drafts/banner_xmas.png'
    });

    assert.equal(draft.status, 'PENDING_MODEL_APPROVAL');
    assert.match(draft.previewUrl, /watermark=agency_preview/);

    const approved = engine.modelReviewContentDraft(draft.id, 'USR-MOD-101', {
      approved: true,
      notes: 'Aprobado para publicación en galería pública'
    });

    assert.equal(approved.status, 'APPROVED');
    assert.equal(approved.notes, 'Aprobado para publicación en galería pública');
  });

  it('14. Portal de Transparencia de Comisiones: cálculo exacto sin deducciones ocultas', () => {
    const engine = new AgencyTalentEngine();
    const contract = engine.getModelContracts('USR-MOD-101')[0];

    const record = engine.calculatePeriodCommissions(contract.id, '2026-11-Q2', 10000000); // 10M COP

    assert.equal(record.grossEarningsCop, 10000000);
    assert.equal(record.commissionRate, 0.15);
    assert.equal(record.agencyCommissionCop, 1500000); // 15%
    assert.equal(record.modelNetEarningsCop, 8500000); // 85% neto garantizado a la modelo
    assert.equal(record.status, 'CALCULATED');
  });

  it('15. Centro Anti-Coacción: registro confidencial de denuncias por retención de credenciales o presiones', () => {
    const engine = new AgencyTalentEngine();
    const report = engine.reportCoercion({
      reporterModelId: 'USR-MOD-101',
      reportedAgencyId: 'ag_lux_talent_01',
      category: 'CREDENTIAL_WITHHOLDING',
      description: 'Representante exigió acceso a la contraseña personal de la cuenta de transmisión.'
    });

    assert.ok(report.id);
    assert.equal(report.status, 'UNDER_REVIEW_HITL');
    assert.equal(report.category, 'CREDENTIAL_WITHHOLDING');

    // AI Talent Manager responde consultas de agenda
    const aiAnswer = engine.askAiTalentManager('¿Cuáles son los mejores horarios para transmitir?', 'USR-MOD-101');
    assert.match(aiAnswer.response, /21:00 a 01:00 COT/);
    assert.ok(aiAnswer.suggestions.length >= 1);
  });
});
