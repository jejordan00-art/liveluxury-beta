/**
 * apps/api/src/compliance/sumsub-adapter.ts
 * Adaptador de Verificación de Identidad KYC (Modelos/Espectadores) y KYB (Estudios)
 * Proveedores soportados: Sumsub (Primario KYC/KYB + Liveness) y Veriff (Fallback Mayoría de Edad)
 */

import { createHmac, timingSafeEqual } from 'node:crypto';

export type VerificationProvider = 'SUMSUB' | 'VERIFF';
export type VerificationSubjectType = 'MODEL_KYC' | 'STUDIO_KYB' | 'VIEWER_AGE';
export type ReviewAnswer = 'GREEN' | 'RED' | 'RETRY';

export interface ApplicantSessionRequest {
  externalUserId: string;
  subjectType: VerificationSubjectType;
  provider?: VerificationProvider;
  countryCode: string;
}

export interface ApplicantSessionResponse {
  applicantId: string;
  provider: VerificationProvider;
  subjectType: VerificationSubjectType;
  sdkAccessToken: string;
  signatureHmac: string;
  expiresAt: string;
}

export interface SumsubWebhookPayload {
  applicantId: string;
  externalUserId: string;
  type: 'applicantReviewed' | 'applicantPending' | 'applicantOnHold';
  reviewResult?: {
    reviewAnswer: ReviewAnswer;
    rejectLabels?: string[];
    livenessScore?: number;
    ageVerified18Plus?: boolean;
  };
  kybCompanyData?: {
    nitRut: string;
    companyName: string;
    uboVerified: boolean;
  };
}

export interface VerificationRecord {
  applicantId: string;
  externalUserId: string;
  provider: VerificationProvider;
  subjectType: VerificationSubjectType;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'ON_HOLD';
  livenessScore: number;
  ageVerified18Plus: boolean;
  kybUboVerified: boolean;
  rejectReasons: string[];
  updatedAt: string;
}

export class SumsubVeriffAdapter {
  private readonly secretKey: string;
  private records = new Map<string, VerificationRecord>(); // key: externalUserId

  constructor(secretKey?: string) {
    const resolved = secretKey ?? process.env.SUMSUB_WEBHOOK_SECRET ?? 'sumsub_webhook_secret_colombia_2026';
    if (process.env.NODE_ENV === 'production' && (!resolved || resolved === 'sumsub_webhook_secret_colombia_2026')) {
      throw new Error('SUMSUB_WEBHOOK_SECRET_REQUIRED_IN_PRODUCTION');
    }
    this.secretKey = resolved;
  }

  public createApplicantSession(req: ApplicantSessionRequest): ApplicantSessionResponse {
    if (!req.externalUserId) {
      throw new Error('EXTERNAL_USER_ID_REQUIRED');
    }
    const provider: VerificationProvider = req.provider ?? 'SUMSUB';
    const ts = Math.floor(Date.now() / 1000);
    const applicantId = `ap_${provider.toLowerCase()}_${req.externalUserId}_${ts}`;
    const rawSig = `${ts}POST/resources/accessTokens?userId=${req.externalUserId}&levelName=${req.subjectType}`;
    const signatureHmac = createHmac('sha256', this.secretKey).update(rawSig).digest('hex');

    const record: VerificationRecord = {
      applicantId,
      externalUserId: req.externalUserId,
      provider,
      subjectType: req.subjectType,
      status: 'PENDING',
      livenessScore: 0,
      ageVerified18Plus: false,
      kybUboVerified: false,
      rejectReasons: [],
      updatedAt: new Date().toISOString()
    };
    this.records.set(req.externalUserId, record);

    return {
      applicantId,
      provider,
      subjectType: req.subjectType,
      sdkAccessToken: `act_${provider.toLowerCase()}_${signatureHmac.substring(0, 24)}`,
      signatureHmac,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString()
    };
  }

  public signPayload(rawBody: string): string {
    return createHmac('sha256', this.secretKey).update(rawBody).digest('hex');
  }

  public verifyWebhookSignature(rawBody: string, providedDigestHex: string): boolean {
    const expectedHex = this.signPayload(rawBody);
    const a = Buffer.from(expectedHex, 'utf8');
    const b = Buffer.from(providedDigestHex || '', 'utf8');
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  }

  public handleWebhook(rawBody: string, signatureDigest: string): VerificationRecord {
    if (!this.verifyWebhookSignature(rawBody, signatureDigest)) {
      throw new Error('INVALID_SUMSUB_WEBHOOK_SIGNATURE');
    }

    const payload = JSON.parse(rawBody) as SumsubWebhookPayload;
    const existing = this.records.get(payload.externalUserId) ?? {
      applicantId: payload.applicantId,
      externalUserId: payload.externalUserId,
      provider: 'SUMSUB' as VerificationProvider,
      subjectType: 'MODEL_KYC' as VerificationSubjectType,
      status: 'PENDING' as const,
      livenessScore: 0,
      ageVerified18Plus: false,
      kybUboVerified: false,
      rejectReasons: [],
      updatedAt: new Date().toISOString()
    };

    if (payload.type === 'applicantPending') {
      existing.status = 'PENDING';
    } else if (payload.type === 'applicantOnHold') {
      existing.status = 'ON_HOLD';
    } else if (payload.type === 'applicantReviewed' && payload.reviewResult) {
      const { reviewAnswer, livenessScore = 0.95, ageVerified18Plus = true, rejectLabels = [] } = payload.reviewResult;
      existing.livenessScore = livenessScore;
      existing.ageVerified18Plus = ageVerified18Plus;

      if (reviewAnswer === 'GREEN' && ageVerified18Plus && livenessScore >= 0.85) {
        existing.status = 'APPROVED';
        existing.rejectReasons = [];
      } else {
        existing.status = 'REJECTED';
        existing.rejectReasons = rejectLabels.length > 0 ? rejectLabels : ['LIVENESS_OR_AGE_CHECK_FAILED'];
      }
    }

    if (payload.kybCompanyData) {
      existing.kybUboVerified = payload.kybCompanyData.uboVerified;
      if (!payload.kybCompanyData.uboVerified) {
        existing.status = 'REJECTED';
        existing.rejectReasons.push('KYB_UBO_NOT_VERIFIED');
      }
    }

    existing.updatedAt = new Date().toISOString();
    this.records.set(payload.externalUserId, existing);
    return existing;
  }

  public getVerificationStatus(externalUserId: string): VerificationRecord | undefined {
    return this.records.get(externalUserId);
  }
}
