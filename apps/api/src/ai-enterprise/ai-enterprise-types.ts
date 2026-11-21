/**
 * Tipos y Contratos para el AI Enterprise Command Center & Sistema Multiagente
 * Fase 16 - LiveLuxury Colombia
 */

export type AgentRole =
  | 'AI_SYSTEM_ARCHITECT'
  | 'AI_STREAMING_SUPERVISOR'
  | 'AI_SECURITY_ANALYST'
  | 'AI_FINANCIAL_AUDITOR'
  | 'AI_DATABASE_OPTIMIZER'
  | 'AI_QUALITY_ENGINEER'
  | 'AI_GROWTH_ANALYST'
  | 'AI_STUDIO_OPERATIONS'
  | 'AI_SUPPORT_COORDINATOR'
  | 'AI_INFRASTRUCTURE_MANAGER';

export type AgentStatus = 'ACTIVE' | 'IDLE' | 'EXECUTING' | 'WAITING_APPROVAL' | 'ERROR' | 'SUSPENDED';

export type ActionApprovalLevel =
  | 'LEVEL_1_OBSERVATION'        // Lectura y diagnóstico libre
  | 'LEVEL_2_SAFE_AUTOMATION'   // Acciones reversibles automáticas con límite
  | 'LEVEL_3_CRITICAL_HITL';    // Requiere aprobación humana dual/unilateral

export interface AgentDescriptor {
  id: string;
  role: AgentRole;
  name: string;
  description: string;
  status: AgentStatus;
  allowedTools: string[];
  allowedDataSources: string[];
  maxDailyTokenBudget: number;
  tokensConsumedToday: number;
  lastExecutionAt?: string;
  nextScheduledAt?: string;
  activeAlertsCount: number;
}

export interface ProposedAction {
  id: string;
  agentRole: AgentRole;
  level: ActionApprovalLevel;
  title: string;
  description: string;
  targetResource: string;
  reversible: boolean;
  requiresDualApproval: boolean;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'EXECUTED' | 'AUTO_EXECUTED';
  proposedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  executionResult?: {
    success: boolean;
    outputMessage: string;
    executedAt: string;
  };
}

export interface AutomationRule {
  id: string;
  name: string;
  event: string;
  condition: string;
  action: string;
  verification: string;
  enabled: boolean;
  cooldownSeconds: number;
  lastTriggeredAt?: string;
  executionsCount: number;
}

export interface FinOpsUsage {
  agentRole: AgentRole;
  tokensUsed: number;
  estimatedCostUsd: number;
  quotaLimitUsd: number;
  isOverBudget: boolean;
}

export interface EnterpriseKPIs {
  systemHealthScore: number; // 0 a 100
  activeStreamingRooms: number;
  concurrentViewers: number;
  activeModels: number;
  activeStudios: number;
  dailyTokenTurnover: number;
  p0AlertsCount: number;
  openApprovalTicketsCount: number;
  finOpsDailySpendUsd: number;
}

export interface RootCauseHypothesis {
  incidentId: string;
  title: string;
  correlatedMetrics: string[];
  correlatedLogsCount: number;
  hypothesis: string;
  confidenceScore: number; // 0 a 1
  recommendedRemediation: string;
  isHypothesisOnly: true;
}
