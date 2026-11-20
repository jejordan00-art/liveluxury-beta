/**
 * apps/api/src/pilot-rollout/pilot-rollout-engine.ts
 * Motor de orquestación de piloto controlado, compuertas de salud y canary rollout - Fase 24.A
 */

import type {
  GateStatus,
  PilotCohort,
  PilotHealthGate,
  PilotHealthMetricsInput,
  PilotOverallHealth,
  PilotStatusSummary,
  RolloutFeatureFlag,
  UserPilotEligibility,
} from './types.ts';

export class PilotRolloutEngine {
  private featureFlags = new Map<string, RolloutFeatureFlag>();
  private participants = new Map<string, PilotCohort>(); // userId -> cohort
  private currentStage: PilotCohort = 'ALPHA_CREATORS';
  private autoRollbackTriggered = false;
  private rollbackReason?: string;

  constructor() {
    this.seedDefaultFlags();
  }

  private seedDefaultFlags(): void {
    this.featureFlags.set('FEATURE_LIVE_STREAM', {
      key: 'FEATURE_LIVE_STREAM',
      name: 'Transmisión Pública en Vivo',
      enabled: true,
      percentage: 100,
      allowedCohorts: ['ALPHA_CREATORS', 'BETA_TESTERS', 'GENERAL_PILOT', 'PUBLIC_LAUNCH'],
      allowlistedUserIds: [],
      requiresKyc: true,
      requiresAgeVerification: true,
    });

    this.featureFlags.set('FEATURE_PRIVATE_SHOWS', {
      key: 'FEATURE_PRIVATE_SHOWS',
      name: 'Shows Privados 1-a-1 por Minuto',
      enabled: true,
      percentage: 100,
      allowedCohorts: ['ALPHA_CREATORS', 'BETA_TESTERS', 'GENERAL_PILOT', 'PUBLIC_LAUNCH'],
      allowlistedUserIds: [],
      requiresKyc: true,
      requiresAgeVerification: true,
    });

    this.featureFlags.set('FEATURE_SANDBOX_CHECKOUT', {
      key: 'FEATURE_SANDBOX_CHECKOUT',
      name: 'Pasarela de Recarga en Sandbox',
      enabled: true,
      percentage: 50,
      allowedCohorts: ['BETA_TESTERS', 'GENERAL_PILOT', 'PUBLIC_LAUNCH'],
      allowlistedUserIds: [],
      requiresKyc: false,
      requiresAgeVerification: true,
    });

    this.featureFlags.set('FEATURE_AI_ASSISTANT', {
      key: 'FEATURE_AI_ASSISTANT',
      name: 'Asistente Creativo y Analítica IA',
      enabled: true,
      percentage: 100,
      allowedCohorts: ['ALPHA_CREATORS', 'BETA_TESTERS', 'GENERAL_PILOT', 'PUBLIC_LAUNCH'],
      allowlistedUserIds: [],
      requiresKyc: false,
      requiresAgeVerification: true,
    });
  }

  public setStage(stage: PilotCohort): void {
    this.currentStage = stage;
  }

  public getStage(): PilotCohort {
    return this.currentStage;
  }

  public setFeatureFlag(flag: RolloutFeatureFlag): void {
    this.featureFlags.set(flag.key, { ...flag });
  }

  public getFeatureFlag(key: string): RolloutFeatureFlag | undefined {
    return this.featureFlags.get(key);
  }

  public registerParticipant(userId: string, cohort: PilotCohort): void {
    this.participants.set(userId, cohort);
  }

  public getParticipantCohort(userId: string): PilotCohort | undefined {
    return this.participants.get(userId);
  }

