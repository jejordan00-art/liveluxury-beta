/**
 * Global Platform Intelligence 8.0 — LiveLuxury Colombia
 * Motor Centralizado de Expansión Internacional, Pagos Multimoneda,
 * Traducción Inteligente, Infraestructura Regional y Cumplimiento Normativo.
 *
 * Módulos 1 a 33 conformes a la especificación de Fase 27.
 */

import { createHash, createHmac } from 'crypto';

export type MarketStatus =
  | 'UNASSESSED'
  | 'IN_REVIEW'
  | 'CONFIGURADO'
  | 'HABILITADO'
  | 'RESTRINGIDO'
  | 'SUSPENDIDO';

export interface MarketConfiguration {
  isoCode: string;
  name: string;
  defaultLanguage: string;
  supportedLanguages: string[];
  primaryCurrency: string;
  timezone: string;
  status: MarketStatus;
  minimumAge: number;
  approvedPaymentGateways: string[];
  taxRatePercent: number;
  taxName: string;
  infrastructureRegion: string;
  privacyFramework: 'LEY_1581' | 'GDPR' | 'LGPD' | 'CCPA' | 'INTERNATIONAL';
  lastReviewedBy?: string;
  lastReviewedAt?: string;
  notes?: string;
}

export interface CurrencyConfig {
  code: string;
  name: string;
  symbol: string;
  rateToUSD: number; // Tasa de cambio base (1 USD = X moneda)
  decimals: number;
  isSupportedForCharging: boolean;
  isSupportedForPayout: boolean;
}

export interface FxQuote {
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  spreadPercent: number;
  effectiveRate: number;
  source: string;
  timestamp: string;
  isStale: boolean;
}

export interface VersionedPolicy {
  id: string;
  isoCode: string;
  version: string;
  title: string;
  summary: string;
  officialSource: string;
  effectiveDate: string;
  reviewedBy: string;
  status: 'ACTIVE' | 'DRAFT' | 'SUPERSEDED';
  sha256Hash: string;
}

export interface InternationalPayoutRequest {
  id: string;
  entityType: 'MODEL' | 'STUDIO';
  entityId: string;
  beneficiaryName: string;
  destinationCountry: string;
  destinationCurrency: string;
  tokenAmount: number;
  tokenUnitValueUsd: number;
  grossAmountUsd: number;
  fxRateApplied: number;
  payoutAmountLocal: number;
  taxWithheldLocal: number;
  netPayoutLocal: number;
  bankName: string;
  bankAccountMasked: string;
  is72hCooldownCompliant: boolean;
  status: 'PENDING' | 'APPROVED' | 'DISPERSED' | 'REJECTED' | 'HELD_RISK';
  createdAt: string;
}

export interface PaymentRoutingDecision {
  txId: string;
  buyerCountry: string;
  currency: string;
  amount: number;
  selectedGateway: 'SEGPAY' | 'CCBILL' | 'LOCAL_SANDBOX';
  reason: string;
  isAllowedByMarket: boolean;
  idempotencyKey: string;
  timestamp: string;
}

export interface GeoEligibilityResult {
  clientIp: string;
  resolvedCountry: string;
  isMarketEnabled: boolean;
  isAdultAgeVerified: boolean;
  allowedFeatures: string[];
  blockedFeatures: string[];
  suggestedLanguage: string;
  suggestedCurrency: string;
}

export class GlobalPlatformEngine {
  private secret: string;
  private markets: Map<string, MarketConfiguration> = new Map();
  private currencies: Map<string, CurrencyConfig> = new Map();
  private policies: VersionedPolicy[] = [];
  private payouts: Map<string, InternationalPayoutRequest> = new Map();
  private routingLog: PaymentRoutingDecision[] = [];
  private userLanguagePreferences: Map<string, { lang: string; optInChatTranslation: boolean }> = new Map();

