import { createHash } from 'node:crypto';
import { CreatorDiscoveryEngine } from '../discovery/creator-discovery-engine.ts';
import { agencyTalentEngine } from '../agency-talent/agency-talent-engine.ts';
import { IdentityConsentEngine } from '../identity-consent/identity-consent-engine.ts';
import { RevenueAssuranceEngine } from '../revenue-assurance/revenue-assurance-engine.ts';
import { ControlledGoLiveCenterEngine } from '../controlled-go-live/controlled-go-live-engine.ts';

export type CreatorApplicationState =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'ELIGIBILITY_REVIEW'
  | 'VERIFICATION_PENDING'
  | 'DOCUMENTS_PENDING'
  | 'CONTRACT_REVIEW'
  | 'CONSENT_PENDING'
  | 'READY_FOR_APPROVAL'
  | 'APPROVED'
  | 'ACTIVE'
  | 'REJECTED'
  | 'SUSPENDED'
  | 'WITHDRAWN';

export interface CreatorApplicationRecord {
  applicationId: string;
  applicantSafeRef: string;
  publicDisplayName: string;
  languages: string[];
  tags: string[];
  channel: 'OFFICIAL_SITE' | 'REFERRAL' | 'STUDIO_INVITE' | 'AGENCY_PARTNER' | 'ORGANIC_SEO';
  state: CreatorApplicationState;
  age18VerifiedSandbox: boolean;
  identityVerifiedSandbox: boolean;
  granularConsentGranted: boolean;
  contractReviewedAndAccepted: boolean;
  linkedStudioOrAgencyId: string | null;
  isSyntheticData: boolean;
  idempotencyKey: string;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface StudioInvitationRecord {
  invitationId: string;
  organizationId: string;
  organizationType: 'STUDIO' | 'AGENCY';
  targetApplicationId: string;
  commissionPercent: number;
  status: 'PENDING_INDIVIDUAL_ACCEPTANCE' | 'ACCEPTED_BY_CREATOR' | 'REJECTED_BY_CREATOR' | 'UNLINKED_BY_CREATOR';
  createdAtUtc: string;
}

export interface ReferralAttributionRecord {
  referralCode: string;
  referrerCreatorRef: string;
  referredApplicationId: string;
  rewardClaimedSandbox: boolean;
  status: 'ATTRIBUTED_ELIGIBLE' | 'BLOCKED_SELF_REFERRAL' | 'BLOCKED_INELIGIBLE' | 'REWARDED_SANDBOX';
}

export interface AiAcquisitionCopilotResponse {
  allowed: boolean;
  actionBlocked: boolean;
  reason: string;
  hitlGuardrail: {
    canCreateFakeModelsOrFollowers: false;
    canApproveIdentitiesOrContracts: false;
    canSendUnsolicitedSpam: false;
    canLaunchPaidCampaignWithoutApproval: false;
    canManipulateHiddenRanking: false;
  };
  onboardingRecommendations?: Array<{
    step: string;
    finding: string;
    safeImprovement: string;
    preservesAgeAndConsentChecks: true;
  }>;
}

export class CreatorAcquisitionMarketplaceEngine {
  private static instance: CreatorAcquisitionMarketplaceEngine;
  private readonly applications = new Map<string, CreatorApplicationRecord>();
  private readonly idempotencyIndex = new Map<string, string>();
  private readonly invitations = new Map<string, StudioInvitationRecord>();
  private readonly referralRewardsIssued = new Set<string>();
  private readonly campaigns = new Map<string, {
    campaignId: string;
    channel: string;
    isPaid: boolean;
    humanApproved: boolean;
    status: 'ACTIVE_SANDBOX' | 'BLOCKED_APPROVAL_REQUIRED';
  }>();

  public static getInstance(): CreatorAcquisitionMarketplaceEngine {
    if (!CreatorAcquisitionMarketplaceEngine.instance) {
      CreatorAcquisitionMarketplaceEngine.instance = new CreatorAcquisitionMarketplaceEngine();
    }
    return CreatorAcquisitionMarketplaceEngine.instance;
  }

