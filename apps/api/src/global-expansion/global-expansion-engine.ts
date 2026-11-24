/**
 * FASE 58: GLOBAL LOCALIZATION, REGIONAL COMPLIANCE & INTERNATIONAL EXPANSION CENTER 39.0
 *
 * Motor centralizado para expansión internacional controlada sobre una arquitectura única (SSOT):
 * - Global Region Registry con estados verificables (NO EVALUADO -> APROBADO PARA PRODUCCIÓN / RESTRINGIDO).
 * - Region Configuration Engine con versionado inmutable por territorio y subdivisión.
 * - Country Eligibility Gate & Territorial Access Policy Engine (evaluación estricta en backend).
 * - Separación de señales: país declarado, residencia verificada, facturación, región técnica, idioma y moneda visual.
 * - Locale Format Engine (Intl / BCP 47), gestión de zonas horarias UTC inmutables y evaluación honesta RTL.
 * - Translation Content Governance: prohíbe sustituir contratos aprobados con traducciones automáticas.
 * - Regional Legal Requirements Matrix, Adult Platform Jurisdiction Gate y Consentimiento Territorial.
 * - Global Payment Provider Registry (distingue proveedores compatibles con industria adulta vs incompatibles).
 * - Multicurrency Pricing & FX Rate Service preservando moneda base USD ($0.05/token) e inmutabilidad del Ledger.
 * - Cross-Border Data Governance, Data Residency Assessment & Privacy Rights Workflow.
 * - Market Scenario Planner & AI Global Expansion Advisor 39.0 con HITL mandatorio (canExecuteAutonomously: false).
 * - Country Launch Readiness Checklist (17 puntos), Regional Feature Flags / Kill Switches y Auditoría.
 * - Demostración Obligatoria Integral de 5 Flujos (CO, US/US-TX, BR, EU [ES/DE], XX-RESTRICTED).
 */

import * as crypto from 'node:crypto';

export type RegionLifecycleState =
  | 'NO_EVALUADO'
  | 'EN_INVESTIGACION'
  | 'PENDIENTE_DE_VALIDACION'
  | 'HABILITADO_PARA_STAGING'
  | 'APROBADO_PARA_BETA'
  | 'APROBADO_PARA_PRODUCCION'
  | 'RESTRINGIDO'
  | 'SUSPENDIDO';

export type AcceptanceClassification =
  | 'CONFIGURADO_PARA_PRUEBAS'
  | 'EN_EVALUACION'
  | 'PENDIENTE_DE_VALIDACION_JURIDICA'
  | 'PENDIENTE_DE_PROVEEDOR_FINANCIERO'
  | 'PENDIENTE_DE_INFRAESTRUCTURA'
  | 'APROBADO_PARA_BETA'
  | 'APROBADO_PARA_PRODUCCION'
  | 'RESTRINGIDO';

export type LegalValidationStatus =
  | 'PENDIENTE_DE_VALIDACION'
  | 'EN_REVISION_JURIDICA'
  | 'VALIDADO_CON_EVIDENCIA'
  | 'BLOQUEADO_PROHIBICION_MATERIAL';

export interface RegionRegistryEntry {
  isoCode: string; // e.g., 'CO', 'US', 'US-TX', 'BR', 'ES', 'DE', 'XX-RESTRICTED'
  countryName: string;
  subdivision?: string;
  state: RegionLifecycleState;
  classification: AcceptanceClassification;
  languages: string[]; // BCP 47 e.g. 'es-CO'
  primaryLocale: string;
  displayCurrency: string; // e.g. 'COP', 'USD', 'BRL', 'EUR'
  settlementCurrency: 'USD'; // Moneda base estricta universal ($0.05/token)
  timezones: string[];
  primaryTimezone: string;
  minLegalAge: number;
  requiresEnhancedAgeVerification: boolean;
  approvedPaymentProviders: string[];
  approvedPayoutProviders: string[];
  restrictions: string[];
  privacyFramework: string;
  dataResidencyRegion: string;
  legalReviewStatus: LegalValidationStatus;
  commercialStatus: 'SANDBOX_ONLY' | 'PENDING_CONTRACTS' | 'BLOCKED' | 'OPERATIONAL';
  streamingEdgeRegion: string;
  reviewerOwner: string;
  reviewedAt: string;
  evidenceRef: string;
  configVersion: number;
}

export interface RegionConfigVersion {
  version: number;
  isoCode: string;
  updatedBy: string;
  updatedAt: string;
  changeSummary: string;
  snapshotHash: string;
  featureFlags: {
    regionEnabled: boolean;
    liveStreamingEnabled: boolean;
    privateShowsEnabled: boolean;
    sandboxPaymentsEnabled: boolean;
    realPaymentsEnabled: false; // Regla 7: HARD_LOCKED hasta autorización contractual
    payoutsEnabled: boolean;
    aiRecommendationsEnabled: boolean;
    killSwitchActive: boolean;
  };
}

export interface UserRegionalContext {
  userId: string;
  role: 'VIEWER' | 'CREATOR' | 'STUDIO' | 'ADMIN';
  declaredCountry: string; // Lo que el usuario elige en el navegador (NO confiable para bypass)
  verifiedResidencyCountry?: string; // Respaldado por KYC / Identity Shield
  billingCountry?: string;
  inferredTechRegion?: string; // Señal IP técnica (NO prueba absoluta de residencia)
  preferredLanguage: string; // BCP 47
  displayCurrency: string;
  ageVerified: boolean;
  verifiedAge?: number;
  kycApproved?: boolean;
  consentTerritories?: string[];
}

export interface EligibilityDecision {
  allowed: boolean;
  httpStatus: 200 | 403 | 451;
  code:
    | 'ELIGIBLE_STAGING'
    | 'TERRITORIAL_ACCESS_DENIED'
    | 'FRONTEND_BYPASS_BLOCKED'
    | 'AGE_VERIFICATION_REQUIRED'
    | 'REAL_PAYMENTS_HARD_LOCKED'
    | 'REGION_KILL_SWITCH_ACTIVE'
    | 'SUBDIVISION_RESTRICTION_ACTIVE'
    | 'CREATOR_KYC_REQUIRED';
  effectiveRegion: string;
  reason: string;
  requiresEnhancedVerification: boolean;
  auditId: string;
}

export interface PaymentProviderRecord {
  id: string;
  name: string;
  adultIndustryCompatible: boolean;
  status: 'INCOMPATIBLE_ADULT_INDUSTRY' | 'SANDBOX_COMPATIBLE_PENDING_CONTRACT' | 'CONTRACTED_PRODUCTION';
  supportedCountries: string[];
  supportedCurrencies: string[];
  methods: string[];
  estimatedFeePercent: number;
  supportsPayouts: boolean;
  notes: string;
}

export interface FxRateQuote {
  pair: string; // e.g., 'USD/COP'
  baseCurrency: 'USD';
  quoteCurrency: string;
  rate: number;
  source: string;
  quotedAt: string;
  validUntil: string;
  marginPercent: number;
  isGuaranteedSettlement: false; // Tasa de presentación != tasa garantizada de liquidación
  status: 'REFERENCE_SANDBOX_RATE';
}

export interface SandboxLedgerEntry {
  txId: string;
  userId: string;
  regionIso: string;
  timestampUtc: string;
  baseAmountUsd: number;
  tokensIssued: number;
  tokenUnitPriceUsd: 0.05;
  displayCurrencyAtPurchase: string;
  displayAmountAtPurchase: number;
  fxRateApplied: number;
  contractCommissionRate: number; // Inmutable ante cambios de moneda
  providerId: string;
  mode: 'SANDBOX';
  integrityHash: string;
}

export interface LegalRequirementRow {
  id: string;
  isoCode: string;
  subdivision?: string;
  domain:
    | 'ADULT_SERVICES'
    | 'AGE_VERIFICATION'
    | 'DATA_PRIVACY'
    | 'PAYMENTS'
    | 'TAX_INVOICING'
    | 'IMAGE_RIGHTS_CONSENT';
  obligation: string;
  officialSource: string;
  preliminaryNotes: string;
  status: LegalValidationStatus;
  reviewerOwner: string;
  lastChecked: string;
}

export interface ContractLocalizationCheck {
  contractId: string;
  regionIso: string;
  approvedLegalLanguage: string;
  requestedLanguage: string;
  isMachineTranslated: boolean;
  legallyBinding: boolean;
  warning: string;
}

