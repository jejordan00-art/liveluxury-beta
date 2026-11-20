/**
 * apps/web/src/features/rooms/types.ts
 * Contratos y tipos de datos para salas de emisión, chat, privados y billetera TEST - Fase 8.A
 */

export type RoomStreamStatus = 'STREAMING' | 'OFFLINE' | 'PRIVATE_SESSION' | 'RESTRICTED';

export interface RoomDetails {
  id: string;
  creatorId: string;
  creatorUsername: string;
  creatorDisplayName: string;
  title: string;
  category: string;
  tags: string[];
  status: RoomStreamStatus;
  viewerCount: number;
  privateRatePerMinute: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'VIEWER' | 'MODEL' | 'ADMIN' | 'SYSTEM';
  text: string;
  tipCredits?: number;
  timestamp: string;
}

export interface QuickTipOption {
  credits: number;
  label: string;
}

export interface SendTipRequest {
  roomId: string;
  viewerId: string;
  credits: number;
  message?: string;
}

export interface SendTipResult {
  success: boolean;
  remainingBalance: number;
  chatMessage?: ChatMessage;
  error?: string;
}

export type PrivateSessionStatus = 'CONNECTING' | 'ACTIVE' | 'LOW_BALANCE_WARNING' | 'TERMINATED';

export interface PrivateSessionState {
  sessionId: string;
  roomId: string;
  creatorId: string;
  viewerId: string;
  ratePerMinute: number;
  elapsedSeconds: number;
  billedMinutes: number;
  viewerBalanceCredits: number;
  status: PrivateSessionStatus;
  terminationReason?: string;
}

export type WalletTransactionType = 'DEMO_FAUCET' | 'TIP_SENT' | 'TIP_RECEIVED' | 'PRIVATE_MINUTES_BILLED' | 'REFUND';

export interface WalletTransaction {
  id: string;
  type: WalletTransactionType;
  direction: 'CREDIT' | 'DEBIT';
  amountCredits: number;
  balanceAfterCredits: number;
  description: string;
  timestamp: string;
}

export interface WalletSummary {
  userId: string;
  balanceCredits: number;
  transactions: WalletTransaction[];
}
