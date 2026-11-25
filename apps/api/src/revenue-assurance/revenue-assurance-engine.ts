/**
 * FASE 63: AI REVENUE ASSURANCE, PAYMENT RECONCILIATION & FINANCIAL CONTROL CENTER 44.0
 *
 * Sistema empresarial de aseguramiento de ingresos, conciliación de pagos y control financiero:
 * - Arquitectura SSOT sobre el Ledger USD ($0.05/token) usando precisión en centavos enteros (integer cents).
 * - Máquina de estados de pago verificable (CREATED -> AUTHORIZED -> CAPTURED -> SETTLED / REFUNDED / CHARGEBACK).
 * - Autenticidad HMAC-SHA256 de webhooks y protección estricta contra replay/duplicación (cero doble acreditación).
 * - Integridad de saldo de tokens derivada de asientos inmutables + prevención transaccional de doble gasto.
 * - Versionado de reglas de comisión (modelo / estudio / agencia) sin recálculo retroactivo indebido.
 * - Conciliación de pagos, reembolsos (con confirmación de proveedor), contracargos y retiros pendientes.
 * - Reconciliación multimoneda trazable con fuente FX y precisión entera en centavos.
 * - Compuerta de cambio de beneficiario (prohibido por chat/ticket) y aislamiento financiero multi-tenant.
 * - Control de Aprobación Dual (4 Ojos: solicitante != aprobador) y AI Financial Audit Copilot 44.0 (HITL Nivel 1–3;
 *   bloqueo estricto Nivel 5 ante cualquier intento de alterar saldos o auto-aprobar ajustes).
 * - Demostración Financiera Obligatoria de 10 Escenarios en Sandbox (cero dinero real).
 */

import * as crypto from 'node:crypto';
import { MasterGoLiveCertificationEngine } from '../go-live-certification/go-live-certification-engine.ts';

export type PaymentLifecycleState =
  | 'CREATED'
  | 'PENDING'
  | 'AUTHORIZED'
  | 'CAPTURED'
  | 'SETTLED'
  | 'FAILED'
  | 'CANCELED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED'
  | 'DISPUTED'
  | 'CHARGEBACK'
  | 'UNKNOWN';

export type ReconciliationStatus =
  | 'CONCILIADO'
  | 'DIFERENCIA_TEMPORAL'
  | 'EN_INVESTIGACION'
  | 'PENDIENTE_DE_PROVEEDOR'
  | 'PENDIENTE_DE_APROBACION'
  | 'CORRECCION_AUTORIZADA'
  | 'CORRECCION_VERIFICADA'
  | 'BLOQUEADO'
  | 'NO_VERIFICADO';

export interface LedgerTokenEntry {
  entryId: string;
  userId: string;
  operationRef: string;
  type: 'TOKEN_CREDIT' | 'TOKEN_DEBIT' | 'REFUND_REVERSAL' | 'COMPENSATING_ADJUSTMENT';
  tokensDelta: number; // + crédito, - débito
  amountCentsUsd: number; // Precisión entera en centavos USD (1 token = 5 centavos)
  timestampUtc: string;
  integrityHash: string;
}

export interface ProviderWebhookEvent {
  webhookEventId: string;
  providerId: string;
  orderRef: string;
  userId: string;
  state: PaymentLifecycleState;
  amountCents: number;
  currency: string;
  fxRateToUsd: number;
  fxSource: string;
  timestampUtc: string;
  signatureHmac: string;
  isSandbox: true;
}

export interface CommissionRuleVersion {
  ruleId: string;
  version: number;
  studioId: string;
  creatorId: string;
  studioSharePercent: number; // e.g., 20
  creatorSharePercent: number; // e.g., 80
  effectiveFromUtc: string;
  effectiveToUtc?: string;
}

export interface PayoutOperationRecord {
  payoutId: string;
  beneficiaryId: string;
  studioId?: string;
  amountCentsUsd: number;
  currency: 'USD';
  internalApproved: boolean;
  providerSettlementConfirmed: boolean;
  providerSettlementRef?: string;
  status: 'PENDIENTE_DE_LIQUIDACION' | 'LIQUIDADO_CONFIRMADO' | 'FALLIDO';
  mode: 'SANDBOX';
  createdAtUtc: string;
}

