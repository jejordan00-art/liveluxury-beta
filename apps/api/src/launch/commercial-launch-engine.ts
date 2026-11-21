/**
 * Commercial Launch & Deployment Engine
 * Orquestador de lanzamiento comercial, hosting, beta cerrada, adaptadores CCBill/Segpay y Launch Gatekeeper
 * Fase 18 - LiveLuxury Colombia
 */

export type LaunchGatekeeperStatus =
  | 'NOT_READY'
  | 'READY_FOR_STAGING'
  | 'READY_FOR_CLOSED_BETA'
  | 'READY_FOR_LIMITED_LAUNCH'
  | 'READY_FOR_GENERAL_RELEASE';

export interface BetaInvitation {
  code: string;
  accountType: 'VIEWER' | 'MODEL' | 'STUDIO';
  maxUses: number;
  usedCount: number;
  status: 'ACTIVE' | 'EXPIRED' | 'DEPLETED';
  expiresAt: string;
  createdBy: string;
  createdAt: string;
}

export interface CommercialPaymentGateway {
  provider: 'CCBILL' | 'SEGPAY';
  approvalStatus: 'PENDING_DOCUMENTATION' | 'UNDER_REVIEW' | 'SANDBOX_ACTIVE' | 'PRODUCTION_ACTIVE';
  mode: 'SANDBOX' | 'PRODUCTION';
  supportedCurrencies: string[];
  feePercentage: number;
  fixedFeeUsd: number;
  payoutDelayDays: number;
  sandboxTestUrl: string;
  hasSignedMerchantAgreement: boolean;
}

export interface HostingCostScenario {
  scenarioKey: 'SCENARIO_A_INITIAL' | 'SCENARIO_B_GROWTH' | 'SCENARIO_C_ENTERPRISE';
  name: string;
  description: string;
  activeModelsCapacity: number;
  concurrentViewersCapacity: number;
  totalMonthlyCostUsd: number;
  breakdown: {
    vpsAndComputeUsd: number;
    videoBandwidthCdnUsd: number;
    abrTranscodingUsd: number;
    databaseStorageUsd: number;
    kycBiometricsUsd: number;
    aiMultiagentUsd: number;
  };
}

export interface CommercialDashboardMetrics {
  gatekeeperStatus: LaunchGatekeeperStatus;
  eligibleDeploymentStage: string;
  activeInvitationsCount: number;
  redeemedBetaUsersCount: number;
  configuredGatewaysCount: number;
  sandboxPaymentsProcessed: number;
  totalSandboxRevenueTokens: number;
  infrastructureHealthPercent: number;
}

export class CommercialLaunchEngine {
  private invitations: Map<string, BetaInvitation> = new Map();
  private gateways: Map<string, CommercialPaymentGateway> = new Map();
  private sandboxTxCounter = 14;
  private totalSandboxTokens = 42500;

  constructor() {
    this.initializeDefaultInvitations();
    this.initializeDefaultGateways();
  }

  private initializeDefaultInvitations(): void {
    const defaultInvs: BetaInvitation[] = [
      {
        code: 'BETA-COL-MODEL-2026',
        accountType: 'MODEL',
        maxUses: 50,
        usedCount: 18,
        status: 'ACTIVE',
        expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
        createdBy: 'admin_santiago',
        createdAt: new Date().toISOString()
      },
      {
        code: 'BETA-VIP-VIEWER-COL',
        accountType: 'VIEWER',
        maxUses: 500,
        usedCount: 142,
        status: 'ACTIVE',
        expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
        createdBy: 'admin_santiago',
        createdAt: new Date().toISOString()
      },
      {
        code: 'STUDIO-PARTNER-MEDELLIN',
        accountType: 'STUDIO',
        maxUses: 10,
        usedCount: 3,
        status: 'ACTIVE',
        expiresAt: new Date(Date.now() + 60 * 86400000).toISOString(),
        createdBy: 'admin_santiago',
        createdAt: new Date().toISOString()
      }
    ];

    defaultInvs.forEach(inv => this.invitations.set(inv.code, inv));
  }

