/**
 * Security Command Center & Antifraud Protection Engine (Fase 9)
 * LiveLuxury Technologies - Ciberseguridad y Protección Financiera
 */

import { createHmac, randomUUID } from 'node:crypto';

export type IncidentSeverity = 'P0_CRITICAL' | 'P1_HIGH' | 'P2_MEDIUM' | 'P3_LOW';
export type IncidentStatus = 'OPEN' | 'INVESTIGATING' | 'CONTAINED' | 'RESOLVED';
export type FraudDecision = 'ALLOW' | 'REVIEW' | 'CHALLENGE_MFA' | 'BLOCK';

export interface SecurityIncident {
  id: string;
  title: string;
  severity: IncidentSeverity;
  category: 'FINANCIAL_FRAUD' | 'ACCOUNT_TAKEOVER' | 'BOT_ABUSE' | 'UNAUTHORIZED_STREAM' | 'STUDIO_LEAK';
  status: IncidentStatus;
  targetId: string;
  targetType: 'USER' | 'MODEL' | 'STUDIO' | 'STREAM' | 'IP';
  riskScore: number;
  evidence: Record<string, any>;
  containmentActions: string[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  investigatorNotes?: string[];
}

export interface TransactionRiskContext {
  userId: string;
  amountTokens: number;
  paymentMethod: string;
  isNewPaymentMethod: boolean;
  transactionsLastHour: number;
  isVpnOrProxy: boolean;
  recentSecurityModificationHours?: number; // e.g. password, email, or 2fa changed X hours ago
  deviceFingerprintScore: number; // 0 (known trusted) to 1.0 (completely unknown/mismatched)
}

export interface RiskEvaluationResult {
  riskScore: number; // 0 - 100
  decision: FraudDecision;
  reasons: string[];
  triggeredRules: string[];
  requiresDualApproval: boolean;
  evaluatedAt: string;
}

export interface ModelPayoutMethodRecord {
  modelId: string;
  method: 'BANK_COLOMBIA' | 'PAXUM' | 'COSMO_PAY' | 'SEPA';
  accountHash: string; // HMAC encrypted account details
  accountMasked: string; // e.g. Bancolombia ****4821
  updatedAt: string;
  coolingOffExpiresAt: string; // 72 hours cooling-off period
  isLocked: boolean;
}

export interface WithdrawalRequest {
  id: string;
  modelId: string;
  amountTokens: number;
  status: 'PENDING' | 'PENDING_DUAL_APPROVAL' | 'APPROVED' | 'REJECTED' | 'QUARANTINED';
  requestedAt: string;
  approvals: string[]; // List of admin IDs who approved
}

export interface FraudRule {
  id: string;
  name: string;
  description: string;
  condition: (ctx: TransactionRiskContext) => boolean;
  scoreIncrement: number;
  severity: IncidentSeverity;
  enabled: boolean;
}

export class SecurityCommandEngine {
  private readonly appSecret: string;
  private incidents: Map<string, SecurityIncident> = new Map();
  private modelPayoutRecords: Map<string, ModelPayoutMethodRecord> = new Map();
  private withdrawals: Map<string, WithdrawalRequest> = new Map();
  private rules: FraudRule[] = [];
  private blockedIps: Set<string> = new Set();
  private botDetectedCount: number = 0;
  private quarantinedAmountTokens: number = 0;

  constructor(appSecret: string = 'test-security-secret-key-at-least-32-chars-long') {
    this.appSecret = appSecret;
    this.initDefaultRules();
  }