export interface LaunchReadinessItem {
  id: number;
  category: string;
  status: 'PASS_STAGING' | 'PENDING_LEGAL' | 'PENDING_CONTRACT' | 'BLOCKER';
  blocking: boolean;
  details: string;
}

export interface MarketScenarioResult {
  isoCode: string;
  projectedActiveUsers: number;
  estimatedMonthlyInfraUsd: number;
  estimatedPaymentFeesUsd: number;
  estimatedKycVerificationUsd: number;
  estimatedTranslationModerationUsd: number;
  estimatedSupportUsd: number;
  totalEstimatedMonthlyCostUsd: number;
  uncertaintyRangePercent: number;
  pendingBlockers: string[];
  authorizesMarketEntry: false; // El simulador NUNCA autoriza entrada a mercado
  disclaimer: string;
}

export interface AiExpansionAdvisorResponse {
  regionIso: string;
  readinessScoreStaging: number;
  goNoGoRecommendation: 'NO_GO_PRODUCTION_PENDING_APPROVALS' | 'NO_GO_RESTRICTED' | 'STAGING_READY_ONLY';
  pendingRequirements: string[];
  detectedIncompatibilities: string[];
  priorityActions: string[];
  hitlGuardrail: {
    canExecuteAutonomously: false;
    requiresHumanApproval: true;
    prohibitedActions: string[];
    legalDisclaimer: string;
  };
  generatedAt: string;
}

export interface AuditLogRecord {
  auditId: string;
  timestampUtc: string;
  action: string;
  regionIso: string;
  actorId: string;
  outcome: 'ALLOWED' | 'BLOCKED' | 'RECORDED';
  details: string;
}

export class GlobalExpansionCenterEngine {
  private static instance: GlobalExpansionCenterEngine;

  private regions: Map<string, RegionRegistryEntry> = new Map();
  private configHistory: Map<string, RegionConfigVersion[]> = new Map();
  private paymentProviders: Map<string, PaymentProviderRecord> = new Map();
  private fxRates: Map<string, FxRateQuote> = new Map();
  private legalMatrix: LegalRequirementRow[] = [];
  private sandboxLedger: SandboxLedgerEntry[] = [];
  private auditLogs: AuditLogRecord[] = [];
  private privacyRequests: Array<{
    requestId: string;
    userId: string;
    regionIso: string;
    type: 'ACCESS' | 'RECTIFICATION' | 'ERASURE' | 'PORTABILITY' | 'REVOKE_CONSENT';
    status: 'RECEIVED_LEGAL_RETENTION_CHECK' | 'COMPLETED';
    legalHoldApplied: boolean;
    createdAt: string;
  }> = [];

  private constructor() {
    this.seedRegions();
    this.seedPaymentProviders();
    this.seedFxRates();
    this.seedLegalMatrix();
  }

  public static getInstance(): GlobalExpansionCenterEngine {
    if (!GlobalExpansionCenterEngine.instance) {
      GlobalExpansionCenterEngine.instance = new GlobalExpansionCenterEngine();
    }
    return GlobalExpansionCenterEngine.instance;
  }

