import type { UserRole } from '../auth/auth-engine.ts';

export type ChatMessageType = 'TEXT' | 'TIP_ANNOUNCEMENT' | 'SYSTEM';

export type ModerationStatus = 'ALLOWED' | 'FLAGGED' | 'BLOCKED';

export type ReportReason =
  | 'HARASSMENT'
  | 'SPAM'
  | 'ILLEGAL_CONTENT'
  | 'UNDERAGE_SUSPICION'
  | 'OTHER';

export type ReportStatus = 'PENDING' | 'REVIEWED_ACTIONED' | 'REVIEWED_DISMISSED';

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderUsername: string;
  senderRole: UserRole;
  type: ChatMessageType;
  content: string;
  createdAt: string;
  moderationStatus: ModerationStatus;
  moderationReason?: string;
  tipAmount?: number;
}

export interface ChatReport {
  id: string;
  roomId: string;
  messageId?: string;
  reportedUserId: string;
  reporterUserId: string;
  reason: ReportReason;
  notes?: string;
  status: ReportStatus;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  actionTaken?: string;
}

export interface MuteRecord {
  userId: string;
  roomId: string;
  mutedUntil: number; // timestamp ms
  reason: string;
  mutedBy: string; // userId of creator or admin
}

export interface RateLimitConfig {
  maxMessages: number;
  windowMs: number;
}

export interface SendMessageInput {
  roomId: string;
  senderId: string;
  senderUsername: string;
  senderRole: UserRole;
  content: string;
  type?: ChatMessageType;
  tipAmount?: number;
}

export interface CreateReportInput {
  roomId: string;
  reportedUserId: string;
  reporterUserId: string;
  messageId?: string;
  reason: ReportReason;
  notes?: string;
}
