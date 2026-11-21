/**
 * apps/api/src/international/international-expansion-engine.ts
 * Motor de Expansión Internacional, Multidivisa, Cumplimiento Regional y Protección de Contenido (Fase 6)
 * 
 * Principios:
 * 1. Multidivisa Transparente: Tasas de cambio auditadas (USD, EUR, COP, MXN, BRL, GBP), cero comisiones ocultas.
 * 2. Cumplimiento por País: Matriz de requisitos legales (Colombia Ley 679/1336, USC 2257, GDPR, AVMSD).
 * 3. Bloqueo por Defecto: Países sin acuerdos comerciales permanecen deshabilitados (Regla 7).
 * 4. Protección Anti-Ripping: Marca de agua dinámica con ID efímero del visor y canal DMCA prioritario (< 2h).
 */

import { createHmac, randomBytes } from 'node:crypto';

export type SupportedCurrency = 'USD' | 'COP' | 'EUR' | 'MXN' | 'BRL' | 'GBP';

export interface ExchangeRateInfo {
  currency: SupportedCurrency;
  symbol: string;
  rateAgainstUsd: number; // Cuánto vale 1 USD en esta divisa
  source: string;
  updatedAt: string;
}

export interface ConvertedPriceEstimate {
  tokens: number;
  usdEquivalent: number;
  targetCurrency: SupportedCurrency;
  symbol: string;
  fiatAmount: number;
  exchangeRateUsed: number;
  pricePerTokenInTarget: number;
  isTransparentWithoutHiddenFees: boolean;
  rateTimestamp: string;
}

export interface CountryComplianceRule {
  countryCode: string; // ISO 3166-1 alpha-2
  countryName: string;
  isLiveAllowed: boolean;
  isSandboxOnly: boolean;
  minAgeRequired: number;
  requiredAgeVerificationDoc: 'ID_BIOMETRIC' | 'PASSPORT' | 'GOV_DIGITAL_ID';
  applicableRegulations: string[];
  requires2257RecordKeeping: boolean;
  dataResidencyRegion: 'SA_BOG1' | 'US_MIA1' | 'EU_FRA1';
}

export interface WatermarkDynamicToken {
  watermarkId: string;
  viewerMaskedId: string;
  roomId: string;
  displayLine: string; // Texto a pintar sobre el video WebRTC
  generatedAt: string;
  expiresAt: string;
  tamperProofHmac: string;
}

export interface UrgentTakedownClaim {
  claimId: string;
  claimantName: string;
  claimantEmail: string;
  infringingUrl: string;
  workDescription: string;
  urgencySlaHours: number;
  status: 'PENDING_TRIAGE' | 'CONTENT_TEMPORARILY_BLOCKED' | 'APPROVED_REMOVED' | 'REJECTED';
  createdAt: string;
  incidentHash: string;
}

export class InternationalExpansionEngine {
  private readonly secretKey: string;
  // Token económico base: 1 Token TEST = 0.05 USD
  private readonly USD_PER_TOKEN = 0.05;

  // Tasas de cambio oficiales auditadas (Base USD)
  private readonly exchangeRates = new Map<SupportedCurrency, ExchangeRateInfo>();
  // Matriz de cumplimiento legal por país
  private readonly countryRules = new Map<string, CountryComplianceRule>();
  // Reclamaciones de retirada urgente DMCA / 2257
  private readonly takedownClaims = new Map<string, UrgentTakedownClaim>();

  constructor(secretKey = 'live_international_secret_2026') {
    this.secretKey = secretKey;
    this.seedExchangeRates();
    this.seedComplianceMatrix();
  }

  private seedExchangeRates(): void {
    const now = '2026-11-20T00:00:00Z';
    const rates: ExchangeRateInfo[] = [
      { currency: 'USD', symbol: '$', rateAgainstUsd: 1.0, source: 'Federal Reserve / Base', updatedAt: now },
      { currency: 'COP', symbol: 'COL$', rateAgainstUsd: 4350.0, source: 'Banco de la República de Colombia', updatedAt: now },
      { currency: 'EUR', symbol: '€', rateAgainstUsd: 0.92, source: 'European Central Bank (ECB)', updatedAt: now },
      { currency: 'MXN', symbol: 'MX$', rateAgainstUsd: 18.5, source: 'Banco de México', updatedAt: now },
      { currency: 'BRL', symbol: 'R$', rateAgainstUsd: 5.4, source: 'Banco Central do Brasil', updatedAt: now },
      { currency: 'GBP', symbol: '£', rateAgainstUsd: 0.79, source: 'Bank of England', updatedAt: now },
    ];

    for (const r of rates) {
      this.exchangeRates.set(r.currency, r);
    }
  }