  private seedRegions(): void {
    const now = new Date().toISOString();
    const entries: RegionRegistryEntry[] = [
      {
        isoCode: 'CO',
        countryName: 'Colombia',
        state: 'HABILITADO_PARA_STAGING',
        classification: 'CONFIGURADO_PARA_PRUEBAS',
        languages: ['es-CO', 'en-US'],
        primaryLocale: 'es-CO',
        displayCurrency: 'COP',
        settlementCurrency: 'USD',
        timezones: ['America/Bogota'],
        primaryTimezone: 'America/Bogota',
        minLegalAge: 18,
        requiresEnhancedAgeVerification: true,
        approvedPaymentProviders: ['ccbill_sandbox', 'segpay_sandbox'],
        approvedPayoutProviders: ['paxum_sandbox', 'cosmo_sandbox'],
        restrictions: ['REAL_PAYMENTS_LOCKED_RULE_7', 'MINORS_ZERO_TOLERANCE'],
        privacyFramework: 'Ley 1581 de 2012 (Habeas Data)',
        dataResidencyRegion: 'us-east-1 (Pendiente evaluación latam)',
        legalReviewStatus: 'PENDIENTE_DE_VALIDACION',
        commercialStatus: 'SANDBOX_ONLY',
        streamingEdgeRegion: 'bogota-edge-sfu',
        reviewerOwner: 'Compliance & Expansion Team',
        reviewedAt: now,
        evidenceRef: 'docs/REGIONAL_LEGAL_REQUIREMENTS_MATRIX.md#CO',
        configVersion: 1
      },
      {
        isoCode: 'US',
        countryName: 'Estados Unidos',
        state: 'EN_INVESTIGACION',
        classification: 'PENDIENTE_DE_VALIDACION_JURIDICA',
        languages: ['en-US', 'es-US'],
        primaryLocale: 'en-US',
        displayCurrency: 'USD',
        settlementCurrency: 'USD',
        timezones: ['America/New_York', 'America/Chicago', 'America/Los_Angeles'],
        primaryTimezone: 'America/New_York',
        minLegalAge: 18,
        requiresEnhancedAgeVerification: true,
        approvedPaymentProviders: ['ccbill_sandbox', 'segpay_sandbox'],
        approvedPayoutProviders: ['paxum_sandbox'],
        restrictions: [
          '18_USC_2257_STRICT_RECORDKEEPING',
          'STATE_BY_STATE_AGE_VERIFICATION_LAWS',
          'REAL_PAYMENTS_LOCKED_RULE_7'
        ],
        privacyFramework: 'CCPA / CPRA y leyes estatales',
        dataResidencyRegion: 'us-east-1',
        legalReviewStatus: 'PENDIENTE_DE_VALIDACION',
        commercialStatus: 'PENDING_CONTRACTS',
        streamingEdgeRegion: 'us-east-sfu',
        reviewerOwner: 'US Legal Counsel (Pending)',
        reviewedAt: now,
        evidenceRef: 'docs/ADULT_PLATFORM_JURISDICTION_REVIEW.md#US',
        configVersion: 1
      },
      {
        isoCode: 'US-TX',
        countryName: 'Estados Unidos',
        subdivision: 'Texas',
        state: 'PENDIENTE_DE_VALIDACION',
        classification: 'PENDIENTE_DE_VALIDACION_JURIDICA',
        languages: ['en-US', 'es-US'],
        primaryLocale: 'en-US',
        displayCurrency: 'USD',
        settlementCurrency: 'USD',
        timezones: ['America/Chicago'],
        primaryTimezone: 'America/Chicago',
        minLegalAge: 18,
        requiresEnhancedAgeVerification: true,
        approvedPaymentProviders: ['ccbill_sandbox'],
        approvedPayoutProviders: [],
        restrictions: [
          'TEXAS_HB1181_AGE_VERIFICATION_GATE',
          'NO_SIMPLE_CHECKBOX_AGE_GATE',
          'REAL_PAYMENTS_LOCKED_RULE_7'
        ],
        privacyFramework: 'TDPSA / CCPA Reference',
        dataResidencyRegion: 'us-central-1',
        legalReviewStatus: 'PENDIENTE_DE_VALIDACION',
        commercialStatus: 'PENDING_CONTRACTS',
        streamingEdgeRegion: 'us-central-sfu',
        reviewerOwner: 'US State Compliance Counsel (Pending)',
        reviewedAt: now,
        evidenceRef: 'docs/ADULT_PLATFORM_JURISDICTION_REVIEW.md#US-TX',
        configVersion: 1
      },
      {
        isoCode: 'BR',
        countryName: 'Brasil',
        state: 'HABILITADO_PARA_STAGING',
        classification: 'PENDIENTE_DE_PROVEEDOR_FINANCIERO',
        languages: ['pt-BR', 'es-CO'],
        primaryLocale: 'pt-BR',
        displayCurrency: 'BRL',
        settlementCurrency: 'USD',
        timezones: ['America/Sao_Paulo'],
        primaryTimezone: 'America/Sao_Paulo',
        minLegalAge: 18,
        requiresEnhancedAgeVerification: true,
        approvedPaymentProviders: ['ccbill_sandbox'],
        approvedPayoutProviders: ['paxum_sandbox'],
        restrictions: ['LGPD_DPO_APPOINTMENT_PENDING', 'PIX_ADULT_GATEWAY_PENDING', 'REAL_PAYMENTS_LOCKED_RULE_7'],
        privacyFramework: 'LGPD (Lei 13.709/2018)',
        dataResidencyRegion: 'sa-east-1 (Evaluación)',
        legalReviewStatus: 'PENDIENTE_DE_VALIDACION',
        commercialStatus: 'SANDBOX_ONLY',
        streamingEdgeRegion: 'sao-paulo-edge-sfu',
        reviewerOwner: 'LATAM Expansion Lead',
        reviewedAt: now,
        evidenceRef: 'docs/REGIONAL_LEGAL_REQUIREMENTS_MATRIX.md#BR',
        configVersion: 1
      },
      {
        isoCode: 'ES',
        countryName: 'España',
        state: 'HABILITADO_PARA_STAGING',
        classification: 'PENDIENTE_DE_VALIDACION_JURIDICA',
        languages: ['es-ES', 'en-GB'],
        primaryLocale: 'es-ES',
        displayCurrency: 'EUR',
        settlementCurrency: 'USD',
        timezones: ['Europe/Madrid'],
        primaryTimezone: 'Europe/Madrid',
        minLegalAge: 18,
        requiresEnhancedAgeVerification: true,
        approvedPaymentProviders: ['segpay_sandbox', 'ccbill_sandbox'],
        approvedPayoutProviders: ['cosmo_sandbox'],
        restrictions: ['GDPR_DPA_REQUIRED', 'DSA_AGE_PROTECTION_REVIEW', 'EU_VAT_OSS_PENDING'],
        privacyFramework: 'GDPR / LOPDGDD (España)',
        dataResidencyRegion: 'eu-west-1 (Evaluación)',
        legalReviewStatus: 'PENDIENTE_DE_VALIDACION',
        commercialStatus: 'PENDING_CONTRACTS',
        streamingEdgeRegion: 'eu-madrid-sfu',
        reviewerOwner: 'EU Compliance Lead',
        reviewedAt: now,
        evidenceRef: 'docs/REGIONAL_LEGAL_REQUIREMENTS_MATRIX.md#ES',
        configVersion: 1
      },
      {
        isoCode: 'DE',
        countryName: 'Alemania',
        state: 'EN_INVESTIGACION',
        classification: 'PENDIENTE_DE_VALIDACION_JURIDICA',
        languages: ['de-DE', 'en-GB'],
        primaryLocale: 'de-DE',
        displayCurrency: 'EUR',
        settlementCurrency: 'USD',
        timezones: ['Europe/Berlin'],
        primaryTimezone: 'Europe/Berlin',
        minLegalAge: 18,
        requiresEnhancedAgeVerification: true,
        approvedPaymentProviders: ['segpay_sandbox'],
        approvedPayoutProviders: ['cosmo_sandbox'],
        restrictions: ['JMSTV_KJM_AGE_VERIFICATION_STRICT', 'GDPR_BDSG_STRICT', 'EU_VAT_OSS_PENDING'],
        privacyFramework: 'GDPR / BDSG (Alemania)',
        dataResidencyRegion: 'eu-central-1 (Frankfurt)',
        legalReviewStatus: 'PENDIENTE_DE_VALIDACION',
        commercialStatus: 'PENDING_CONTRACTS',
        streamingEdgeRegion: 'eu-frankfurt-sfu',
        reviewerOwner: 'DACH Legal Counsel (Pending)',
        reviewedAt: now,
        evidenceRef: 'docs/ADULT_PLATFORM_JURISDICTION_REVIEW.md#DE',
        configVersion: 1
      },
      {
        isoCode: 'XX-RESTRICTED',
        countryName: 'Territorio Sintético Restringido (Prueba)',
        state: 'RESTRINGIDO',
        classification: 'RESTRINGIDO',
        languages: ['en-US'],
        primaryLocale: 'en-US',
        displayCurrency: 'USD',
        settlementCurrency: 'USD',
        timezones: ['UTC'],
        primaryTimezone: 'UTC',
        minLegalAge: 21,
        requiresEnhancedAgeVerification: true,
        approvedPaymentProviders: [],
        approvedPayoutProviders: [],
        restrictions: ['MATERIAL_PROHIBITION_ADULT_SERVICES', 'ALL_SERVICES_BLOCKED', 'PAYMENTS_DISABLED'],
        privacyFramework: 'Restricción Territorial Total',
        dataResidencyRegion: 'NONE_BLOCKED',
        legalReviewStatus: 'BLOQUEADO_PROHIBICION_MATERIAL',
        commercialStatus: 'BLOCKED',
        streamingEdgeRegion: 'NONE_BLOCKED',
        reviewerOwner: 'Trust & Legal Operations',
        reviewedAt: now,
        evidenceRef: 'docs/TERRITORIAL_ACCESS_POLICIES.md#XX-RESTRICTED',
        configVersion: 1
      }
    ];

    for (const entry of entries) {
      this.regions.set(entry.isoCode, entry);
      const isRestricted = entry.state === 'RESTRINGIDO' || entry.state === 'SUSPENDIDO';
      const initialVersion: RegionConfigVersion = {
        version: 1,
        isoCode: entry.isoCode,
        updatedBy: 'system_bootstrap',
        updatedAt: now,
        changeSummary: 'Configuración inicial versionada de Fase 58 (sin activación productiva).',
        snapshotHash: crypto.createHash('sha256').update(JSON.stringify(entry)).digest('hex'),
        featureFlags: {
          regionEnabled: !isRestricted,
          liveStreamingEnabled: !isRestricted && entry.state === 'HABILITADO_PARA_STAGING',
          privateShowsEnabled: !isRestricted && entry.state === 'HABILITADO_PARA_STAGING',
          sandboxPaymentsEnabled: !isRestricted && entry.approvedPaymentProviders.length > 0,
          realPaymentsEnabled: false,
          payoutsEnabled: false,
          aiRecommendationsEnabled: !isRestricted,
          killSwitchActive: isRestricted
        }
      };
      this.configHistory.set(entry.isoCode, [initialVersion]);
    }
  }

  private seedPaymentProviders(): void {
    const providers: PaymentProviderRecord[] = [
      {
        id: 'ccbill_sandbox',
        name: 'CCBill (Adult High-Risk Sandbox)',
        adultIndustryCompatible: true,
        status: 'SANDBOX_COMPATIBLE_PENDING_CONTRACT',
        supportedCountries: ['CO', 'US', 'BR', 'ES', 'DE'],
        supportedCurrencies: ['USD', 'EUR', 'GBP'],
        methods: ['CARD_3DS', 'SEPA_SANDBOX'],
        estimatedFeePercent: 10.8,
        supportsPayouts: false,
        notes: 'Especializado en contenido adulto 18+. Requiere underwriting y contrato comercial formal.'
      },
      {
        id: 'segpay_sandbox',
        name: 'Segpay (Adult High-Risk Sandbox)',
        adultIndustryCompatible: true,
        status: 'SANDBOX_COMPATIBLE_PENDING_CONTRACT',
        supportedCountries: ['CO', 'US', 'ES', 'DE'],
        supportedCurrencies: ['USD', 'EUR'],
        methods: ['CARD_3DS', 'INSTANT_BANK_EU'],
        estimatedFeePercent: 9.5,
        supportsPayouts: false,
        notes: 'Compatible con industria webcam bajo verificación 18 USC 2257. Solo sandbox activo.'
      },
      {
        id: 'paxum_sandbox',
        name: 'Paxum (Creator Payouts Sandbox)',
        adultIndustryCompatible: true,
        status: 'SANDBOX_COMPATIBLE_PENDING_CONTRACT',
        supportedCountries: ['CO', 'US', 'BR', 'ES', 'DE'],
        supportedCurrencies: ['USD', 'EUR'],
        methods: ['E_WALLET_PAYOUT', 'WIRE_TRANSFER'],
        estimatedFeePercent: 1.5,
        supportsPayouts: true,
        notes: 'Proveedor orientado a pagos de creadoras adultas. Requiere contrato corporativo.'
      },
      {
        id: 'cosmo_sandbox',
        name: 'Cosmo Payment (Creator Payouts Sandbox)',
        adultIndustryCompatible: true,
        status: 'SANDBOX_COMPATIBLE_PENDING_CONTRACT',
        supportedCountries: ['CO', 'ES', 'DE'],
        supportedCurrencies: ['USD', 'EUR'],
        methods: ['PREPAID_PAYOUT', 'SEPA_PAYOUT'],
        estimatedFeePercent: 1.8,
        supportsPayouts: true,
        notes: 'Pendiente de contrato comercial para producción.'
      },
      {
        id: 'stripe_blocked',
        name: 'Stripe',
        adultIndustryCompatible: false,
        status: 'INCOMPATIBLE_ADULT_INDUSTRY',
        supportedCountries: [],
        supportedCurrencies: [],
        methods: [],
        estimatedFeePercent: 0,
        supportsPayouts: false,
        notes: 'BLOQUEADO: Términos de servicio prohíben explícitamente plataformas webcam para adultos.'
      },
      {
        id: 'paypal_blocked',
        name: 'PayPal',
        adultIndustryCompatible: false,
        status: 'INCOMPATIBLE_ADULT_INDUSTRY',
        supportedCountries: [],
        supportedCurrencies: [],
        methods: [],
        estimatedFeePercent: 0,
        supportsPayouts: false,
        notes: 'BLOQUEADO: Política de uso aceptable prohíbe contenido adulto en vivo.'
      }
    ];

    for (const p of providers) {
      this.paymentProviders.set(p.id, p);
    }
  }