  private initDefaultRules(): void {
    this.rules = [
      {
        id: 'RULE_VELOCITY_SPIKE',
        name: 'Ráfaga de Transacciones Inusual',
        description: 'Más de 5 transacciones en menos de 1 hora para una misma cuenta',
        condition: (ctx) => ctx.transactionsLastHour >= 5,
        scoreIncrement: 35,
        severity: 'P1_HIGH',
        enabled: true,
      },
      {
        id: 'RULE_SENSITIVE_MODIFICATION_RECENCY',
        name: 'Modificación de Seguridad Reciente',
        description: 'Intento de recarga o retiro dentro de las 24 horas de un cambio de contraseña o 2FA',
        condition: (ctx) => typeof ctx.recentSecurityModificationHours === 'number' && ctx.recentSecurityModificationHours <= 24,
        scoreIncrement: 30,
        severity: 'P1_HIGH',
        enabled: true,
      },
      {
        id: 'RULE_HIGH_VALUE_NEW_PAYMENT_METHOD',
        name: 'Recarga Alta con Método No Verificado',
        description: 'Compra mayor a 3,000 tokens con tarjeta o cuenta recién agregada',
        condition: (ctx) => ctx.isNewPaymentMethod && ctx.amountTokens >= 3000,
        scoreIncrement: 40,
        severity: 'P0_CRITICAL',
        enabled: true,
      },
      {
        id: 'RULE_ANONYMIZED_NETWORK',
        name: 'Tráfico de Red Anonimizada (VPN / Proxy / TOR)',
        description: 'Uso de redes anonimizadas para transacciones financieras',
        condition: (ctx) => ctx.isVpnOrProxy,
        scoreIncrement: 25,
        severity: 'P2_MEDIUM',
        enabled: true,
      },
      {
        id: 'RULE_DEVICE_FINGERPRINT_MISMATCH',
        name: 'Discrepancia de Dispositivo Severa',
        description: 'Huella de hardware completamente diferente a la habitual del usuario',
        condition: (ctx) => ctx.deviceFingerprintScore >= 0.85,
        scoreIncrement: 20,
        severity: 'P2_MEDIUM',
        enabled: true,
      },
    ];
  }

  // -------------------------------------------------------------
  // 1. Motor de Detección de Fraude & Scoring
  // -------------------------------------------------------------
  public evaluateTransactionRisk(ctx: TransactionRiskContext): RiskEvaluationResult {
    let score = 0;
    const reasons: string[] = [];
    const triggeredRules: string[] = [];

    for (const rule of this.rules) {
      if (rule.enabled && rule.condition(ctx)) {
        score += rule.scoreIncrement;
        reasons.push(rule.name);
        triggeredRules.push(rule.id);
      }
    }

    // Normalización de puntuación 0 - 100
    const finalScore = Math.min(100, Math.max(0, score));

    let decision: FraudDecision = 'ALLOW';
    if (finalScore >= 75) {
      decision = 'BLOCK';
    } else if (finalScore >= 50) {
      decision = 'CHALLENGE_MFA';
    } else if (finalScore >= 30) {
      decision = 'REVIEW';
    }

    const requiresDualApproval = ctx.amountTokens >= 10000 || finalScore >= 60;

    // Si la decisión es BLOCK o REVIEW, registrar automáticamente un incidente en el Security Command Center
    if (decision === 'BLOCK' || decision === 'CHALLENGE_MFA') {
      this.createIncident({
        title: `Alerta de Fraude Financiero: Score ${finalScore}/100`,
        severity: finalScore >= 75 ? 'P0_CRITICAL' : 'P1_HIGH',
        category: 'FINANCIAL_FRAUD',
        targetId: ctx.userId,
        targetType: 'USER',
        riskScore: finalScore,
        evidence: {
          amountTokens: ctx.amountTokens,
          paymentMethod: ctx.paymentMethod,
          triggeredRules,
          reasons,
        },
      });
    }

    return {
      riskScore: finalScore,
      decision,
      reasons,
      triggeredRules,
      requiresDualApproval,
      evaluatedAt: new Date().toISOString(),
    };
  }