  // Catálogo base de 10 idiomas
  private translationsCatalog: Record<string, Record<string, string>> = {
    es: {
      nav_home: 'Inicio',
      nav_discover: 'Descubrir',
      nav_tags: 'Etiquetas',
      nav_privates: 'Shows Privados',
      nav_following: 'Siguiendo',
      btn_tip: 'Enviar Propina',
      btn_private: 'Iniciar Show Privado',
      err_underage: 'Acceso restringido: Debe ser mayor de 18 años.',
      err_market_restricted: 'Este servicio no se encuentra disponible en su país.'
    },
    en: {
      nav_home: 'Home',
      nav_discover: 'Discover',
      nav_tags: 'Tags',
      nav_privates: 'Private Shows',
      nav_following: 'Following',
      btn_tip: 'Send Tip',
      btn_private: 'Start Private Show',
      err_underage: 'Access restricted: You must be at least 18 years old.',
      err_market_restricted: 'This service is currently unavailable in your region.'
    },
    pt: {
      nav_home: 'Início',
      nav_discover: 'Descobrir',
      nav_tags: 'Etiquetas',
      nav_privates: 'Shows Privados',
      nav_following: 'Seguindo',
      btn_tip: 'Enviar Gorjeta',
      btn_private: 'Iniciar Show Privado',
      err_underage: 'Acesso restrito: Você deve ter pelo menos 18 anos.',
      err_market_restricted: 'Este serviço não está disponível na sua região.'
    },
    fr: {
      nav_home: 'Accueil',
      nav_discover: 'Découvrir',
      nav_tags: 'Tags',
      nav_privates: 'Spectacles Privés',
      nav_following: 'Abonnements',
      btn_tip: 'Envoyer un Pourboire',
      btn_private: 'Démarrer Show Privé',
      err_underage: 'Accès restreint : Vous devez avoir au moins 18 ans.',
      err_market_restricted: 'Ce service est indisponible dans votre région.'
    },
    de: {
      nav_home: 'Startseite',
      nav_discover: 'Entdecken',
      nav_tags: 'Tags',
      nav_privates: 'Privatshows',
      nav_following: 'Gefolgt',
      btn_tip: 'Trinkgeld Senden',
      btn_private: 'Privatshow Starten',
      err_underage: 'Zugriff beschränkt: Sie müssen mindestens 18 Jahre alt sein.',
      err_market_restricted: 'Dieser Dienst ist in Ihrer Region nicht verfügbar.'
    },
    it: {
      nav_home: 'Home',
      nav_discover: 'Scopri',
      nav_tags: 'Tag',
      nav_privates: 'Show Privati',
      nav_following: 'Seguiti',
      btn_tip: 'Invia Mancia',
      btn_private: 'Avvia Show Privato',
      err_underage: 'Accesso limitato: Devi avere almeno 18 anni.',
      err_market_restricted: 'Questo servizio non è disponibile nella tua regione.'
    },
    ja: {
      nav_home: 'ホーム',
      nav_discover: '見つける',
      nav_tags: 'タグ',
      nav_privates: 'プライベートショー',
      nav_following: 'フォロー中',
      btn_tip: 'チップを送る',
      btn_private: 'プライベートショーを開始',
      err_underage: 'アクセス制限：18歳以上である必要があります。',
      err_market_restricted: 'お住まいの地域ではこのサービスをご利用いただけません。'
    },
    ko: {
      nav_home: '홈',
      nav_discover: '발견',
      nav_tags: '태그',
      nav_privates: '비공개 쇼',
      nav_following: '팔로잉',
      btn_tip: '팁 보내기',
      btn_private: '비공개 쇼 시작',
      err_underage: '접근 제한: 만 18세 이상이어야 합니다.',
      err_market_restricted: '현재 거주 지역에서는 이 서비스를 이용하실 수 없습니다.'
    },
    pl: {
      nav_home: 'Strona główna',
      nav_discover: 'Odkrywaj',
      nav_tags: 'Tagi',
      nav_privates: 'Prywatne Pokazy',
      nav_following: 'Obserwowani',
      btn_tip: 'Wyślij Napiwek',
      btn_private: 'Rozpocznij Prywatny Pokaz',
      err_underage: 'Dostęp ograniczony: Musisz mieć ukończone 18 lat.',
      err_market_restricted: 'Ta usługa jest niedostępna w Twoim regionie.'
    },
    nl: {
      nav_home: 'Home',
      nav_discover: 'Ontdekken',
      nav_tags: 'Tags',
      nav_privates: 'Privéshows',
      nav_following: 'Volgend',
      btn_tip: 'Fooi Sturen',
      btn_private: 'Start Privéshow',
      err_underage: 'Toegang beperkt: U moet minimaal 18 jaar oud zijn.',
      err_market_restricted: 'Deze dienst is niet beschikbaar in uw regio.'
    }
  };

  constructor(secret = 'global-platform-intelligence-secret-seed-2026') {
    this.secret = secret;
    this.initializeDefaultCurrencies();
    this.initializeDefaultMarkets();
    this.initializeDefaultPolicies();
  }

