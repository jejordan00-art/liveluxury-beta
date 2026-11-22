import crypto from 'node:crypto';

export interface RepresentationPermissions {
  canViewAggregatedMetrics: boolean;
  canProposeCalendarEvents: boolean;
  canScheduleCollaborations: boolean;
  canPrepareContentDrafts: boolean;
  canManageMarketplaceProjects: boolean;
}

export interface AgencyProfile {
  id: string;
  commercialName: string;
  taxId: string;
  legalRepresentative: string;
  country: string;
  languages: string[];
  specialties: string[];
  description: string;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  isApproved: boolean;
  activeTalentsCount: number;
  createdAt: string;
}

export interface TalentInvitation {
  id: string;
  agencyId: string;
  agencyName: string;
  modelId: string;
  modelName: string;
  offeredCommissionRate: number; // e.g. 0.15 = 15%
  servicesDescription: string;
  requestedPermissions: RepresentationPermissions;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
  createdAt: string;
}

export interface RepresentationContract {
  id: string;
  invitationId: string;
  agencyId: string;
  modelId: string;
  commissionRate: number;
  grantedPermissions: RepresentationPermissions;
  status: 'ACTIVE' | 'TERMINATION_REQUESTED' | 'TERMINATED';
  contractHashSha256: string;
  signedAt: string;
  terminatedAt?: string;
}

export interface CollaborationProposal {
  id: string;
  initiatorAgencyId: string;
  modelAId: string;
  modelBId: string;
  title: string;
  description: string;
  proposedDate: string;
  modelAConsent: boolean;
  modelBConsent: boolean;
  status: 'PENDING_CONSENT' | 'CONFIRMED' | 'REJECTED' | 'CANCELLED';
  createdAt: string;
}

export interface ContentDraft {
  id: string;
  agencyId: string;
  modelId: string;
  title: string;
  mediaUrl: string;
  previewUrl: string;
  status: 'DRAFT' | 'PENDING_MODEL_APPROVAL' | 'APPROVED' | 'REJECTED';
  notes?: string;
  createdAt: string;
}

export interface CommissionRecord {
  id: string;
  agencyId: string;
  modelId: string;
  contractId: string;
  period: string;
  grossEarningsCop: number;
  commissionRate: number;
  agencyCommissionCop: number;
  modelNetEarningsCop: number;
  status: 'CALCULATED' | 'DISBURSED_SANDBOX';
  calculatedAt: string;
}

export interface CoercionReport {
  id: string;
  reporterModelId: string;
  reportedAgencyId: string;
  category: 'CREDENTIAL_WITHHOLDING' | 'THREATS' | 'FINANCIAL_COERCION' | 'UNAUTHORIZED_CONTENT';
  description: string;
  status: 'UNDER_REVIEW_HITL' | 'PROTECTION_ENFORCED' | 'RESOLVED';
  reportedAt: string;
}

export class AgencyTalentEngine {
  private agencies: Map<string, AgencyProfile> = new Map();
  private invitations: Map<string, TalentInvitation> = new Map();
  private contracts: Map<string, RepresentationContract> = new Map();
  private collaborations: Map<string, CollaborationProposal> = new Map();
  private contentDrafts: Map<string, ContentDraft> = new Map();
  private commissions: Map<string, CommissionRecord> = new Map();
  private coercionReports: Map<string, CoercionReport> = new Map();

  constructor() {
    this.seedInitialAgencyData();
  }

  private seedInitialAgencyData(): void {
    const seedAgency: AgencyProfile = {
      id: 'ag_lux_talent_01',
      commercialName: 'Elite Creator Talent & Management Colombia',
      taxId: '901.458.712-4',
      legalRepresentative: 'Laura Victoria Gómez',
      country: 'Colombia',
      languages: ['es', 'en'],
      specialties: ['Relaciones Públicas', 'Producción Audiovisual', 'Networking Internacional'],
      description: 'Agencia boutique especializada en desarrollo de marca personal, optimización de transmisiones y contratos publicitarios.',
      verificationStatus: 'VERIFIED',
      isApproved: true,
      activeTalentsCount: 14,
      createdAt: new Date().toISOString()
    };
    this.agencies.set(seedAgency.id, seedAgency);

    const seedContract: RepresentationContract = {
      id: 'ct_rep_seed_01',
      invitationId: 'inv_seed_01',
      agencyId: seedAgency.id,
      modelId: 'USR-MOD-101',
      commissionRate: 0.15, // 15%
      grantedPermissions: {
        canViewAggregatedMetrics: true,
        canProposeCalendarEvents: true,
        canScheduleCollaborations: true,
        canPrepareContentDrafts: true,
        canManageMarketplaceProjects: true
      },
      status: 'ACTIVE',
      contractHashSha256: crypto.createHash('sha256').update('seed_contract_hash').digest('hex'),
      signedAt: new Date().toISOString()
    };
    this.contracts.set(seedContract.id, seedContract);

    const seedCommission: CommissionRecord = {
      id: 'comm_seed_01',
      agencyId: seedAgency.id,
      modelId: 'USR-MOD-101',
      contractId: seedContract.id,
      period: '2026-11-Q1',
      grossEarningsCop: 8500000,
      commissionRate: 0.15,
      agencyCommissionCop: 1275000,
      modelNetEarningsCop: 7225000,
      status: 'CALCULATED',
      calculatedAt: new Date().toISOString()
    };
    this.commissions.set(seedCommission.id, seedCommission);
  }