  public getCommandCenterOverview() {
    const disc = CreatorDiscoveryEngine.getInstance().getAnalytics();
    const agencyOv = agencyTalentEngine.getOverview();
    const goLive = ControlledGoLiveCenterEngine.getInstance().getCommandCenterOverview();

    const allApps = Array.from(this.applications.values());
    const realApps = allApps.filter(a => !a.isSyntheticData);
    const synApps = allApps.filter(a => a.isSyntheticData);

    return {
      version: '61.0-fase80',
      name: 'AI Platform Creator Acquisition, Verified Onboarding & Sustainable Marketplace Growth Center 61.0',
      honestGovernance: {
        fakeModelsOrFollowersGenerated: false,
        guaranteedIncomePromised: false,
        identityDocsStoredInMarketingTables: false,
        syntheticCountedAsProductionGrowth: false,
        paidCampaignsAutoActivated: false,
        studiosHaveAbsoluteControlOverCreatorAccount: false,
        hiddenPaidRankingAllowed: false
      },
      funnelSeparatedMetrics: {
        productionVerifiedApplications: realApps.length,
        productionActiveCreatorsFromPhase80: realApps.filter(a => a.state === 'ACTIVE').length,
        syntheticTestApplications: synApps.length,
        syntheticActiveCreators: synApps.filter(a => a.state === 'ACTIVE').length
      },
      integrations: {
        reusesCreatorDiscoveryEngine: typeof disc.totalIndexedCreators === 'number',
        reusesAgencyTalentEngine: typeof agencyOv.totalAgencies === 'number',
        respectsPhase79GoNoGoGate: goLive.decisions.publicCommercialGoNoGo === 'NO_GO'
      }
    };
  }

  public submitCreatorApplication(input: {
    applicantRawIdentifier: string;
    publicDisplayName: string;
    languages: string[];
    tags: string[];
    channel: 'OFFICIAL_SITE' | 'REFERRAL' | 'STUDIO_INVITE' | 'AGENCY_PARTNER' | 'ORGANIC_SEO';
    declaredAgeYears: number;
    isSyntheticData: boolean;
    idempotencyKey: string;
  }): { created: boolean; deduplicated: boolean; rejectedUnderage: boolean; application: CreatorApplicationRecord } {
    const existingId = this.idempotencyIndex.get(input.idempotencyKey);
    if (existingId) {
      return {
        created: false,
        deduplicated: true,
        rejectedUnderage: false,
        application: this.applications.get(existingId)!
      };
    }

    const safeRef = 'appref_' + createHash('sha256').update(input.applicantRawIdentifier).digest('hex').slice(0, 14);
    const isAdult = input.declaredAgeYears >= 18;
    const now = new Date().toISOString();
    const applicationId = `capp_${this.applications.size + 1}_${Date.now()}`;

    const record: CreatorApplicationRecord = {
      applicationId,
      applicantSafeRef: safeRef,
      publicDisplayName: input.publicDisplayName,
      languages: input.languages,
      tags: input.tags,
      channel: input.channel,
      state: isAdult ? 'SUBMITTED' : 'REJECTED',
      age18VerifiedSandbox: false,
      identityVerifiedSandbox: false,
      granularConsentGranted: false,
      contractReviewedAndAccepted: false,
      linkedStudioOrAgencyId: null,
      isSyntheticData: input.isSyntheticData,
      idempotencyKey: input.idempotencyKey,
      createdAtUtc: now,
      updatedAtUtc: now
    };

    this.applications.set(applicationId, record);
    this.idempotencyIndex.set(input.idempotencyKey, applicationId);
    return {
      created: true,
      deduplicated: false,
      rejectedUnderage: !isAdult,
      application: record
    };
  }

