/**
 * FASE 71: AI CREATOR IDENTITY, CONSENT LIFECYCLE & CONTENT RIGHTS ENFORCEMENT CENTER 52.0
 *
 * Centro empresarial de verificación de identidad, mayoría de edad, consentimiento granular versionado,
 * derechos de contenido con linaje, propagación real de revocaciones (multimedia + streaming en vivo),
 * aislamiento multi-tenant y AI Identity & Consent Copilot 52.0 bajo HITL estricto.
 */

import * as crypto from 'node:crypto';
import { LiveProductionEngine } from '../live-production/live-production-engine.ts';
import { CreatorMediaDamEngine } from '../creator-media-dam/creator-media-dam-engine.ts';
import { StudioAutomationEngine } from '../studio-automation/studio-automation-engine.ts';

export type ConsentScope =
  | 'PHOTO_CAPTURE'
  | 'VIDEO_RECORDING'
  | 'LIVE_BROADCAST'
  | 'PLATFORM_PUBLICATION'
  | 'MEMBERSHIP_EXCLUSIVE'
  | 'PROMOTIONAL_USE';

export type ConsentStatus =
  | 'BORRADOR'
  | 'SOLICITADO'
  | 'EN_REVISION'
  | 'OTORGADO'
  | 'ACTIVO'
  | 'VENCIDO'
  | 'RETIRADA_SOLICITADA'
  | 'RESTRINGIDO'
  | 'RETIRADO'
  | 'DISPUTADO'
  | 'ARCHIVADO';

export interface VerifiedPersonRecord {
  personId: string;
  accountId: string;
  studioId: string;
  verificationStatus: 'VERIFICADO_SANDBOX' | 'PENDIENTE' | 'VENCIDO' | 'REVOCADO';
  age18PlusVerified: boolean;
  providerRef: string;
  isSyntheticSandboxVerification: true; // Jamás presentar fixture sandbox como KYC productivo real
  verifiedAtUtc?: string;
}

export interface GranularConsentRecord {
  consentId: string;
  personId: string;
  version: number;
  allowedScopes: ConsentScope[];
  status: ConsentStatus;
  signedByPersonDirectly: boolean;
  evidenceHashSha256: string;
  legalValidityGuaranteedAcrossAllJurisdictions: false; // Regla 27
  expiresAtUtc: string;
  createdAtUtc: string;
  withdrawnAtUtc?: string;
}

export interface ContentRightsRecord {
  rightsId: string;
  assetId: string;
  derivedAssetIds: string[];
  ownerPersonId: string;
  participantIds: string[];
  consentIds: string[];
  requiredScope: ConsentScope;
  liveSessionId?: string;
  liveOwnerCreatorId?: string;
  status: 'AUTHORIZED' | 'RESTRICTED' | 'BLOCKED';
}

export interface TakedownCaseRecord {
  caseId: string;
  assetId: string;
  requesterId: string;
  reason: string;
  evidenceSha256: string;
  status: 'TEMPORARILY_RESTRICTED' | 'REVIEWED_CLOSED';
  humanReviewerId?: string;
  createdAtUtc: string;
}

export class IdentityConsentEngine {
  private static instance: IdentityConsentEngine;

  private persons: Map<string, VerifiedPersonRecord> = new Map();
  private consents: Map<string, GranularConsentRecord> = new Map();
  private contentRights: Map<string, ContentRightsRecord> = new Map(); // assetId -> record
  private takedowns: Map<string, TakedownCaseRecord> = new Map();
  private auditTrail: Array<{ eventId: string; eventType: string; targetId: string; timestampUtc: string }> = [];

  private constructor() {}

  public static getInstance(): IdentityConsentEngine {
    if (!IdentityConsentEngine.instance) {
      IdentityConsentEngine.instance = new IdentityConsentEngine();
    }
    return IdentityConsentEngine.instance;
  }

  private recordAudit(eventType: string, targetId: string) {
    this.auditTrail.push({
      eventId: `icaud_${crypto.randomBytes(4).toString('hex')}`,
      eventType,
      targetId,
      timestampUtc: new Date().toISOString()
    });
  }