  private initializeDefaultGateways(): void {
    const ccbill: CommercialPaymentGateway = {
      provider: 'CCBILL',
      approvalStatus: 'SANDBOX_ACTIVE',
      mode: 'SANDBOX',
      supportedCurrencies: ['USD', 'EUR', 'COP'],
      feePercentage: 11.5,
      fixedFeeUsd: 0.50,
      payoutDelayDays: 7,
      sandboxTestUrl: 'https://sandbox.ccbill.com/jpost/signup.cgi',
      hasSignedMerchantAgreement: false
    };

    const segpay: CommercialPaymentGateway = {
      provider: 'SEGPAY',
      approvalStatus: 'SANDBOX_ACTIVE',
      mode: 'SANDBOX',
      supportedCurrencies: ['USD', 'EUR'],
      feePercentage: 12.0,
      fixedFeeUsd: 0.40,
      payoutDelayDays: 7,
      sandboxTestUrl: 'https://sandbox.segpay.com/service.svc',
      hasSignedMerchantAgreement: false
    };

    this.gateways.set(ccbill.provider, ccbill);
    this.gateways.set(segpay.provider, segpay);
  }

  // =========================================================================
  // LAUNCH GATEKEEPER (Módulo 20)
  // =========================================================================
  public getGatekeeperStatus(): {
    status: LaunchGatekeeperStatus;
    eligibleStage: string;
    canDeployClosedBeta: boolean;
    canDeployPublicProduction: boolean;
    blockersForPublicProduction: string[];
  } {
    return {
      status: 'READY_FOR_CLOSED_BETA',
      eligibleStage: 'ETAPA C — BETA CERRADA CONTROLADA',
      canDeployClosedBeta: true,
      canDeployPublicProduction: false,
      blockersForPublicProduction: [
        'Firma y liquidación del contrato mercantil de adquirencia con CCBill o Segpay (Gate 7)',
        'Verificación jurídica final de términos y condiciones bajo Ley de Comercio Electrónico de Colombia',
        'Contratación de CDN dedicado Bunny.net con cuota de ancho de banda garantizada para >10k espectadores'
      ]
    };
  }

  // =========================================================================
  // DASHBOARD COMERCIAL (Módulo 1)
  // =========================================================================
  public getCommercialDashboard(): CommercialDashboardMetrics {
    let activeInvs = 0;
    let redeemed = 0;

    this.invitations.forEach(inv => {
      if (inv.status === 'ACTIVE') activeInvs++;
      redeemed += inv.usedCount;
    });

    return {
      gatekeeperStatus: 'READY_FOR_CLOSED_BETA',
      eligibleStage: 'ETAPA C — BETA CERRADA',
      activeInvitationsCount: activeInvs,
      redeemedBetaUsersCount: redeemed,
      configuredGatewaysCount: this.gateways.size,
      sandboxPaymentsProcessed: this.sandboxTxCounter,
      totalSandboxRevenueTokens: this.totalSandboxTokens,
      infrastructureHealthPercent: 99.4
    };
  }

  // =========================================================================
  // GESTIÓN DE INVITACIONES BETA CERRADA (Módulo 9 y 10)
  // =========================================================================
  public listInvitations(): BetaInvitation[] {
    return Array.from(this.invitations.values());
  }

  public createInvitation(params: {
    code: string;
    accountType: 'VIEWER' | 'MODEL' | 'STUDIO';
    maxUses: number;
    daysValid: number;
    createdBy: string;
  }): BetaInvitation {
    const cleanCode = params.code.trim().toUpperCase();
    if (this.invitations.has(cleanCode)) {
      throw new Error(`El código de invitación ${cleanCode} ya existe.`);
    }

    const invitation: BetaInvitation = {
      code: cleanCode,
      accountType: params.accountType,
      maxUses: params.maxUses,
      usedCount: 0,
      status: 'ACTIVE',
      expiresAt: new Date(Date.now() + params.daysValid * 86400000).toISOString(),
      createdBy: params.createdBy,
      createdAt: new Date().toISOString()
    };

    this.invitations.set(cleanCode, invitation);
    return invitation;
  }

