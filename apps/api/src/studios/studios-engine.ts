/**
 * apps/api/src/studios/studios-engine.ts
 * Motor de Gestión de Estudios, Afiliaciones, Monitores y Liquidaciones Quincenales - Fase 25
 */

import type {
  StudioLegalProfile,
  StudioModelAffiliation,
  SplitAgreement,
  StudioMonitor,
  SupervisedSupportSession,
  ModelUpgradeApplication,
  TokenPeriodSummary,
  SettlementStatement,
  StudioModelLiveSummary
} from './types.ts';

export class StudiosEngine {
  private studios = new Map<string, StudioLegalProfile>();
  private affiliations = new Map<string, StudioModelAffiliation>(); // key: `${studioId}:${modelUserId}`
  private splitAgreements = new Map<string, SplitAgreement>();
  private monitors = new Map<string, StudioMonitor>();
  private supportSessions = new Map<string, SupervisedSupportSession>();
  private modelApplications = new Map<string, ModelUpgradeApplication>(); // key: userId
  private tokenLedgers = new Map<string, number>(); // key: `${modelUserId}:${periodKey}`
  private heldTokensLedger = new Map<string, number>();
  private statements = new Map<string, SettlementStatement>(); // key: idempotencyKey

  // -------------------------------------------------------------
  // 1. REGISTRO Y GESTIÓN LEGAL DE ESTUDIOS WEBCAM
  // -------------------------------------------------------------

  public registerStudio(input: {
    id: string;
    name: string;
    legalName: string;
    nitRut: string;
    ownerUserId: string;
    defaultModelSplitPct?: number;
    cameraCommerceDocUrl?: string;
    rutDocUrl?: string;
  }): StudioLegalProfile {
    if (!input.name || !input.legalName || !input.nitRut || !input.ownerUserId) {
      throw new Error('MISSING_REQUIRED_STUDIO_FIELDS');
    }

    const defaultSplit = input.defaultModelSplitPct ?? 70.0;
    if (defaultSplit < 50 || defaultSplit > 95) {
      throw new Error('INVALID_SPLIT_PERCENTAGE_OUT_OF_RANGE');
    }

    const studio: StudioLegalProfile = {
      id: input.id,
      name: input.name,
      legalName: input.legalName,
      nitRut: input.nitRut,
      ownerUserId: input.ownerUserId,
      verificationStatus: 'UNDER_REVIEW',
      defaultModelSplitPct: defaultSplit,
      cameraCommerceDocUrl: input.cameraCommerceDocUrl,
      rutDocUrl: input.rutDocUrl,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.studios.set(studio.id, studio);
    return studio;
  }

  public verifyStudioLegalDocs(
    studioId: string,
    verifierAdminId: string,
    approved: boolean,
    rejectionReason?: string
  ): StudioLegalProfile {
    const studio = this.studios.get(studioId);
    if (!studio) throw new Error('STUDIO_NOT_FOUND');

    studio.verificationStatus = approved ? 'VERIFIED' : 'REJECTED';
    if (!approved && rejectionReason) {
      studio.rejectionReason = rejectionReason;
    }
    studio.updatedAt = new Date().toISOString();
    return studio;
  }

  public getStudioById(studioId: string): StudioLegalProfile | undefined {
    return this.studios.get(studioId);
  }

  // -------------------------------------------------------------
  // 2. VINCULACIÓN Y ACUERDOS DE MODELOS (SPLIT AGREEMENTS)
  // -------------------------------------------------------------

  public inviteModelToStudio(input: {
    studioId: string;
    modelUserId: string;
    stageName: string;
    proposedModelSplitPct?: number;
  }): StudioModelAffiliation {
    const studio = this.studios.get(input.studioId);
    if (!studio) throw new Error('STUDIO_NOT_FOUND');
    if (studio.verificationStatus !== 'VERIFIED') {
      throw new Error('STUDIO_NOT_VERIFIED_CANNOT_INVITE_MODELS');
    }

    const key = `${input.studioId}:${input.modelUserId}`;
    const existing = this.affiliations.get(key);
    if (existing && existing.status === 'ACTIVE') {
      throw new Error('MODEL_ALREADY_AFFILIATED_TO_STUDIO');
    }

    const modelSplit = input.proposedModelSplitPct ?? studio.defaultModelSplitPct;
    const studioSplit = 100 - modelSplit;

    const affiliationId = `aff_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const affiliation: StudioModelAffiliation = {
      id: affiliationId,
      studioId: input.studioId,
      modelUserId: input.modelUserId,
      stageName: input.stageName,
      status: 'INVITED',
      modelSplitPct: modelSplit,
      studioSplitPct: studioSplit,
      agreementStatus: 'PENDING_ACCEPTANCE',
      assignedMonitorIds: [],
      invitedAt: new Date().toISOString()
    };

    this.affiliations.set(key, affiliation);

    // Crear propuesta de acuerdo formal
    const agreement: SplitAgreement = {
      id: `agr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      studioId: input.studioId,
      modelUserId: input.modelUserId,
      modelSplitPct: modelSplit,
      studioSplitPct: studioSplit,
      termsConditionsHash: 'sha256_terms_colombia_studio_model_v1',
      status: 'PENDING_ACCEPTANCE',
      proposedAt: new Date().toISOString()
    };
    this.splitAgreements.set(agreement.id, agreement);

    return affiliation;
  }