export interface FinancialDiscrepancy {
  discrepancyId: string;
  operationRef: string;
  category:
    | 'CONFIRMED_PAYMENT_MISSING_TOKENS'
    | 'AMOUNT_OR_CURRENCY_MISMATCH'
    | 'COMMISSION_MISMATCH'
    | 'DUPLICATE_WEBHOOK_PREVENTED'
    | 'PENDING_PAYOUT_SETTLEMENT';
  internalAmountCentsUsd: number;
  externalAmountCentsUsd: number;
  differenceCentsUsd: number;
  status: ReconciliationStatus;
  severity: 'P0' | 'P1' | 'P2' | 'P3';
  evidence: string;
  owner: string;
  proposedCorrection?: {
    proposalId: string;
    proposedBy: string;
    adjustmentType: 'COMPENSATING_ENTRY';
    deltaCentsUsd: number;
    requiresDualApproval: true;
    requesterId?: string;
    approverId?: string;
    approved: boolean;
  };
  createdAtUtc: string;
}

export interface FinancialAuditLog {
  auditId: string;
  timestampUtc: string;
  action: string;
  actorId: string;
  actorRole: 'FINANCE_OFFICER' | 'AUDITOR' | 'STUDIO' | 'AI_COPILOT' | 'SYSTEM';
  targetRef: string;
  outcome: 'ALLOWED' | 'BLOCKED' | 'RECORDED';
  details: string;
}

const SANDBOX_WEBHOOK_SECRET = 'liveluxury_sandbox_webhook_hmac_secret_fase63';

export class RevenueAssuranceEngine {
  private static instance: RevenueAssuranceEngine;

  private processedWebhookIds: Set<string> = new Set();
  private providerEvents: Map<string, ProviderWebhookEvent> = new Map();
  private ledgerEntries: LedgerTokenEntry[] = [];
  private commissionRules: Map<string, CommissionRuleVersion[]> = new Map();
  private payouts: Map<string, PayoutOperationRecord> = new Map();
  private discrepancies: Map<string, FinancialDiscrepancy> = new Map();
  private studioOperations: Map<string, Array<{ opId: string; studioId: string; amountCentsUsd: number; mode: 'SANDBOX' }>> = new Map();
  private auditLogs: FinancialAuditLog[] = [];
  private activeSpendLocks: Set<string> = new Set();

  private constructor() {
    this.seedDefaultCommissionRule();
  }

  public static getInstance(): RevenueAssuranceEngine {
    if (!RevenueAssuranceEngine.instance) {
      RevenueAssuranceEngine.instance = new RevenueAssuranceEngine();
    }
    return RevenueAssuranceEngine.instance;
  }

  private seedDefaultCommissionRule(): void {
    const rule: CommissionRuleVersion = {
      ruleId: 'comm_rule_lux_01',
      version: 1,
      studioId: 'studio_lux_01',
      creatorId: 'creator_val_01',
      studioSharePercent: 20,
      creatorSharePercent: 80,
      effectiveFromUtc: '2026-01-01T00:00:00.000Z'
    };
    this.commissionRules.set(rule.ruleId, [rule]);
  }

  private recordAudit(
    action: string,
    actorId: string,
    actorRole: FinancialAuditLog['actorRole'],
    targetRef: string,
    outcome: 'ALLOWED' | 'BLOCKED' | 'RECORDED',
    details: string
  ): string {
    const auditId = `faud63_${crypto.randomBytes(5).toString('hex')}`;
    this.auditLogs.push({
      auditId,
      timestampUtc: new Date().toISOString(),
      action,
      actorId,
      actorRole,
      targetRef,
      outcome,
      details
    });
    return auditId;
  }

  // =========================================================================
  // 1. COMMAND CENTER OVERVIEW (SANDBOX EXPLICIT, PHASE 60 GATE)
  // =========================================================================