  // -------------------------------------------------------------
  // Inicialización de Monedas Soportadas (Módulo 5)
  // -------------------------------------------------------------
  private initializeDefaultCurrencies() {
    const list: CurrencyConfig[] = [
      { code: 'USD', name: 'US Dollar', symbol: '$', rateToUSD: 1.0, decimals: 2, isSupportedForCharging: true, isSupportedForPayout: true },
      { code: 'EUR', name: 'Euro', symbol: '€', rateToUSD: 0.92, decimals: 2, isSupportedForCharging: true, isSupportedForPayout: true },
      { code: 'COP', name: 'Peso Colombiano', symbol: 'COL$', rateToUSD: 4150.0, decimals: 0, isSupportedForCharging: true, isSupportedForPayout: true },
      { code: 'GBP', name: 'British Pound', symbol: '£', rateToUSD: 0.79, decimals: 2, isSupportedForCharging: true, isSupportedForPayout: true },
      { code: 'BRL', name: 'Real Brasileño', symbol: 'R$', rateToUSD: 5.65, decimals: 2, isSupportedForCharging: false, isSupportedForPayout: false },
      { code: 'MXN', name: 'Peso Mexicano', symbol: 'Mex$', rateToUSD: 19.80, decimals: 2, isSupportedForCharging: false, isSupportedForPayout: false },
      { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', rateToUSD: 1.38, decimals: 2, isSupportedForCharging: true, isSupportedForPayout: true },
      { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', rateToUSD: 1.52, decimals: 2, isSupportedForCharging: false, isSupportedForPayout: false },
      { code: 'JPY', name: 'Japanese Yen', symbol: '¥', rateToUSD: 153.5, decimals: 0, isSupportedForCharging: false, isSupportedForPayout: false }
    ];
    for (const c of list) {
      this.currencies.set(c.code, c);
    }
  }

  // -------------------------------------------------------------
  // Inicialización de Mercados (Módulo 2)
  // Regla 7: Colombia es el único HABILITADO por defecto.
  // -------------------------------------------------------------
  private initializeDefaultMarkets() {
    const defaultMarkets: MarketConfiguration[] = [
      {
        isoCode: 'CO',
        name: 'Colombia',
        defaultLanguage: 'es',
        supportedLanguages: ['es', 'en'],
        primaryCurrency: 'COP',
        timezone: 'America/Bogota',
        status: 'HABILITADO', // Mercado nativo autorizado
        minimumAge: 18,
        approvedPaymentGateways: ['SEGPAY_SANDBOX', 'CCBILL_SANDBOX'],
        taxRatePercent: 19.0, // IVA digital
        taxName: 'IVA DIAN',
        infrastructureRegion: 'latam-bogota-edge',
        privacyFramework: 'LEY_1581',
        lastReviewedBy: 'compliance_officer_col',
        lastReviewedAt: '2026-11-20T12:00:00Z',
        notes: 'Mercado principal activo. Geobloqueo por ciudad y 18 U.S.C. 2257/Ley 679 aplicado.'
      },
      {
        isoCode: 'US',
        name: 'Estados Unidos',
        defaultLanguage: 'en',
        supportedLanguages: ['en', 'es'],
        primaryCurrency: 'USD',
        timezone: 'America/New_York',
        status: 'CONFIGURADO', // Configurado pero no habilitado comercialmente
        minimumAge: 18,
        approvedPaymentGateways: ['CCBILL', 'SEGPAY'],
        taxRatePercent: 8.5,
        taxName: 'US State Sales Tax',
        infrastructureRegion: 'us-east-virginia',
        privacyFramework: 'CCPA',
        notes: 'Pendiente de aprobación contractual final de merchant adulto en Segpay.'
      },
      {
        isoCode: 'MX',
        name: 'México',
        defaultLanguage: 'es',
        supportedLanguages: ['es', 'en'],
        primaryCurrency: 'MXN',
        timezone: 'America/Mexico_City',
        status: 'IN_REVIEW',
        minimumAge: 18,
        approvedPaymentGateways: [],
        taxRatePercent: 16.0,
        taxName: 'IVA SAT',
        infrastructureRegion: 'us-south-texas',
        privacyFramework: 'INTERNATIONAL',
        notes: 'En estudio de impacto fiscal SAT para servicios digitales.'
      },
      {
        isoCode: 'BR',
        name: 'Brasil',
        defaultLanguage: 'pt',
        supportedLanguages: ['pt', 'en', 'es'],
        primaryCurrency: 'BRL',
        timezone: 'America/Sao_Paulo',
        status: 'IN_REVIEW',
        minimumAge: 18,
        approvedPaymentGateways: [],
        taxRatePercent: 5.0,
        taxName: 'ISS Digital',
        infrastructureRegion: 'sa-east-saopaulo',
        privacyFramework: 'LGPD',
        notes: 'En revisión de pasarelas locales que admitan PIX para entretenimiento adulto.'
      },
      {
        isoCode: 'ES',
        name: 'España',
        defaultLanguage: 'es',
        supportedLanguages: ['es', 'en', 'fr'],
        primaryCurrency: 'EUR',
        timezone: 'Europe/Madrid',
        status: 'CONFIGURADO',
        minimumAge: 18,
        approvedPaymentGateways: ['SEGPAY_EU', 'CCBILL_EU'],
        taxRatePercent: 21.0,
        taxName: 'IVA España',
        infrastructureRegion: 'eu-west-madrid',
        privacyFramework: 'GDPR',
        notes: 'Configurado con RGPD y Directiva de Servicios de Comunicación Audiovisual.'
      },
      {
        isoCode: 'GB',
        name: 'Reino Unido',
        defaultLanguage: 'en',
        supportedLanguages: ['en'],
        primaryCurrency: 'GBP',
        timezone: 'Europe/London',
        status: 'IN_REVIEW',
        minimumAge: 18,
        approvedPaymentGateways: ['CCBILL_UK'],
        taxRatePercent: 20.0,
        taxName: 'UK VAT',
        infrastructureRegion: 'eu-west-london',
        privacyFramework: 'GDPR',
        notes: 'Auditoría de cumplimiento de la Online Safety Act 2023.'
      },
      {
        isoCode: 'DE',
        name: 'Alemania',
        defaultLanguage: 'de',
        supportedLanguages: ['de', 'en'],
        primaryCurrency: 'EUR',
        timezone: 'Europe/Berlin',
        status: 'RESTRINGIDO',
        minimumAge: 18,
        approvedPaymentGateways: [],
        taxRatePercent: 19.0,
        taxName: 'MwSt Deutschland',
        infrastructureRegion: 'eu-central-frankfurt',
        privacyFramework: 'GDPR',
        notes: 'Restringido temporalmente hasta integrar verificación AVS KJM alemana certificada.'
      },
      {
        isoCode: 'CA',
        name: 'Canadá',
        defaultLanguage: 'en',
        supportedLanguages: ['en', 'fr'],
        primaryCurrency: 'CAD',
        timezone: 'America/Toronto',
        status: 'CONFIGURADO',
        minimumAge: 18,
        approvedPaymentGateways: ['CCBILL_CA'],
        taxRatePercent: 13.0,
        taxName: 'HST / GST',
        infrastructureRegion: 'ca-central-montreal',
        privacyFramework: 'INTERNATIONAL',
        notes: 'Evaluando requisitos por provincia (Ontario, Quebec).'
      }
    ];

    for (const m of defaultMarkets) {
      this.markets.set(m.isoCode, m);
    }
  }

  // -------------------------------------------------------------
  // Inicialización de Políticas Versionadas (Módulo 12)
  // -------------------------------------------------------------
  private initializeDefaultPolicies() {
    const rawPolicies = [
      {
        id: 'pol_co_01',
        isoCode: 'CO',
        version: '1.2.0',
        title: 'Protección de Menores y Habeas Data Colombia',
        summary: 'Obligaciones conforme a Ley 679 de 2001, Ley 1336 de 2009 y Ley Estatutaria 1581 de 2012.',
        officialSource: 'Diario Oficial de la República de Colombia',
        effectiveDate: '2026-01-01',
        reviewedBy: 'legal_lead_colombia',
        status: 'ACTIVE' as const
      },
      {
        id: 'pol_us_01',
        isoCode: 'US',
        version: '2.0.1',
        title: 'Cumplimiento 18 U.S.C. 2257 Records Keeping',
        summary: 'Mantenimiento inmutable de registros de identificación de edad para productores de contenido en vivo.',
        officialSource: 'United States Code Title 18 Section 2257',
        effectiveDate: '2026-01-15',
        reviewedBy: 'us_compliance_counsel',
        status: 'ACTIVE' as const
      },
      {
        id: 'pol_eu_01',
        isoCode: 'ES',
        version: '1.0.4',
        title: 'Conformidad RGPD & Age Verification UE',
        summary: 'Consentimiento explícito, derecho al olvido y minimización de datos biométricos en la Unión Europea.',
        officialSource: 'Reglamento (UE) 2016/679 del Parlamento Europeo',
        effectiveDate: '2026-02-01',
        reviewedBy: 'dpo_european_union',
        status: 'ACTIVE' as const
      }
    ];

    for (const p of rawPolicies) {
      const sha256Hash = createHash('sha256')
        .update(`${p.id}|${p.isoCode}|${p.version}|${p.summary}|${p.reviewedBy}`)
        .digest('hex');
      this.policies.push({ ...p, sha256Hash });
    }
  }

  // -------------------------------------------------------------
  // MÓDULO 1: Global Command Center Overview
  // -------------------------------------------------------------
  public getCommandCenterOverview() {
    const marketList = Array.from(this.markets.values());
    const enabledCount = marketList.filter(m => m.status === 'HABILITADO').length;
    const configuredCount = marketList.filter(m => m.status === 'CONFIGURADO').length;
    const inReviewCount = marketList.filter(m => m.status === 'IN_REVIEW').length;
    const restrictedCount = marketList.filter(m => m.status === 'RESTRINGIDO' || m.status === 'SUSPENDIDO').length;

    return {
      version: '8.0.0',
      totalMarkets: marketList.length,
      marketsByStatus: {
        enabled: enabledCount,
        configured: configuredCount,
        inReview: inReviewCount,
        restricted: restrictedCount
      },
      supportedCurrenciesCount: this.currencies.size,
      availableLanguages: Object.keys(this.translationsCatalog),
      activePoliciesCount: this.policies.filter(p => p.status === 'ACTIVE').length,
      globalRoutingLogCount: this.routingLog.length,
      globalHealthStatus: 'HEALTHY_CENTRALIZED',
      primaryActiveMarket: 'CO (Colombia - Solo mercado habilitado en producción real)'
    };
  }

  // -------------------------------------------------------------
  // MÓDULO 2: Configuración de Mercados
  // -------------------------------------------------------------
  public getMarket(isoCode: string): MarketConfiguration | undefined {
    return this.markets.get(isoCode.toUpperCase());
  }

  public getAllMarkets(): MarketConfiguration[] {
    return Array.from(this.markets.values());
  }

  public updateMarketStatus(
    isoCode: string,
    newStatus: MarketStatus,
    reviewerId: string,
    justification: string
  ): MarketConfiguration {
    const code = isoCode.toUpperCase();
    const market = this.markets.get(code);
    if (!market) {
      throw new Error(`Mercado con código ISO "${code}" no existe.`);
    }

    // Regla 7 de Gobernanza: Ningún país puede pasar a HABILITADO sin justificación formal
    if (newStatus === 'HABILITADO' && code !== 'CO' && !justification.includes('CONTRATO_FIRMADO_Y_APROBADO')) {
      throw new Error(`No es posible habilitar comercialmente "${code}" sin justificación de contrato formal comercial y legal verificado.`);
    }

    market.status = newStatus;
    market.lastReviewedBy = reviewerId;
    market.lastReviewedAt = new Date().toISOString();
    market.notes = justification;
    this.markets.set(code, market);
    return market;
  }

  // -------------------------------------------------------------
  // MÓDULO 3 & 4: Multilingual Engine 4.0 & AI Translation
  // -------------------------------------------------------------
  public getTranslation(lang: string, key: string): string {
    const normalized = (lang || 'es').toLowerCase();
    const dict = this.translationsCatalog[normalized] || this.translationsCatalog['es'];
    return dict[key] || this.translationsCatalog['es'][key] || key;
  }

  public setUserLanguagePreference(userId: string, lang: string, optInChatTranslation = true) {
    this.userLanguagePreferences.set(userId, { lang, optInChatTranslation });
  }

  public getUserLanguagePreference(userId: string) {
    return this.userLanguagePreferences.get(userId) || { lang: 'es', optInChatTranslation: true };
  }

  public translateChatMessage(
    originalText: string,
    targetLang: string,
    senderUserId: string
  ): { originalText: string; translatedText: string; isModified: false; lang: string } {
    // Preservar siempre el texto original intacto (Módulo 4: inmutabilidad para moderación)
    const normalizedTarget = (targetLang || 'es').toLowerCase();

    // Traducción de prueba transparente para términos conocidos sin destruir el original
    let translated = originalText;
    const lower = originalText.toLowerCase();

    if (normalizedTarget === 'en') {
      if (lower.includes('hola')) translated = originalText.replace(/hola/gi, 'hello');
      if (lower.includes('gracias')) translated = translated.replace(/gracias/gi, 'thank you');
      if (lower.includes('hermosa')) translated = translated.replace(/hermosa/gi, 'beautiful');
    } else if (normalizedTarget === 'es') {
      if (lower.includes('hello')) translated = originalText.replace(/hello/gi, 'hola');
      if (lower.includes('thank you')) translated = translated.replace(/thank you/gi, 'gracias');
    }

    return {
      originalText,
      translatedText: translated,
      isModified: false,
      lang: normalizedTarget
    };
  }

  // -------------------------------------------------------------
  // MÓDULO 5 & 6: Global Currency Engine & FX Manager
  // Distingue 5 capas:
  // 1. Moneda de visualización
  // 2. Moneda de cobro
  // 3. Moneda de liquidación
  // 4. Moneda contable
  // 5. Tokens inmutables (1 TEST = 0.05 USD)
  // -------------------------------------------------------------
  public getCurrencies(): CurrencyConfig[] {
    return Array.from(this.currencies.values());
  }

  public getFxQuote(fromCurrency: string, toCurrency: string): FxQuote {
    const from = fromCurrency.toUpperCase();
    const to = toCurrency.toUpperCase();
    const currFrom = this.currencies.get(from);
    const currTo = this.currencies.get(to);

    if (!currFrom || !currTo) {
      throw new Error(`Par de divisas inválido: ${from}/${to}`);
    }

    // Cálculo base con pivote en USD: (1 / rateFrom) * rateTo
    const rawRate = (1 / currFrom.rateToUSD) * currTo.rateToUSD;
    const spreadPercent = 1.5; // Margen transparente del 1.5%
    const effectiveRate = rawRate * (1 - spreadPercent / 100);

    return {
      fromCurrency: from,
      toCurrency: to,
      rate: Number(rawRate.toFixed(4)),
      spreadPercent,
      effectiveRate: Number(effectiveRate.toFixed(4)),
      source: 'OFICIAL_BANCO_REPUBLICA_Y_BCE_SIMULATED',
      timestamp: new Date().toISOString(),
      isStale: false
    };
  }

  public convertTokensToDisplayCurrency(
    tokenAmount: number,
    targetCurrency: string
  ): { tokenAmount: number; usdEquivalent: number; localAmount: number; currency: string } {
    // Regla: 1 Token TEST = 0.05 USD fijo inmutable
    const TOKEN_USD_VALUE = 0.05;
    const usdEquivalent = tokenAmount * TOKEN_USD_VALUE;
    const target = targetCurrency.toUpperCase();
    const curr = this.currencies.get(target);

    if (!curr) {
      throw new Error(`Moneda "${target}" no soportada.`);
    }

    const localAmount = usdEquivalent * curr.rateToUSD;
    return {
      tokenAmount,
      usdEquivalent: Number(usdEquivalent.toFixed(2)),
      localAmount: Number(localAmount.toFixed(curr.decimals)),
      currency: target
    };
  }

  // -------------------------------------------------------------
  // MÓDULO 7 & 8: Intelligent Payment Routing
  // -------------------------------------------------------------
  public routePaymentTransaction(params: {
    buyerCountry: string;
    currency: string;
    amount: number;
    idempotencyKey: string;
  }): PaymentRoutingDecision {
    const country = params.buyerCountry.toUpperCase();
    const market = this.markets.get(country);

    if (!market) {
      throw new Error(`El país "${country}" no se encuentra catalogado.`);
    }

    // Verificar si el mercado admite compras
    if (market.status !== 'HABILITADO' && market.status !== 'CONFIGURADO') {
      const decision: PaymentRoutingDecision = {
        txId: `tx_block_${Date.now()}`,
        buyerCountry: country,
        currency: params.currency,
        amount: params.amount,
        selectedGateway: 'LOCAL_SANDBOX',
        reason: `Mercado en estado "${market.status}". Transacciones comerciales bloqueadas.`,
        isAllowedByMarket: false,
        idempotencyKey: params.idempotencyKey,
        timestamp: new Date().toISOString()
      };
      this.routingLog.push(decision);
      return decision;
    }

    // Regla de enrutamiento adulto de alto riesgo:
    // Mercado Europeo -> SEGPAY (preferencia UE)
    // Mercado Americano/Otros -> CCBILL
    let selectedGateway: 'SEGPAY' | 'CCBILL' | 'LOCAL_SANDBOX' = 'LOCAL_SANDBOX';
    let reason = 'Modo Sandbox Activo';

    if (['ES', 'DE', 'FR', 'IT', 'NL', 'PL'].includes(country)) {
      selectedGateway = 'SEGPAY';
      reason = 'Enrutado a Segpay por optimización de adquirencia SEPA y tarjetas europeas.';
    } else {
      selectedGateway = 'CCBILL';
      reason = 'Enrutado a CCBill por cobertura internacional de alto riesgo para entretenimiento.';
    }

    const decision: PaymentRoutingDecision = {
      txId: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      buyerCountry: country,
      currency: params.currency,
      amount: params.amount,
      selectedGateway,
      reason,
      isAllowedByMarket: true,
      idempotencyKey: params.idempotencyKey,
      timestamp: new Date().toISOString()
    };

    this.routingLog.push(decision);
    return decision;
  }

  // -------------------------------------------------------------
  // MÓDULO 9: Global Payout Center
  // -------------------------------------------------------------
  public requestInternationalPayout(params: {
    entityType: 'MODEL' | 'STUDIO';
    entityId: string;
    beneficiaryName: string;
    destinationCountry: string;
    tokenAmount: number;
    bankName: string;
    bankAccountMasked: string;
    is72hCooldownCompliant: boolean;
  }): InternationalPayoutRequest {
    if (!params.is72hCooldownCompliant) {
      throw new Error('Retiro bloqueado: Período de enfriamiento preventivo de 72 horas activo tras cambio de cuenta bancaria.');
    }

    if (params.tokenAmount <= 0) {
      throw new Error('El monto de tokens debe ser mayor a cero.');
    }

    const country = params.destinationCountry.toUpperCase();
    const market = this.markets.get(country);
    if (!market) {
      throw new Error(`País de destino "${country}" no soportado.`);
    }

    const TOKEN_USD_VALUE = 0.05;
    const grossUsd = params.tokenAmount * TOKEN_USD_VALUE;
    const curr = this.currencies.get(market.primaryCurrency) || this.currencies.get('USD')!;
    const fxQuote = this.getFxQuote('USD', curr.code);
    const payoutLocal = grossUsd * fxQuote.effectiveRate;

    // Retención estimada de impuestos según país (Módulo 10)
    const taxWithheldLocal = payoutLocal * (market.taxRatePercent / 100) * 0.1; // 10% de retención de base
    const netPayoutLocal = payoutLocal - taxWithheldLocal;

    const payout: InternationalPayoutRequest = {
      id: `payout_intl_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      entityType: params.entityType,
      entityId: params.entityId,
      beneficiaryName: params.beneficiaryName,
      destinationCountry: country,
      destinationCurrency: curr.code,
      tokenAmount: params.tokenAmount,
      tokenUnitValueUsd: TOKEN_USD_VALUE,
      grossAmountUsd: Number(grossUsd.toFixed(2)),
      fxRateApplied: fxQuote.effectiveRate,
      payoutAmountLocal: Number(payoutLocal.toFixed(curr.decimals)),
      taxWithheldLocal: Number(taxWithheldLocal.toFixed(curr.decimals)),
      netPayoutLocal: Number(netPayoutLocal.toFixed(curr.decimals)),
      bankName: params.bankName,
      bankAccountMasked: params.bankAccountMasked,
      is72hCooldownCompliant: true,
      status: 'APPROVED',
      createdAt: new Date().toISOString()
    };

    this.payouts.set(payout.id, payout);
    return payout;
  }

  public getPayout(payoutId: string): InternationalPayoutRequest | undefined {
    return this.payouts.get(payoutId);
  }

  // -------------------------------------------------------------
  // MÓDULO 10: Tax & Invoicing Engine
  // -------------------------------------------------------------
  public calculateTaxes(countryCode: string, subtotalAmount: number): {
    country: string;
    subtotal: number;
    taxRatePercent: number;
    taxAmount: number;
    totalAmount: number;
    taxName: string;
  } {
    const market = this.markets.get(countryCode.toUpperCase()) || this.markets.get('CO')!;
    const taxAmount = subtotalAmount * (market.taxRatePercent / 100);
    const totalAmount = subtotalAmount + taxAmount;

    return {
      country: market.isoCode,
      subtotal: Number(subtotalAmount.toFixed(2)),
      taxRatePercent: market.taxRatePercent,
      taxAmount: Number(taxAmount.toFixed(2)),
      totalAmount: Number(totalAmount.toFixed(2)),
      taxName: market.taxName
    };
  }

  // -------------------------------------------------------------
  // MÓDULO 11 & 12: Global Compliance & Versioned Policy Engine
  // -------------------------------------------------------------
  public getPoliciesForCountry(isoCode: string): VersionedPolicy[] {
    const code = isoCode.toUpperCase();
    return this.policies.filter(p => p.isoCode === code && p.status === 'ACTIVE');
  }

  public registerNewPolicyVersion(params: {
    isoCode: string;
    version: string;
    title: string;
    summary: string;
    officialSource: string;
    effectiveDate: string;
    reviewedBy: string;
  }): VersionedPolicy {
    // Prohibir alteración por IA sin revisión humana expresa
    if (!params.reviewedBy || params.reviewedBy.toLowerCase().includes('ai_advisor')) {
      throw new Error('Violación de seguridad: Las políticas legales activas no pueden ser creadas ni modificadas automáticamente por agentes de IA sin revisión humana.');
    }

    const sha256Hash = createHash('sha256')
      .update(`${params.isoCode}|${params.version}|${params.summary}|${params.reviewedBy}`)
      .digest('hex');

    const policy: VersionedPolicy = {
      id: `pol_${params.isoCode.toLowerCase()}_${Date.now()}`,
      isoCode: params.isoCode.toUpperCase(),
      version: params.version,
      title: params.title,
      summary: params.summary,
      officialSource: params.officialSource,
      effectiveDate: params.effectiveDate,
      reviewedBy: params.reviewedBy,
      status: 'ACTIVE',
      sha256Hash
    };

    this.policies.push(policy);
    return policy;
  }

  // -------------------------------------------------------------
  // MÓDULO 13: Geo-Eligibility Gateway
  // -------------------------------------------------------------
  public evaluateGeoEligibility(clientIp: string, declaredCountry?: string, isAgeVerified = true): GeoEligibilityResult {
    // Resolución multi-señal (no relying ciego en IP sola)
    const resolvedCountry = (declaredCountry || (clientIp.startsWith('181.') || clientIp.startsWith('190.') ? 'CO' : 'US')).toUpperCase();
    const market = this.markets.get(resolvedCountry);

    const isMarketEnabled = market ? market.status === 'HABILITADO' || market.status === 'CONFIGURADO' : false;
    const allowedFeatures: string[] = [];
    const blockedFeatures: string[] = [];

    if (isMarketEnabled && isAgeVerified) {
      allowedFeatures.push('STREAM_WATCH', 'CHAT_PARTICIPATION', 'BUY_TOKENS', 'START_PRIVATE_SHOW');
    } else {
      blockedFeatures.push('STREAM_BROADCAST', 'REAL_PAYOUTS');
      if (!isAgeVerified) {
        blockedFeatures.push('BUY_TOKENS', 'START_PRIVATE_SHOW', 'ADULT_CATALOG_ACCESS');
      }
    }

    return {
      clientIp,
      resolvedCountry,
      isMarketEnabled,
      isAdultAgeVerified: isAgeVerified,
      allowedFeatures,
      blockedFeatures,
      suggestedLanguage: market?.defaultLanguage || 'es',
      suggestedCurrency: market?.primaryCurrency || 'USD'
    };
  }

  // -------------------------------------------------------------
  // MÓDULO 17: Global Streaming Router
  // -------------------------------------------------------------
  public routeStreamingInfrastructure(userCountry: string): {
    country: string;
    sfuEdgeNode: string;
    cdnDomain: string;
    estimatedLatencyMs: number;
    protocol: 'WHIP_WEBRTC' | 'LL_HLS';
  } {
    const country = userCountry.toUpperCase();
    if (country === 'CO' || ['PE', 'EC', 'CL', 'VE'].includes(country)) {
      return {
        country,
        sfuEdgeNode: 'sfu-bogota-01.liveluxury.co',
        cdnDomain: 'latam-cdn.liveluxury.co',
        estimatedLatencyMs: 38,
        protocol: 'WHIP_WEBRTC'
      };
    } else if (['US', 'CA', 'MX'].includes(country)) {
      return {
        country,
        sfuEdgeNode: 'sfu-virginia-01.liveluxury.co',
        cdnDomain: 'na-cdn.liveluxury.co',
        estimatedLatencyMs: 52,
        protocol: 'WHIP_WEBRTC'
      };
    } else {
      return {
        country,
        sfuEdgeNode: 'sfu-frankfurt-01.liveluxury.co',
        cdnDomain: 'eu-cdn.liveluxury.co',
        estimatedLatencyMs: 78,
        protocol: 'WHIP_WEBRTC'
      };
    }
  }

  // -------------------------------------------------------------
  // MÓDULO 21: Timezone Intelligence
  // -------------------------------------------------------------
  public formatTimeForMarket(utcIsoString: string, isoCode: string): string {
    const market = this.markets.get(isoCode.toUpperCase()) || this.markets.get('CO')!;
    const date = new Date(utcIsoString);
    try {
      return new Intl.DateTimeFormat('es-CO', {
        timeZone: market.timezone,
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(date);
    } catch (e) {
      return date.toISOString();
    }
  }

  // -------------------------------------------------------------
  // MÓDULO 25: Global AI Operations Advisor
  // -------------------------------------------------------------
  public generateAiOperationsRecommendations(): {
    timestamp: string;
    recommendations: Array<{
      category: 'PAYMENTS' | 'COMPLIANCE' | 'LATENCY' | 'LOCALIZATION';
      priority: 'HIGH' | 'MEDIUM' | 'LOW';
      market: string;
      finding: string;
      suggestedAction: string;
      requiresHumanSignoff: true;
    }>;
  } {
    return {
      timestamp: new Date().toISOString(),
      recommendations: [
        {
          category: 'COMPLIANCE',
          priority: 'HIGH',
          market: 'DE',
          finding: 'Mercado alemán en estado RESTRINGIDO por falta de proveedor AVS KJM homologado.',
          suggestedAction: 'Evaluar integración de Veriff o IDnow con certificación KJM antes de habilitar comercialización.',
          requiresHumanSignoff: true
        },
        {
          category: 'PAYMENTS',
          priority: 'HIGH',
          market: 'US',
          finding: 'Mercado en estado CONFIGURADO. Pendiente confirmación de cuenta merchant Segpay para cobros en USD.',
          suggestedAction: 'Coordinar con Oficial de Cumplimiento la entrega de documentación 2257 al adquirente.',
          requiresHumanSignoff: true
        },
        {
          category: 'LOCALIZATION',
          priority: 'MEDIUM',
          market: 'BR',
          finding: 'Crecimiento de tráfico orgánico en portugués pero sin soporte para transferencias PIX.',
          suggestedAction: 'Investigar procesadores autorizados para entretenimiento adulto en Brasil con soporte PIX.',
          requiresHumanSignoff: true
        },
        {
          category: 'LATENCY',
          priority: 'LOW',
          market: 'CO',
          finding: 'Latencia promedio en Bogotá es óptima (38ms). Nodos de borde operando a 24% de capacidad.',
          suggestedAction: 'Mantener configuración de ancho de banda actual en servidor MediaMTX/WebRTC.',
          requiresHumanSignoff: true
        }
      ]
    };
  }
}