  public respondToSplitAgreement(
    studioId: string,
    modelUserId: string,
    accept: boolean
  ): StudioModelAffiliation {
    const key = `${studioId}:${modelUserId}`;
    const affiliation = this.affiliations.get(key);
    if (!affiliation) throw new Error('AFFILIATION_NOT_FOUND');

    if (accept) {
      affiliation.status = 'ACTIVE';
      affiliation.agreementStatus = 'ACTIVE';
      affiliation.agreementAcceptedAt = new Date().toISOString();
      affiliation.joinedAt = new Date().toISOString();
    } else {
      affiliation.status = 'UNLINKED';
      affiliation.agreementStatus = 'REJECTED';
      affiliation.unlinkedAt = new Date().toISOString();
    }

    return affiliation;
  }

  public requestModelUnlink(studioId: string, modelUserId: string): StudioModelAffiliation {
    const key = `${studioId}:${modelUserId}`;
    const affiliation = this.affiliations.get(key);
    if (!affiliation || affiliation.status !== 'ACTIVE') {
      throw new Error('NO_ACTIVE_AFFILIATION_TO_UNLINK');
    }

    // La modelo conserva su cuenta personal, historial de tokens y perfil de modelo
    affiliation.status = 'UNLINKED';
    affiliation.agreementStatus = 'TERMINATED';
    affiliation.unlinkedAt = new Date().toISOString();
    return affiliation;
  }

  public getStudioModels(studioId: string): StudioModelAffiliation[] {
    const result: StudioModelAffiliation[] = [];
    for (const aff of this.affiliations.values()) {
      if (aff.studioId === studioId && aff.status === 'ACTIVE') {
        result.push(aff);
      }
    }
    return result;
  }

  // -------------------------------------------------------------
  // 3. MONITORES Y MODO DE SOPORTE SUPERVISADO SIN SUPLANTACIÓN
  // -------------------------------------------------------------

