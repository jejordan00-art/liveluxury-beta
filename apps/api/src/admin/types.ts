/**
 * apps/api/src/admin/types.ts
 * Contratos de tipos para soporte, conciliación financiera y auditoría administrativa - Fase 16.A
 */

export type TicketCategory =
  | 'BILLING_DISPUTE'
  | 'TECHNICAL_STREAM_ISSUE'
  | 'ACCOUNT_VERIFICATION'
  | 'CONTENT_REPORT'
  | 'GENERAL';

export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type TicketStatus = 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'CLOSED';

export interface TicketMessage {
  id: string;
  ticketId: string;
  senderId: string;
  senderRole: 'USER' | 'ADMIN';
  senderName: string;
  message: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userRole: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  subject: string;
  description: string;
  relatedTransactionId?: string;
  relatedRoomId?: string;
  assignedAdminId?: string;
  resolution?: string;
  messages: TicketMessage[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export interface CreateTicketInput {
  userId: string;
  userRole: string;
  category: TicketCategory;
  priority?: TicketPriority;
  subject: string;
  description: string;
  relatedTransactionId?: string;
  relatedRoomId?: string;
}

export interface UpdateTicketInput {
  ticketId: string;
  adminId: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  resolution?: string;
  replyMessage?: string;
}

export interface ReconciliationReport {
  id: string;
  timestamp: string;
  status: 'BALANCED' | 'DISCREPANCY_DETECTED';
  totalTransactionsAudited: number;
  totalIssuedCredits: number;
  totalUserWalletCredits: number;
  totalPlatformCommission: number;
  discrepancyAmount: number;
  auditedBy: string;
}

export interface AdminAuditRecord {
  id: string;
  timestamp: string;
  adminId: string;
  action: string;
  targetEntity: string;
  targetId: string;
  details: Record<string, unknown>;
}