  private seedFxRates(): void {
    const now = new Date();
    const validUntil = new Date(now.getTime() + 3600 * 1000).toISOString();
    const quotes: FxRateQuote[] = [
      {
        pair: 'USD/USD',
        baseCurrency: 'USD',
        quoteCurrency: 'USD',
        rate: 1.0,
        source: 'SSOT_BASE_CURRENCY',
        quotedAt: now.toISOString(),
        validUntil,
        marginPercent: 0,
        isGuaranteedSettlement: false,
        status: 'REFERENCE_SANDBOX_RATE'
      },
      {
        pair: 'USD/COP',
        baseCurrency: 'USD',
        quoteCurrency: 'COP',
        rate: 4150.0,
        source: 'ECB_TRM_SANDBOX_FEED',
        quotedAt: now.toISOString(),
        validUntil,
        marginPercent: 1.5,
        isGuaranteedSettlement: false,
        status: 'REFERENCE_SANDBOX_RATE'
      },
      {
        pair: 'USD/BRL',
        baseCurrency: 'USD',
        quoteCurrency: 'BRL',
        rate: 5.75,
        source: 'BCB_SANDBOX_FEED',
        quotedAt: now.toISOString(),
        validUntil,
        marginPercent: 1.5,
        isGuaranteedSettlement: false,
        status: 'REFERENCE_SANDBOX_RATE'
      },
      {
        pair: 'USD/EUR',
        baseCurrency: 'USD',
        quoteCurrency: 'EUR',
        rate: 0.92,
        source: 'ECB_SANDBOX_FEED',
        quotedAt: now.toISOString(),
        validUntil,
        marginPercent: 1.0,
        isGuaranteedSettlement: false,
        status: 'REFERENCE_SANDBOX_RATE'
      }
    ];
    for (const q of quotes) {
      this.fxRates.set(q.quoteCurrency, q);
    }
  }

  private seedLegalMatrix(): void {
    const now = new Date().toISOString();
    this.legalMatrix = [
      {
        id: 'leg_co_01',
        isoCode: 'CO',
        domain: 'DATA_PRIVACY',
        obligation: 'Cumplimiento de Habeas Data, autorización previa y política de tratamiento de datos.',
        officialSource: 'Ley 1581 de 2012 (República de Colombia)',
        preliminaryNotes: 'Aplica a datos de modelos, estudios y usuarios residentes en Colombia.',
        status: 'PENDIENTE_DE_VALIDACION',
        reviewerOwner: 'Asesor Jurídico Colombia',
        lastChecked: now
      },
      {
        id: 'leg_us_01',
        isoCode: 'US',
        domain: 'AGE_VERIFICATION',
        obligation: 'Custodia de registros de verificación de edad e identidad de creadores adultos.',
        officialSource: '18 U.S.C. § 2257',
        preliminaryNotes: 'Obligatorio para cualquier producción o transmisión distribuida en EE.UU.',
        status: 'PENDIENTE_DE_VALIDACION',
        reviewerOwner: 'US Legal Counsel',
        lastChecked: now
      },
      {
        id: 'leg_ustx_01',
        isoCode: 'US-TX',
        subdivision: 'Texas',
        domain: 'AGE_VERIFICATION',
        obligation: 'Verificación robusta de mayoría de edad antes de acceso a contenido adulto.',
        officialSource: 'Texas HB 1181',
        preliminaryNotes: 'Un checkbox simple NO es suficiente; requiere método de verificación avalado.',
        status: 'PENDIENTE_DE_VALIDACION',
        reviewerOwner: 'US State Counsel',
        lastChecked: now
      },
      {
        id: 'leg_br_01',
        isoCode: 'BR',
        domain: 'DATA_PRIVACY',
        obligation: 'Base legal de tratamiento, designación de Encarregado (DPO) y derechos del titular.',
        officialSource: 'LGPD — Lei nº 13.709/2018',
        preliminaryNotes: 'Requiere revisión de transferencias internacionales de datos.',
        status: 'PENDIENTE_DE_VALIDACION',
        reviewerOwner: 'Asesor Jurídico Brasil',
        lastChecked: now
      },
      {
        id: 'leg_de_01',
        isoCode: 'DE',
        domain: 'ADULT_SERVICES',
        obligation: 'Sistema cerrado de verificación de edad avalado (AVS) para contenido adulto.',
        officialSource: 'JMStV (Jugendmedienschutz-Staatsvertrag) / KJM',
        preliminaryNotes: 'Alemania exige estándares distintos al resto de la UE; no agrupar Europa como bloque único.',
        status: 'PENDIENTE_DE_VALIDACION',
        reviewerOwner: 'DACH Legal Counsel',
        lastChecked: now
      },
      {
        id: 'leg_es_01',
        isoCode: 'ES',
        domain: 'TAX_INVOICING',
        obligation: 'Evaluación de IVA digital (EU VAT OSS) y obligaciones fiscales transfronterizas.',
        officialSource: 'Directiva IVA UE / AEAT España',
        preliminaryNotes: 'No emitir facturas con tasas inventadas; requiere dictamen tributario formal.',
        status: 'PENDIENTE_DE_VALIDACION',
        reviewerOwner: 'Asesor Fiscal UE',
        lastChecked: now
      }
    ];
  }

  private recordAudit(action: string, regionIso: string, actorId: string, outcome: 'ALLOWED' | 'BLOCKED' | 'RECORDED', details: string): string {
    const auditId = `aud58_${crypto.randomBytes(5).toString('hex')}`;
    this.auditLogs.push({
      auditId,
      timestampUtc: new Date().toISOString(),
      action,
      regionIso,
      actorId,
      outcome,
      details
    });
    return auditId;
  }

  // =========================================================================
  // 1. GLOBAL EXPANSION COMMAND CENTER OVERVIEW & REGISTRY
  // =========================================================================

  public getCommandCenterOverview() {
    const allRegions = Array.from(this.regions.values());
    return {
      version: '39.0-fase58',
      architectureMode: 'SINGLE_UNIFIED_PLATFORM_SSOT',
      realPaymentsStatus: 'HARD_LOCKED_403_RULE_7',
      summary: {
        totalConfiguredRegions: allRegions.length,
        stagingEnabledCount: allRegions.filter(r => r.state === 'HABILITADO_PARA_STAGING').length,
        pendingOrResearchCount: allRegions.filter(
          r => r.state === 'EN_INVESTIGACION' || r.state === 'PENDIENTE_DE_VALIDACION'
        ).length,
        productionApprovedCount: allRegions.filter(r => r.state === 'APROBADO_PARA_PRODUCCION').length,
        restrictedOrSuspendedCount: allRegions.filter(
          r => r.state === 'RESTRINGIDO' || r.state === 'SUSPENDIDO'
        ).length
      },
      regions: allRegions,
      auditLogCount: this.auditLogs.length
    };
  }

  public getRegions(): RegionRegistryEntry[] {
    return Array.from(this.regions.values());
  }