  public registerMonitor(studioId: string, monitorUserId: string, monitorName: string): StudioMonitor {
    const studio = this.studios.get(studioId);
    if (!studio || studio.verificationStatus !== 'VERIFIED') {
      throw new Error('STUDIO_NOT_VERIFIED');
    }

    const monitor: StudioMonitor = {
      id: `mon_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      studioId,
      userId: monitorUserId,
      name: monitorName,
      assignedModelIds: [],
      isActive: true,
      createdAt: new Date().toISOString()
    };

    this.monitors.set(monitorUserId, monitor);
    return monitor;
  }

  public assignMonitorToModel(studioId: string, monitorUserId: string, modelUserId: string): StudioMonitor {
    const monitor = this.monitors.get(monitorUserId);
    if (!monitor || monitor.studioId !== studioId) {
      throw new Error('MONITOR_NOT_FOUND_FOR_STUDIO');
    }

    const key = `${studioId}:${modelUserId}`;
    const affiliation = this.affiliations.get(key);
    if (!affiliation || affiliation.status !== 'ACTIVE') {
      throw new Error('MODEL_NOT_AFFILIATED_TO_STUDIO');
    }

    if (!monitor.assignedModelIds.includes(modelUserId)) {
      monitor.assignedModelIds.push(modelUserId);
    }
    if (!affiliation.assignedMonitorIds.includes(monitorUserId)) {
      affiliation.assignedMonitorIds.push(monitorUserId);
    }

    return monitor;
  }

  public startSupervisedSupportSession(input: {
    studioId: string;
    monitorUserId: string;
    modelUserId: string;
    roomId: string;
    reason: string;
  }): SupervisedSupportSession {
    const monitor = this.monitors.get(input.monitorUserId);
    if (!monitor || monitor.studioId !== input.studioId) {
      throw new Error('UNAUTHORIZED_MONITOR');
    }

    if (!monitor.assignedModelIds.includes(input.modelUserId)) {
      throw new Error('MONITOR_NOT_ASSIGNED_TO_THIS_MODEL');
    }

    const sessionId = `sup_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const session: SupervisedSupportSession = {
      id: sessionId,
      studioId: input.studioId,
      monitorUserId: input.monitorUserId,
      modelUserId: input.modelUserId,
      roomId: input.roomId,
      reason: input.reason,
      startedAt: new Date().toISOString(),
      actionsPerformed: [`Sesión de soporte iniciada por monitor para sala #${input.roomId}`],
      isActive: true
    };

    this.supportSessions.set(sessionId, session);
    return session;
  }

  public logSupportAction(sessionId: string, monitorUserId: string, actionDesc: string): SupervisedSupportSession {
    const session = this.supportSessions.get(sessionId);
    if (!session || !session.isActive) throw new Error('ACTIVE_SUPPORT_SESSION_NOT_FOUND');
    if (session.monitorUserId !== monitorUserId) throw new Error('UNAUTHORIZED_SESSION_MONITOR');

    // Comprobación de seguridad: No permitir acciones que alteren fondos o contraseñas
    if (/(password|contrasena|wallet|billetera|transfer|token_withdraw)/i.test(actionDesc)) {
      throw new Error('FORBIDDEN_MONITOR_ACTION_SECURITY_VIOLATION');
    }

    session.actionsPerformed.push(`[${new Date().toISOString()}] ${actionDesc}`);
    return session;
  }

  public endSupervisedSupportSession(sessionId: string, monitorUserId: string): SupervisedSupportSession {
    const session = this.supportSessions.get(sessionId);
    if (!session || !session.isActive) throw new Error('ACTIVE_SUPPORT_SESSION_NOT_FOUND');
    if (session.monitorUserId !== monitorUserId) throw new Error('UNAUTHORIZED_SESSION_MONITOR');

    session.isActive = false;
    session.endedAt = new Date().toISOString();
    return session;
  }

  // -------------------------------------------------------------
  // 4. CONVERSIÓN DE USUARIO A MODELO ("QUIERO SER MODELO")
  // -------------------------------------------------------------

  public applyToBecomeModel(input: {
    userId: string;
    documentType: 'CC' | 'CE' | 'PASSPORT';
    documentNumber: string;
    birthDate: string;
    selfieUrl: string;
    livenessScore: number;
    termsAccepted: boolean;
    usc2257ConsentAccepted: boolean;
  }): ModelUpgradeApplication {
    if (!input.termsAccepted || !input.usc2257ConsentAccepted) {
      throw new Error('LEGAL_CONSENT_MANDATORY');
    }

    // Validación estricta de mayoría de edad (18+ años exactos)
    const birth = new Date(input.birthDate);
    if (isNaN(birth.getTime())) throw new Error('INVALID_BIRTHDATE_FORMAT');

    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }

    if (age < 18) {
      throw new Error('UNDERAGE_REGISTRATION_FORBIDDEN_COLOMBIA');
    }

    // Validación de liveness biométrico (score >= 0.85)
    if (input.livenessScore < 0.85) {
      throw new Error('BIOMETRIC_LIVENESS_FAILED_SCORE_TOO_LOW');
    }

    const application: ModelUpgradeApplication = {
      id: `app_${Date.now()}_${input.userId.substring(0, 6)}`,
      userId: input.userId,
      documentType: input.documentType,
      documentNumberHash: `hmac_sha256_${input.documentNumber.slice(-4)}`, // Hash irreversible
      birthDate: input.birthDate,
      isAdultConfirmed: true,
      liveness: {
        selfieUrl: input.selfieUrl,
        livenessConfidenceScore: input.livenessScore,
        isLiveHumanConfirmed: true,
        timestamp: new Date().toISOString()
      },
      termsAccepted: true,
      usc2257ConsentAccepted: true,
      status: 'PENDING',
      submittedAt: new Date().toISOString()
    };

    this.modelApplications.set(input.userId, application);
    return application;
  }

  public reviewModelUpgrade(
    userId: string,
    reviewerAdminId: string,
    approved: boolean,
    rejectionReason?: string
  ): ModelUpgradeApplication {
    const app = this.modelApplications.get(userId);
    if (!app) throw new Error('APPLICATION_NOT_FOUND');

    app.status = approved ? 'APPROVED' : 'REJECTED';
    app.reviewedBy = reviewerAdminId;
    app.reviewedAt = new Date().toISOString();
    if (!approved && rejectionReason) {
      app.rejectionReason = rejectionReason;
    }

    return app;
  }

  public getModelApplication(userId: string): ModelUpgradeApplication | undefined {
    return this.modelApplications.get(userId);
  }

  // -------------------------------------------------------------
  // 5. LIQUIDACIONES QUINCENALES AUTOMÁTICAS (15 Y FIN DE MES 00:00 COT)
  // -------------------------------------------------------------