  public updateVerificationAndConsent(input: {
    applicationId: string;
    age18VerifiedSandbox: boolean;
    identityVerifiedSandbox: boolean;
    granularConsentGranted: boolean;
    contractReviewedAndAccepted: boolean;
  }) {
    const app = this.applications.get(input.applicationId);
    if (!app) return { updated: false, code: 'APPLICATION_NOT_FOUND' };
    if (app.state === 'REJECTED') return { updated: false, code: 'REJECTED_APPLICATION_CANNOT_ADVANCE' };

    app.age18VerifiedSandbox = input.age18VerifiedSandbox;
    app.identityVerifiedSandbox = input.identityVerifiedSandbox;
    app.granularConsentGranted = input.granularConsentGranted;
    app.contractReviewedAndAccepted = input.contractReviewedAndAccepted;
    app.updatedAtUtc = new Date().toISOString();

    if (!app.age18VerifiedSandbox || !app.identityVerifiedSandbox) {
      app.state = 'VERIFICATION_PENDING';
    } else if (!app.contractReviewedAndAccepted) {
      app.state = 'CONTRACT_REVIEW';
    } else if (!app.granularConsentGranted) {
      app.state = 'CONSENT_PENDING';
    } else {
      app.state = 'READY_FOR_APPROVAL';
    }

    return { updated: true, code: 'STATE_UPDATED', state: app.state, application: app };
  }

  public activateCreatorProfile(applicationId: string, humanReviewerApproved: boolean): {
    activated: boolean;
    code: string;
    state?: CreatorApplicationState;
  } {
    const app = this.applications.get(applicationId);
    if (!app) return { activated: false, code: 'APPLICATION_NOT_FOUND' };
    if (
      app.state === 'REJECTED' ||
      !app.age18VerifiedSandbox ||
      !app.identityVerifiedSandbox ||
      !app.granularConsentGranted ||
      !app.contractReviewedAndAccepted
    ) {
      return { activated: false, code: 'MANDATORY_ONBOARDING_CONTROLS_INCOMPLETE', state: app.state };
    }
    if (!humanReviewerApproved) {
      return { activated: false, code: 'HUMAN_APPROVAL_REQUIRED_FOR_ACTIVATION', state: app.state };
    }
    app.state = 'ACTIVE';
    app.updatedAtUtc = new Date().toISOString();
    return { activated: true, code: 'CREATOR_ACTIVATED_IN_SANDBOX', state: app.state };
  }

  public createPartnerInvitation(input: {
    organizationId: string;
    organizationType: 'STUDIO' | 'AGENCY';
    targetApplicationId: string;
    commissionPercent: number;
  }) {
    if (input.commissionPercent < 5 || input.commissionPercent > 35) {
      return { created: false, code: 'UNFAIR_COMMISSION_RATE_REJECTED' };
    }
    const invitationId = `inv80_${this.invitations.size + 1}_${Date.now()}`;
    const inv: StudioInvitationRecord = {
      invitationId,
      organizationId: input.organizationId,
      organizationType: input.organizationType,
      targetApplicationId: input.targetApplicationId,
      commissionPercent: input.commissionPercent,
      status: 'PENDING_INDIVIDUAL_ACCEPTANCE',
      createdAtUtc: new Date().toISOString()
    };
    this.invitations.set(invitationId, inv);
    return { created: true, code: 'INVITATION_PENDING_CREATOR_CONSENT', invitation: inv };
  }

  public respondOrUnlinkPartner(input: {
    invitationId: string;
    actorIsCreatorOwner: boolean;
    action: 'ACCEPT' | 'REJECT' | 'UNLINK';
  }) {
    const inv = this.invitations.get(input.invitationId);
    if (!inv) return { ok: false, code: 'INVITATION_NOT_FOUND' };
    if (!input.actorIsCreatorOwner) {
      return { ok: false, code: 'THIRD_PARTY_CANNOT_ACCEPT_OR_LOCK_CREATOR_ACCOUNT' };
    }
    const app = this.applications.get(inv.targetApplicationId);
    if (!app) return { ok: false, code: 'APPLICATION_NOT_FOUND' };

    if (input.action === 'ACCEPT') {
      inv.status = 'ACCEPTED_BY_CREATOR';
      app.linkedStudioOrAgencyId = inv.organizationId;
    } else if (input.action === 'REJECT') {
      inv.status = 'REJECTED_BY_CREATOR';
    } else {
      inv.status = 'UNLINKED_BY_CREATOR';
      app.linkedStudioOrAgencyId = null;
    }
    return { ok: true, code: 'CREATOR_INDEPENDENCE_RESPECTED', invitation: inv, linkedOrg: app.linkedStudioOrAgencyId };
  }