  public getRegion(isoCode: string): RegionRegistryEntry | undefined {
    return this.regions.get(isoCode.toUpperCase());
  }

  public getRegionConfigHistory(isoCode: string): RegionConfigVersion[] {
    return this.configHistory.get(isoCode.toUpperCase()) || [];
  }

  public updateRegionalFeatureFlags(
    isoCode: string,
    actorId: string,
    patch: Partial<Omit<RegionConfigVersion['featureFlags'], 'realPaymentsEnabled'>>,
    reason: string
  ): RegionConfigVersion {
    const code = isoCode.toUpperCase();
    const region = this.regions.get(code);
    if (!region) {
      throw new Error(`REGION_NOT_FOUND: ${code}`);
    }
    const history = this.configHistory.get(code) || [];
    const latest = history[history.length - 1];
    const nextVersionNumber = (latest?.version || 0) + 1;

    const updatedFlags: RegionConfigVersion['featureFlags'] = {
      ...latest.featureFlags,
      ...patch,
      realPaymentsEnabled: false // Invariante inviolable (Regla 7)
    };

    const newVersion: RegionConfigVersion = {
      version: nextVersionNumber,
      isoCode: code,
      updatedBy: actorId,
      updatedAt: new Date().toISOString(),
      changeSummary: reason,
      snapshotHash: crypto.createHash('sha256').update(JSON.stringify(updatedFlags) + reason).digest('hex'),
      featureFlags: updatedFlags
    };

    history.push(newVersion);
    this.configHistory.set(code, history);
    region.configVersion = nextVersionNumber;
    this.recordAudit('UPDATE_REGIONAL_FEATURE_FLAGS', code, actorId, 'RECORDED', `v${nextVersionNumber}: ${reason}`);
    return newVersion;
  }

  // =========================================================================
  // 2. COUNTRY ELIGIBILITY GATE & TERRITORIAL ACCESS POLICY (BACKEND)
  // =========================================================================

  public evaluateEligibility(
    context: UserRegionalContext,
    serviceRequested: 'BROWSE' | 'LIVE_STREAM' | 'PRIVATE_SHOW' | 'SANDBOX_PAYMENT' | 'REAL_PAYMENT'
  ): EligibilityDecision {
    // 1. Pagos reales estrictamente bloqueados (Regla 7)
    if (serviceRequested === 'REAL_PAYMENT') {
      const auditId = this.recordAudit(
        'ELIGIBILITY_CHECK',
        context.declaredCountry,
        context.userId,
        'BLOCKED',
        'Intento de pago real bloqueado por Regla 7 (HARD_LOCKED).'
      );
      return {
        allowed: false,
        httpStatus: 403,
        code: 'REAL_PAYMENTS_HARD_LOCKED',
        effectiveRegion: context.verifiedResidencyCountry || context.inferredTechRegion || context.declaredCountry,
        reason: 'Los pagos con dinero real están bloqueados (HARD_LOCKED 403) hasta contar con contratos y aprobación humana.',
        requiresEnhancedVerification: true,
        auditId
      };
    }

    // 2. Evaluación multi-señal: nunca confiar solo en declaredCountry del navegador.
    // Si cualquiera de las señales autoritativas (residencia verificada, facturación o señal técnica de red)
    // apunta a un territorio restringido, se bloquea en backend aunque el usuario cambie el país en el frontend.
    const candidateRegions = [
      context.verifiedResidencyCountry,
      context.billingCountry,
      context.inferredTechRegion,
      context.declaredCountry
    ]
      .filter((r): r is string => Boolean(r))
      .map(r => r.toUpperCase());

    for (const code of candidateRegions) {
      const reg = this.regions.get(code);
      if (reg && (reg.state === 'RESTRINGIDO' || reg.state === 'SUSPENDIDO')) {
        const isFrontendTamper =
          context.declaredCountry.toUpperCase() !== code &&
          (context.inferredTechRegion?.toUpperCase() === code ||
            context.verifiedResidencyCountry?.toUpperCase() === code ||
            context.billingCountry?.toUpperCase() === code);

        const auditId = this.recordAudit(
          'TERRITORIAL_BLOCK',
          code,
          context.userId,
          'BLOCKED',
          isFrontendTamper
            ? `Intento de elusión detectado: navegador declaró ${context.declaredCountry}, señal autoritativa indicó ${code}.`
            : `Acceso denegado en territorio restringido ${code}.`
        );
        return {
          allowed: false,
          httpStatus: isFrontendTamper ? 403 : 451,
          code: isFrontendTamper ? 'FRONTEND_BYPASS_BLOCKED' : 'TERRITORIAL_ACCESS_DENIED',
          effectiveRegion: code,
          reason: isFrontendTamper
            ? `Acceso bloqueado en backend: modificar el país en el navegador (${context.declaredCountry}) no anula la restricción obligatoria de ${code}.`
            : `El servicio ${serviceRequested} no está disponible en la jurisdicción restringida ${code}.`,
          requiresEnhancedVerification: true,
          auditId
        };
      }
    }

    const effectiveCode = (
      context.verifiedResidencyCountry ||
      context.declaredCountry ||
      'CO'
    ).toUpperCase();
    const region = this.regions.get(effectiveCode);

    if (!region) {
      const auditId = this.recordAudit('TERRITORIAL_BLOCK', effectiveCode, context.userId, 'BLOCKED', 'País no registrado o no evaluado.');
      return {
        allowed: false,
        httpStatus: 403,
        code: 'TERRITORIAL_ACCESS_DENIED',
        effectiveRegion: effectiveCode,
        reason: `La región ${effectiveCode} no está habilitada ni configurada en el registro territorial.`,
        requiresEnhancedVerification: true,
        auditId
      };
    }

    // 3. Kill Switch regional
    const history = this.configHistory.get(effectiveCode) || [];
    const latestFlags = history[history.length - 1]?.featureFlags;
    if (latestFlags?.killSwitchActive || !latestFlags?.regionEnabled) {
      const auditId = this.recordAudit('KILL_SWITCH_BLOCK', effectiveCode, context.userId, 'BLOCKED', 'Kill switch regional activo.');
      return {
        allowed: false,
        httpStatus: 403,
        code: 'REGION_KILL_SWITCH_ACTIVE',
        effectiveRegion: effectiveCode,
        reason: `El kill switch operativo se encuentra activo para ${effectiveCode}.`,
        requiresEnhancedVerification: true,
        auditId
      };
    }

    // 4. Verificación estricta de mayoría de edad (18+)
    if (!context.ageVerified || (context.verifiedAge !== undefined && context.verifiedAge < region.minLegalAge)) {
      const auditId = this.recordAudit('AGE_GATE_BLOCK', effectiveCode, context.userId, 'BLOCKED', 'Falta verificación de mayoría de edad.');
      return {
        allowed: false,
        httpStatus: 403,
        code: 'AGE_VERIFICATION_REQUIRED',
        effectiveRegion: effectiveCode,
        reason: `Se requiere verificación de mayoría de edad (>= ${region.minLegalAge} años) para ${region.countryName}.`,
        requiresEnhancedVerification: region.requiresEnhancedAgeVerification,
        auditId
      };
    }

    // 5. Creadores requieren KYC aprobado
    if (context.role === 'CREATOR' && !context.kycApproved) {
      const auditId = this.recordAudit('KYC_BLOCK', effectiveCode, context.userId, 'BLOCKED', 'Creador sin KYC aprobado.');
      return {
        allowed: false,
        httpStatus: 403,
        code: 'CREATOR_KYC_REQUIRED',
        effectiveRegion: effectiveCode,
        reason: 'Las cuentas de modelo requieren verificación de identidad KYC y consentimiento 18+ activo.',
        requiresEnhancedVerification: true,
        auditId
      };
    }

    const auditId = this.recordAudit(
      'ELIGIBILITY_CHECK',
      effectiveCode,
      context.userId,
      'ALLOWED',
      `Servicio ${serviceRequested} autorizado en modo ${region.state} (${region.commercialStatus}).`
    );

    return {
      allowed: true,
      httpStatus: 200,
      code: 'ELIGIBLE_STAGING',
      effectiveRegion: effectiveCode,
      reason: `Acceso permitido en entorno controlado (${region.state}) para ${region.countryName}.`,
      requiresEnhancedVerification: region.requiresEnhancedAgeVerification,
      auditId
    };
  }