  // --- Agency Registration & Verification ---
  public registerAgency(data: {
    commercialName: string;
    taxId: string;
    legalRepresentative: string;
    country: string;
    languages: string[];
    specialties: string[];
    description: string;
  }): { success: boolean; agencyId?: string; error?: string } {
    if (!data.commercialName || !data.taxId || !data.legalRepresentative) {
      return { success: false, error: 'Nombre comercial, NIT/Tax ID y representante legal son campos requeridos.' };
    }

    const agencyId = `ag_${crypto.randomUUID()}`;
    const newAgency: AgencyProfile = {
      id: agencyId,
      commercialName: data.commercialName,
      taxId: data.taxId,
      legalRepresentative: data.legalRepresentative,
      country: data.country || 'Colombia',
      languages: data.languages || ['es'],
      specialties: data.specialties || ['Gestión de Talentos'],
      description: data.description || '',
      verificationStatus: 'PENDING',
      isApproved: false,
      activeTalentsCount: 0,
      createdAt: new Date().toISOString()
    };

    this.agencies.set(agencyId, newAgency);
    return { success: true, agencyId };
  }

  public verifyAgency(agencyId: string, approve: boolean): AgencyProfile {
    const agency = this.agencies.get(agencyId);
    if (!agency) {
      throw new Error(`Agencia ${agencyId} no encontrada`);
    }

    agency.isApproved = approve;
    agency.verificationStatus = approve ? 'VERIFIED' : 'REJECTED';
    return agency;
  }

  // --- Talent Invitations ---
  public sendTalentInvitation(data: {
    agencyId: string;
    modelId: string;
    modelName: string;
    offeredCommissionRate: number;
    servicesDescription: string;
    requestedPermissions: RepresentationPermissions;
  }): TalentInvitation {
    const agency = this.agencies.get(data.agencyId);
    if (!agency || !agency.isApproved) {
      throw new Error('Solo agencias verificadas y aprobadas pueden invitar talentos.');
    }

    if (data.offeredCommissionRate < 0.05 || data.offeredCommissionRate > 0.35) {
      throw new Error('El porcentaje de comisión debe estar entre el 5% y el 35%.');
    }

    const invitationId = `inv_${crypto.randomUUID()}`;
    const invitation: TalentInvitation = {
      id: invitationId,
      agencyId: data.agencyId,
      agencyName: agency.commercialName,
      modelId: data.modelId,
      modelName: data.modelName,
      offeredCommissionRate: data.offeredCommissionRate,
      servicesDescription: data.servicesDescription,
      requestedPermissions: data.requestedPermissions,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };

    this.invitations.set(invitationId, invitation);
    return invitation;
  }

  public respondTalentInvitation(invitationId: string, modelId: string, accept: boolean): {
    invitation: TalentInvitation;
    contract?: RepresentationContract;
  } {
    const invitation = this.invitations.get(invitationId);
    if (!invitation) {
      throw new Error('Invitación no encontrada.');
    }
    if (invitation.modelId !== modelId) {
      throw new Error('No autorizado para responder a esta invitación.');
    }
    if (invitation.status !== 'PENDING') {
      throw new Error(`La invitación ya se encuentra en estado ${invitation.status}`);
    }

    if (!accept) {
      invitation.status = 'REJECTED';
      return { invitation };
    }

    invitation.status = 'ACCEPTED';

    const contractId = `ct_rep_${crypto.randomUUID()}`;
    const contractHash = crypto.createHash('sha256')
      .update(`${contractId}:${invitation.agencyId}:${modelId}:${invitation.offeredCommissionRate}:${Date.now()}`)
      .digest('hex');

    const contract: RepresentationContract = {
      id: contractId,
      invitationId,
      agencyId: invitation.agencyId,
      modelId,
      commissionRate: invitation.offeredCommissionRate,
      grantedPermissions: { ...invitation.requestedPermissions },
      status: 'ACTIVE',
      contractHashSha256: contractHash,
      signedAt: new Date().toISOString()
    };

    this.contracts.set(contractId, contract);

    const agency = this.agencies.get(invitation.agencyId);
    if (agency) {
      agency.activeTalentsCount += 1;
    }

    return { invitation, contract };
  }

