/**
 * Tipos de datos para el Dashboard de Creador y Onboarding - Fase 6.A
 */

export interface CreatorOnboardingData {
  legalFullName: string;
  artisticName: string;
  birthDate: string;
  documentNumber: string;
  documentType: 'CC' | 'CE' | 'PASSPORT';
  consentAgreed: boolean;
  termsAgreed: boolean;
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';
}

export interface CreatorDashboardStats {
  totalNetEarnings: number; // Créditos TEST
  privateMinutesTotal: number;
  publicTipsTotal: number;
  followersTotal: number;
  currentPrivateRate: number;
  kycStatus: 'NOT_SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED';
}

export interface RateSplitCalculation {
  grossRate: number;
  creatorCut: number;
  platformCut: number;
  isValid: boolean;
  error?: string;
}

export interface EarningTransactionItem {
  id: string;
  timestamp: string;
  type: 'TIP_PUBLIC' | 'PRIVATE_SESSION' | 'WITHDRAWAL_SIMULATED';
  grossAmount: number;
  netAmount: number;
  platformFee: number;
  description: string;
}