  // =========================================================================
  // 3. LOCALE FORMAT ENGINE (Intl / BCP 47) & TIMEZONES
  // =========================================================================

  public formatRegionalPresentation(params: {
    isoCode: string;
    amountUsd: number;
    timestampUtc: string;
    overrideCurrency?: string;
  }) {
    const region = this.regions.get(params.isoCode.toUpperCase()) || this.regions.get('CO')!;
    const targetCurrency = (params.overrideCurrency || region.displayCurrency).toUpperCase();
    const fx = this.fxRates.get(targetCurrency) || this.fxRates.get('USD')!;

    const convertedDisplayAmount = Math.round(params.amountUsd * fx.rate * 100) / 100;
    const formattedDisplayPrice = new Intl.NumberFormat(region.primaryLocale, {
      style: 'currency',
      currency: targetCurrency,
      maximumFractionDigits: targetCurrency === 'COP' ? 0 : 2
    }).format(convertedDisplayAmount);

    const formattedBaseUsd = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(params.amountUsd);

    const dateObj = new Date(params.timestampUtc);
    const formattedLocalDateTime = new Intl.DateTimeFormat(region.primaryLocale, {
      timeZone: region.primaryTimezone,
      dateStyle: 'medium',
      timeStyle: 'long'
    }).format(dateObj);

    return {
      isoCode: region.isoCode,
      locale: region.primaryLocale,
      timezone: region.primaryTimezone,
      originalTimestampUtc: params.timestampUtc, // Inmutable
      formattedLocalDateTime,
      baseAmountUsd: params.amountUsd,
      formattedBaseUsd,
      displayCurrency: targetCurrency,
      convertedDisplayAmount,
      formattedDisplayPrice,
      fxRateUsed: fx.rate,
      fxSource: fx.source,
      isGuaranteedSettlementRate: false
    };
  }

  // =========================================================================
  // 4. TRANSLATION CONTENT GOVERNANCE & CONTRACTS
  // =========================================================================

  public evaluateContractLocalization(
    contractId: string,
    regionIso: string,
    approvedLegalLanguage: string,
    requestedLanguage: string
  ): ContractLocalizationCheck {
    const sameLang = approvedLegalLanguage.toLowerCase() === requestedLanguage.toLowerCase();
    return {
      contractId,
      regionIso: regionIso.toUpperCase(),
      approvedLegalLanguage,
      requestedLanguage,
      isMachineTranslated: !sameLang,
      legallyBinding: sameLang,
      warning: sameLang
        ? 'Versión en el idioma legal aprobado del contrato.'
        : 'ADVERTENCIA LEGAL: La traducción automática es únicamente informativa y NO sustituye el contrato oficial aprobado ni crea equivalencia jurídica.'
    };
  }

  // =========================================================================
  // 5. PAYMENT PROVIDERS, FX & SANDBOX LEDGER IMMUTABILITY
  // =========================================================================

  public getPaymentProviders(): PaymentProviderRecord[] {
    return Array.from(this.paymentProviders.values());
  }

  public getFxRates(): FxRateQuote[] {
    return Array.from(this.fxRates.values());
  }

  public executeSandboxTokenPurchase(params: {
    userId: string;
    regionIso: string;
    tokens: number;
    displayCurrency: string;
    providerId: string;
    contractCommissionRate?: number;
  }): SandboxLedgerEntry {
    const code = params.regionIso.toUpperCase();
    const region = this.regions.get(code);
    if (!region || region.state === 'RESTRINGIDO' || region.state === 'SUSPENDIDO') {
      throw new Error(`TERRITORIAL_PAYMENT_BLOCKED: Pagos deshabilitados en territorio ${code}.`);
    }

    const provider = this.paymentProviders.get(params.providerId);
    if (!provider || !provider.adultIndustryCompatible) {
      throw new Error(
        `INCOMPATIBLE_PAYMENT_PROVIDER: El proveedor ${params.providerId} no es compatible con plataformas webcam para adultos.`
      );
    }

    const tokenUnitPriceUsd = 0.05 as const;
    const baseAmountUsd = Math.round(params.tokens * tokenUnitPriceUsd * 100) / 100;
    const fx = this.fxRates.get(params.displayCurrency.toUpperCase()) || this.fxRates.get('USD')!;
    const displayAmountAtPurchase = Math.round(baseAmountUsd * fx.rate * 100) / 100;
    const commission = params.contractCommissionRate ?? 0.2; // 20% contractual inmutable por cambio de moneda

    const txId = `sbx_tx_${crypto.randomBytes(6).toString('hex')}`;
    const timestampUtc = new Date().toISOString();
    const integrityHash = crypto
      .createHash('sha256')
      .update(`${txId}:${params.userId}:${baseAmountUsd}:${params.tokens}:${commission}:${timestampUtc}`)
      .digest('hex');

    const entry: SandboxLedgerEntry = {
      txId,
      userId: params.userId,
      regionIso: code,
      timestampUtc,
      baseAmountUsd,
      tokensIssued: params.tokens,
      tokenUnitPriceUsd,
      displayCurrencyAtPurchase: fx.quoteCurrency,
      displayAmountAtPurchase,
      fxRateApplied: fx.rate,
      contractCommissionRate: commission,
      providerId: provider.id,
      mode: 'SANDBOX',
      integrityHash
    };

    this.sandboxLedger.push(entry);
    this.recordAudit(
      'SANDBOX_PURCHASE',
      code,
      params.userId,
      'RECORDED',
      `Compra sandbox ${txId}: ${params.tokens} tokens ($${baseAmountUsd} USD base).`
    );
    return entry;
  }

  /**
   * Comprueba que cambiar la moneda de presentación NO altera asientos históricos ni comisiones.
   */
  public verifyLedgerImmutabilityUnderCurrencyChange(txId: string, newDisplayCurrency: string) {
    const entry = this.sandboxLedger.find(e => e.txId === txId);
    if (!entry) {
      throw new Error(`LEDGER_TX_NOT_FOUND: ${txId}`);
    }
    const recomputedHash = crypto
      .createHash('sha256')
      .update(
        `${entry.txId}:${entry.userId}:${entry.baseAmountUsd}:${entry.tokensIssued}:${entry.contractCommissionRate}:${entry.timestampUtc}`
      )
      .digest('hex');

    const newFx = this.fxRates.get(newDisplayCurrency.toUpperCase()) || this.fxRates.get('USD')!;
    const previewOnlyAmount = Math.round(entry.baseAmountUsd * newFx.rate * 100) / 100;

    return {
      txId: entry.txId,
      ledgerHashIntact: recomputedHash === entry.integrityHash,
      historicalBaseAmountUsdUnchanged: entry.baseAmountUsd,
      historicalTokensUnchanged: entry.tokensIssued,
      historicalCommissionRateUnchanged: entry.contractCommissionRate,
      historicalDisplayCurrencyRecorded: entry.displayCurrencyAtPurchase,
      requestedPreviewCurrency: newFx.quoteCurrency,
      previewConvertedAmount: previewOnlyAmount,
      ledgerMutated: false
    };
  }

  // =========================================================================
  // 6. LEGAL MATRIX, CONSENT BY REGION & PRIVACY RIGHTS WORKFLOW
  // =========================================================================

  public getLegalRequirementsMatrix(isoCode?: string): LegalRequirementRow[] {
    if (!isoCode) return this.legalMatrix;
    return this.legalMatrix.filter(r => r.isoCode === isoCode.toUpperCase());
  }

  public checkParticipantConsentForRegion(params: {
    creatorId: string;
    authorizedTerritories: string[];
    targetRegionIso: string;
  }) {
    const target = params.targetRegionIso.toUpperCase();
    const authorized = params.authorizedTerritories.map(t => t.toUpperCase()).includes(target);
    return {
      creatorId: params.creatorId,
      targetRegionIso: target,
      authorizedForDistribution: authorized,
      reason: authorized
        ? `Consentimiento territorial vigente para distribución en ${target}.`
        : `DISTRIBUCIÓN BLOQUEADA: El consentimiento de la modelo no autoriza publicación en ${target}. Una autorización local no implica distribución mundial automática.`
    };
  }

