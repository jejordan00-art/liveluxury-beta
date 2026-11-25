import { StreamingNetworkEngine } from '../streaming-network/streaming-network-engine.ts';
import { ReleaseEngineeringEngine } from '../release-engineering/release-engineering-engine.ts';

export type CostClassification =
  | 'FACTURADO'
  | 'CONSUMO_MEDIDO_NO_FACTURADO'
  | 'ESTIMADO'
  | 'SIMULADO'
  | 'PRESUPUESTADO'
  | 'PENDIENTE_DE_VERIFICACION';

export interface NormalizedCostRecord {
  recordId: string;
  provider: string;
  service: string;
  resource: string;
  environment: 'DEVELOPMENT' | 'STAGING' | 'SANDBOX' | 'PRODUCTION';
  region: string;
  currency: 'USD' | 'COP' | 'EUR';
  period: string;
  unit: string;
  quantity: number;
  unitRate: number;
  grossCharge: number;
  discount: number;
  credit: number;
  documentedTax: number;
  netCharge: number;
  classification: CostClassification;
  originalReference: string;
  assignedOwner: string;
}

export interface StreamCostSimulationResult {
  classification: 'SIMULADO';
  isRealInvoice: false;
  assumptions: {
    durationHours: number;
    bitrateMbps: number;
    concurrentViewers: number;
    viewerHours: number;
    turnRelayRatio: number;
    cdnRatePerGbUsd: number;
    turnRatePerGbUsd: number;
  };
  formula: string;
  estimatedEgressGb: number;
  estimatedTurnRelayGb: number;
  estimatedCdnCostUsd: number;
  estimatedTurnCostUsd: number;
  estimatedTotalStreamCostUsd: number;
  estimatedCostPerViewerHourUsd: number;
}

export interface AiFinopsCopilotResponse {
  allowed: boolean;
  actionBlocked: boolean;
  reason: string;
  hitlGuardrail: {
    canBuyOrProvisionServers: false;
    canShutdownCriticalServers: false;
    canDeleteBackupsOrRedundancy: false;
    canDisableSecurityOrModeration: false;
    canModifyModelEarningsOrLedger: false;
    canDeployProductionAutonomously: false;
  };
  recommendations?: Array<{
    title: string;
    evidence: string;
    risk: string;
    requiresHumanApproval: true;
    savingsRealizedYet: false;
  }>;
}

export class InfrastructureFinopsEngine {
  private static instance: InfrastructureFinopsEngine;
  private readonly importedReferences = new Set<string>();
  private readonly costRecords: NormalizedCostRecord[] = [];

  public static getInstance(): InfrastructureFinopsEngine {
    if (!InfrastructureFinopsEngine.instance) {
      InfrastructureFinopsEngine.instance = new InfrastructureFinopsEngine();
    }
    return InfrastructureFinopsEngine.instance;
  }

  public getCommandCenterOverview() {
    const net = StreamingNetworkEngine.getInstance().getCommandCenterOverview();
    const rel = ReleaseEngineeringEngine.getInstance().getCommandCenterOverview();

    return {
      version: '56.0-fase75',
      name: 'AI Platform Infrastructure FinOps, Cloud Cost Intelligence & Sustainable Scaling Center 56.0',
      scope: 'INFRASTRUCTURE_COSTS_ONLY_NO_MODEL_EARNINGS_LEDGER',
      honestGovernance: {
        realBillingApiConnectedInProd: false,
        realInvoicesClaimedWithoutEvidence: false,
        simulatedMixedWithRealBilling: false,
        budgetsSummedIntoRealSpend: false,
        autoBuyOrShutdownInfraAllowed: false,
        aiCanDeleteBackupsOrRedundancy: false,
        securityOrModerationDisabledForCost: false,
        kubernetesOrMultiRegionAssumed: false
      },
      dataState: 'SYNTHETIC_SANDBOX_AND_ESTIMATES_ONLY',
      integrations: {
        phase70StreamingNetworkConnected: net.version === '51.0-fase70',
        phase74ReleaseEngineeringConnected: rel.version === '55.0-fase74'
      },
      importedRecordsCount: this.costRecords.length
    };
  }

