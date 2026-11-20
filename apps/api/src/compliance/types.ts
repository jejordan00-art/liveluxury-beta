/**
 * apps/api/src/compliance/types.ts
 * Contratos y tipos de datos para edad, identidad (KYC) y consentimiento backend - Fase 10.A
 */

export type KycProviderMode = 'UNCONFIGURED' | 'SANDBOX_MANUAL';

export type ComplianceKycStatus =
  | 'NOT_SUBMITTED'
  | 'BLOCKED_NO_PROVIDER'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED';

export type ConsentStatus = 'ACTIVE' | 'REVOKED';

export interface AgeAndRegionCheckInput {
  birthDateIso: string;
  countryCode: string;
  referenceDateIso?: string;
}

export interface AgeAndRegionCheckResult {
  allowed: boolean;
  age?: number;
  reasonCode?: 'INVALID_BIRTHDATE' | 'UNDERAGE' | 'COUNTRY_BLOCKED';
  message: string;
}

export interface KycSubmissionInput {
  userId: string;
  fullName: string;
  documentNumber: string;
  documentCountry: string;
  birthDateIso: string;
}

export interface KycRecord {
  submissionId: string;
  userId: string;
  documentHashSha256: string;
  documentCountry: string;
  calculatedAge: number;
  status: ComplianceKycStatus;
  providerMode: KycProviderMode;
  reviewedByAdminId?: string;
  rejectionReason?: string;
  updatedAt: string;
}

export interface ConsentRecord {
  consentId: string;
  userId: string;
  version: string;
  status: ConsentStatus;
  signedAt: string;
  revokedAt?: string;
}

export interface BroadcastComplianceCheck {
  allowed: boolean;
  reasonCode?:
    | 'CREATOR_KYC_NOT_APPROVED'
    | 'CREATOR_CONSENT_MISSING_OR_REVOKED'
    | 'COPARTICIPANT_NON_COMPLIANT';
  message: string;
}