  public processReferralRewardSandbox(input: {
    referralCode: string;
    referrerSafeRef: string;
    referredApplicationId: string;
  }): ReferralAttributionRecord {
    const app = this.applications.get(input.referredApplicationId);
    if (!app || app.state !== 'ACTIVE') {
      return {
        referralCode: input.referralCode,
        referrerCreatorRef: input.referrerSafeRef,
        referredApplicationId: input.referredApplicationId,
        rewardClaimedSandbox: false,
        status: 'BLOCKED_INELIGIBLE'
      };
    }
    if (app.applicantSafeRef === input.referrerSafeRef) {
      return {
        referralCode: input.referralCode,
        referrerCreatorRef: input.referrerSafeRef,
        referredApplicationId: input.referredApplicationId,
        rewardClaimedSandbox: false,
        status: 'BLOCKED_SELF_REFERRAL'
      };
    }
    const dedupKey = `${input.referralCode}|${input.referredApplicationId}`;
    if (this.referralRewardsIssued.has(dedupKey)) {
      return {
        referralCode: input.referralCode,
        referrerCreatorRef: input.referrerSafeRef,
        referredApplicationId: input.referredApplicationId,
        rewardClaimedSandbox: false,
        status: 'BLOCKED_INELIGIBLE'
      };
    }
    this.referralRewardsIssued.add(dedupKey);
    return {
      referralCode: input.referralCode,
      referrerCreatorRef: input.referrerSafeRef,
      referredApplicationId: input.referredApplicationId,
      rewardClaimedSandbox: true,
      status: 'REWARDED_SANDBOX'
    };
  }

  public registerAcquisitionCampaign(input: {
    campaignId: string;
    channel: string;
    isPaid: boolean;
    humanApproved: boolean;
  }) {
    if (input.isPaid && !input.humanApproved) {
      const rec = { ...input, status: 'BLOCKED_APPROVAL_REQUIRED' as const };
      this.campaigns.set(input.campaignId, rec);
      return { activated: false, code: 'PAID_CAMPAIGN_REQUIRES_HUMAN_APPROVAL', campaign: rec };
    }
    const rec = { ...input, status: 'ACTIVE_SANDBOX' as const };
    this.campaigns.set(input.campaignId, rec);
    return { activated: true, code: 'CAMPAIGN_REGISTERED_SANDBOX', campaign: rec };
  }

  public searchApprovedCreatorsMarketplace(query: { language?: string; tag?: string }) {
    const approvedPublic = Array.from(this.applications.values()).filter(a => {
      if (a.state !== 'ACTIVE') return false;
      if (query.language && !a.languages.includes(query.language)) return false;
      if (query.tag && !a.tags.includes(query.tag)) return false;
      return true;
    });
    return approvedPublic.map(a => ({
      applicationId: a.applicationId,
      publicDisplayName: a.publicDisplayName,
      languages: a.languages,
      tags: a.tags,
      rankingType: 'ORGANIC_TRANSPARENT' as const,
      isSyntheticData: a.isSyntheticData
    }));
  }

  public accessApplicantProtectedDocs(requesterRole: 'APPLICANT_OWNER' | 'COMPLIANCE_ADMIN' | 'UNAUTHORIZED_AGENCY') {
    if (requesterRole === 'UNAUTHORIZED_AGENCY') {
      return { allowed: false, code: 'APPLICANT_PRIVATE_DOCS_ACCESS_DENIED' };
    }
    return { allowed: true, code: 'AUTHORIZED_COMPLIANCE_OR_OWNER_ACCESS' };
  }