  // --- Creator Control, Permissions & Autonomy ---
  public updateModelPermissions(contractId: string, modelId: string, permissions: Partial<RepresentationPermissions>): RepresentationContract {
    const contract = this.contracts.get(contractId);
    if (!contract || contract.modelId !== modelId) {
      throw new Error('No autorizado para modificar los permisos de este contrato.');
    }

    contract.grantedPermissions = {
      ...contract.grantedPermissions,
      ...permissions
    };

    return contract;
  }

  // --- Offboarding & Exit Center ---
  public requestOffboarding(contractId: string, modelId: string): RepresentationContract {
    const contract = this.contracts.get(contractId);
    if (!contract || contract.modelId !== modelId) {
      throw new Error('No autorizado para solicitar la desvinculación de este contrato.');
    }

    contract.status = 'TERMINATED';
    contract.terminatedAt = new Date().toISOString();

    // Revoke all permissions immediately
    contract.grantedPermissions = {
      canViewAggregatedMetrics: false,
      canProposeCalendarEvents: false,
      canScheduleCollaborations: false,
      canPrepareContentDrafts: false,
      canManageMarketplaceProjects: false
    };

    const agency = this.agencies.get(contract.agencyId);
    if (agency && agency.activeTalentsCount > 0) {
      agency.activeTalentsCount -= 1;
    }

    return contract;
  }

  // --- Collaboration Request Center ---
  public proposeCollaboration(data: {
    initiatorAgencyId: string;
    modelAId: string;
    modelBId: string;
    title: string;
    description: string;
    proposedDate: string;
  }): CollaborationProposal {
    const collabId = `collab_${crypto.randomUUID()}`;
    const proposal: CollaborationProposal = {
      id: collabId,
      initiatorAgencyId: data.initiatorAgencyId,
      modelAId: data.modelAId,
      modelBId: data.modelBId,
      title: data.title,
      description: data.description,
      proposedDate: data.proposedDate,
      modelAConsent: true, // Initiator consents
      modelBConsent: false,
      status: 'PENDING_CONSENT',
      createdAt: new Date().toISOString()
    };

    this.collaborations.set(collabId, proposal);
    return proposal;
  }

  public respondCollaborationConsent(collabId: string, modelId: string, consent: boolean): CollaborationProposal {
    const collab = this.collaborations.get(collabId);
    if (!collab) {
      throw new Error('Propuesta de colaboración no encontrada.');
    }
    if (collab.modelBId !== modelId && collab.modelAId !== modelId) {
      throw new Error('No autorizado para otorgar consentimiento en esta colaboración.');
    }

    if (!consent) {
      collab.status = 'REJECTED';
      return collab;
    }

    if (collab.modelBId === modelId) {
      collab.modelBConsent = true;
    }
    if (collab.modelAId === modelId) {
      collab.modelAConsent = true;
    }

    if (collab.modelAConsent && collab.modelBConsent) {
      collab.status = 'CONFIRMED';
    }

    return collab;
  }

  // --- Content Approval Workflow ---
  public submitContentDraft(data: {
    agencyId: string;
    modelId: string;
    title: string;
    mediaUrl: string;
  }): ContentDraft {
    const draftId = `draft_${crypto.randomUUID()}`;
    const draft: ContentDraft = {
      id: draftId,
      agencyId: data.agencyId,
      modelId: data.modelId,
      title: data.title,
      mediaUrl: data.mediaUrl,
      previewUrl: `${data.mediaUrl}?watermark=agency_preview`,
      status: 'PENDING_MODEL_APPROVAL',
      createdAt: new Date().toISOString()
    };

    this.contentDrafts.set(draftId, draft);
    return draft;
  }

  public modelReviewContentDraft(draftId: string, modelId: string, decision: {
    approved: boolean;
    notes?: string;
  }): ContentDraft {
    const draft = this.contentDrafts.get(draftId);
    if (!draft || draft.modelId !== modelId) {
      throw new Error('No autorizado para dictaminar este borrador de contenido.');
    }

    draft.status = decision.approved ? 'APPROVED' : 'REJECTED';
    draft.notes = decision.notes;
    return draft;
  }