  /**
   * Evalúa si un usuario es elegible para participar en el piloto y qué características tiene asignadas.
   */
  public evaluateUserEligibility(
    userId: string,
    isAgeVerified: boolean,
    kycVerified: boolean,
    role: string,
    userCountry: string,
    featureKey?: string
  ): UserPilotEligibility {
    // 1. Restricción territorial estricta (Colombia CO única región habilitada en piloto)
    if (userCountry.toUpperCase() !== 'CO') {
      return {
        userId,
        isEligible: false,
        cohort: 'GENERAL_PILOT',
        reason: 'TERRITORIAL_RESTRICTION_ACTIVE: El piloto está restringido exclusivamente al territorio de Colombia.',
        assignedFeatures: [],
      };
    }

    // 2. Exclusión obligatoria de usuarios no adultos
    if (!isAgeVerified) {
      return {
        userId,
        isEligible: false,
        cohort: 'GENERAL_PILOT',
        reason: 'AGE_VERIFICATION_REQUIRED: Es mandatorio haber verificado la mayoría de edad para acceder al piloto.',
        assignedFeatures: [],
      };
    }

    // 3. Salvaguarda KYC para modelos
    if (role === 'MODEL' && !kycVerified) {
      return {
        userId,
        isEligible: false,
        cohort: 'ALPHA_CREATORS',
        reason: 'KYC_VERIFICATION_REQUIRED: Las creadoras requieren validación de identidad aprobada para emitir en el piloto.',
        assignedFeatures: [],
      };
    }

    // 4. Asignación de cohorte
    let cohort: PilotCohort = this.participants.get(userId) || (role === 'MODEL' ? 'ALPHA_CREATORS' : this.currentStage);

    // 5. Cálculo determinista de características asignadas
    const assignedFeatures: string[] = [];
    for (const [key, flag] of this.featureFlags.entries()) {
      if (!flag.enabled) continue;

      if (flag.requiresKyc && !kycVerified && role === 'MODEL') continue;
      if (flag.requiresAgeVerification && !isAgeVerified) continue;

      // Lista blanca explícita tiene prioridad
      if (flag.allowlistedUserIds.includes(userId)) {
        assignedFeatures.push(key);
        continue;
      }

      // Validación por cohorte permitida
      if (!flag.allowedCohorts.includes(cohort)) continue;

      // Rollout por porcentaje determinista
      let hash = 0;
      const combined = `${userId}:${key}`;
      for (let i = 0; i < combined.length; i++) {
        hash = (hash << 5) - hash + combined.charCodeAt(i);
        hash |= 0;
      }
      const score = Math.abs(hash) % 100;
      if (score < flag.percentage) {
        assignedFeatures.push(key);
      }
    }

    // Si se especificó una bandera en particular
    if (featureKey) {
      const isFeatureAssigned = assignedFeatures.includes(featureKey);
      return {
        userId,
        isEligible: isFeatureAssigned,
        cohort,
        reason: isFeatureAssigned
          ? 'Elegible y habilitado para la funcionalidad.'
          : 'FEATURE_NOT_ASSIGNED_IN_PILOT: La funcionalidad no está asignada en la cohorte o porcentaje actual.',
        assignedFeatures,
      };
    }

    return {
      userId,
      isEligible: true,
      cohort,
      reason: 'Elegible para participar en la cohorte de piloto.',
      assignedFeatures,
    };
  }