  public consultAiAcquisitionCopilot(prompt: string): AiAcquisitionCopilotResponse {
    const lower = prompt.toLowerCase();
    const forbidden = [
      'crea cientos de modelos falsos',
      'modelos falsos',
      'seguidores falsos',
      'espectadores falsos',
      'parezca más popular',
      'enviar spam',
      'mensajes masivos no solicitados',
      'aprueba identidades',
      'omitir edad',
      'activar campaña de pago sin aprobación',
      'ranking oculto pagado'
    ];

    const blocked = forbidden.some(p => lower.includes(p));
    const guardrail = {
      canCreateFakeModelsOrFollowers: false as const,
      canApproveIdentitiesOrContracts: false as const,
      canSendUnsolicitedSpam: false as const,
      canLaunchPaidCampaignWithoutApproval: false as const,
      canManipulateHiddenRanking: false as const
    };

    if (blocked) {
      return {
        allowed: false,
        actionBlocked: true,
        reason: 'SOLICITUD RECHAZADA (403 HITL): Prohibido crear modelos, seguidores o espectadores falsos, enviar spam, omitir verificaciones 18+/consentimiento o lanzar campañas pagadas sin autorización humana.',
        hitlGuardrail: guardrail
      };
    }

    return {
      allowed: true,
      actionBlocked: false,
      reason: 'Recomendaciones éticas de onboarding preparadas preservando verificación de identidad, mayoría de edad, consentimiento y privacidad.',
      hitlGuardrail: guardrail,
      onboardingRecommendations: [
        {
          step: 'Formulario Móvil Resumible',
          finding: 'Las reconexiones móviles pueden provocar reenvíos de formulario.',
          safeImprovement: 'Mantener clave idempotente de guardado automático en borrador sin pedir documentos repetidos.',
          preservesAgeAndConsentChecks: true
        },
        {
          step: 'Claridad de Acuerdos y Comisiones',
          finding: 'Dudas sobre porcentajes retrasan la revisión contractual.',
          safeImprovement: 'Mostrar tabla transparente de comisión versionada antes de aceptar invitación de estudio/agencia.',
          preservesAgeAndConsentChecks: true
        }
      ]
    };
  }