  // --- Commission Transparency & Calculation ---
  public calculatePeriodCommissions(contractId: string, period: string, grossEarningsCop: number): CommissionRecord {
    const contract = this.contracts.get(contractId);
    if (!contract || contract.status !== 'ACTIVE') {
      throw new Error('Contrato de representación inactivo o no encontrado.');
    }

    const agencyCommissionCop = Math.round(grossEarningsCop * contract.commissionRate);
    const modelNetEarningsCop = grossEarningsCop - agencyCommissionCop;

    const commId = `comm_${crypto.randomUUID()}`;
    const record: CommissionRecord = {
      id: commId,
      agencyId: contract.agencyId,
      modelId: contract.modelId,
      contractId,
      period,
      grossEarningsCop,
      commissionRate: contract.commissionRate,
      agencyCommissionCop,
      modelNetEarningsCop,
      status: 'CALCULATED',
      calculatedAt: new Date().toISOString()
    };

    this.commissions.set(commId, record);
    return record;
  }

  // --- Anti-Coercion & Whistleblower Protection ---
  public reportCoercion(data: {
    reporterModelId: string;
    reportedAgencyId: string;
    category: 'CREDENTIAL_WITHHOLDING' | 'THREATS' | 'FINANCIAL_COERCION' | 'UNAUTHORIZED_CONTENT';
    description: string;
  }): CoercionReport {
    const reportId = `rep_coerc_${crypto.randomUUID()}`;
    const report: CoercionReport = {
      id: reportId,
      reporterModelId: data.reporterModelId,
      reportedAgencyId: data.reportedAgencyId,
      category: data.category,
      description: data.description,
      status: 'UNDER_REVIEW_HITL',
      reportedAt: new Date().toISOString()
    };

    this.coercionReports.set(reportId, report);
    return report;
  }

  // --- AI Talent Manager & Agency Assistant ---
  public askAiTalentManager(query: string, modelId: string): {
    response: string;
    suggestions: string[];
  } {
    const q = query.toLowerCase();
    if (q.includes('horario') || q.includes('transmitir') || q.includes('hora')) {
      return {
        response: 'Según los datos de audiencia agregada en Colombia y Suramérica, las franjas de mayor afluencia y menor congestión para tu categoría son de 21:00 a 01:00 COT. Proponer shows temáticos en esas horas aumenta la conversión de propinas.',
        suggestions: ['Programar evento en calendario compartido', 'Proponer show VIP especial', 'Revisar metas del Tip Menu']
      };
    }
    if (q.includes('comision') || q.includes('ganancia') || q.includes('pago')) {
      return {
        response: 'Tu contrato activo estipula una comisión del 15% para la agencia. Tus ganancias netas del 85% se concilian directamente en tu billetera principal sin retenciones adicionales no autorizadas.',
        suggestions: ['Ver desglose en Portal de Transparencia', 'Descargar comprobante en PDF', 'Contactar a soporte financiero']
      };
    }

    return {
      response: 'Como tu AI Talent Manager, superviso tu agenda, optimizo tus colaboraciones y garantizo el respeto irrestricto de tu autonomía y consentimientos.',
      suggestions: ['Consultar colaboraciones pendientes', 'Revisar borradores de contenido', 'Ver estado de permisos de agencia']
    };
  }

  // --- Getters for Overview & API ---
  public getOverview(): {
    totalAgencies: number;
    totalVerifiedAgencies: number;
    activeContracts: number;
    pendingInvitations: number;
    activeCollaborations: number;
  } {
    const verified = Array.from(this.agencies.values()).filter(a => a.isApproved).length;
    const active = Array.from(this.contracts.values()).filter(c => c.status === 'ACTIVE').length;
    const pendingInv = Array.from(this.invitations.values()).filter(i => i.status === 'PENDING').length;
    const activeCollabs = Array.from(this.collaborations.values()).filter(col => col.status === 'CONFIRMED').length;

    return {
      totalAgencies: this.agencies.size,
      totalVerifiedAgencies: verified,
      activeContracts: active,
      pendingInvitations: pendingInv,
      activeCollaborations: activeCollabs
    };
  }

  public getAgency(agencyId: string): AgencyProfile | undefined {
    return this.agencies.get(agencyId);
  }

  public getAllAgencies(): AgencyProfile[] {
    return Array.from(this.agencies.values());
  }

  public getModelContracts(modelId: string): RepresentationContract[] {
    return Array.from(this.contracts.values()).filter(c => c.modelId === modelId);
  }

  public getModelCommissions(modelId: string): CommissionRecord[] {
    return Array.from(this.commissions.values()).filter(c => c.modelId === modelId);
  }

  public getModelInvitations(modelId: string): TalentInvitation[] {
    return Array.from(this.invitations.values()).filter(i => i.modelId === modelId);
  }

  public getModelCollaborations(modelId: string): CollaborationProposal[] {
    return Array.from(this.collaborations.values()).filter(col => col.modelAId === modelId || col.modelBId === modelId);
  }
}

export const agencyTalentEngine = new AgencyTalentEngine();