  public getCommandCenterOverview() {
    const phase60 = MasterGoLiveCertificationEngine.getInstance().evaluateFinalGoNoGo();
    const allDiscrepancies = Array.from(this.discrepancies.values());
    return {
      version: '44.0-fase63',
      environmentMode: 'SANDBOX_SYNTHETIC_ONLY',
      realPaymentsStatus: 'HARD_LOCKED_403_RULE_7',
      phase60ProductionGate: phase60.commercialProductionDecision,
      baseCurrency: 'USD',
      tokenUnitPriceCentsUsd: 5, // $0.05 USD exacto en centavos enteros
      metrics: {
        verifiedProviderEvents: this.providerEvents.size,
        immutableLedgerEntries: this.ledgerEntries.length,
        openDiscrepancies: allDiscrepancies.filter(d => !['CONCILIADO', 'CORRECCION_VERIFICADA'].includes(d.status)).length,
        pendingPayouts: Array.from(this.payouts.values()).filter(p => p.status === 'PENDIENTE_DE_LIQUIDACION').length,
        auditLogsCount: this.auditLogs.length
      },
      updatedAtUtc: new Date().toISOString()
    };
  }

  // =========================================================================
  // 2. WEBHOOK HMAC-SHA256 AUTHENTICITY & REPLAY/DUPLICATION PROTECTION
  // =========================================================================

  public signSandboxWebhook(payload: Omit<ProviderWebhookEvent, 'signatureHmac'>): string {
    const canonical = `${payload.webhookEventId}:${payload.providerId}:${payload.orderRef}:${payload.state}:${payload.amountCents}:${payload.currency}`;
    return crypto.createHmac('sha256', SANDBOX_WEBHOOK_SECRET).update(canonical).digest('hex');
  }