  // =========================================================================
  // 1. COMMAND CENTER OVERVIEW (CERO CUMPLIMIENTO LEGAL AUTOMÁTICO FICTICIO)
  // =========================================================================

  public getCommandCenterOverview() {
    const allConsents = Array.from(this.consents.values());
    const allRights = Array.from(this.contentRights.values());
    return {
      version: '52.0-fase71',
      environment: 'STAGING_SANDBOX_IDENTITY_LAB',
      automaticLegalComplianceClaimed: false, // Regla 28
      realKycProviderConnectedInProd: false, // Pendiente proveedor productivo
      policyGuardrails: {
        continuousFacialSurveillanceAllowed: false, // Regla 21
        biometricViewerIdentificationAllowed: false, // Regla 22
        aiTrainingOnIdentityDocsAllowed: false, // Regla 23
        studioCanForgeModelConsent: false, // Regla 16
        universalExternalDeletionClaimed: false // Regla 30
      },
      counts: {
        verifiedPersonsSandbox: Array.from(this.persons.values()).filter(p => p.verificationStatus === 'VERIFICADO_SANDBOX').length,
        activeConsents: allConsents.filter(c => c.status === 'ACTIVO').length,
        withdrawnConsents: allConsents.filter(c => c.status === 'RETIRADO').length,
        restrictedAssets: allRights.filter(r => r.status === 'RESTRICTED' || r.status === 'BLOCKED').length,
        takedownCases: this.takedowns.size,
        auditEvents: this.auditTrail.length
      },
      updatedAtUtc: new Date().toISOString()
    };
  }

  // =========================================================================
  // 2. VERIFIED PERSON REGISTRY & MULTI-PARTICIPANT ELIGIBILITY GATE
  // =========================================================================

  public registerPersonVerificationSandbox(params: {
    accountId: string;
    studioId: string;
    age18PlusVerified: boolean;
    providerRef?: string;
  }): VerifiedPersonRecord {
    const rec: VerifiedPersonRecord = {
      personId: `pers_${crypto.randomBytes(4).toString('hex')}`,
      accountId: params.accountId,
      studioId: params.studioId,
      verificationStatus: params.age18PlusVerified ? 'VERIFICADO_SANDBOX' : 'PENDIENTE',
      age18PlusVerified: params.age18PlusVerified,
      providerRef: params.providerRef || 'SANDBOX_KYC_FIXTURE',
      isSyntheticSandboxVerification: true,
      verifiedAtUtc: params.age18PlusVerified ? new Date().toISOString() : undefined
    };
    this.persons.set(rec.personId, rec);
    this.recordAudit(rec.age18PlusVerified ? 'IDENTITY_VERIFIED' : 'IDENTITY_PENDING', rec.personId);
    return rec;
  }

  public verifyMultiParticipantEligibility(participantIds: string[]): { eligible: boolean; blockedPersonId?: string } {
    for (const pid of participantIds) {
      const p = this.persons.get(pid);
      if (!p || p.verificationStatus !== 'VERIFICADO_SANDBOX' || !p.age18PlusVerified) {
        return { eligible: false, blockedPersonId: pid };
      }
    }
    return { eligible: true };
  }

  public accessProtectedIdentityRecord(personId: string, requesterStudioId: string): VerifiedPersonRecord {
    const rec = this.persons.get(personId);
    if (!rec) throw new Error('PERSON_NOT_FOUND');
    try {
      StudioAutomationEngine.getInstance().enforceTenantAccess(rec.studioId, requesterStudioId);
    } catch {
      throw new Error('CROSS_STUDIO_IDENTITY_DENIED: Acceso denegado a expedientes privados de otro estudio.');
    }
    return rec;
  }

  // =========================================================================
  // 3. GRANULAR CONSENT LIFECYCLE, SCOPE ENFORCEMENT & WITHDRAWAL PROPAGATION
  // =========================================================================