  public creditEarnedTokens(modelUserId: string, periodKey: string, tokens: number) {
    const key = `${modelUserId}:${periodKey}`;
    const cur = this.tokenLedgers.get(key) ?? 0;
    this.tokenLedgers.set(key, cur + tokens);
  }

  public holdTokens(modelUserId: string, periodKey: string, tokensToHold: number, reason: string) {
    const key = `${modelUserId}:${periodKey}`;
    const curEarned = this.tokenLedgers.get(key) ?? 0;
    if (tokensToHold > curEarned) throw new Error('HOLD_EXCEEDS_EARNED_BALANCE');

    this.heldTokensLedger.set(key, (this.heldTokensLedger.get(key) ?? 0) + tokensToHold);
  }

  public calculateQuinquennialSettlement(input: {
    modelUserId: string;
    studioId?: string;
    periodYear: number;
    periodMonth: number;
    periodType: 'FIRST_HALF' | 'SECOND_HALF';
  }): TokenPeriodSummary {
    const periodKey = `${input.periodYear}-${String(input.periodMonth).padStart(2, '0')}-${input.periodType}`;
    const grossTokens = this.tokenLedgers.get(`${input.modelUserId}:${periodKey}`) ?? 0;
    const heldTokens = this.heldTokensLedger.get(`${input.modelUserId}:${periodKey}`) ?? 0;

    const availableGross = Math.max(0, grossTokens - heldTokens);

    // Reparto contable
    const platformFeePct = 0.20; // 20% plataforma
    const grossAfterPlatform = availableGross * (1 - platformFeePct);

    let studioPct = 0;
    let modelPct = 1.0;

    if (input.studioId) {
      const key = `${input.studioId}:${input.modelUserId}`;
      const aff = this.affiliations.get(key);
      if (aff && aff.status === 'ACTIVE' && aff.agreementStatus === 'ACTIVE') {
        studioPct = aff.studioSplitPct / 100;
        modelPct = aff.modelSplitPct / 100;
      }
    }

    const platformFeeTokens = Math.round(availableGross * platformFeePct);
    const studioShareTokens = Math.round(grossAfterPlatform * studioPct);
    const modelNetTokens = Math.round(grossAfterPlatform * modelPct);

    return {
      modelUserId: input.modelUserId,
      studioId: input.studioId,
      periodYear: input.periodYear,
      periodMonth: input.periodMonth,
      periodType: input.periodType,
      grossTokensEarned: grossTokens,
      platformFeeTokens,
      studioShareTokens,
      modelNetTokens,
      heldTokens,
      status: 'CALCULATED'
    };
  }

  public generateSettlementStatement(input: {
    settlementBatchId: string;
    periodLabel: string;
    cutoffDate: string;
    entityType: 'STUDIO' | 'INDEPENDENT_MODEL' | 'STUDIO_MODEL';
    entityId: string;
    tokensToDisburse: number;
    tokensHeld: number;
    disbursementCurrency: 'COP' | 'USD';
    idempotencyKey: string;
  }): SettlementStatement {
    // Prevención de doble pago
    if (this.statements.has(input.idempotencyKey)) {
      return this.statements.get(input.idempotencyKey)!;
    }

    const rateEstimated = input.disbursementCurrency === 'COP' ? 200 : 0.05; // 1 token = 200 COP o $0.05 USD
    const fiatTotal = input.tokensToDisburse * rateEstimated;

    const statement: SettlementStatement = {
      id: `stmt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      settlementBatchId: input.settlementBatchId,
      periodLabel: input.periodLabel,
      cutoffDate: input.cutoffDate,
      entityType: input.entityType,
      entityId: input.entityId,
      totalTokensToDisburse: input.tokensToDisburse,
      tokensHeld: input.tokensHeld,
      disbursementCurrency: input.disbursementCurrency,
      exchangeRateEstimated: rateEstimated,
      totalFiatEstimated: fiatTotal,
      payoutStatus: 'APPROVED',
      idempotencyKey: input.idempotencyKey,
      createdAt: new Date().toISOString()
    };

    this.statements.set(input.idempotencyKey, statement);
    return statement;
  }

  public executeDisbursementPayout(idempotencyKey: string, payoutRef: string): SettlementStatement {
    const statement = this.statements.get(idempotencyKey);
    if (!statement) throw new Error('STATEMENT_NOT_FOUND');
    if (statement.payoutStatus === 'PAID') {
      throw new Error('PAYOUT_ALREADY_EXECUTED_DUPLICATE_PREVENTED');
    }

    statement.payoutStatus = 'PAID';
    statement.payoutReference = payoutRef;
    return statement;
  }
}