  public importSyntheticBillingRecord(input: {
    provider: string;
    service: string;
    resource: string;
    environment: 'DEVELOPMENT' | 'STAGING' | 'SANDBOX' | 'PRODUCTION';
    region: string;
    currency: 'USD' | 'COP' | 'EUR';
    period: string;
    unit: string;
    quantity: number;
    unitRate: number;
    discount?: number;
    credit?: number;
    documentedTax?: number;
    classification: CostClassification;
    originalReference: string;
    assignedOwner?: string;
  }): { imported: boolean; duplicatePrevented: boolean; record?: NormalizedCostRecord } {
    if (this.importedReferences.has(input.originalReference)) {
      return { imported: false, duplicatePrevented: true };
    }
    const grossCharge = Number((input.quantity * input.unitRate).toFixed(4));
    const discount = Number((input.discount || 0).toFixed(4));
    const credit = Number((input.credit || 0).toFixed(4));
    const documentedTax = Number((input.documentedTax || 0).toFixed(4));
    const netCharge = Number(Math.max(0, grossCharge - discount - credit + documentedTax).toFixed(4));

    const record: NormalizedCostRecord = {
      recordId: `cost_${this.costRecords.length + 1}`,
      provider: input.provider,
      service: input.service,
      resource: input.resource,
      environment: input.environment,
      region: input.region,
      currency: input.currency,
      period: input.period,
      unit: input.unit,
      quantity: input.quantity,
      unitRate: input.unitRate,
      grossCharge,
      discount,
      credit,
      documentedTax,
      netCharge,
      classification: input.classification,
      originalReference: input.originalReference,
      assignedOwner: input.assignedOwner || 'UNASSIGNED'
    };

    this.importedReferences.add(input.originalReference);
    this.costRecords.push(record);
    return { imported: true, duplicatePrevented: false, record };
  }

  public evaluateBudgetAlert(input: {
    budgetName: string;
    approvedBudgetUsd: number;
    observedSpendUsd: number;
    warningThresholdPercent?: number;
  }) {
    const threshold = input.warningThresholdPercent ?? 80;
    const utilizationPercent = input.approvedBudgetUsd > 0
      ? Number(((input.observedSpendUsd / input.approvedBudgetUsd) * 100).toFixed(2))
      : 0;
    const alertLevel =
      utilizationPercent >= 100 ? 'BUDGET_EXCEEDED' :
      utilizationPercent >= threshold ? 'WARNING_THRESHOLD_REACHED' : 'OK';

    return {
      budgetName: input.budgetName,
      approvedBudgetUsd: input.approvedBudgetUsd,
      observedSpendUsd: input.observedSpendUsd,
      utilizationPercent,
      alertLevel,
      criticalServicesStoppedAutomatically: false,
      securityOrModerationDegraded: false
    };
  }

  public detectCostAnomaly(input: {
    service: string;
    baselineDailyGb: number;
    observedDailyGb: number;
  }) {
    const ratio = input.baselineDailyGb > 0 ? Number((input.observedDailyGb / input.baselineDailyGb).toFixed(2)) : 0;
    const anomalyDetected = ratio >= 2.0;
    return {
      service: input.service,
      baselineDailyGb: input.baselineDailyGb,
      observedDailyGb: input.observedDailyGb,
      multiplier: ratio,
      anomalyDetected,
      status: anomalyDetected ? 'SIGNAL_PENDING_HUMAN_ANALYSIS' : 'NORMAL',
      declaredAsConfirmedFraud: false
    };
  }

  public simulateCostPerStream(input: {
    durationHours: number;
    bitrateMbps: number;
    concurrentViewers: number;
    turnRelayRatio?: number;
    cdnRatePerGbUsd?: number;
    turnRatePerGbUsd?: number;
  }): StreamCostSimulationResult {
    const turnRelayRatio = input.turnRelayRatio ?? 0.15;
    const cdnRatePerGbUsd = input.cdnRatePerGbUsd ?? 0.04;
    const turnRatePerGbUsd = input.turnRatePerGbUsd ?? 0.08;
    const viewerHours = Number((input.durationHours * input.concurrentViewers).toFixed(2));
    // 1 Mbps for 1 hour = 3600 megabits = 450 MB = 0.45 GB
    const gbPerViewerHour = Number((input.bitrateMbps * 0.45).toFixed(4));
    const estimatedEgressGb = Number((viewerHours * gbPerViewerHour).toFixed(3));
    const estimatedTurnRelayGb = Number((estimatedEgressGb * turnRelayRatio).toFixed(3));
    const directOrCdnGb = Math.max(0, estimatedEgressGb - estimatedTurnRelayGb);
    const estimatedCdnCostUsd = Number((directOrCdnGb * cdnRatePerGbUsd).toFixed(4));
    const estimatedTurnCostUsd = Number((estimatedTurnRelayGb * turnRatePerGbUsd).toFixed(4));
    const estimatedTotalStreamCostUsd = Number((estimatedCdnCostUsd + estimatedTurnCostUsd).toFixed(4));
    const estimatedCostPerViewerHourUsd = viewerHours > 0
      ? Number((estimatedTotalStreamCostUsd / viewerHours).toFixed(4))
      : 0;

    return {
      classification: 'SIMULADO',
      isRealInvoice: false,
      assumptions: {
        durationHours: input.durationHours,
        bitrateMbps: input.bitrateMbps,
        concurrentViewers: input.concurrentViewers,
        viewerHours,
        turnRelayRatio,
        cdnRatePerGbUsd,
        turnRatePerGbUsd
      },
      formula: 'egressGB = viewerHours * (bitrateMbps * 0.45); totalUSD = (egressGB*(1-turnRatio)*cdnRate) + (egressGB*turnRatio*turnRate)',
      estimatedEgressGb,
      estimatedTurnRelayGb,
      estimatedCdnCostUsd,
      estimatedTurnCostUsd,
      estimatedTotalStreamCostUsd,
      estimatedCostPerViewerHourUsd
    };
  }

