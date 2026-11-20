/**
 * apps/api/src/moderation/types.ts
 * Tipos y contratos para moderación asistida por IA y revisión humana (HITL) - Fase 19.A
 */

export type AiSeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type AiViolationCategory =
  | 'SAFETY_CHILD_EXPLOITATION'
  | 'CONTACT_EXCHANGE_OFFPLATFORM'
  | 'HARASSMENT_TOXICITY'
  | 'COMMERCIAL_SPAM'
  | 'FINANCIAL_FRAUD_SOLICITATION'
  | 'NONE';

export type AiSuggestedAction = 'ALLOW' | 'FLAG' | 'BLOCK' | 'ESCALATE_HUMAN';

export type HumanReviewStatus = 'PENDING' | 'CONFIRMED_ACTIONED' | 'DISMISSED';

export type ModerationEntityType = 'CHAT_MESSAGE' | 'CREATOR_BIO' | 'SUPPORT_TICKET';

export interface AiClassificationDetails {
  severity: AiSeverityLevel;
  category: AiViolationCategory;
  confidence: number;
  suggestedAction: AiSuggestedAction;
  explanation: string;
}

export interface AiModerationTask {
  id: string;
  entityType: ModerationEntityType;
  entityId: string;
  roomId?: string;
  authorId: string;
  content: string;
  severity: AiSeverityLevel;
  category: AiViolationCategory;
  confidence: number;
  suggestedAction: AiSuggestedAction;
  explanation: string;
  aiFallbackUsed: boolean;
  humanReviewStatus: HumanReviewStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  actionTaken?: string;
  notes?: string;
  createdAt: string;
}

export interface SubmitModerationInput {
  entityType: ModerationEntityType;
  entityId: string;
  roomId?: string;
  authorId: string;
  content: string;
}

export interface HumanResolutionInput {
  reviewerUserId: string;
  decision: 'CONFIRM_PENALTY' | 'DISMISS';
  action?: 'WARN_USER' | 'MUTE_USER' | 'SUSPEND_USER' | 'NO_ACTION';
  notes: string;
}

export interface ModerationEvaluationResult {
  task: AiModerationTask;
  allowed: boolean;
  flagged: boolean;
}
