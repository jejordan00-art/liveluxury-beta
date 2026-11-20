/**
 * apps/api/src/payments/conditional-payments-engine.ts
 * Motor de pagos condicionales, verificación criptográfica de webhooks y gestión de pasarelas aprobadas - Fase 22.A
 */

import crypto from 'node:crypto';
import type {
  CreatePaymentIntentInput,
  MarketApprovalConfig,
  PaymentIntent,
  PaymentProcessingResult,
  PaymentProviderConfig,
  PaymentProviderId,
  WebhookEventPayload,
  WebhookVerificationResult,
} from './types.ts';

export class ConditionalPaymentsEngine {
  private providers = new Map<PaymentProviderId, PaymentProviderConfig>();
  private marketApprovals = new Map<string, MarketApprovalConfig>();
  private intents = new Map<string, PaymentIntent>(); // id -> intent
  private idempotencyMap = new Map<string, string>(); // idempotencyKey -> intentId
  private processedEventIds = new Set<string>(); // Replay attack prevention
  private killSwitchActive = false;

  constructor() {
    this.seedDefaultConfiguration();
  }

  /**
   * Inicializa la configuración segura con Colombia como único mercado base y sandbox pre-aprobado.
   */
  private seedDefaultConfiguration(): void {
    // 1. Proveedores iniciales
    this.providers.set('MOCK_SANDBOX', {
      id: 'MOCK_SANDBOX',
      name: 'Simulador Aprobado de Pruebas Sandbox',
      status: 'APPROVED',
      isSandbox: true,
      supportedCurrencies: ['COP', 'USD'],
      supportedCountries: ['CO'],
      webhookSecret: 'sec_mock_sandbox_cryptographic_key_32b',
      feePercent: 0,
    });

    this.providers.set('WOMPI_SANDBOX', {
      id: 'WOMPI_SANDBOX',
      name: 'Wompi Colombia (Entorno Sandbox)',
      status: 'PENDING_APPROVAL', // Pendiente de revisión legal
      isSandbox: true,
      supportedCurrencies: ['COP'],
      supportedCountries: ['CO'],
      webhookSecret: 'sec_wompi_sandbox_signature_key_2026',
      feePercent: 2.65,
    });

    this.providers.set('EPAYCO_SANDBOX', {
      id: 'EPAYCO_SANDBOX',
      name: 'ePayco Colombia (Entorno Sandbox)',
      status: 'PENDING_APPROVAL', // Pendiente de revisión legal
      isSandbox: true,
      supportedCurrencies: ['COP'],
      supportedCountries: ['CO'],
      webhookSecret: 'sec_epayco_sandbox_signature_key_2026',
      feePercent: 2.99,
    });

    this.providers.set('CUSTOM_GATEWAY', {
      id: 'CUSTOM_GATEWAY',
      name: 'Pasarela Internacional No Autorizada',
      status: 'REJECTED', // Bloqueado de forma permanente
      isSandbox: false,
      supportedCurrencies: ['USD'],
      supportedCountries: [],
      webhookSecret: 'sec_rejected_unapproved',
      feePercent: 5.0,
    });

    // 2. Aprobación condicional de mercados (Colombia CO pre-aprobada condicionalmente solo para Sandbox)
    this.marketApprovals.set('CO', {
      countryCode: 'CO',
      isApproved: true,
      approvedProviders: ['MOCK_SANDBOX'],
      legalApprovalDate: '2026-11-13',
    });
  }

  public toggleKillSwitch(active: boolean): void {
    this.killSwitchActive = active;
  }

  public isKillSwitchActive(): boolean {
    return this.killSwitchActive;
  }

  public getProvider(id: PaymentProviderId): PaymentProviderConfig | undefined {
    return this.providers.get(id);
  }

  public setProviderStatus(id: PaymentProviderId, status: PaymentProviderConfig['status']): void {
    const p = this.providers.get(id);
    if (p) {
      p.status = status;
    }
  }

  public setMarketApproval(config: MarketApprovalConfig): void {
    this.marketApprovals.set(config.countryCode.toUpperCase(), { ...config });
  }

