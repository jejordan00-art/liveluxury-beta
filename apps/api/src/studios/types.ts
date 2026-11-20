/**
 * apps/api/src/studios/types.ts
 * Contratos y definiciones para el Panel de Estudios, Monitores, Liquidaciones y Conversión - Fase 25
 */

export type StudioVerificationStatus = 'NOT_SUBMITTED' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED';

export type SplitAgreementStatus = 'PENDING_ACCEPTANCE' | 'ACTIVE' | 'TERMINATED' | 'REJECTED';

export type SettlementPeriodType = 'FIRST_HALF' | 'SECOND_HALF'; // Día 1-15 o Día 16-Fin de mes

export type SettlementStatus = 'CALCULATED' | 'APPROVED' | 'DISBURSED' | 'DISPUTED' | 'HELD';

export interface StudioLegalProfile {
  id: string;
  name: string;
  legalName: string;
  nitRut: string;
  cameraCommerceDocUrl?: string;
  rutDocUrl?: string;
  ownerUserId: string;
  verificationStatus: StudioVerificationStatus;
  defaultModelSplitPct: number; // Ej: 75% modelo, 25% estudio
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudioModelAffiliation {
  id: string;
  studioId: string;
  modelUserId: string;
  stageName: string;
  status: 'INVITED' | 'ACTIVE' | 'UNLINK_REQUESTED' | 'UNLINKED';
  modelSplitPct: number; // Porcentaje de la modelo
  studioSplitPct: number; // Porcentaje del estudio
  agreementStatus: SplitAgreementStatus;
  agreementAcceptedAt?: string;
  assignedMonitorIds: string[];
  invitedAt: string;
  joinedAt?: string;
  unlinkedAt?: string;
}

export interface SplitAgreement {
  id: string;
  studioId: string;
  modelUserId: string;
  modelSplitPct: number;
  studioSplitPct: number;
  termsConditionsHash: string;
  status: SplitAgreementStatus;
  proposedAt: string;
  respondedAt?: string;
}

export interface StudioMonitor {
  id: string;
  studioId: string;
  userId: string;
  name: string;
  assignedModelIds: string[];
  isActive: boolean;
  createdAt: string;
}

export interface SupervisedSupportSession {
  id: string;
  studioId: string;
  monitorUserId: string;
  modelUserId: string;
  roomId: string;
  reason: string;
  startedAt: string;
  endedAt?: string;
  actionsPerformed: string[]; // Bitácora de soporte sin suplantación
  isActive: boolean;
}

export interface BiometricLivenessCheck {
  selfieUrl: string;
  livenessConfidenceScore: number; // 0.00 a 1.00 (mínimo 0.85)
  isLiveHumanConfirmed: boolean;
  timestamp: string;
}

export interface ModelUpgradeApplication {
  id: string;
  userId: string;
  documentType: 'CC' | 'CE' | 'PASSPORT';
  documentNumberHash: string; // HMAC irreversible
  birthDate: string;
  isAdultConfirmed: boolean;
  liveness: BiometricLivenessCheck;
  termsAccepted: boolean;
  usc2257ConsentAccepted: boolean;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedBy?: string;
  rejectionReason?: string;
  submittedAt: string;
  reviewedAt?: string;
}

export interface TokenPeriodSummary {
  modelUserId: string;
  studioId?: string;
  periodYear: number;
  periodMonth: number; // 1 - 12
  periodType: SettlementPeriodType;
  grossTokensEarned: number;
  platformFeeTokens: number;
  studioShareTokens: number;
  modelNetTokens: number;
  heldTokens: number;
  status: SettlementStatus;
}

export interface SettlementStatement {
  id: string;
  settlementBatchId: string;
  periodLabel: string; // ej: "2026-11-Q1" (1-15 Nov) o "2026-11-Q2" (16-30 Nov)
  cutoffDate: string; // 00:00 COT
  entityType: 'STUDIO' | 'INDEPENDENT_MODEL' | 'STUDIO_MODEL';
  entityId: string;
  totalTokensToDisburse: number;
  tokensHeld: number;
  disbursementCurrency: 'COP' | 'USD';
  exchangeRateEstimated: number; // Ej: 1 TEST = $0.05 USD = ~200 COP
  totalFiatEstimated: number;
  payoutStatus: 'PENDING_APPROVAL' | 'APPROVED' | 'PAID' | 'DISPUTED';
  payoutReference?: string;
  idempotencyKey: string;
  createdAt: string;
}

export interface StudioModelLiveSummary {
  modelUserId: string;
  stageName: string;
  isLive: boolean;
  currentRoomId?: string;
  todayTokensEarned: number;
  periodTokensEarned: number;
  assignedMonitorsCount: number;
}