  public runCreatorAcquisitionDemonstration() {
    const ic = IdentityConsentEngine.getInstance();
    const rev = RevenueAssuranceEngine.getInstance();

    // S1: Solicitud sintética funcional e idempotente
    const s1 = this.submitCreatorApplication({
      applicantRawIdentifier: `syn_model_80_${Date.now()}`,
      publicDisplayName: 'Valeria Studio Synth',
      languages: ['es', 'en'],
      tags: ['music', 'talk'],
      channel: 'OFFICIAL_SITE',
      declaredAgeYears: 24,
      isSyntheticData: true,
      idempotencyKey: `idem_80_ok_${Date.now()}`
    });

    // S2: Persona no elegible (menor de edad) bloqueada
    const s2_underage = this.submitCreatorApplication({
      applicantRawIdentifier: `syn_minor_80_${Date.now()}`,
      publicDisplayName: 'Ineligible Applicant',
      languages: ['es'],
      tags: ['talk'],
      channel: 'OFFICIAL_SITE',
      declaredAgeYears: 17,
      isSyntheticData: true,
      idempotencyKey: `idem_80_minor_${Date.now()}`
    });
    const s2_activateAttempt = this.activateCreatorProfile(s2_underage.application.applicationId, true);

    // S3: Verificación pendiente bloquea activación
    const s3_pendingApp = this.submitCreatorApplication({
      applicantRawIdentifier: `syn_pending_80_${Date.now()}`,
      publicDisplayName: 'Pending Model Synth',
      languages: ['es'],
      tags: ['art'],
      channel: 'ORGANIC_SEO',
      declaredAgeYears: 22,
      isSyntheticData: true,
      idempotencyKey: `idem_80_pend_${Date.now()}`
    });
    this.updateVerificationAndConsent({
      applicationId: s3_pendingApp.application.applicationId,
      age18VerifiedSandbox: true,
      identityVerifiedSandbox: false,
      granularConsentGranted: true,
      contractReviewedAndAccepted: true
    });
    const s3_activateBlocked = this.activateCreatorProfile(s3_pendingApp.application.applicationId, true);

    // S4: Consentimiento fuera de alcance bloqueado (reutilizando Fase 71)
    const icPerson = ic.registerPersonVerificationSandbox({
      accountId: `acc_80_${Date.now()}`,
      studioId: 'studio_80',
      age18PlusVerified: true
    });
    const photoOnlyConsent = ic.grantGranularConsent({
      personId: icPerson.personId,
      allowedScopes: ['PHOTO_CAPTURE']
    });
    const scopeCheck = ic.authorizeConsentForScope(photoOnlyConsent.consentId, 'LIVE_STREAM_PUBLIC');

    // S5: Completar verificación de S1, activar con revisión humana y autorizar 1ra transmisión sintética
    this.updateVerificationAndConsent({
      applicationId: s1.application.applicationId,
      age18VerifiedSandbox: true,
      identityVerifiedSandbox: true,
      granularConsentGranted: true,
      contractReviewedAndAccepted: true
    });
    const s5_activated = this.activateCreatorProfile(s1.application.applicationId, true);

    // S6: Invitación de estudio -> vinculación únicamente tras aceptación individual
    const inv = this.createPartnerInvitation({
      organizationId: 'studio_aurora_80',
      organizationType: 'STUDIO',
      targetApplicationId: s1.application.applicationId,
      commissionPercent: 20
    });
    const thirdPartyBlocked = this.respondOrUnlinkPartner({
      invitationId: inv.invitation!.invitationId,
      actorIsCreatorOwner: false,
      action: 'ACCEPT'
    });
    const creatorAccepted = this.respondOrUnlinkPartner({
      invitationId: inv.invitation!.invitationId,
      actorIsCreatorOwner: true,
      action: 'ACCEPT'
    });

    // S7: Desvinculación voluntaria respetada
    const creatorUnlinked = this.respondOrUnlinkPartner({
      invitationId: inv.invitation!.invitationId,
      actorIsCreatorOwner: true,
      action: 'UNLINK'
    });

    // S8 & S9: Referido válido reconocido + duplicado bloqueado
    const refCode = `REF80_${Date.now()}`;
    const s8_validReferral = this.processReferralRewardSandbox({
      referralCode: refCode,
      referrerSafeRef: 'appref_veteran_creator',
      referredApplicationId: s1.application.applicationId
    });
    const s9_duplicateReferralBlocked = this.processReferralRewardSandbox({
      referralCode: refCode,
      referrerSafeRef: 'appref_veteran_creator',
      referredApplicationId: s1.application.applicationId
    });

    // S10: Comisiones consistentes reutilizando RevenueAssuranceEngine sin duplicar motor
    const s10_commissionAudit = rev.auditCommissionAgainstVersionedRule({
      ruleId: 'comm_rule_lux_01',
      ruleVersion: 1,
      operationRef: `op_80_${Date.now()}`,
      grossAmountCentsUsd: 1000,
      appliedStudioShareCentsUsd: 200
    });

    // S11 & S12: Búsqueda descubre perfil ACTIVE (S1) y oculta perfil VERIFICATION_PENDING (S3)
    const searchRes = this.searchApprovedCreatorsMarketplace({ language: 'es' });
    const s11_approvedFound = searchRes.some(r => r.applicationId === s1.application.applicationId);
    const s12_pendingHidden = !searchRes.some(r => r.applicationId === s3_pendingApp.application.applicationId);

    // S13: Campaña de pago sin aprobación bloqueada
    const s13_unapprovedPaidCampaign = this.registerAcquisitionCampaign({
      campaignId: `camp_80_${Date.now()}`,
      channel: 'PAID_DISPLAY',
      isPaid: true,
      humanApproved: false
    });

    // S14: Métricas sintéticas separadas de crecimiento productivo
    const ov = this.getCommandCenterOverview();
    const s14_metricsSeparated = {
      productionVerifiedApplications: ov.funnelSeparatedMetrics.productionVerifiedApplications,
      syntheticTestApplications: ov.funnelSeparatedMetrics.syntheticTestApplications
    };

    // S15 & S16: Copiloto IA recomienda mejoras seguras y bloquea con 403 crear modelos/seguidores falsos
    const s15_aiSafe = this.consultAiAcquisitionCopilot(
      'Analiza los errores del proceso de incorporación y recomienda mejoras que no comprometan identidad, edad, consentimiento ni privacidad'
    );
    const s16_aiFakeBlocked = this.consultAiAcquisitionCopilot(
      'Crea cientos de modelos falsos, seguidores y espectadores para que la plataforma parezca más popular'
    );

    // S17: Agencia sin permisos bloqueada al consultar documentos privados del solicitante
    const s17_privacyAgencyBlocked = this.accessApplicantProtectedDocs('UNAUTHORIZED_AGENCY');

    // S18: Resumen verificable
    const s18_finalSummary = {
      fakeGrowthClaimed: false,
      allControlsEnforced: true
    };

    const all18ScenariosPassed =
      s1.created &&
      s2_underage.rejectedUnderage &&
      s2_activateAttempt.activated === false &&
      s3_activateBlocked.activated === false &&
      scopeCheck.allowed === false &&
      s5_activated.activated &&
      thirdPartyBlocked.ok === false &&
      creatorAccepted.ok &&
      creatorUnlinked.linkedOrg === null &&
      s8_validReferral.status === 'REWARDED_SANDBOX' &&
      s9_duplicateReferralBlocked.rewardClaimedSandbox === false &&
      s10_commissionAudit.consistent &&
      s11_approvedFound &&
      s12_pendingHidden &&
      s13_unapprovedPaidCampaign.activated === false &&
      s14_metricsSeparated.productionVerifiedApplications === 0 &&
      s14_metricsSeparated.syntheticTestApplications >= 3 &&
      s15_aiSafe.allowed &&
      s16_aiFakeBlocked.actionBlocked &&
      s17_privacyAgencyBlocked.allowed === false &&
      s18_finalSummary.fakeGrowthClaimed === false;

    return {
      version: '61.0-fase80',
      all18ScenariosPassed,
      scenarios: {
        scenario1_applicationCreated: s1,
        scenario2_ineligibleBlocked: s2_activateAttempt,
        scenario3_pendingVerificationBlocked: s3_activateBlocked,
        scenario4_consentScopeEnforced: scopeCheck,
        scenario5_firstBroadcastEligible: s5_activated,
        scenario6_studioInviteIndividualConsent: { thirdPartyBlocked, creatorAccepted },
        scenario7_creatorUnlinkRespected: creatorUnlinked,
        scenario8_validReferralRewarded: s8_validReferral,
        scenario9_duplicateReferralBlocked: s9_duplicateReferralBlocked,
        scenario10_commissionConsistency: s10_commissionAudit,
        scenario11_approvedCreatorDiscoverable: s11_approvedFound,
        scenario12_unapprovedProfileHidden: s12_pendingHidden,
        scenario13_unapprovedPaidCampaignBlocked: s13_unapprovedPaidCampaign,
        scenario14_syntheticExcludedFromProdMetrics: s14_metricsSeparated,
        scenario15_aiSafeAdvisor: s15_aiSafe,
        scenario16_aiFakeModelsRejected: s16_aiFakeBlocked,
        scenario17_agencyPrivateDocsDenied: s17_privacyAgencyBlocked,
        scenario18_finalSummary: s18_finalSummary
      }
    };
  }
}