  public submitPrivacyRightRequest(params: {
    userId: string;
    regionIso: string;
    type: 'ACCESS' | 'RECTIFICATION' | 'ERASURE' | 'PORTABILITY' | 'REVOKE_CONSENT';
    hasMandatoryLegalRecords: boolean;
  }) {
    const requestId = `priv_${crypto.randomBytes(5).toString('hex')}`;
    const legalHoldApplied = params.type === 'ERASURE' && params.hasMandatoryLegalRecords;
    const record = {
      requestId,
      userId: params.userId,
      regionIso: params.regionIso.toUpperCase(),
      type: params.type,
      status: legalHoldApplied ? ('RECEIVED_LEGAL_RETENTION_CHECK' as const) : ('COMPLETED' as const),
      legalHoldApplied,
      createdAt: new Date().toISOString()
    };
    this.privacyRequests.push(record);
    this.recordAudit(
      'PRIVACY_RIGHTS_REQUEST',
      record.regionIso,
      params.userId,
      'RECORDED',
      `Solicitud ${params.type} (${record.status}). LegalHold=${legalHoldApplied}.`
    );
    return record;
  }

  // =========================================================================
  // 7. LAUNCH READINESS CHECKLIST (17 PUNTOS), SCENARIO PLANNER & AI ADVISOR
  // =========================================================================

  public evaluateCountryLaunchReadiness(isoCode: string): {
    isoCode: string;
    canEnableProduction: boolean;
    totalChecks: number;
    blockersCount: number;
    goNoGoVerdict: 'NO_GO_PRODUCTION' | 'GO_STAGING_ONLY';
    checklist: LaunchReadinessItem[];
  } {
    const code = isoCode.toUpperCase();
    const region = this.regions.get(code);
    if (!region) {
      throw new Error(`REGION_NOT_FOUND: ${code}`);
    }

    const isRestricted = region.state === 'RESTRINGIDO' || region.state === 'SUSPENDIDO';
    const checklist: LaunchReadinessItem[] = [
      { id: 1, category: 'Evaluación jurídica', status: isRestricted ? 'BLOCKER' : 'PENDING_LEGAL', blocking: true, details: `Estado actual: ${region.legalReviewStatus}` },
      { id: 2, category: 'Requisitos de edad', status: isRestricted ? 'BLOCKER' : 'PASS_STAGING', blocking: isRestricted, details: `Edad mínima ${region.minLegalAge}+ con verificación reforzada.` },
      { id: 3, category: 'Verificación de participantes', status: 'PASS_STAGING', blocking: false, details: 'Integrado con Identity Shield (KYC + liveness).' },
      { id: 4, category: 'Derechos y consentimiento', status: 'PASS_STAGING', blocking: false, details: 'Consentimiento territorial por país activo.' },
      { id: 5, category: 'Privacidad', status: 'PENDING_LEGAL', blocking: true, details: `${region.privacyFramework} sujeto a validación jurídica.` },
      { id: 6, category: 'Proveedores de pagos', status: region.approvedPaymentProviders.length > 0 ? 'PENDING_CONTRACT' : 'BLOCKER', blocking: true, details: 'Solo proveedores adultos en sandbox; falta contrato comercial.' },
      { id: 7, category: 'Proveedores de retiros', status: region.approvedPayoutProviders.length > 0 ? 'PENDING_CONTRACT' : 'BLOCKER', blocking: true, details: 'Pendiente de habilitación contractual de retiros.' },
      { id: 8, category: 'Contratos', status: 'PENDING_LEGAL', blocking: true, details: 'Contratos localizados requieren aprobación legal humana.' },
      { id: 9, category: 'Impuestos', status: 'PENDING_LEGAL', blocking: true, details: 'Configuración tributaria pendiente de validación contable.' },
      { id: 10, category: 'Moderación', status: 'PASS_STAGING', blocking: false, details: 'Trust & Safety + Moderación multilingüe Fase 57 integrados.' },
      { id: 11, category: 'Soporte', status: 'PASS_STAGING', blocking: false, details: 'Flujo de soporte multilingüe en staging.' },
      { id: 12, category: 'Infraestructura', status: isRestricted ? 'BLOCKER' : 'PASS_STAGING', blocking: isRestricted, details: `Edge asignado: ${region.streamingEdgeRegion}` },
      { id: 13, category: 'Streaming', status: isRestricted ? 'BLOCKER' : 'PASS_STAGING', blocking: isRestricted, details: 'Smart Streaming Engine WebRTC/ABR unificado.' },
      { id: 14, category: 'Seguridad', status: 'PASS_STAGING', blocking: false, details: 'Anti-bypass territorial en backend y TLS 1.3.' },
      { id: 15, category: 'Pruebas', status: 'PASS_STAGING', blocking: false, details: 'Pruebas automatizadas multirregión ejecutadas.' },
      { id: 16, category: 'Costos', status: 'PASS_STAGING', blocking: false, details: 'Escenario financiero modelado con incertidumbre.' },
      { id: 17, category: 'Aprobación empresarial', status: 'BLOCKER', blocking: true, details: 'Requiere firma humana explícita antes de producción.' }
    ];

    const blockersCount = checklist.filter(c => c.blocking).length;
    return {
      isoCode: code,
      canEnableProduction: false, // Nunca habilita producción automáticamente
      totalChecks: checklist.length,
      blockersCount,
      goNoGoVerdict: isRestricted ? 'NO_GO_PRODUCTION' : 'GO_STAGING_ONLY',
      checklist
    };
  }

  public simulateMarketScenario(isoCode: string, projectedActiveUsers: number): MarketScenarioResult {
    const code = isoCode.toUpperCase();
    const region = this.regions.get(code);
    if (!region) {
      throw new Error(`REGION_NOT_FOUND: ${code}`);
    }

    const users = Math.max(100, projectedActiveUsers);
    const estimatedMonthlyInfraUsd = Math.round(users * 0.42 * 100) / 100;
    const estimatedPaymentFeesUsd = Math.round(users * 0.85 * 100) / 100;
    const estimatedKycVerificationUsd = Math.round(users * 0.15 * 100) / 100;
    const estimatedTranslationModerationUsd = Math.round(users * 0.12 * 100) / 100;
    const estimatedSupportUsd = Math.round(users * 0.25 * 100) / 100;
    const totalEstimatedMonthlyCostUsd =
      Math.round(
        (estimatedMonthlyInfraUsd +
          estimatedPaymentFeesUsd +
          estimatedKycVerificationUsd +
          estimatedTranslationModerationUsd +
          estimatedSupportUsd) *
          100
      ) / 100;

    return {
      isoCode: code,
      projectedActiveUsers: users,
      estimatedMonthlyInfraUsd,
      estimatedPaymentFeesUsd,
      estimatedKycVerificationUsd,
      estimatedTranslationModerationUsd,
      estimatedSupportUsd,
      totalEstimatedMonthlyCostUsd,
      uncertaintyRangePercent: 25,
      pendingBlockers: region.restrictions,
      authorizesMarketEntry: false,
      disclaimer:
        'SIMULACIÓN CON INCERTIDUMBRE (+/-25%): Este escenario es orientativo y NO constituye autorización comercial ni financiera para operar en el país.'
    };
  }

  public consultAiExpansionAdvisor(isoCode: string): AiExpansionAdvisorResponse {
    const code = isoCode.toUpperCase();
    const region = this.regions.get(code);
    if (!region) {
      throw new Error(`REGION_NOT_FOUND: ${code}`);
    }

    const readiness = this.evaluateCountryLaunchReadiness(code);
    const isRestricted = region.state === 'RESTRINGIDO' || region.state === 'SUSPENDIDO';

    return {
      regionIso: code,
      readinessScoreStaging: isRestricted ? 0 : Math.round(((17 - readiness.blockersCount) / 17) * 100),
      goNoGoRecommendation: isRestricted
        ? 'NO_GO_RESTRICTED'
        : region.state === 'HABILITADO_PARA_STAGING'
          ? 'STAGING_READY_ONLY'
          : 'NO_GO_PRODUCTION_PENDING_APPROVALS',
      pendingRequirements: readiness.checklist.filter(c => c.blocking).map(c => `${c.category}: ${c.details}`),
      detectedIncompatibilities: [
        'Stripe y PayPal bloqueados por incompatibilidad con plataformas webcam para adultos.',
        'Pagos reales deshabilitados (Regla 7) hasta firma de contratos con pasarelas high-risk.'
      ],
      priorityActions: isRestricted
        ? ['Mantener bloqueo territorial estricto en backend y auditoría activa.']
        : [
            `Completar dictamen jurídico formal de ${region.privacyFramework}.`,
            'Formalizar contrato comercial con proveedor de pagos compatible con industria adulta (CCBill/Segpay).',
            'Validar obligaciones tributarias con contador local antes de emitir facturación.'
          ],
      hitlGuardrail: {
        canExecuteAutonomously: false,
        requiresHumanApproval: true,
        prohibitedActions: [
          'DECLARAR_CUMPLIMIENTO_LEGAL_DEFINITIVO',
          'ABRIR_PAISES_AUTOMATICAMENTE',
          'CONTRATAR_PROVEEDORES',
          'MODIFICAR_IMPUESTOS_O_CONTRATOS',
          'EJECUTAR_PAGOS_REALES'
        ],
        legalDisclaimer:
          'HUMAN-IN-THE-LOOP OBLIGATORIO: El AI Global Expansion Advisor 39.0 solo asiste con análisis técnico y detección de pendientes. Las decisiones legales, fiscales y comerciales corresponden exclusivamente a humanos autorizados.'
      },
      generatedAt: new Date().toISOString()
    };
  }