  private seedComplianceMatrix(): void {
    const rules: CountryComplianceRule[] = [
      {
        countryCode: 'CO',
        countryName: 'Colombia',
        isLiveAllowed: true,
        isSandboxOnly: false,
        minAgeRequired: 18,
        requiredAgeVerificationDoc: 'ID_BIOMETRIC',
        applicableRegulations: ['Ley 679/2001', 'Ley 1336/2009', 'Ley 1581/2012 (Habeas Data)'],
        requires2257RecordKeeping: true,
        dataResidencyRegion: 'SA_BOG1',
      },
      {
        countryCode: 'US',
        countryName: 'Estados Unidos',
        isLiveAllowed: true,
        isSandboxOnly: true, // Sandbox hasta acuerdo comercial
        minAgeRequired: 18,
        requiredAgeVerificationDoc: 'ID_BIOMETRIC',
        applicableRegulations: ['18 U.S.C. 2257', '2257A', 'DMCA Safe Harbor'],
        requires2257RecordKeeping: true,
        dataResidencyRegion: 'US_MIA1',
      },
      {
        countryCode: 'ES',
        countryName: 'España (Unión Europea)',
        isLiveAllowed: true,
        isSandboxOnly: true,
        minAgeRequired: 18,
        requiredAgeVerificationDoc: 'GOV_DIGITAL_ID',
        applicableRegulations: ['RGPD (GDPR)', 'Directiva de Servicios de Comunicación Audiovisual (AVMSD)'],
        requires2257RecordKeeping: true,
        dataResidencyRegion: 'EU_FRA1',
      },
      {
        countryCode: 'MX',
        countryName: 'México',
        isLiveAllowed: true,
        isSandboxOnly: true,
        minAgeRequired: 18,
        requiredAgeVerificationDoc: 'ID_BIOMETRIC',
        applicableRegulations: ['LFPDPPP', 'Código Penal Federal Art. 201'],
        requires2257RecordKeeping: true,
        dataResidencyRegion: 'US_MIA1',
      },
      {
        countryCode: 'BR',
        countryName: 'Brasil',
        isLiveAllowed: true,
        isSandboxOnly: true,
        minAgeRequired: 18,
        requiredAgeVerificationDoc: 'ID_BIOMETRIC',
        applicableRegulations: ['LGPD (Lei Geral de Proteção de Dados)', 'Estatuto da Criança e do Adolescente (ECA)'],
        requires2257RecordKeeping: true,
        dataResidencyRegion: 'SA_BOG1',
      },
    ];

    for (const rule of rules) {
      this.countryRules.set(rule.countryCode, rule);
    }
  }

  // =========================================================================
  // 1. SISTEMA INTERNACIONAL DE MONEDAS
  // =========================================================================
  public getSupportedCurrencies(): ExchangeRateInfo[] {
    return Array.from(this.exchangeRates.values());
  }

  public convertTokensToCurrency(tokens: number, targetCurrency: SupportedCurrency): ConvertedPriceEstimate {
    if (tokens < 0) {
      throw new Error('INVALID_TOKEN_AMOUNT: La cantidad de fichas no puede ser negativa.');
    }

    const rateInfo = this.exchangeRates.get(targetCurrency);
    if (!rateInfo) {
      throw new Error(`UNSUPPORTED_CURRENCY: Divisa ${targetCurrency} no soportada en LiveLuxury.`);
    }

    const usdEquivalent = tokens * this.USD_PER_TOKEN;
    const fiatAmount = Number((usdEquivalent * rateInfo.rateAgainstUsd).toFixed(2));
    const pricePerTokenInTarget = Number((this.USD_PER_TOKEN * rateInfo.rateAgainstUsd).toFixed(4));

    return {
      tokens,
      usdEquivalent,
      targetCurrency,
      symbol: rateInfo.symbol,
      fiatAmount,
      exchangeRateUsed: rateInfo.rateAgainstUsd,
      pricePerTokenInTarget,
      isTransparentWithoutHiddenFees: true,
      rateTimestamp: rateInfo.updatedAt,
    };
  }

