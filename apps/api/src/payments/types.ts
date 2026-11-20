/**
 * apps/api/src/payments/types.ts
 * Contratos y tipos para la arquitectura de pagos reales condicionales - Fase 22.A
 */

export type PaymentProviderId =
  | 'WOMPI_SANDBOX'
  | 'EPAYCO_SANDBOX'
  | 'MOCK_SANDBOX'
  | 'CUSTOM_GATEWAY';

export type ProviderStatus = 'APPROVED' | 'PENDING_APPROVAL' | 'REJECTED' | 'DISABLED';

export interface PaymentProviderConfig {
  id: PaymentProviderId;
  name: string;
  status: ProviderStatus;
  isSandbox: boolean;
  supportedCurrencies: string[];
  supportedCountries: string[];
  webhookSecret: string;
  feePercent: number;
}

export interface MarketApprovalConfig {
  countryCode: string;
  isApproved: boolean;
  approvedProviders: PaymentProviderId[];
  legalApprovalDate?: string;
}

export type PaymentIntentStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'SUCCEEDED'
  | 'FAILED'
  | 'EXPIRED'
  | 'BLOCKED_SAFETY';

export interface PaymentIntent {
  id: string;
  userId: string;
  providerId: PaymentProviderId;
  amountFiat: number;
  currency: string;
  creditsToMint: number;
  status: PaymentIntentStatus;
  idempotencyKey: string;
  checkoutUrl?: string;
  providerTransactionId?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentIntentInput {
  userId: string;
  userCountry: string;
  isAgeVerified: boolean;
  providerId: PaymentProviderId;
  amountFiat: number;
  currency: string;
  idempotencyKey: string;
}

export interface WebhookEventPayload {
  eventId: string;
  providerId: PaymentProviderId;
  intentId: string;
  providerTransactionId: string;
  status: 'APPROVED' | 'DECLINED' | 'ERROR';
  amountFiat: number;
  currency: string;
  timestamp: number; // Unix timestamp en segundos
  signature: string;
}

export interface WebhookVerificationResult {
  valid: boolean;
  reason?: string;
}

export interface PaymentProcessingResult {
  success: boolean;
  intent: PaymentIntent;
  error?: {
    code: string;
    message: string;
  };
}
