/**
 * apps/api/src/payments/payments-controller.ts
 * Controlador HTTP para pagos condicionales, pasarelas aprobadas y procesamiento de webhooks - Fase 22.B
 */

import { ConditionalPaymentsEngine } from './conditional-payments-engine.ts';
import type {
  CreatePaymentIntentInput,
  PaymentIntent,
  PaymentProviderId,
  WebhookEventPayload,
} from './types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';
import type { AuthSessionPayload } from '../auth/types.ts';
import type { LedgerEngine } from '../ledger/ledger-engine.ts';

export interface HttpHandlerResult<T> {
  status: number;
  body: ApiResponse<T> | ApiErrorResponse;
}

export interface CreateIntentRequestInput {
  providerId?: PaymentProviderId;
  amountFiat?: number;
  currency?: string;
  idempotencyKey?: string;
}

export interface ToggleKillSwitchInput {
  active?: boolean;
}

export interface ProviderSummaryDto {
  id: PaymentProviderId;
  name: string;
  status: string;
  isSandbox: boolean;
  supportedCurrencies: string[];
  isAvailableForUser: boolean;
}

export class PaymentsController {
  private readonly engine: ConditionalPaymentsEngine;
  private readonly ledgerEngine?: LedgerEngine;

  constructor(engine?: ConditionalPaymentsEngine, ledgerEngine?: LedgerEngine) {
    this.engine = engine ?? new ConditionalPaymentsEngine();
    this.ledgerEngine = ledgerEngine;
  }

  public getEngine(): ConditionalPaymentsEngine {
    return this.engine;
  }