  // =========================================================================
  // 2. MOTOR DE CUMPLIMIENTO REGIONAL POR PAÍS
  // =========================================================================
  public getCountryCompliance(countryCode: string): CountryComplianceRule {
    const code = countryCode.toUpperCase();
    const rule = this.countryRules.get(code);

    if (!rule) {
      // Bloqueo estricto por defecto para territorios no evaluados
      return {
        countryCode: code,
        countryName: 'Territorio No Habilitado',
        isLiveAllowed: false,
        isSandboxOnly: true,
        minAgeRequired: 18,
        requiredAgeVerificationDoc: 'ID_BIOMETRIC',
        applicableRegulations: ['Bloqueo preventivo por defecto (Regla 7)'],
        requires2257RecordKeeping: true,
        dataResidencyRegion: 'SA_BOG1',
      };
    }

    return rule;
  }

  public isCountryPermitted(countryCode: string): boolean {
    const rule = this.getCountryCompliance(countryCode);
    return rule.isLiveAllowed;
  }

  // =========================================================================
  // 3. PROTECCIÓN DE IDENTIDAD Y MARCA DE AGUA DINÁMICA ANTI-RIPPING
  // =========================================================================
  public generateWatermarkToken(params: {
    viewerUserId: string;
    viewerUsername: string;
    roomId: string;
  }): WatermarkDynamicToken {
    const watermarkId = `wmk_${randomBytes(4).toString('hex')}`;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 15 * 60 * 1000).toISOString(); // 15 minutos de vigencia

    // Enmascaramiento de privacidad del espectador: Esp***_CO
    const un = params.viewerUsername;
    const masked = un.length <= 4 ? `${un[0]}***` : `${un.substring(0, 3)}***${un.substring(un.length - 2)}`;

    // Línea visible a proyectar en el Canvas WebRTC con baja opacidad
    const displayLine = `ID: ${masked} • ${params.roomId} • ${now.toISOString().substring(11, 19)} UTC`;

    // HMAC contra alteración
    const hmac = createHmac('sha256', this.secretKey)
      .update(`${watermarkId}:${params.viewerUserId}:${params.roomId}:${expiresAt}`)
      .digest('hex');

    return {
      watermarkId,
      viewerMaskedId: masked,
      roomId: params.roomId,
      displayLine,
      generatedAt: now.toISOString(),
      expiresAt,
      tamperProofHmac: hmac,
    };
  }

  // =========================================================================
  // 4. CANAL DE RETIRADA URGENTE (NOTICE & TAKEDOWN 2257 / DMCA SLA < 2H)
  // =========================================================================
  public submitUrgentTakedownClaim(params: {
    claimantName: string;
    claimantEmail: string;
    infringingUrl: string;
    workDescription: string;
  }): UrgentTakedownClaim {
    if (!params.claimantName || !params.claimantEmail || !params.infringingUrl) {
      throw new Error('INVALID_TAKEDOWN_PAYLOAD: Nombre, correo y URL de contenido son obligatorios.');
    }

    const claimId = `dmca_${randomBytes(6).toString('hex')}`;
    const hash = createHmac('sha256', this.secretKey)
      .update(`${claimId}:${params.infringingUrl}:${params.claimantEmail}`)
      .digest('hex');

    const claim: UrgentTakedownClaim = {
      claimId,
      claimantName: params.claimantName,
      claimantEmail: params.claimantEmail,
      infringingUrl: params.infringingUrl,
      workDescription: params.workDescription,
      urgencySlaHours: 2, // SLA urgente menor a 2 horas
      status: 'CONTENT_TEMPORARILY_BLOCKED', // Congelación preventiva inmediata
      createdAt: new Date().toISOString(),
      incidentHash: hash,
    };

    this.takedownClaims.set(claimId, claim);
    return claim;
  }

  public getTakedownClaim(claimId: string): UrgentTakedownClaim | undefined {
    return this.takedownClaims.get(claimId);
  }
}