  /**
   * Crea una intención de pago condicional.
   * Valida mayoría de edad, mercado, proveedor aprobado, límites e idempotencia.
   */
  public createPaymentIntent(input: CreatePaymentIntentInput): PaymentProcessingResult {
    // 1. Verificación obligatoria de mayoría de edad
    if (!input.isAgeVerified) {
      return {
        success: false,
        intent: null as any,
        error: {
          code: 'AGE_VERIFICATION_REQUIRED',
          message: 'Es obligatorio haber verificado la mayoría de edad antes de recargar saldo.',
        },
      };
    }

    // 2. Comprobación del interruptor de emergencia (Kill Switch)
    if (this.killSwitchActive) {
      return {
        success: false,
        intent: null as any,
        error: {
          code: 'CIRCUIT_BREAKER_ACTIVE',
          message: 'El procesamiento de pagos está temporalmente pausado por salvaguarda de seguridad.',
        },
      };
    }

    // 3. Validación de mercado territorial aprobado
    const country = input.userCountry.toUpperCase();
    const market = this.marketApprovals.get(country);
    if (!market || !market.isApproved) {
      return {
        success: false,
        intent: null as any,
        error: {
          code: 'MARKET_NOT_APPROVED',
          message: `El país ${country} no cuenta con aprobación legal activa para pagos en la plataforma.`,
        },
      };
    }

    // 4. Validación de proveedor de pago
    const provider = this.providers.get(input.providerId);
    if (!provider || provider.status !== 'APPROVED') {
      return {
        success: false,
        intent: null as any,
        error: {
          code: 'PROVIDER_NOT_APPROVED',
          message: `El proveedor de pagos ${input.providerId} no cuenta con aprobación legal activa.`,
        },
      };
    }

    // 5. Validación de proveedor habilitado para el mercado específico
    if (!market.approvedProviders.includes(input.providerId)) {
      return {
        success: false,
        intent: null as any,
        error: {
          code: 'PROVIDER_UNAUTHORIZED_FOR_MARKET',
          message: `El proveedor ${input.providerId} no está autorizado para operar en el mercado ${country}.`,
        },
      };
    }

    // 6. Validación de idempotencia
    if (input.idempotencyKey && this.idempotencyMap.has(input.idempotencyKey)) {
      const existingId = this.idempotencyMap.get(input.idempotencyKey)!;
      const existing = this.intents.get(existingId)!;
      return {
        success: true,
        intent: existing,
      };
    }

    // 7. Cálculo de créditos y límites de recarga
    // Tasa fija de conversión: 1 crédito TEST = 100 COP (o 1 USD = 40 créditos)
    let creditsToMint = 0;
    if (input.currency.toUpperCase() === 'COP') {
      creditsToMint = Math.floor(input.amountFiat / 100);
    } else if (input.currency.toUpperCase() === 'USD') {
      creditsToMint = Math.floor(input.amountFiat * 40);
    } else {
      return {
        success: false,
        intent: null as any,
        error: {
          code: 'UNSUPPORTED_CURRENCY',
          message: `La moneda ${input.currency} no está soportada.`,
        },
      };
    }

    // Límites estrictos: mínimo 50 créditos, máximo 5000 créditos
    if (creditsToMint < 50 || creditsToMint > 5000) {
      return {
        success: false,
        intent: null as any,
        error: {
          code: 'INVALID_AMOUNT_LIMITS',
          message: `El monto solicitado (${creditsToMint} créditos) debe estar entre 50 y 5.000 créditos.`,
        },
      };
    }

    const intentId = `pi_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const nowIso = new Date().toISOString();

    const intent: PaymentIntent = {
      id: intentId,
      userId: input.userId,
      providerId: input.providerId,
      amountFiat: input.amountFiat,
      currency: input.currency.toUpperCase(),
      creditsToMint,
      status: 'PENDING',
      idempotencyKey: input.idempotencyKey,
      checkoutUrl: `https://checkout.sandbox.test/pay/${intentId}`,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    this.intents.set(intentId, intent);
    if (input.idempotencyKey) {
      this.idempotencyMap.set(input.idempotencyKey, intentId);
    }

    return {
      success: true,
      intent,
    };
  }