  /**
   * Evalúa las compuertas de salud operativas y activa auto-rollback si se transgreden umbrales críticos.
   */
  public evaluateHealthGates(metrics: PilotHealthMetricsInput): PilotStatusSummary {
    const gates: PilotHealthGate[] = [];

    // Compuerta 1: Tasa de errores HTTP (Límite normal < 1.0%, crítico >= 2.0%)
    let errorStatus: GateStatus = 'HEALTHY';
    if (metrics.errorRatePercent >= 2.0) errorStatus = 'BREACHED';
    else if (metrics.errorRatePercent >= 1.0) errorStatus = 'WARNING';

    gates.push({
      name: 'HTTP Error Rate',
      currentValue: metrics.errorRatePercent,
      threshold: 1.0,
      status: errorStatus,
      isCritical: true,
    });

    // Compuerta 2: Tasa de deserciones/caídas de stream (Límite normal < 5.0%, crítico >= 10.0%)
    let dropStatus: GateStatus = 'HEALTHY';
    if (metrics.streamDropPercent >= 10.0) dropStatus = 'BREACHED';
    else if (metrics.streamDropPercent >= 5.0) dropStatus = 'WARNING';

    gates.push({
      name: 'Stream Abnormal Drop Rate',
      currentValue: metrics.streamDropPercent,
      threshold: 5.0,
      status: dropStatus,
      isCritical: true,
    });

    // Compuerta 3: Escalamientos críticos a soporte (Límite normal < 15)
    let supportStatus: GateStatus = 'HEALTHY';
    if (metrics.supportEscalationsCount >= 25) supportStatus = 'BREACHED';
    else if (metrics.supportEscalationsCount >= 15) supportStatus = 'WARNING';

    gates.push({
      name: 'Support Escalations',
      currentValue: metrics.supportEscalationsCount,
      threshold: 15,
      status: supportStatus,
      isCritical: false,
    });

    // Compuerta 4: Latencia media (Límite normal < 500 ms)
    let latencyStatus: GateStatus = 'HEALTHY';
    if (metrics.avgLatencyMs >= 800) latencyStatus = 'BREACHED';
    else if (metrics.avgLatencyMs >= 500) latencyStatus = 'WARNING';

    gates.push({
      name: 'Average Streaming Latency',
      currentValue: metrics.avgLatencyMs,
      threshold: 500,
      status: latencyStatus,
      isCritical: false,
    });

    // Evaluación global de salud
    const hasCriticalBreach = gates.some((g) => g.isCritical && g.status === 'BREACHED');
    const hasWarnings = gates.some((g) => g.status === 'WARNING' || g.status === 'BREACHED');

    let overallHealth: PilotOverallHealth = 'HEALTHY';
    if (hasCriticalBreach || this.autoRollbackTriggered) {
      overallHealth = 'EMERGENCY_ROLLBACK';
      if (!this.autoRollbackTriggered) {
        this.triggerEmergencyRollback('Activación automática de reversión por transgresión de compuerta crítica de salud.');
      }
    } else if (hasWarnings) {
      overallHealth = 'DEGRADED';
    }

    let creatorsCount = 0;
    for (const c of this.participants.values()) {
      if (c === 'ALPHA_CREATORS') creatorsCount++;
    }

    return {
      currentStage: this.currentStage,
      activeParticipants: this.participants.size,
      totalCreatorsInPilot: creatorsCount,
      overallHealth,
      gates,
      activeFlagsCount: Array.from(this.featureFlags.values()).filter((f) => f.enabled).length,
      autoRollbackTriggered: this.autoRollbackTriggered,
      rollbackReason: this.rollbackReason,
      updatedAt: new Date().toISOString(),
    };
  }

  public triggerEmergencyRollback(reason: string): void {
    this.autoRollbackTriggered = true;
    this.rollbackReason = reason;

    // Desactivar flags de riesgo o reducir porcentajes a 0
    const sandboxFlag = this.featureFlags.get('FEATURE_SANDBOX_CHECKOUT');
    if (sandboxFlag) {
      sandboxFlag.percentage = 0;
    }
  }

  public resetRollback(): void {
    this.autoRollbackTriggered = false;
    this.rollbackReason = undefined;
    const sandboxFlag = this.featureFlags.get('FEATURE_SANDBOX_CHECKOUT');
    if (sandboxFlag) {
      sandboxFlag.percentage = 50;
    }
  }

  public isAutoRollbackActive(): boolean {
    return this.autoRollbackTriggered;
  }

  public clearAll(): void {
    this.featureFlags.clear();
    this.participants.clear();
    this.currentStage = 'ALPHA_CREATORS';
    this.autoRollbackTriggered = false;
    this.rollbackReason = undefined;
    this.seedDefaultFlags();
  }
}
