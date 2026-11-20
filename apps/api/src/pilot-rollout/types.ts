/**
 * apps/api/src/pilot-rollout/types.ts
 * Contratos y tipos de datos para piloto controlado y habilitación gradual - Fase 24.A
 */

export type PilotCohort =
  | 'ALPHA_CREATORS'
  | 'BETA_TESTERS'
  | 'GENERAL_PILOT'
  | 'PUBLIC_LAUNCH';

export interface UserPilotEligibility {
  userId: string;
  isEligible: boolean;
  cohort: PilotCohort;
  reason: string;
  assignedFeatures: string[];
}

export interface RolloutFeatureFlag {
  key: string;
  name: string;
  enabled: boolean;
  percentage: number; // 0 a 100
  allowedCohorts: PilotCohort[];
  allowlistedUserIds: string[];
  requiresKyc: boolean;
  requiresAgeVerification: boolean;
}

export type GateStatus = 'HEALTHY' | 'WARNING' | 'BREACHED';

export interface PilotHealthGate {
  name: string;
  currentValue: number;
  threshold: number;
  status: GateStatus;
  isCritical: boolean;
}

export interface PilotHealthMetricsInput {
  errorRatePercent: number;
  streamDropPercent: number;
  supportEscalationsCount: number;
  avgLatencyMs: number;
}

export type PilotOverallHealth = 'HEALTHY' | 'DEGRADED' | 'EMERGENCY_ROLLBACK';

export interface PilotStatusSummary {
  currentStage: PilotCohort;
  activeParticipants: number;
  totalCreatorsInPilot: number;
  overallHealth: PilotOverallHealth;
  gates: PilotHealthGate[];
  activeFlagsCount: number;
  autoRollbackTriggered: boolean;
  rollbackReason?: string;
  updatedAt: string;
}