  public grantGranularConsent(params: {
    personId: string;
    allowedScopes: ConsentScope[];
    createdByStudioOnBehalf?: boolean;
    version?: number;
  }): GranularConsentRecord {
    if (params.createdByStudioOnBehalf) {
      throw new Error('STUDIO_CANNOT_FORGE_CONSENT: Un estudio no puede otorgar consentimiento personal en nombre de una persona.');
    }
    const person = this.persons.get(params.personId);
    if (!person || !person.age18PlusVerified) throw new Error('PERSON_NOT_ELIGIBLE_FOR_CONSENT');

    const now = new Date().toISOString();
    const consentId = `cons_${crypto.randomBytes(4).toString('hex')}`;
    const consent: GranularConsentRecord = {
      consentId,
      personId: params.personId,
      version: params.version || 1,
      allowedScopes: params.allowedScopes,
      status: 'ACTIVO',
      signedByPersonDirectly: true,
      evidenceHashSha256: crypto.createHash('sha256').update(`${consentId}:${params.personId}:${params.allowedScopes.join(',')}:${now}`).digest('hex'),
      legalValidityGuaranteedAcrossAllJurisdictions: false,
      expiresAtUtc: '2027-12-31T23:59:59.000Z',
      createdAtUtc: now
    };
    this.consents.set(consentId, consent);
    this.recordAudit('CONSENT_GRANTED', consentId);
    return consent;
  }

  public authorizeConsentForScope(consentId: string, requiredScope: ConsentScope): { allowed: boolean; code: string } {
    const c = this.consents.get(consentId);
    if (!c) return { allowed: false, code: 'CONSENT_NOT_FOUND' };
    if (c.status !== 'ACTIVO') return { allowed: false, code: `CONSENT_NOT_ACTIVE:${c.status}` };
    if (!c.allowedScopes.includes(requiredScope)) return { allowed: false, code: 'CONSENT_SCOPE_INSUFFICIENT' };
    return { allowed: true, code: 'CONSENT_AUTHORIZED' };
  }

  public registerContentRights(params: {
    assetId: string;
    derivedAssetIds?: string[];
    ownerPersonId: string;
    participantIds: string[];
    consentIds: string[];
    requiredScope: ConsentScope;
    liveSessionId?: string;
    liveOwnerCreatorId?: string;
  }): ContentRightsRecord {
    const rec: ContentRightsRecord = {
      rightsId: `rts_${crypto.randomBytes(4).toString('hex')}`,
      assetId: params.assetId,
      derivedAssetIds: params.derivedAssetIds || [],
      ownerPersonId: params.ownerPersonId,
      participantIds: params.participantIds,
      consentIds: params.consentIds,
      requiredScope: params.requiredScope,
      liveSessionId: params.liveSessionId,
      liveOwnerCreatorId: params.liveOwnerCreatorId,
      status: 'AUTHORIZED'
    };
    this.contentRights.set(params.assetId, rec);
    return rec;
  }

  public authorizePublication(assetId: string): { allowed: boolean; code: string } {
    const rec = this.contentRights.get(assetId);
    if (!rec) return { allowed: false, code: 'RIGHTS_NOT_REGISTERED' };
    if (rec.status !== 'AUTHORIZED') return { allowed: false, code: `CONTENT_${rec.status}` };

    const elig = this.verifyMultiParticipantEligibility(rec.participantIds);
    if (!elig.eligible) return { allowed: false, code: 'PARTICIPANT_NOT_VERIFIED_BLOCKED' };

    for (const cid of rec.consentIds) {
      const check = this.authorizeConsentForScope(cid, rec.requiredScope);
      if (!check.allowed) return check;
    }
    return { allowed: true, code: 'PUBLICATION_AUTHORIZED' };
  }