  /**
   * POST /api/payments/intent - Crea una nueva intención de compra condicional.
   */
  public handleCreateIntent(
    session: AuthSessionPayload | undefined,
    input: CreateIntentRequestInput
  ): HttpHandlerResult<PaymentIntent> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión para recargar créditos.',
          },
        },
      };
    }

    if (!session.isAgeVerified) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'AGE_VERIFICATION_REQUIRED',
            message: 'Es obligatorio verificar la mayoría de edad antes de realizar recargas de saldo.',
          },
        },
      };
    }

    if (
      !input.providerId ||
      typeof input.amountFiat !== 'number' ||
      input.amountFiat <= 0 ||
      !input.currency ||
      !input.idempotencyKey
    ) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'providerId, amountFiat positivo, currency e idempotencyKey son campos obligatorios.',
          },
        },
      };
    }

    const intentInput: CreatePaymentIntentInput = {
      userId: session.userId,
      userCountry: session.country || 'CO',
      isAgeVerified: session.isAgeVerified,
      providerId: input.providerId,
      amountFiat: input.amountFiat,
      currency: input.currency,
      idempotencyKey: input.idempotencyKey,
    };

    const result = this.engine.createPaymentIntent(intentInput);

    if (!result.success) {
      const code = result.error?.code || 'PAYMENT_FAILED';
      let statusCode = 400;

      if (code === 'MARKET_NOT_APPROVED' || code === 'PROVIDER_NOT_APPROVED' || code === 'PROVIDER_UNAUTHORIZED_FOR_MARKET') {
        statusCode = 403;
      } else if (code === 'CIRCUIT_BREAKER_ACTIVE') {
        statusCode = 503;
      }

      return {
        status: statusCode,
        body: {
          success: false,
          error: {
            code,
            message: result.error?.message || 'Error al procesar la intención de pago.',
          },
        },
      };
    }

    return {
      status: 201,
      body: {
        success: true,
        data: result.intent,
      },
    };
  }

  /**
   * GET /api/payments/intent/:id - Consulta el estado de una intención de pago.
   */
  public handleGetIntent(
    session: AuthSessionPayload | undefined,
    intentId: string | undefined
  ): HttpHandlerResult<PaymentIntent> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión para consultar el estado del pago.',
          },
        },
      };
    }

    if (!session.isAgeVerified) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'AGE_VERIFICATION_REQUIRED',
            message: 'Verificación de mayoría de edad requerida.',
          },
        },
      };
    }

    if (!intentId || typeof intentId !== 'string') {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El identificador intentId es obligatorio.',
          },
        },
      };
    }

    const intent = this.engine.getIntent(intentId);
    if (!intent) {
      return {
        status: 404,
        body: {
          success: false,
          error: {
            code: 'INTENT_NOT_FOUND',
            message: 'La orden de pago solicitada no existe.',
          },
        },
      };
    }

    if (session.role !== 'ADMIN' && intent.userId !== session.userId) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'ACCESS_DENIED',
            message: 'No está autorizado para ver la orden de pago de otro usuario.',
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: intent,
      },
    };
  }

  /**
   * POST /api/payments/webhook - Procesa notificaciones firmadas de pasarelas de pago.
   */
  public handleProcessWebhook(
    payload: WebhookEventPayload,
    signatureHeader?: string
  ): HttpHandlerResult<{ processed: boolean; intentId: string; status: string; creditsMinted: number }> {
    const effectiveSignature = signatureHeader || payload?.signature;
    if (!payload || !payload.eventId || !payload.intentId || !payload.providerId || !effectiveSignature) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_WEBHOOK_PAYLOAD',
            message: 'Estructura o firma de webhook incompleta.',
          },
        },
      };
    }

    const fullPayload: WebhookEventPayload = {
      ...payload,
      signature: effectiveSignature,
    };

    const result = this.engine.processWebhook(fullPayload);

    if (!result.success) {
      const code = result.error?.code || 'WEBHOOK_FAILED';
      const statusCode = code === 'CIRCUIT_BREAKER_ACTIVE' ? 503 : 400;
      return {
        status: statusCode,
        body: {
          success: false,
          error: {
            code,
            message: result.error?.message || 'Error en la verificación o procesamiento del webhook.',
          },
        },
      };
    }

    let creditsMinted = 0;
    // Si la transacción fue aprobada y existe LedgerEngine, acreditamos la billetera
    if (result.intent.status === 'SUCCEEDED' && this.ledgerEngine) {
      creditsMinted = result.intent.creditsToMint;
      this.ledgerEngine.creditFaucet({
        userId: result.intent.userId,
        amount: creditsMinted,
        idempotencyKey: `webhook_credit_${result.intent.id}`,
      });
    }

    return {
      status: 200,
      body: {
        success: true,
        data: {
          processed: true,
          intentId: result.intent.id,
          status: result.intent.status,
          creditsMinted,
        },
      },
    };
  }

  /**
   * POST /api/admin/payments/kill-switch - Interruptor de corte de emergencia exclusivo para ADMIN.
   */
  public handleToggleKillSwitch(
    session: AuthSessionPayload | undefined,
    input: ToggleKillSwitchInput
  ): HttpHandlerResult<{ killSwitchActive: boolean }> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión como administrador para operar el interruptor de corte.',
          },
        },
      };
    }

    if (session.role !== 'ADMIN') {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'ADMIN_ROLE_REQUIRED',
            message: 'Acceso restringido: se requiere rol ADMIN para gestionar el interruptor de emergencia.',
          },
        },
      };
    }

    if (typeof input.active !== 'boolean') {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El campo active (booleano) es obligatorio.',
          },
        },
      };
    }

    this.engine.toggleKillSwitch(input.active);

    return {
      status: 200,
      body: {
        success: true,
        data: {
          killSwitchActive: input.active,
        },
      },
    };
  }

  /**
   * GET /api/payments/providers - Lista proveedores disponibles y su estado condicional para el usuario.
   */
  public handleListProviders(
    session: AuthSessionPayload | undefined
  ): HttpHandlerResult<ProviderSummaryDto[]> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión para consultar los medios de recarga.',
          },
        },
      };
    }

    if (!session.isAgeVerified) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'AGE_VERIFICATION_REQUIRED',
            message: 'Verificación de mayoría de edad obligatoria.',
          },
        },
      };
    }

    const userCountry = (session.country || 'CO').toUpperCase();
    const allProviders: PaymentProviderId[] = [
      'MOCK_SANDBOX',
      'WOMPI_SANDBOX',
      'EPAYCO_SANDBOX',
      'CUSTOM_GATEWAY',
    ];

    const summaries: ProviderSummaryDto[] = allProviders.map((pid) => {
      const p = this.engine.getProvider(pid);
      if (!p) {
        return {
          id: pid,
          name: pid,
          status: 'DISABLED',
          isSandbox: false,
          supportedCurrencies: [],
          isAvailableForUser: false,
        };
      }

      const isMarketSupported = p.supportedCountries.includes(userCountry);
      const isApproved = p.status === 'APPROVED';
      const isAvailableForUser = isMarketSupported && isApproved && !this.engine.isKillSwitchActive();

      return {
        id: p.id,
        name: p.name,
        status: p.status,
        isSandbox: p.isSandbox,
        supportedCurrencies: p.supportedCurrencies,
        isAvailableForUser,
      };
    });

    return {
      status: 200,
      body: {
        success: true,
        data: summaries,
      },
    };
  }
}