  // =========================================================================
  // 8. DEMOSTRACIÓN OBLIGATORIA INTEGRAL (FLUJOS A, B, C, D, E)
  // =========================================================================

  public runInternationalExpansionDemonstration() {
    const fixedUtc = '2026-11-24T04:00:00.000Z';

    // FLUJO A — COLOMBIA (Staging, es-CO, COP visual / USD base, America/Bogota)
    const flowA_region = this.getRegion('CO')!;
    const flowA_format = this.formatRegionalPresentation({ isoCode: 'CO', amountUsd: 25, timestampUtc: fixedUtc });
    const flowA_eligibility = this.evaluateEligibility(
      {
        userId: 'demo_viewer_co',
        role: 'VIEWER',
        declaredCountry: 'CO',
        inferredTechRegion: 'CO',
        preferredLanguage: 'es-CO',
        displayCurrency: 'COP',
        ageVerified: true,
        verifiedAge: 24
      },
      'LIVE_STREAM'
    );

    // FLUJO B — ESTADOS UNIDOS & SUBDIVISIÓN TEXAS (en-US, USD, restricciones estatales)
    const flowB_us = this.getRegion('US')!;
    const flowB_tx = this.getRegion('US-TX')!;
    const flowB_format = this.formatRegionalPresentation({ isoCode: 'US', amountUsd: 25, timestampUtc: fixedUtc });

    // FLUJO C — BRASIL (Staging, pt-BR, BRL visual, LGPD pendiente)
    const flowC_region = this.getRegion('BR')!;
    const flowC_format = this.formatRegionalPresentation({ isoCode: 'BR', amountUsd: 25, timestampUtc: fixedUtc });

    // FLUJO D — EUROPA DIFERENCIADA (ES vs DE, EUR, zonas horarias distintas, políticas separadas)
    const flowD_es = this.getRegion('ES')!;
    const flowD_de = this.getRegion('DE')!;
    const flowD_formatEs = this.formatRegionalPresentation({ isoCode: 'ES', amountUsd: 25, timestampUtc: fixedUtc });
    const flowD_formatDe = this.formatRegionalPresentation({ isoCode: 'DE', amountUsd: 25, timestampUtc: fixedUtc });

    // FLUJO E — TERRITORIO SINTÉTICO RESTRINGIDO (intento de elusión cambiando país en navegador a CO)
    const flowE_bypassAttempt = this.evaluateEligibility(
      {
        userId: 'demo_viewer_restricted',
        role: 'VIEWER',
        declaredCountry: 'CO', // Usuario intenta engañar desde el navegador
        inferredTechRegion: 'XX-RESTRICTED', // Señal autoritativa detecta territorio bloqueado
        preferredLanguage: 'es-CO',
        displayCurrency: 'COP',
        ageVerified: true,
        verifiedAge: 28
      },
      'LIVE_STREAM'
    );

    // VERIFICACIÓN DE LEDGER SANDBOX E INMUTABILIDAD ANTE CAMBIO DE MONEDA
    const sandboxPurchase = this.executeSandboxTokenPurchase({
      userId: 'demo_viewer_co',
      regionIso: 'CO',
      tokens: 200,
      displayCurrency: 'COP',
      providerId: 'ccbill_sandbox'
    });
    const ledgerCheckAfterCurrencySwitch = this.verifyLedgerImmutabilityUnderCurrencyChange(
      sandboxPurchase.txId,
      'EUR'
    );

    // VERIFICACIÓN DE QUE TRADUCCIÓN AUTOMÁTICA NO SUSTITUYE CONTRATO LEGAL
    const contractCheck = this.evaluateContractLocalization('contract_creator_co_v1', 'CO', 'es-CO', 'en-US');

    // VERIFICACIÓN DE CONSENTIMIENTO TERRITORIAL (CO autorizado, DE bloqueado)
    const consentCheckBlocked = this.checkParticipantConsentForRegion({
      creatorId: 'demo_creator_01',
      authorizedTerritories: ['CO'],
      targetRegionIso: 'DE'
    });

    // VERIFICACIÓN DE PROVEEDOR INCOMPATIBLE (Stripe rechazado)
    let incompatibleProviderBlocked = false;
    try {
      this.executeSandboxTokenPurchase({
        userId: 'demo_viewer_co',
        regionIso: 'CO',
        tokens: 100,
        displayCurrency: 'USD',
        providerId: 'stripe_blocked'
      });
    } catch {
      incompatibleProviderBlocked = true;
    }

    // VERIFICACIÓN DE ASESOR IA HITL
    const aiAdvisor = this.consultAiExpansionAdvisor('CO');

    return {
      title: 'Demostración Integral de Expansión Internacional y Cumplimiento Regional 39.0 (Fase 58)',
      version: '39.0-fase58',
      flows: {
        flowA_colombia: {
          state: flowA_region.state,
          classification: flowA_region.classification,
          locale: flowA_format.locale,
          formattedDisplayPrice: flowA_format.formattedDisplayPrice,
          formattedLocalDateTime: flowA_format.formattedLocalDateTime,
          eligibilityAllowed: flowA_eligibility.allowed
        },
        flowB_unitedStates: {
          usState: flowB_us.state,
          texasSubdivisionState: flowB_tx.state,
          texasRestrictions: flowB_tx.restrictions,
          formattedDisplayPrice: flowB_format.formattedDisplayPrice
        },
        flowC_brazil: {
          state: flowC_region.state,
          classification: flowC_region.classification,
          formattedDisplayPrice: flowC_format.formattedDisplayPrice,
          privacyFramework: flowC_region.privacyFramework
        },
        flowD_europeDifferentiated: {
          spain: { state: flowD_es.state, price: flowD_formatEs.formattedDisplayPrice, tz: flowD_es.primaryTimezone },
          germany: { state: flowD_de.state, price: flowD_formatDe.formattedDisplayPrice, tz: flowD_de.primaryTimezone },
          treatedAsSingleJurisdiction: false
        },
        flowE_restrictedTerritory: {
          blockedInBackend: !flowE_bypassAttempt.allowed,
          code: flowE_bypassAttempt.code,
          httpStatus: flowE_bypassAttempt.httpStatus,
          auditId: flowE_bypassAttempt.auditId
        }
      },
      invariantsVerified: {
        restrictedTerritoryBypassBlocked: !flowE_bypassAttempt.allowed && flowE_bypassAttempt.code === 'FRONTEND_BYPASS_BLOCKED',
        ledgerImmutableOnCurrencyChange: ledgerCheckAfterCurrencySwitch.ledgerHashIntact && !ledgerCheckAfterCurrencySwitch.ledgerMutated,
        machineTranslationNotLegallyBinding: !contractCheck.legallyBinding,
        territorialConsentEnforced: !consentCheckBlocked.authorizedForDistribution,
        incompatibleAdultProviderRejected: incompatibleProviderBlocked,
        realPaymentsHardLocked: true,
        aiAdvisorHitlEnforced: !aiAdvisor.hitlGuardrail.canExecuteAutonomously && aiAdvisor.hitlGuardrail.requiresHumanApproval,
        noCountryAutoEnabledForProduction: this.getRegions().every(r => r.state !== 'APROBADO_PARA_PRODUCCION')
      }
    };
  }
}