  /**
   * Genera una firma HMAC-SHA256 para eventos de webhook (útil para pruebas y adaptadores).
   */
  public generateWebhookSignature(
    payload: Omit<WebhookEventPayload, 'signature'>,
    secret: string
  ): string {
    const raw = `${payload.eventId}:${payload.intentId}:${payload.providerTransactionId}:${payload.amountFiat}:${payload.status}:${payload.timestamp}`;
    return crypto.createHmac('sha256', secret).update(raw).digest('hex');
  }

  /**
   * Verifica criptográficamente la autenticidad y frescura del webhook recibido.
   */
  public verifyWebhookSignature(payload: WebhookEventPayload): WebhookVerificationResult {
    const provider = this.providers.get(payload.providerId);
    if (!provider || provider.status !== 'APPROVED') {
      return { valid: false, reason: 'PROVIDER_NOT_APPROVED_OR_NOT_FOUND' };
    }

    // 1. Prevención de ataques de repetición por tiempo (> 300s / 5 min de antigüedad)
    const nowSec = Math.floor(Date.now() / 1000);
    if (Math.abs(nowSec - payload.timestamp) > 300) {
      return { valid: false, reason: 'EXPIRED_WEBHOOK_TIMESTAMP' };
    }

    // 2. Detección de duplicados por eventId
    if (this.processedEventIds.has(payload.eventId)) {
      return { valid: false, reason: 'DUPLICATE_EVENT_ID' };
    }

    // 3. Verificación de firma HMAC-SHA256
    const expectedSig = this.generateWebhookSignature(payload, provider.webhookSecret);
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    const actualBuf = Buffer.from(payload.signature || '', 'utf8');

    if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
      return { valid: false, reason: 'INVALID_CRYPTOGRAPHIC_SIGNATURE' };
    }

    return { valid: true };
  }

  /**
   * Procesa un webhook verificado y actualiza el estado de la intención de pago.
   */
  public processWebhook(payload: WebhookEventPayload): PaymentProcessingResult {
    if (this.killSwitchActive) {
      return {
        success: false,
        intent: null as any,
        error: {
          code: 'CIRCUIT_BREAKER_ACTIVE',
          message: 'Recepción de webhooks pausada por interruptor de emergencia.',
        },
      };
    }

    const verification = this.verifyWebhookSignature(payload);
    if (!verification.valid) {
      return {
        success: false,
        intent: null as any,
        error: {
          code: 'WEBHOOK_VERIFICATION_FAILED',
          message: `Firma o frescura de webhook inválida: ${verification.reason}`,
        },
      };
    }

    const intent = this.intents.get(payload.intentId);
    if (!intent) {
      return {
        success: false,
        intent: null as any,
        error: {
          code: 'INTENT_NOT_FOUND',
          message: `No se encontró la intención de pago con id ${payload.intentId}.`,
        },
      };
    }

    // Idempotencia: si la intención ya terminó, devolver el estado actual
    if (intent.status === 'SUCCEEDED' || intent.status === 'FAILED') {
      return {
        success: true,
        intent,
      };
    }

    const nowIso = new Date().toISOString();
    intent.providerTransactionId = payload.providerTransactionId;
    intent.updatedAt = nowIso;

    if (payload.status === 'APPROVED') {
      intent.status = 'SUCCEEDED';
    } else {
      intent.status = 'FAILED';
      intent.failureReason = `Transacción rechazada por el proveedor (${payload.status}).`;
    }

    this.processedEventIds.add(payload.eventId);

    return {
      success: true,
      intent,
    };
  }

  public getIntent(id: string): PaymentIntent | undefined {
    return this.intents.get(id);
  }

  public clearAll(): void {
    this.intents.clear();
    this.idempotencyMap.clear();
    this.processedEventIds.clear();
    this.killSwitchActive = false;
    this.seedDefaultConfiguration();
  }
}
