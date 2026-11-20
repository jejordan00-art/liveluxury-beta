/**
 * apps/api/src/ledger/types.ts
 * Definición de tipos y contratos para contabilidad de doble entrada de créditos TEST - Fase 14.A
 */

export type AccountType =
  | 'USER_WALLET'
  | 'PLATFORM_COMMISSION'
  | 'SYSTEM_FAUCET'
  | 'SYSTEM_ESCROW';

export type TransactionType =
  | 'TEST_FAUCET'
  | 'TIP'
  | 'PRIVATE_MINUTE'
  | 'REVERSAL';

export type TransactionStatus = 'POSTED' | 'REVERSED';

export type EntryDirection = 'DEBIT' | 'CREDIT';

export interface LedgerEntry {
  id: string;
  transactionId: string;
  accountId: string; // ej: "wallet:usr_123", "platform:commission", "system:faucet"
  direction: EntryDirection;
  amount: number; // Siempre positivo entero en créditos TEST
  description: string;
  createdAt: string;
}

export interface LedgerTransaction {
  id: string;
  type: TransactionType;
  status: TransactionStatus;
  idempotencyKey: string;
  referenceId?: string; // ID de sala, sesión o transacción padre revertida
  entries: LedgerEntry[];
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface WalletBalance {
  userId: string;
  availableCredits: number;
  escrowCredits: number;
  updatedAt: string;
}

export interface TipRequestInput {
  senderUserId: string;
  recipientUserId: string;
  amount: number;
  roomId: string;
  idempotencyKey: string;
  platformCommissionPercent?: number; // Default 20
}

export interface FaucetRequestInput {
  userId: string;
  amount: number;
  idempotencyKey: string;
  reason?: string;
}

export interface ReversalRequestInput {
  originalTransactionId: string;
  reason: string;
  authorizedBy: string; // Admin userId
  idempotencyKey: string;
}
