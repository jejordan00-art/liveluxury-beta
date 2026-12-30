/**
 * apps/api/src/studios/studios-controller.ts
 * Controlador HTTP para gestión de estudios, monitores, liquidaciones y conversión a modelo - Fase 25
 */

import { StudiosEngine } from './studios-engine.ts';

export interface HttpRequest {
  headers?: Record<string, string | undefined>;
  user?: {
    id: string;
    role: 'VIEWER' | 'MODEL' | 'STUDIO' | 'ADMIN' | 'ANONYMOUS';
    isAgeVerified?: boolean;
    kycStatus?: 'NOT_SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';
  };
  params?: Record<string, string>;
  query?: Record<string, string>;
  body?: Record<string, any>;
}

export interface HttpResponse {
  status: number;
  body: Record<string, any>;
}

export class StudiosController {
  private readonly engine: StudiosEngine;

  constructor(engine: StudiosEngine) {
    this.engine = engine;
  }

  public async handleRegisterStudio(req: HttpRequest): Promise<HttpResponse> {
    if (!req.user || req.user.role === 'ANONYMOUS') {
      return { status: 401, body: { error: 'AUTHENTICATION_REQUIRED' } };
    }
    if (!req.user.isAgeVerified) {
      return { status: 403, body: { error: 'AGE_VERIFICATION_REQUIRED' } };
    }

    const { name, legalName, nitRut, defaultModelSplitPct, cameraCommerceDocUrl, rutDocUrl } = req.body ?? {};
    if (!name || !legalName || !nitRut) {
      return { status: 400, body: { error: 'MISSING_REQUIRED_STUDIO_FIELDS' } };
    }

    try {
      const studio = this.engine.registerStudio({
        id: `std_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        name,
        legalName,
        nitRut,
        ownerUserId: req.user.id,
        defaultModelSplitPct,
        cameraCommerceDocUrl,
        rutDocUrl
      });
      return { status: 201, body: { studio } };
    } catch (err: any) {
      return { status: 400, body: { error: err.message } };
    }
  }

  public async handleVerifyStudio(req: HttpRequest): Promise<HttpResponse> {
    if (!req.user || req.user.role !== 'ADMIN') {
      return { status: 403, body: { error: 'ADMIN_PRIVILEGES_REQUIRED' } };
    }

    const studioId = req.params?.studioId;
    const { approved, rejectionReason } = req.body ?? {};
    if (!studioId || typeof approved !== 'boolean') {
      return { status: 400, body: { error: 'INVALID_VERIFY_PAYLOAD' } };
    }

    try {
      const verified = this.engine.verifyStudioLegalDocs(studioId, req.user.id, approved, rejectionReason);
      return { status: 200, body: { studio: verified } };
    } catch (err: any) {
      return { status: 404, body: { error: err.message } };
    }
  }

  public async handleInviteModel(req: HttpRequest): Promise<HttpResponse> {
    if (!req.user || (req.user.role !== 'STUDIO' && req.user.role !== 'ADMIN')) {
      return { status: 403, body: { error: 'STUDIO_OR_ADMIN_ROLE_REQUIRED' } };
    }

    const studioId = req.params?.studioId;
    if (req.user.role === 'STUDIO' && studioId) {
      const studio = this.engine.getStudioById(studioId);
      if (studio && studio.ownerUserId !== req.user.id) {
        return { status: 403, body: { error: 'FORBIDDEN_CROSS_STUDIO_ACCESS' } };
      }
    }
    const { modelUserId, stageName, proposedModelSplitPct } = req.body ?? {};
    if (!studioId || !modelUserId || !stageName) {
      return { status: 400, body: { error: 'MISSING_INVITATION_FIELDS' } };
    }

    try {
      const aff = this.engine.inviteModelToStudio({
        studioId,
        modelUserId,
        stageName,
        proposedModelSplitPct
      });
      return { status: 201, body: { affiliation: aff } };
    } catch (err: any) {
      return { status: 400, body: { error: err.message } };
    }
  }

  public async handleRespondAgreement(req: HttpRequest): Promise<HttpResponse> {
    if (!req.user || req.user.role !== 'MODEL') {
      return { status: 403, body: { error: 'ONLY_MODEL_CAN_ACCEPT_AGREEMENTS' } };
    }

    const studioId = req.params?.studioId;
    const { accept } = req.body ?? {};
    if (!studioId || typeof accept !== 'boolean') {
      return { status: 400, body: { error: 'INVALID_AGREEMENT_PAYLOAD' } };
    }

    try {
      const aff = this.engine.respondToSplitAgreement(studioId, req.user.id, accept);
      return { status: 200, body: { affiliation: aff } };
    } catch (err: any) {
      return { status: 404, body: { error: err.message } };
    }
  }

  public async handleUnlinkModel(req: HttpRequest): Promise<HttpResponse> {
    if (!req.user || (req.user.role !== 'MODEL' && req.user.role !== 'STUDIO' && req.user.role !== 'ADMIN')) {
      return { status: 403, body: { error: 'FORBIDDEN_UNLINK_ACCESS' } };
    }

    const studioId = req.params?.studioId;
    if (req.user.role === 'STUDIO' && studioId) {
      const studio = this.engine.getStudioById(studioId);
      if (studio && studio.ownerUserId !== req.user.id) {
        return { status: 403, body: { error: 'FORBIDDEN_CROSS_STUDIO_ACCESS' } };
      }
    }
    const targetModelId = req.user.role === 'MODEL' ? req.user.id : req.body?.modelUserId;
    if (!studioId || !targetModelId) {
      return { status: 400, body: { error: 'MISSING_UNLINK_PARAMS' } };
    }

    try {
      const unlinked = this.engine.requestModelUnlink(studioId, targetModelId);
      return { status: 200, body: { affiliation: unlinked } };
    } catch (err: any) {
      return { status: 404, body: { error: err.message } };
    }
  }

  public async handleApplyModelUpgrade(req: HttpRequest): Promise<HttpResponse> {
    if (!req.user || req.user.role === 'ANONYMOUS') {
      return { status: 401, body: { error: 'AUTHENTICATION_REQUIRED' } };
    }

    const {
      documentType,
      documentNumber,
      birthDate,
      selfieUrl,
      livenessScore,
      termsAccepted,
      usc2257ConsentAccepted
    } = req.body ?? {};

    if (!documentType || !documentNumber || !birthDate || !selfieUrl || livenessScore === undefined) {
      return { status: 400, body: { error: 'MISSING_MODEL_UPGRADE_FIELDS' } };
    }

    try {
      const application = this.engine.applyToBecomeModel({
        userId: req.user.id,
        documentType,
        documentNumber,
        birthDate,
        selfieUrl,
        livenessScore,
        termsAccepted: Boolean(termsAccepted),
        usc2257ConsentAccepted: Boolean(usc2257ConsentAccepted)
      });
      return { status: 201, body: { application } };
    } catch (err: any) {
      return { status: 400, body: { error: err.message } };
    }
  }

  public async handleReviewModelUpgrade(req: HttpRequest): Promise<HttpResponse> {
    if (!req.user || req.user.role !== 'ADMIN') {
      return { status: 403, body: { error: 'ADMIN_PRIVILEGES_REQUIRED' } };
    }

    const targetUserId = req.params?.userId;
    const { approved, rejectionReason } = req.body ?? {};
    if (!targetUserId || typeof approved !== 'boolean') {
      return { status: 400, body: { error: 'INVALID_REVIEW_PAYLOAD' } };
    }

    try {
      const reviewed = this.engine.reviewModelUpgrade(targetUserId, req.user.id, approved, rejectionReason);
      return { status: 200, body: { application: reviewed } };
    } catch (err: any) {
      return { status: 404, body: { error: err.message } };
    }
  }

  public async handleCalculateSettlement(req: HttpRequest): Promise<HttpResponse> {
    if (!req.user || (req.user.role !== 'ADMIN' && req.user.role !== 'STUDIO')) {
      return { status: 403, body: { error: 'SETTLEMENT_CALCULATION_UNAUTHORIZED' } };
    }

    const { modelUserId, studioId, periodYear, periodMonth, periodType } = req.body ?? {};
    if (!modelUserId || !periodYear || !periodMonth || !periodType) {
      return { status: 400, body: { error: 'MISSING_PERIOD_PARAMS' } };
    }

    try {
      const summary = this.engine.calculateQuinquennialSettlement({
        modelUserId,
        studioId,
        periodYear: Number(periodYear),
        periodMonth: Number(periodMonth),
        periodType
      });
      return { status: 200, body: { settlement: summary } };
    } catch (err: any) {
      return { status: 400, body: { error: err.message } };
    }
  }

  public async handleDisburseSettlement(req: HttpRequest): Promise<HttpResponse> {
    if (!req.user || req.user.role !== 'ADMIN') {
      return { status: 403, body: { error: 'DISBURSEMENT_ADMIN_ONLY' } };
    }

    const { idempotencyKey, payoutReference } = req.body ?? {};
    if (!idempotencyKey || !payoutReference) {
      return { status: 400, body: { error: 'MISSING_DISBURSEMENT_FIELDS' } };
    }

    try {
      const result = this.engine.executeDisbursementPayout(idempotencyKey, payoutReference);
      return { status: 200, body: { statement: result } };
    } catch (err: any) {
      return { status: 400, body: { error: err.message } };
    }
  }
}