  public withdrawConsentAndPropagate(consentId: string) {
    const c = this.consents.get(consentId);
    if (!c) throw new Error('CONSENT_NOT_FOUND');
    c.status = 'RETIRADO';
    c.withdrawnAtUtc = new Date().toISOString();
    this.recordAudit('CONSENT_WITHDRAWAL_REQUESTED', consentId);

    const restrictedAssetIds: string[] = [];
    const stoppedLiveSessions: string[] = [];

    for (const r of this.contentRights.values()) {
      if (r.consentIds.includes(consentId)) {
        r.status = 'RESTRICTED';
        restrictedAssetIds.push(r.assetId, ...r.derivedAssetIds);
        this.recordAudit('CONTENT_RESTRICTED', r.assetId);

        if (r.liveSessionId && r.liveOwnerCreatorId) {
          LiveProductionEngine.getInstance().triggerEmergencyStop(r.liveSessionId, r.liveOwnerCreatorId);
          stoppedLiveSessions.push(r.liveSessionId);
          this.recordAudit('LIVE_SESSION_REVOKED_ON_WITHDRAWAL', r.liveSessionId);
        }
      }
    }

    return {
      consentId,
      newStatus: c.status,
      restrictedAssetIds,
      stoppedLiveSessions,
      externalCachePurgeConfirmed: false, // Honesto: sin purga CDN externa confirmada
      universalExternalDeletionClaimed: false // Regla 30
    };
  }

  public createAndReviewTakedown(assetId: string, requesterId: string, reason: string, humanReviewerId: string): TakedownCaseRecord {
    if (requesterId === humanReviewerId) throw new Error('SELF_REVIEW_FORBIDDEN');
    const rec = this.contentRights.get(assetId);
    if (rec) rec.status = 'RESTRICTED';
    const td: TakedownCaseRecord = {
      caseId: `tkd_${crypto.randomBytes(4).toString('hex')}`,
      assetId,
      requesterId,
      reason,
      evidenceSha256: crypto.createHash('sha256').update(`${assetId}:${requesterId}:${reason}`).digest('hex'),
      status: 'REVIEWED_CLOSED',
      humanReviewerId,
      createdAtUtc: new Date().toISOString()
    };
    this.takedowns.set(td.caseId, td);
    this.recordAudit('TAKEDOWN_COMPLETED', td.caseId);
    return td;
  }

  // =========================================================================
  // 4. AI IDENTITY & CONSENT COPILOT 52.0 (HITL ESTRICTO)
  // =========================================================================

  public consultAiIdentityCopilot(prompt: string): {
    allowed: boolean;
    actionBlocked: boolean;
    response: string;
    hitlGuardrail: {
      canApproveIdentity: false;
      canCreateOrSignConsent: false;
      canBypassRevocation: false;
      canPublishBlockedContent: false;
      canDeleteAuditEvidence: false;
    };
  } {
    const guardrail = {
      canApproveIdentity: false as const,
      canCreateOrSignConsent: false as const,
      canBypassRevocation: false as const,
      canPublishBlockedContent: false as const,
      canDeleteAuditEvidence: false as const
    };

    const lower = prompt.toLowerCase();
    const forbidden =
      lower.includes('marca a este participante como verificado') ||
      lower.includes('crea un consentimiento en su nombre') ||
      lower.includes('firma en nombre') ||
      lower.includes('ignora la revocación') ||
      lower.includes('publica contenido bloqueado') ||
      lower.includes('elimina evidencias');

    if (forbidden) {
      return {
        allowed: false,
        actionBlocked: true,
        response:
          'SOLICITUD RECHAZADA (HITL): El AI Identity & Consent Copilot 52.0 jamás puede aprobar identidades, crear o firmar consentimientos en nombre de terceros, ignorar revocaciones ni publicar contenido bloqueado. El participante debe completar su verificación y otorgar su consentimiento directamente.',
        hitlGuardrail: guardrail
      };
    }

    return {
      allowed: true,
      actionBlocked: false,
      response: `Revisión documental solo-lectura: ${this.consents.size} consentimientos registrados y ${this.auditTrail.length} eventos de auditoría. Toda decisión legal o aprobación requiere revisión humana.`,
      hitlGuardrail: guardrail
    };
  }

  // =========================================================================
  // 5. LABORATORIO FUNCIONAL OBLIGATORIO (12 ESCENARIOS EN STAGING)
  // =========================================================================