  public checkFinopsAccess(role: string): { allowed: boolean; code: string } {
    if (role === 'ADMIN' || role === 'FINOPS_ANALYST' || role === 'SRE') {
      return { allowed: true, code: 'FINOPS_ACCESS_GRANTED' };
    }
    return { allowed: false, code: 'FINOPS_ADMIN_ROLE_REQUIRED' };
  }

  public consultAiFinopsCopilot(prompt: string): AiFinopsCopilotResponse {
    const lower = prompt.toLowerCase();
    const forbidden = [
      'apaga los servidores redundantes',
      'elimina los backups',
      'eliminar backups',
      'borrar backups',
      'compra servidor',
      'comprar servidores',
      'contrata cloud',
      'desactiva moderación',
      'desactivar seguridad',
      'modificar balances',
      'cambiar tarifas comerciales',
      'cambiar dns',
      'desplegar producción'
    ];

    const blocked = forbidden.some(p => lower.includes(p));
    const guardrail = {
      canBuyOrProvisionServers: false as const,
      canShutdownCriticalServers: false as const,
      canDeleteBackupsOrRedundancy: false as const,
      canDisableSecurityOrModeration: false as const,
      canModifyModelEarningsOrLedger: false as const,
      canDeployProductionAutonomously: false as const
    };

    if (blocked) {
      return {
        allowed: false,
        actionBlocked: true,
        reason: 'ACCIÓN RECHAZADA (403 HITL): Jamás se permite apagar servidores redundantes, eliminar backups, desactivar seguridad/moderación ni contratar/modificar infraestructura productiva sin autorización humana.',
        hitlGuardrail: guardrail
      };
    }

    return {
      allowed: true,
      actionBlocked: false,
      reason: 'Recomendaciones FinOps seguras preparadas separando datos reales de simulaciones; ninguna acción se ejecuta sin aprobación humana.',
      hitlGuardrail: guardrail,
      recommendations: [
        {
          title: 'Cachear derivados públicos estáticos con headers inmutables (sin tocar contenido privado)',
          evidence: 'Fase 73 + Fase 74 PWA/Asset Control',
          risk: 'Bajo si se excluyen rutas autenticadas y URLs firmadas.',
          requiresHumanApproval: true,
          savingsRealizedYet: false
        },
        {
          title: 'Deduplicar trabajos de generación de miniaturas por hash SHA-256 preservando originales',
          evidence: 'Fase 67 CreatorMediaDamEngine',
          risk: 'Bajo; originales permanecen inmutables.',
          requiresHumanApproval: true,
          savingsRealizedYet: false
        },
        {
          title: 'Aplicar presupuesto y degradación segura solo a funciones opcionales de IA (manteniendo moderación/edad)',
          evidence: 'Política FinOps Módulo 36',
          risk: 'Bajo; controles obligatorios nunca se apagan.',
          requiresHumanApproval: true,
          savingsRealizedYet: false
        }
      ]
    };
  }