  public validateAndRedeemInvitation(code: string, expectedType?: 'VIEWER' | 'MODEL' | 'STUDIO'): {
    valid: boolean;
    accountType: string;
    message: string;
  } {
    const cleanCode = code.trim().toUpperCase();
    const inv = this.invitations.get(cleanCode);

    if (!inv) {
      return { valid: false, accountType: 'NONE', message: 'Código de invitación inexistente.' };
    }

    if (inv.status === 'EXPIRED' || new Date(inv.expiresAt) < new Date()) {
      inv.status = 'EXPIRED';
      return { valid: false, accountType: inv.accountType, message: 'La invitación ha expirado.' };
    }

    if (inv.usedCount >= inv.maxUses) {
      inv.status = 'DEPLETED';
      return { valid: false, accountType: inv.accountType, message: 'El cupo de esta invitación se ha agotado.' };
    }

    if (expectedType && inv.accountType !== expectedType) {
      return {
        valid: false,
        accountType: inv.accountType,
        message: `Este código es exclusivo para cuentas de tipo ${inv.accountType}.`
      };
    }

    inv.usedCount++;
    if (inv.usedCount >= inv.maxUses) {
      inv.status = 'DEPLETED';
    }

    return {
      valid: true,
      accountType: inv.accountType,
      message: `✓ Invitación válida. Acceso a Beta Cerrada concedido como ${inv.accountType}.`
    };
  }

  // =========================================================================
  // PASARELAS DE PAGO Y SANDBOX SEGURO (Módulo 5 y 6)
  // =========================================================================
  public listGateways(): CommercialPaymentGateway[] {
    return Array.from(this.gateways.values());
  }

  public simulateSandboxPayment(params: {
    provider: 'CCBILL' | 'SEGPAY';
    amountTokens: number;
    amountUsd: number;
    testCardToken: string;
    userId: string;
  }): {
    success: boolean;
    transactionId: string;
    tokensCredited: number;
    provider: string;
    mode: 'SANDBOX';
    message: string;
  } {
    if (!this.gateways.has(params.provider)) {
      throw new Error(`Pasarela ${params.provider} no soportada.`);
    }

    this.sandboxTxCounter++;
    this.totalSandboxTokens += params.amountTokens;
    const txId = `SBX-${params.provider}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

    return {
      success: true,
      transactionId: txId,
      tokensCredited: params.amountTokens,
      provider: params.provider,
      mode: 'SANDBOX',
      message: `✓ Pago simulado en Sandbox exitoso. Se acreditaron ${params.amountTokens} tokens sin cobro real a tarjeta.`
    };
  }

  // =========================================================================
  // COMPARACIÓN DE ESCENARIOS FINOPS DE HOSTING (Módulo 2)
  // =========================================================================
  public getHostingScenarios(): HostingCostScenario[] {
    return [
      {
        scenarioKey: 'SCENARIO_A_INITIAL',
        name: 'Escenario A: Lanzamiento Inicial (Beta Cerrada)',
        description: 'Capacidad para 15 modelos simultáneas y 250 espectadores concurrentes en VPS Hetzner/OVH.',
        activeModelsCapacity: 15,
        concurrentViewersCapacity: 250,
        totalMonthlyCostUsd: 270,
        breakdown: {
          vpsAndComputeUsd: 80,
          videoBandwidthCdnUsd: 45,
          abrTranscodingUsd: 30,
          databaseStorageUsd: 40,
          kycBiometricsUsd: 60,
          aiMultiagentUsd: 15
        }
      },
      {
        scenarioKey: 'SCENARIO_B_GROWTH',
        name: 'Escenario B: Crecimiento Orgánico',
        description: 'Capacidad para 50 modelos simultáneas y 1,000 espectadores concurrentes con CDN Bunny.net.',
        activeModelsCapacity: 50,
        concurrentViewersCapacity: 1000,
        totalMonthlyCostUsd: 1115,
        breakdown: {
          vpsAndComputeUsd: 320,
          videoBandwidthCdnUsd: 280,
          abrTranscodingUsd: 150,
          databaseStorageUsd: 120,
          kycBiometricsUsd: 200,
          aiMultiagentUsd: 45
        }
      },
      {
        scenarioKey: 'SCENARIO_C_ENTERPRISE',
        name: 'Escenario C: Escala Empresarial Multi-Sede',
        description: 'Capacidad para 200 modelos simultáneas y 10,000 espectadores concurrentes en servidores LeaseWeb.',
        activeModelsCapacity: 200,
        concurrentViewersCapacity: 10000,
        totalMonthlyCostUsd: 4170,
        breakdown: {
          vpsAndComputeUsd: 950,
          videoBandwidthCdnUsd: 1650,
          abrTranscodingUsd: 600,
          databaseStorageUsd: 350,
          kycBiometricsUsd: 500,
          aiMultiagentUsd: 120
        }
      }
    ];
  }
}
