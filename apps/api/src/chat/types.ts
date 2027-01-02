import type { UserRole } from '../auth/types.ts';

export type ChatMessageType =
  | 'TEXT'
  | 'TIP_ANNOUNCEMENT'
  | 'SYSTEM'
  | 'GIF'
  | 'IMAGE'
  | 'STICKER';

export type ModerationStatus = 'ALLOWED' | 'FLAGGED' | 'BLOCKED' | 'PENDING_SCAN';

export type ReportReason =
  | 'HARASSMENT'
  | 'SPAM'
  | 'ILLEGAL_CONTENT'
  | 'UNDERAGE_SUSPICION'
  | 'OTHER';

export type ReportStatus = 'PENDING' | 'REVIEWED_ACTIONED' | 'REVIEWED_DISMISSED';

export interface ChatMediaAttachment {
  kind: 'IMAGE' | 'GIF' | 'STICKER';
  url?: string;
  catalogId?: string;
  stickerPackId?: string;
  allowViewerReuse?: boolean;
  soundUrl?: string;
  soundLabel?: string;
  soundDurationMs?: number;
  mimeType: string;
  sizeBytes?: number;
  width?: number;
  height?: number;
  sha256?: string;
  exifStripped?: boolean;
  altText?: string;
}

export interface ChatReaction {
  emoji: string;
  userIds: string[];
}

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
  media?: ChatMediaAttachment;
  replyToId?: string;
  reactions?: ChatReaction[];
  deletedAt?: string;
  deletedBy?: string;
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
  media?: ChatMediaAttachment;
  replyToId?: string;
}

export interface CreateReportInput {
  roomId: string;
  reportedUserId: string;
  reporterUserId: string;
  messageId?: string;
  reason: ReportReason;
  notes?: string;
}