  // -------------------------------------------------------------
  // 2. Incident Management (Security Command Center)
  // -------------------------------------------------------------
  public createIncident(params: {
    title: string;
    severity: IncidentSeverity;
    category: SecurityIncident['category'];
    targetId: string;
    targetType: SecurityIncident['targetType'];
    riskScore: number;
    evidence: Record<string, any>;
  }): SecurityIncident {
    const id = `INC-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 4).toUpperCase()}`;
    const incident: SecurityIncident = {
      id,
      title: params.title,
      severity: params.severity,
      category: params.category,
      status: 'OPEN',
      targetId: params.targetId,
      targetType: params.targetType,
      riskScore: params.riskScore,
      evidence: params.evidence,
      containmentActions: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      investigatorNotes: [],
    };

    this.incidents.set(id, incident);
    return incident;
  }

  public getIncident(id: string): SecurityIncident | undefined {
    return this.incidents.get(id);
  }

  public listIncidents(filters?: {
    severity?: IncidentSeverity;
    status?: IncidentStatus;
    category?: SecurityIncident['category'];
  }): SecurityIncident[] {
    let list = Array.from(this.incidents.values());

    if (filters?.severity) {
      list = list.filter((i) => i.severity === filters.severity);
    }
    if (filters?.status) {
      list = list.filter((i) => i.status === filters.status);
    }
    if (filters?.category) {
      list = list.filter((i) => i.category === filters.category);
    }

    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public executeIncidentContainment(
    incidentId: string,
    action: 'LOCK_USER_ACCOUNT' | 'FREEZE_PAYOUT' | 'REVOKE_SESSIONS' | 'BLOCK_IP' | 'RESOLVE_DISMISS',
    adminId: string,
    notes?: string
  ): { success: boolean; incident: SecurityIncident } {
    const incident = this.incidents.get(incidentId);
    if (!incident) {
      throw new Error(`INCIDENT_NOT_FOUND: ${incidentId}`);
    }

    incident.containmentActions.push(`${action} ejecutado por admin [${adminId}]`);
    if (notes) {
      incident.investigatorNotes?.push(`[${new Date().toISOString()}] ${adminId}: ${notes}`);
    }

    if (action === 'RESOLVE_DISMISS') {
      incident.status = 'RESOLVED';
      incident.resolvedAt = new Date().toISOString();
    } else {
      incident.status = 'CONTAINED';
      if (action === 'BLOCK_IP' && incident.targetType === 'IP') {
        this.blockedIps.add(incident.targetId);
      }
    }

    incident.updatedAt = new Date().toISOString();
    this.incidents.set(incidentId, incident);
    return { success: true, incident };
  }

  // -------------------------------------------------------------
  // 3. Protección de Retiros de Modelos (Enfriamiento 72h y Dual Approval)
  // -------------------------------------------------------------
  public updateModelPayoutMethod(
    modelId: string,
    payoutDetails: {
      method: 'BANK_COLOMBIA' | 'PAXUM' | 'COSMO_PAY' | 'SEPA';
      accountNumber: string;
      bankName?: string;
    }
  ): ModelPayoutMethodRecord {
    const now = new Date();
    const coolingOffExpires = new Date(now.getTime() + 72 * 60 * 60 * 1000); // 72 horas

    const hmac = createHmac('sha256', this.appSecret)
      .update(`${modelId}:${payoutDetails.accountNumber}`)
      .digest('hex');

    const lastFour = payoutDetails.accountNumber.slice(-4) || '0000';
    const record: ModelPayoutMethodRecord = {
      modelId,
      method: payoutDetails.method,
      accountHash: hmac,
      accountMasked: `${payoutDetails.bankName || payoutDetails.method} ****${lastFour}`,
      updatedAt: now.toISOString(),
      coolingOffExpiresAt: coolingOffExpires.toISOString(),
      isLocked: true,
    };

    this.modelPayoutRecords.set(modelId, record);

    // Registrar alerta informativa en Security Command Center
    this.createIncident({
      title: `Modificación de Método de Retiro para Modelo ${modelId}`,
      severity: 'P2_MEDIUM',
      category: 'FINANCIAL_FRAUD',
      targetId: modelId,
      targetType: 'MODEL',
      riskScore: 35,
      evidence: {
        accountMasked: record.accountMasked,
        coolingOffExpiresAt: record.coolingOffExpiresAt,
      },
    });

    return record;
  }

  public getModelPayoutRecord(modelId: string): ModelPayoutMethodRecord | undefined {
    return this.modelPayoutRecords.get(modelId);
  }

  public requestModelWithdrawal(
    modelId: string,
    amountTokens: number
  ): {
    success: boolean;
    withdrawal?: WithdrawalRequest;
    error?: string;
    coolingOffRemainingHours?: number;
  } {
    const record = this.modelPayoutRecords.get(modelId);
    if (!record) {
      return { success: false, error: 'NO_PAYOUT_METHOD_REGISTERED' };
    }

    const now = Date.now();
    const expires = new Date(record.coolingOffExpiresAt).getTime();

    if (now < expires) {
      const remainingHours = Math.ceil((expires - now) / (1000 * 60 * 60));
      return {
        success: false,
        error: 'PAYOUT_LOCKED_COOLING_OFF_72H',
        coolingOffRemainingHours: remainingHours,
      };
    }

    const id = `WD-${Date.now().toString(36).toUpperCase()}`;
    const needsDualApproval = amountTokens >= 10000;

    const withdrawal: WithdrawalRequest = {
      id,
      modelId,
      amountTokens,
      status: needsDualApproval ? 'PENDING_DUAL_APPROVAL' : 'PENDING',
      requestedAt: new Date().toISOString(),
      approvals: [],
    };

    this.withdrawals.set(id, withdrawal);
    return { success: true, withdrawal };
  }

  public approveDualWithdrawal(
    withdrawalId: string,
    adminId: string
  ): { success: boolean; withdrawal: WithdrawalRequest } {
    const w = this.withdrawals.get(withdrawalId);
    if (!w) {
      throw new Error(`WITHDRAWAL_NOT_FOUND: ${withdrawalId}`);
    }

    if (w.approvals.includes(adminId)) {
      throw new Error('ADMIN_ALREADY_APPROVED: Un mismo administrador no puede aprobar dos veces');
    }

    w.approvals.push(adminId);

    // Si requería dual approval y ya cuenta con 2 firmas independientes, pasa a APPROVED
    if (w.status === 'PENDING_DUAL_APPROVAL' && w.approvals.length >= 2) {
      w.status = 'APPROVED';
    } else if (w.status === 'PENDING' && w.approvals.length >= 1) {
      w.status = 'APPROVED';
    }

    this.withdrawals.set(withdrawalId, w);
    return { success: true, withdrawal: w };
  }

  // -------------------------------------------------------------
  // 4. Detección de Bots & Limpieza de Audiencia Real
  // -------------------------------------------------------------
  public evaluateClientUserAgent(userAgent: string, ip: string): { isBot: boolean; botType?: string } {
    const ua = (userAgent || '').toLowerCase();
    const botPatterns = ['headlesschrome', 'puppeteer', 'selenium', 'python-requests', 'curl/', 'scrapy', 'phantomjs', 'bot', 'spider', 'crawler'];

    for (const pattern of botPatterns) {
      if (ua.includes(pattern)) {
        this.botDetectedCount++;
        return { isBot: true, botType: pattern };
      }
    }

    if (this.blockedIps.has(ip)) {
      return { isBot: true, botType: 'BLOCKED_IP' };
    }

    return { isBot: false };
  }

  public filterRealHumanAudience(viewers: Array<{ id: string; userAgent: string; ip: string }>): {
    humanCount: number;
    purgedBotCount: number;
    humanViewers: Array<{ id: string; userAgent: string; ip: string }>;
  } {
    const humans: Array<{ id: string; userAgent: string; ip: string }> = [];
    let purged = 0;

    for (const v of viewers) {
      const check = this.evaluateClientUserAgent(v.userAgent, v.ip);
      if (check.isBot) {
        purged++;
      } else {
        humans.push(v);
      }
    }

    return {
      humanCount: humans.length,
      purgedBotCount: purged,
      humanViewers: humans,
    };
  }

  // -------------------------------------------------------------
  // 5. Aislamiento Multi-Tenant de Estudios (Anti-Fuga de Datos)
  // -------------------------------------------------------------
  public verifyStudioAccess(
    requestingStudioId: string,
    targetModelId: string,
    activeAgreements: Array<{ studioId: string; modelId: string; status: string }>
  ): boolean {
    const hasActiveContract = activeAgreements.some(
      (a) => a.studioId === requestingStudioId && a.modelId === targetModelId && a.status === 'ACTIVE'
    );

    if (!hasActiveContract) {
      // Registrar intento de intrusión o fuga de datos inter-estudio
      this.createIncident({
        title: `Intento de Acceso No Autorizado Inter-Estudio`,
        severity: 'P1_HIGH',
        category: 'STUDIO_LEAK',
        targetId: requestingStudioId,
        targetType: 'STUDIO',
        riskScore: 70,
        evidence: {
          requestingStudioId,
          targetModelId,
        },
      });
      throw new Error(`CROSS_STUDIO_ACCESS_FORBIDDEN: El estudio [${requestingStudioId}] no tiene contrato activo con [${targetModelId}]`);
    }

    return true;
  }

  // -------------------------------------------------------------
  // 6. Simulación Sintética de Reglas Antifraude
  // -------------------------------------------------------------
  public simulateRules(syntheticEvents: TransactionRiskContext[]): {
    totalEvents: number;
    allowed: number;
    challenged: number;
    blocked: number;
    ruleTriggerCounts: Record<string, number>;
  } {
    let allowed = 0;
    let challenged = 0;
    let blocked = 0;
    const ruleTriggerCounts: Record<string, number> = {};

    for (const ev of syntheticEvents) {
      const res = this.evaluateTransactionRisk(ev);
      if (res.decision === 'ALLOW') allowed++;
      else if (res.decision === 'BLOCK') blocked++;
      else challenged++;

      for (const ruleId of res.triggeredRules) {
        ruleTriggerCounts[ruleId] = (ruleTriggerCounts[ruleId] || 0) + 1;
      }
    }

    return {
      totalEvents: syntheticEvents.length,
      allowed,
      challenged,
      blocked,
      ruleTriggerCounts,
    };
  }

  // -------------------------------------------------------------
  // 7. Telemetría del Security Command Center
  // -------------------------------------------------------------
  public getSecurityDashboardTelemetry(): {
    activeIncidentsCount: number;
    criticalP0Count: number;
    highP1Count: number;
    purgedBotsTotal: number;
    quarantinedTokens: number;
    blockedIpsCount: number;
    servicesStatus: {
      antifraudEngine: 'HEALTHY' | 'DEGRADED';
      kycVerification: 'HEALTHY' | 'DEGRADED';
      paymentGateways: 'HEALTHY' | 'DEGRADED';
      streamingIntegrity: 'HEALTHY' | 'DEGRADED';
    };
  } {
    const list = Array.from(this.incidents.values()).filter((i) => i.status !== 'RESOLVED');
    const p0 = list.filter((i) => i.severity === 'P0_CRITICAL').length;
    const p1 = list.filter((i) => i.severity === 'P1_HIGH').length;

    return {
      activeIncidentsCount: list.length,
      criticalP0Count: p0,
      highP1Count: p1,
      purgedBotsTotal: this.botDetectedCount,
      quarantinedTokens: this.quarantinedAmountTokens,
      blockedIpsCount: this.blockedIps.size,
      servicesStatus: {
        antifraudEngine: 'HEALTHY',
        kycVerification: 'HEALTHY',
        paymentGateways: 'HEALTHY',
        streamingIntegrity: 'HEALTHY',
      },
    };
  }
}