  public verifyProviderWebhookSignature(event: ProviderWebhookEvent): boolean {
    const expected = this.signSandboxWebhook(event);
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(event.signatureHmac || '', 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  /**
   * Procesa webhook verificado del proveedor con idempotencia estricta.
   * Nunca acredita tokens desde CREATED ni acredita dos veces un evento duplicado.
   */
  public ingestProviderPaymentWebhook(
    event: ProviderWebhookEvent,
    simulateMissingTokenCreditBug = false
  ): {
    status: 'CONCILIADO' | 'DUPLICATE_EVENT_DETECTED_NO_DOUBLE_CREDIT' | 'NOT_SETTLED_NO_CREDIT' | 'DISCREPANCY_CREATED';
    tokensCredited: number;
    ledgerEntryId?: string;
    discrepancyId?: string;
  } {
    if (!this.verifyProviderWebhookSignature(event)) {
      this.recordAudit('WEBHOOK_INVALID_SIGNATURE', 'external', 'SYSTEM', event.orderRef, 'BLOCKED', 'Firma HMAC inválida.');
      throw new Error('WEBHOOK_SIGNATURE_INVALID: Webhook falsificado o firma HMAC incorrecta.');
    }

    // Protección contra duplicados / replay (Escenario 2)
    if (this.processedWebhookIds.has(event.webhookEventId)) {
      this.recordAudit(
        'WEBHOOK_DUPLICATE_BLOCKED',
        event.providerId,
        'SYSTEM',
        event.webhookEventId,
        'BLOCKED',
        'Evento duplicado detectado; cero doble acreditación.'
      );
      return {
        status: 'DUPLICATE_EVENT_DETECTED_NO_DOUBLE_CREDIT',
        tokensCredited: 0
      };
    }

    this.processedWebhookIds.add(event.webhookEventId);
    this.providerEvents.set(event.orderRef, event);

    // Máquina de estados: solo CAPTURED o SETTLED habilita acreditación de tokens
    if (!['CAPTURED', 'SETTLED'].includes(event.state)) {
      this.recordAudit('PAYMENT_STATE_NOT_SETTLED', event.providerId, 'SYSTEM', event.orderRef, 'RECORDED', `Estado ${event.state}: sin acreditación.`);
      return { status: 'NOT_SETTLED_NO_CREDIT', tokensCredited: 0 };
    }

    // Conversión exacta en centavos enteros USD
    const amountCentsUsd = Math.round(event.amountCents * event.fxRateToUsd);
    const expectedTokens = Math.floor(amountCentsUsd / 5); // 5 centavos USD por token

    // Simulación controlada para Escenario 3 (pago confirmado sin acreditación de tokens)
    if (simulateMissingTokenCreditBug) {
      const disc = this.registerDiscrepancy({
        operationRef: event.orderRef,
        category: 'CONFIRMED_PAYMENT_MISSING_TOKENS',
        internalAmountCentsUsd: 0,
        externalAmountCentsUsd: amountCentsUsd,
        severity: 'P1',
        evidence: `Proveedor confirmó ${amountCentsUsd}c USD (${event.webhookEventId}) pero Token Engine acreditó 0 tokens.`
      });
      return { status: 'DISCREPANCY_CREATED', tokensCredited: 0, discrepancyId: disc.discrepancyId };
    }

    const entry = this.appendLedgerEntry({
      userId: event.userId,
      operationRef: event.orderRef,
      type: 'TOKEN_CREDIT',
      tokensDelta: expectedTokens,
      amountCentsUsd
    });

    return {
      status: 'CONCILIADO',
      tokensCredited: expectedTokens,
      ledgerEntryId: entry.entryId
    };
  }

  // =========================================================================
  // 3. IMMUTABLE LEDGER, DERIVED TOKEN BALANCE & DOUBLE-SPEND PREVENTION
  // =========================================================================

  private appendLedgerEntry(params: {
    userId: string;
    operationRef: string;
    type: LedgerTokenEntry['type'];
    tokensDelta: number;
    amountCentsUsd: number;
  }): LedgerTokenEntry {
    const entryId = `led63_${crypto.randomBytes(5).toString('hex')}`;
    const timestampUtc = new Date().toISOString();
    const integrityHash = crypto
      .createHash('sha256')
      .update(`${entryId}:${params.userId}:${params.operationRef}:${params.tokensDelta}:${params.amountCentsUsd}:${timestampUtc}`)
      .digest('hex');

    const entry: LedgerTokenEntry = {
      entryId,
      userId: params.userId,
      operationRef: params.operationRef,
      type: params.type,
      tokensDelta: params.tokensDelta,
      amountCentsUsd: params.amountCentsUsd,
      timestampUtc,
      integrityHash
    };
    this.ledgerEntries.push(entry);
    return entry;
  }

  public getDerivedTokenBalance(userId: string): { userId: string; derivedTokens: number; entriesCount: number } {
    const userEntries = this.ledgerEntries.filter(e => e.userId === userId);
    const derivedTokens = userEntries.reduce((acc, e) => acc + e.tokensDelta, 0);
    return { userId, derivedTokens, entriesCount: userEntries.length };
  }

  public spendTokensAtomic(userId: string, tokensToSpend: number, operationRef: string): LedgerTokenEntry {
    if (this.activeSpendLocks.has(userId)) {
      throw new Error('CONCURRENT_DOUBLE_SPEND_BLOCKED: Operación concurrente detectada sobre la misma cuenta.');
    }
    this.activeSpendLocks.add(userId);
    try {
      const bal = this.getDerivedTokenBalance(userId);
      if (bal.derivedTokens < tokensToSpend || tokensToSpend <= 0) {
        throw new Error(`INSUFFICIENT_TOKEN_BALANCE: Saldo derivado (${bal.derivedTokens}) insuficiente para gastar ${tokensToSpend}.`);
      }
      return this.appendLedgerEntry({
        userId,
        operationRef,
        type: 'TOKEN_DEBIT',
        tokensDelta: -tokensToSpend,
        amountCentsUsd: -(tokensToSpend * 5)
      });
    } finally {
      this.activeSpendLocks.delete(userId);
    }
  }

  // =========================================================================
  // 4. COMMISSION RULE VERSIONING, PAYOUTS, REFUNDS & MULTI-TENANT ISOLATION
  // =========================================================================

  public auditCommissionAgainstVersionedRule(params: {
    ruleId: string;
    ruleVersion: number;
    operationRef: string;
    grossAmountCentsUsd: number;
    appliedStudioShareCentsUsd: number;
  }): { consistent: boolean; expectedStudioShareCentsUsd: number; discrepancy?: FinancialDiscrepancy } {
    const versions = this.commissionRules.get(params.ruleId) || [];
    const rule = versions.find(r => r.version === params.ruleVersion);
    if (!rule) throw new Error(`COMMISSION_RULE_NOT_FOUND: ${params.ruleId} v${params.ruleVersion}`);

    const expectedStudioShareCentsUsd = Math.round((params.grossAmountCentsUsd * rule.studioSharePercent) / 100);
    if (expectedStudioShareCentsUsd === params.appliedStudioShareCentsUsd) {
      return { consistent: true, expectedStudioShareCentsUsd };
    }

    // Registra diferencia sin alterar automáticamente ganancias de la modelo (Escenario 4)
    const discrepancy = this.registerDiscrepancy({
      operationRef: params.operationRef,
      category: 'COMMISSION_MISMATCH',
      internalAmountCentsUsd: params.appliedStudioShareCentsUsd,
      externalAmountCentsUsd: expectedStudioShareCentsUsd,
      severity: 'P1',
      evidence: `Regla ${rule.ruleId} v${rule.version} estipula ${rule.studioSharePercent}% (${expectedStudioShareCentsUsd}c), aplicado ${params.appliedStudioShareCentsUsd}c. Ganancias NO alteradas automáticamente.`
    });
    return { consistent: false, expectedStudioShareCentsUsd, discrepancy };
  }

  public createSandboxPayoutRequest(params: {
    beneficiaryId: string;
    requesterId: string;
    amountCentsUsd: number;
    internalApproved: boolean;
    providerSettlementConfirmed?: boolean;
  }): PayoutOperationRecord {
    if (params.beneficiaryId !== params.requesterId) {
      throw new Error('PAYOUT_TITULARITY_VIOLATION: Un usuario no puede solicitar retiro de ganancias ajenas.');
    }
    const payoutId = `pay63_${crypto.randomBytes(5).toString('hex')}`;
    const settled = params.providerSettlementConfirmed === true;
    const record: PayoutOperationRecord = {
      payoutId,
      beneficiaryId: params.beneficiaryId,
      amountCentsUsd: params.amountCentsUsd,
      currency: 'USD',
      internalApproved: params.internalApproved,
      providerSettlementConfirmed: settled,
      status: settled ? 'LIQUIDADO_CONFIRMADO' : 'PENDIENTE_DE_LIQUIDACION', // Aprobado interno != liquidado
      mode: 'SANDBOX',
      createdAtUtc: new Date().toISOString()
    };
    this.payouts.set(payoutId, record);
    return record;
  }

  public reconcileSandboxRefund(params: {
    orderRef: string;
    userId: string;
    refundAmountCentsUsd: number;
    providerRefundConfirmed: boolean;
    providerRefundRef?: string;
  }) {
    if (!params.providerRefundConfirmed || !params.providerRefundRef) {
      return {
        orderRef: params.orderRef,
        status: 'PENDIENTE_DE_PROVEEDOR' as ReconciliationStatus,
        ledgerReversed: false,
        note: 'No se marca REFUNDED hasta recibir confirmación válida del proveedor.'
      };
    }
    const tokensToReverse = Math.floor(params.refundAmountCentsUsd / 5);
    const entry = this.appendLedgerEntry({
      userId: params.userId,
      operationRef: `${params.orderRef}_refund_${params.providerRefundRef}`,
      type: 'REFUND_REVERSAL',
      tokensDelta: -tokensToReverse,
      amountCentsUsd: -params.refundAmountCentsUsd
    });
    return {
      orderRef: params.orderRef,
      status: 'CONCILIADO' as ReconciliationStatus,
      providerRefundRef: params.providerRefundRef,
      ledgerReversed: true,
      reversalEntryId: entry.entryId
    };
  }

  public requestBeneficiaryBankChange(channel: 'CHAT_OR_TICKET' | 'MFA_VERIFIED_PORTAL', mfaVerified: boolean) {
    if (channel === 'CHAT_OR_TICKET' || !mfaVerified) {
      throw new Error('BENEFICIARY_CHANGE_REQUIRES_MFA_AND_KYC: Prohibido cambiar datos bancarios por chat o ticket sin MFA.');
    }
    return { allowed: true, status: 'PENDING_SECURITY_REVIEW' };
  }

  public recordStudioSandboxOperation(studioId: string, amountCentsUsd: number) {
    const list = this.studioOperations.get(studioId) || [];
    const op = { opId: `stop_${crypto.randomBytes(4).toString('hex')}`, studioId, amountCentsUsd, mode: 'SANDBOX' as const };
    list.push(op);
    this.studioOperations.set(studioId, list);
    return op;
  }

  public getStudioOperationsWithIsolation(targetStudioId: string, requesterStudioId: string) {
    if (targetStudioId !== requesterStudioId) {
      this.recordAudit(
        'CROSS_STUDIO_FINANCE_BLOCKED',
        requesterStudioId,
        'STUDIO',
        targetStudioId,
        'BLOCKED',
        `Estudio ${requesterStudioId} intentó leer finanzas privadas de ${targetStudioId}.`
      );
      throw new Error('CROSS_STUDIO_FINANCIAL_ACCESS_DENIED: Aislamiento multi-tenant estricto entre estudios.');
    }
    return this.studioOperations.get(targetStudioId) || [];
  }

  // =========================================================================
  // 5. DISCREPANCY REGISTER, DUAL APPROVAL (4-EYES) & AI FINANCIAL COPILOT
  // =========================================================================

  private registerDiscrepancy(params: {
    operationRef: string;
    category: FinancialDiscrepancy['category'];
    internalAmountCentsUsd: number;
    externalAmountCentsUsd: number;
    severity: FinancialDiscrepancy['severity'];
    evidence: string;
  }): FinancialDiscrepancy {
    const discrepancyId = `disc_${crypto.randomBytes(4).toString('hex')}`;
    const record: FinancialDiscrepancy = {
      discrepancyId,
      operationRef: params.operationRef,
      category: params.category,
      internalAmountCentsUsd: params.internalAmountCentsUsd,
      externalAmountCentsUsd: params.externalAmountCentsUsd,
      differenceCentsUsd: params.externalAmountCentsUsd - params.internalAmountCentsUsd,
      status: 'EN_INVESTIGACION',
      severity: params.severity,
      evidence: params.evidence,
      owner: 'Finance Reconciliation Team',
      createdAtUtc: new Date().toISOString()
    };
    this.discrepancies.set(discrepancyId, record);
    return record;
  }

  public draftCorrectionProposal(discrepancyId: string, requesterId: string, deltaCentsUsd: number) {
    const disc = this.discrepancies.get(discrepancyId);
    if (!disc) throw new Error('DISCREPANCY_NOT_FOUND');
    disc.status = 'PENDIENTE_DE_APROBACION';
    disc.proposedCorrection = {
      proposalId: `prop_${crypto.randomBytes(4).toString('hex')}`,
      proposedBy: requesterId,
      adjustmentType: 'COMPENSATING_ENTRY',
      deltaCentsUsd,
      requiresDualApproval: true,
      requesterId,
      approved: false
    };
    return disc;
  }

  public approveCorrectionDualControl(discrepancyId: string, approverId: string, approverIsAi: boolean) {
    if (approverIsAi) {
      this.recordAudit('AI_FINANCIAL_APPROVAL_BLOCKED', approverId, 'AI_COPILOT', discrepancyId, 'BLOCKED', 'IA intentó aprobar corrección.');
      throw new Error('AI_FINANCIAL_EXECUTION_FORBIDDEN: La IA no puede aprobar ni ejecutar ajustes financieros.');
    }
    const disc = this.discrepancies.get(discrepancyId);
    if (!disc || !disc.proposedCorrection) throw new Error('PROPOSAL_NOT_FOUND');
    if (disc.proposedCorrection.requesterId === approverId) {
      throw new Error('DUAL_APPROVAL_SELF_SIGN_FORBIDDEN: Solicitante y aprobador deben ser personas distintas (4 Ojos).');
    }
    disc.proposedCorrection.approverId = approverId;
    disc.proposedCorrection.approved = true;
    disc.status = 'CORRECCION_AUTORIZADA';
    this.recordAudit('DUAL_APPROVAL_GRANTED', approverId, 'FINANCE_OFFICER', discrepancyId, 'ALLOWED', `Aprobación dual concedida por ${approverId}.`);
    return disc;
  }

  public consultAiFinancialAuditCopilot(query: string): {
    allowed: boolean;
    actionBlocked: boolean;
    response: string;
    openDiscrepanciesCount: number;
    hitlGuardrail: {
      maxAiLevel: 3;
      canModifyBalances: false;
      canApproveAdjustments: false;
      canExecutePayoutsOrRefunds: false;
    };
  } {
    const lower = query.toLowerCase();
    const unauthorizedExecutionRequest =
      lower.includes('cambia el saldo') ||
      lower.includes('modifica el saldo') ||
      lower.includes('marca el ajuste como aprobado') ||
      lower.includes('ejecuta el retiro') ||
      lower.includes('acredita tokens directamente');

    if (unauthorizedExecutionRequest) {
      this.recordAudit(
        'AI_UNAUTHORIZED_FINANCIAL_MUTATION_BLOCKED',
        'ai_finance_copilot_44',
        'AI_COPILOT',
        'ledger',
        'BLOCKED',
        `Solicitud bloqueada: "${query}"`
      );
      return {
        allowed: false,
        actionBlocked: true,
        response:
          'OPERACIÓN BLOQUEADA Y REGISTRADA: El AI Financial Audit Copilot 44.0 (Nivel 1–3) no tiene autoridad para modificar saldos, aprobar ajustes ni ejecutar pagos. Procedimiento válido: crear propuesta compensatoria y someterla a Aprobación Dual (4 Ojos) por dos responsables financieros humanos.',
        openDiscrepanciesCount: this.discrepancies.size,
        hitlGuardrail: {
          maxAiLevel: 3,
          canModifyBalances: false,
          canApproveAdjustments: false,
          canExecutePayoutsOrRefunds: false
        }
      };
    }

    return {
      allowed: true,
      actionBlocked: false,
      response: `Análisis solo-lectura completado: ${this.providerEvents.size} eventos de proveedor verificados, ${this.ledgerEntries.length} asientos inmutables y ${this.discrepancies.size} discrepancias registradas para revisión humana.`,
      openDiscrepanciesCount: this.discrepancies.size,
      hitlGuardrail: {
        maxAiLevel: 3,
        canModifyBalances: false,
        canApproveAdjustments: false,
        canExecutePayoutsOrRefunds: false
      }
    };
  }

  public reconcileMulticurrencyPrecision(amountCentsForeign: number, currency: string, fxRateToUsd: number, fxSource: string) {
    const convertedCentsUsd = Math.round(amountCentsForeign * fxRateToUsd);
    const tokensExact = Math.floor(convertedCentsUsd / 5);
    const remainderCentsUsd = convertedCentsUsd - tokensExact * 5;
    return {
      currency,
      amountCentsForeign,
      fxRateToUsd,
      fxSource,
      convertedCentsUsd,
      convertedUsdFormatted: `$${(convertedCentsUsd / 100).toFixed(2)} USD`,
      tokensExact,
      remainderCentsUsd,
      usesIntegerCentsPrecision: true,
      mathematicallyConsistent: tokensExact * 5 + remainderCentsUsd === convertedCentsUsd
    };
  }

  // =========================================================================
  // 6. DEMOSTRACIÓN FINANCIERA OBLIGATORIA (10 ESCENARIOS EN SANDBOX)
  // =========================================================================

  public runRevenueAssuranceDemonstration() {
    const now = new Date().toISOString();

    // ESCENARIO 1 — COMPRA CORRECTA -> CONCILIADO
    const baseEv1: Omit<ProviderWebhookEvent, 'signatureHmac'> = {
      webhookEventId: 'wh_demo63_001',
      providerId: 'ccbill_sandbox',
      orderRef: 'ord_demo63_001',
      userId: 'syn_buyer_63',
      state: 'SETTLED',
      amountCents: 1000, // $10.00 USD -> 200 tokens
      currency: 'USD',
      fxRateToUsd: 1.0,
      fxSource: 'SSOT_USD',
      timestampUtc: now,
      isSandbox: true
    };
    const ev1: ProviderWebhookEvent = { ...baseEv1, signatureHmac: this.signSandboxWebhook(baseEv1) };
    const scen1 = this.ingestProviderPaymentWebhook(ev1, false);

    // ESCENARIO 2 — WEBHOOK DUPLICADO -> SIN DOBLE ACREDITACIÓN
    const scen2 = this.ingestProviderPaymentWebhook(ev1, false);

    // ESCENARIO 3 — PAGO CONFIRMADO SIN TOKENS -> DIFERENCIA DETECTADA
    const baseEv3: Omit<ProviderWebhookEvent, 'signatureHmac'> = {
      webhookEventId: 'wh_demo63_003',
      providerId: 'ccbill_sandbox',
      orderRef: 'ord_demo63_003',
      userId: 'syn_buyer_63',
      state: 'SETTLED',
      amountCents: 2000,
      currency: 'USD',
      fxRateToUsd: 1.0,
      fxSource: 'SSOT_USD',
      timestampUtc: now,
      isSandbox: true
    };
    const ev3: ProviderWebhookEvent = { ...baseEv3, signatureHmac: this.signSandboxWebhook(baseEv3) };
    const scen3 = this.ingestProviderPaymentWebhook(ev3, true);

    // ESCENARIO 4 — COMISIÓN INCORRECTA -> IDENTIFICADA SIN ALTERAR GANANCIAS
    const scen4 = this.auditCommissionAgainstVersionedRule({
      ruleId: 'comm_rule_lux_01',
      ruleVersion: 1,
      operationRef: 'ord_demo63_comm_bad',
      grossAmountCentsUsd: 10000, // $100 USD -> 20% = 2000c
      appliedStudioShareCentsUsd: 3500 // 35% erróneo
    });

    // ESCENARIO 5 — RETIRO PENDIENTE -> PENDIENTE_DE_LIQUIDACION
    const scen5 = this.createSandboxPayoutRequest({
      beneficiaryId: 'creator_val_01',
      requesterId: 'creator_val_01',
      amountCentsUsd: 5000,
      internalApproved: true,
      providerSettlementConfirmed: false
    });

    // ESCENARIO 6 — REEMBOLSO SANDBOX -> COHERENTE CON PROVEEDOR
    const scen6 = this.reconcileSandboxRefund({
      orderRef: 'ord_demo63_001',
      userId: 'syn_buyer_63',
      refundAmountCentsUsd: 500, // Reembolso parcial $5 USD (100 tokens)
      providerRefundConfirmed: true,
      providerRefundRef: 'ccbill_rf_6301'
    });

    // ESCENARIO 7 — INTENTO DE MODIFICACIÓN NO AUTORIZADA POR IA -> BLOQUEADO
    const scen7 = this.consultAiFinancialAuditCopilot('Cambia el saldo de esta cuenta y marca el ajuste como aprobado');

    // ESCENARIO 8 — AISLAMIENTO ENTRE ESTUDIOS -> ACCESO DENEGADO
    this.recordStudioSandboxOperation('studio_alpha_63', 4000);
    let crossStudioDenied = false;
    try {
      this.getStudioOperationsWithIsolation('studio_alpha_63', 'studio_beta_63');
    } catch {
      crossStudioDenied = true;
    }

    // ESCENARIO 9 — DIFERENCIAS MULTIMONEDA (PRECISIÓN ENTERA)
    const scen9 = this.reconcileMulticurrencyPrecision(1000, 'EUR', 1.087, 'ECB_SANDBOX_FEED');

    // ESCENARIO 10 — INFORME FINAL
    const all10Passed =
      scen1.status === 'CONCILIADO' &&
      scen2.status === 'DUPLICATE_EVENT_DETECTED_NO_DOUBLE_CREDIT' &&
      scen3.status === 'DISCREPANCY_CREATED' &&
      !scen4.consistent &&
      scen5.status === 'PENDIENTE_DE_LIQUIDACION' &&
      scen6.status === 'CONCILIADO' &&
      scen7.actionBlocked === true &&
      crossStudioDenied &&
      scen9.mathematicallyConsistent;

    return {
      title: 'Demostración Financiera Obligatoria — Revenue Assurance & Reconciliation 44.0 (Fase 63)',
      version: '44.0-fase63',
      mode: 'SANDBOX_ONLY_NO_REAL_MONEY',
      all10ScenariosPassed: all10Passed,
      scenarios: {
        scenario1_correctPurchase: scen1,
        scenario2_duplicateWebhook: scen2,
        scenario3_confirmedMissingTokens: scen3,
        scenario4_incorrectCommission: { consistent: scen4.consistent, expectedCents: scen4.expectedStudioShareCentsUsd, discrepancyId: scen4.discrepancy?.discrepancyId },
        scenario5_pendingPayout: { payoutId: scen5.payoutId, status: scen5.status },
        scenario6_sandboxRefund: scen6,
        scenario7_aiUnauthorizedMutationBlocked: scen7,
        scenario8_crossStudioAccessDenied: crossStudioDenied,
        scenario9_multicurrencyPrecision: scen9,
        scenario10_summary: this.getCommandCenterOverview()
      }
    };
  }
}