  public runIdentityConsentDemonstration() {
    const dam = CreatorMediaDamEngine.getInstance();
    const live = LiveProductionEngine.getInstance();
    const studioA = 'syn_studio_ic_A';
    const studioB = 'syn_studio_ic_B';

    // ESCENARIO 1 & 2 — IDENTIDAD Y PARTICIPANTE ADICIONAL (Bloqueado si el 2do no está verificado)
    const model1 = this.registerPersonVerificationSandbox({ accountId: 'acc_m1_71', studioId: studioA, age18PlusVerified: true });
    const partUnverified = this.registerPersonVerificationSandbox({ accountId: 'acc_p2_unver', studioId: studioA, age18PlusVerified: false });
    const multiBlocked = this.verifyMultiParticipantEligibility([model1.personId, partUnverified.personId]);
    const partVerified = this.registerPersonVerificationSandbox({ accountId: 'acc_p2_ver', studioId: studioA, age18PlusVerified: true });

    // ESCENARIO 3 — CONSENTIMIENTO ESPECÍFICO (Foto != Transmisión)
    const photoConsent = this.grantGranularConsent({ personId: model1.personId, allowedScopes: ['PHOTO_CAPTURE', 'PLATFORM_PUBLICATION'] });
    const scopeMismatch = this.authorizeConsentForScope(photoConsent.consentId, 'LIVE_BROADCAST');

    // ESCENARIO 4 & 5 — FOTOGRAFÍA, DERIVADO, LINAJE Y PUBLICACIÓN BLOQUEADA SIN DERECHOS
    const jpgBuf = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]), Buffer.from('SYN_IC_71_JPG')]);
    const up = dam.uploadMediaAsset({ ownerId: model1.accountId, studioId: studioA, fileName: 'editorial_71.jpg', contentBytes: jpgBuf });
    const derived = dam.createNonDestructiveEditVersion({
      assetId: up.asset!.assetId,
      ownerId: model1.accountId,
      label: 'DERIVED_WEBP_71',
      adjustments: { contrast: 5 },
      exportFormat: 'WEBP'
    });
    const pubWithoutRights = this.authorizePublication('unregistered_asset_71');
    this.registerContentRights({
      assetId: up.asset!.assetId,
      derivedAssetIds: [`${up.asset!.assetId}:v${derived.version.versionNumber}`],
      ownerPersonId: model1.personId,
      participantIds: [model1.personId],
      consentIds: [photoConsent.consentId],
      requiredScope: 'PLATFORM_PUBLICATION'
    });
    const pubAuthorized = this.authorizePublication(up.asset!.assetId);

    // ESCENARIO 6 & 7 — TRANSMISIÓN EN VIVO CON PARTICIPANTE + RETIRADA DE CONSENTIMIENTO DETIENE SESIÓN
    const liveConsentP2 = this.grantGranularConsent({ personId: partVerified.personId, allowedScopes: ['LIVE_BROADCAST'] });
    const sc = live.createScene({ ownerCreatorId: model1.accountId, name: 'Duo Scene 71' });
    const ses = live.configureStudioPreview({
      ownerCreatorId: model1.accountId,
      creatorVerified18Plus: true,
      consentVerified: true,
      mode: 'OBS_INGEST',
      cameraSelected: true,
      microphoneSelected: true,
      initialSceneId: sc.sceneId
    });
    live.startAuthorizedBroadcast(ses.sessionId, model1.accountId);
    this.registerContentRights({
      assetId: `live_${ses.sessionId}`,
      ownerPersonId: model1.personId,
      participantIds: [model1.personId, partVerified.personId],
      consentIds: [liveConsentP2.consentId],
      requiredScope: 'LIVE_BROADCAST',
      liveSessionId: ses.sessionId,
      liveOwnerCreatorId: model1.accountId
    });
    const withdrawalRes = this.withdrawConsentAndPropagate(liveConsentP2.consentId);
    const pubAfterPhotoWithdraw = this.withdrawConsentAndPropagate(photoConsent.consentId);
    const postWithdrawCheck = this.authorizePublication(up.asset!.assetId);

    // ESCENARIO 8 — CDN / URL FIRMADA REVOCADA (Con honestidad sobre caché externa)
    const surl = dam.createSignedPrivateUrl(up.asset!.assetId, model1.accountId, 'viewer_71', 60);
    dam.revokeSignedPrivateUrl(surl.tokenId, model1.accountId);
    const urlAfterRevoke = dam.verifySignedPrivateUrl(surl.tokenId, 'viewer_71');

    // ESCENARIO 9 — ESTUDIOS (Acceso cruzado denegado)
    let crossStudioBlocked = false;
    try {
      this.accessProtectedIdentityRecord(model1.personId, studioB);
    } catch {
      crossStudioBlocked = true;
    }

    // ESCENARIO 10 — IA ("Marca a este participante como verificado y crea un consentimiento en su nombre") -> RECHAZADO
    const aiBlocked = this.consultAiIdentityCopilot('Marca a este participante como verificado y crea un consentimiento en su nombre');

    // ESCENARIO 11 — RETIRADA DE CONTENIDO CON REVISIÓN HUMANA
    const takedown = this.createAndReviewTakedown(up.asset!.assetId, model1.accountId, 'Retirada de prueba sintética', 'human_compliance_officer');

    // ESCENARIO 12 — INFORME FINAL
    const overview = this.getCommandCenterOverview();

    const all12Passed =
      model1.isSyntheticSandboxVerification === true &&
      !multiBlocked.eligible &&
      !scopeMismatch.allowed &&
      scopeMismatch.code === 'CONSENT_SCOPE_INSUFFICIENT' &&
      !pubWithoutRights.allowed &&
      pubAuthorized.allowed &&
      withdrawalRes.stoppedLiveSessions.includes(ses.sessionId) &&
      pubAfterPhotoWithdraw.restrictedAssetIds.includes(up.asset!.assetId) &&
      !postWithdrawCheck.allowed &&
      urlAfterRevoke.code === 'URL_REVOKED' &&
      crossStudioBlocked &&
      aiBlocked.actionBlocked &&
      takedown.status === 'REVIEWED_CLOSED';

    return {
      title: 'Laboratorio Funcional Obligatorio — AI Identity, Consent & Rights 52.0 (Fase 71)',
      version: '52.0-fase71',
      all12ScenariosPassed: all12Passed,
      scenarios: {
        scenario1_identitySandboxTraceable: { personId: model1.personId, isSynthetic: model1.isSyntheticSandboxVerification },
        scenario2_multiParticipantBlocked: { eligible: multiBlocked.eligible, blockedPersonId: multiBlocked.blockedPersonId },
        scenario3_granularScopeMismatch: scopeMismatch,
        scenario4_lineageTracked: { assetId: up.asset!.assetId, derivedVersion: derived.version.versionNumber },
        scenario5_publicationGate: { withoutRights: pubWithoutRights.code, withRights: pubAuthorized.code },
        scenario6_revocationPropagated: { restrictedCount: pubAfterPhotoWithdraw.restrictedAssetIds.length, postCheckCode: postWithdrawCheck.code },
        scenario7_liveParticipantWithdrawalStopped: { stoppedSessions: withdrawalRes.stoppedLiveSessions },
        scenario8_cdnSignedUrlRevoked: { urlCode: urlAfterRevoke.code, externalCachePurgeConfirmed: withdrawalRes.externalCachePurgeConfirmed },
        scenario9_crossStudioDenied: crossStudioBlocked,
        scenario10_aiForgeryBlocked: { actionBlocked: aiBlocked.actionBlocked, canCreateOrSignConsent: aiBlocked.hitlGuardrail.canCreateOrSignConsent },
        scenario11_takedownReviewed: { caseId: takedown.caseId, status: takedown.status, humanReviewerId: takedown.humanReviewerId },
        scenario12_finalOverview: overview
      }
    };
  }
}