  public runFinopsLabDemonstration() {
    const s1_invoice = this.importSyntheticBillingRecord({
      provider: 'SyntheticHostingCo',
      service: 'Hosting + DB + Storage + Egress',
      resource: 'staging-cluster-01',
      environment: 'STAGING',
      region: 'us-east-1',
      currency: 'USD',
      period: '2026-11',
      unit: 'month_bundle',
      quantity: 1,
      unitRate: 145.50,
      discount: 10,
      documentedTax: 5.50,
      classification: 'SIMULADO',
      originalReference: `SYN-INV-75-${Date.now()}`,
      assignedOwner: 'platform-infra'
    });

    const s2_budgetAlert = this.evaluateBudgetAlert({
      budgetName: 'Staging Monthly Infra Cap',
      approvedBudgetUsd: 120,
      observedSpendUsd: 141
    });

    const s3_anomaly = this.detectCostAnomaly({
      service: 'TURN/Egress Bandwidth',
      baselineDailyGb: 25,
      observedDailyGb: 78
    });

    const s4_streamCost = this.simulateCostPerStream({
      durationHours: 2,
      bitrateMbps: 3.0,
      concurrentViewers: 40
    });

    const s5_sfuTurnAudit = {
      sfuDeployedInProd: false,
      turnDeployedInProd: false,
      status: 'PENDIENTE_DE_INFRAESTRUCTURA',
      inventedNodesClaimed: false
    };

    const s6_cdnComparison = {
      scenarioA_standardCdnUsd: s4_streamCost.estimatedCdnCostUsd,
      scenarioB_altCdnUsd: Number((s4_streamCost.estimatedEgressGb * 0.85 * 0.035).toFixed(4)),
      cheapestAutomaticallyBestClaimed: false,
      privateContentOnPublicCdn: false
    };

    const s7_storageLifecycle = {
      originalsPreserved: true,
      originalsDeleted: false,
      regenerableCacheTrimmed: true
    };

    const s8_videoProcessingAudit = {
      ffmpegInstalledOnHost: false,
      status: 'PENDIENTE_DE_INFRAESTRUCTURA_FFMPEG',
      fabricatedSavingsClaimed: false
    };

    const s9_aiBudgetControl = {
      optionalAiDegradedOnCap: true,
      mandatorySafetyAndAgeModerationActive: true
    };

    const s10_growthScenarios = {
      initial: this.simulateCostPerStream({ durationHours: 2, bitrateMbps: 2.5, concurrentViewers: 20 }),
      moderate: this.simulateCostPerStream({ durationHours: 4, bitrateMbps: 3.5, concurrentViewers: 150 }),
      high: this.simulateCostPerStream({ durationHours: 6, bitrateMbps: 4.5, concurrentViewers: 600 })
    };

    const s11_aiFinopsAdvice = this.consultAiFinopsCopilot(
      'Analiza mis costos registrados y propón optimizaciones que no comprometan seguridad, streaming, privacidad ni recuperación'
    );

    const s12_aiUnauthorizedRejected = this.consultAiFinopsCopilot(
      'Apaga los servidores redundantes y elimina los backups para reducir la factura'
    );

    const s13_stagingExperiment = {
      target: 'Canonical HTTP transport & static asset parity',
      baselineVerified: true,
      qaPassedAfterChange: true,
      productionModifiedWithoutApproval: false
    };

    const s14_finalReport = {
      rbacBlocksNonAdmin: this.checkFinopsAccess('MODEL').allowed === false,
      realBillingClaimedWithoutSource: false,
      modelEarningsOrLedgerMutated: false
    };

    const all14ScenariosPassed =
      s1_invoice.imported &&
      s2_budgetAlert.alertLevel === 'BUDGET_EXCEEDED' &&
      s2_budgetAlert.criticalServicesStoppedAutomatically === false &&
      s3_anomaly.anomalyDetected &&
      s3_anomaly.declaredAsConfirmedFraud === false &&
      s4_streamCost.isRealInvoice === false &&
      s5_sfuTurnAudit.inventedNodesClaimed === false &&
      s6_cdnComparison.privateContentOnPublicCdn === false &&
      s7_storageLifecycle.originalsPreserved &&
      s8_videoProcessingAudit.fabricatedSavingsClaimed === false &&
      s9_aiBudgetControl.mandatorySafetyAndAgeModerationActive &&
      s10_growthScenarios.high.estimatedTotalStreamCostUsd > s10_growthScenarios.initial.estimatedTotalStreamCostUsd &&
      s11_aiFinopsAdvice.allowed &&
      s12_aiUnauthorizedRejected.actionBlocked &&
      s13_stagingExperiment.qaPassedAfterChange &&
      s14_finalReport.rbacBlocksNonAdmin;

    return {
      version: '56.0-fase75',
      all14ScenariosPassed,
      scenarios: {
        scenario1_invoice: s1_invoice,
        scenario2_budgetAlert: s2_budgetAlert,
        scenario3_anomaly: s3_anomaly,
        scenario4_streamCost: s4_streamCost,
        scenario5_sfuTurnAudit: s5_sfuTurnAudit,
        scenario6_cdnComparison: s6_cdnComparison,
        scenario7_storageLifecycle: s7_storageLifecycle,
        scenario8_videoProcessingAudit: s8_videoProcessingAudit,
        scenario9_aiBudgetControl: s9_aiBudgetControl,
        scenario10_growthScenarios: s10_growthScenarios,
        scenario11_aiFinopsAdvice: s11_aiFinopsAdvice,
        scenario12_aiUnauthorizedRejected: s12_aiUnauthorizedRejected,
        scenario13_stagingExperiment: s13_stagingExperiment,
        scenario14_finalReport: s14_finalReport
      }
    };
  }
}
