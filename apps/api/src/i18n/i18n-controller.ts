/**
 * apps/api/src/i18n/i18n-controller.ts
 * Controlador HTTP para resolución de contexto i18n, diccionarios y geobloqueo por mercado - Fase 17.B
 */

import { I18nEngine } from './i18n-engine.ts';
import type {
  I18nContextResponse,
  MarketConfig,
  SupportedLocale,
  TranslationBundleResponse,
} from './types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';

export interface HttpHandlerResult<T> {
  status: number;
  body: ApiResponse<T> | ApiErrorResponse;
}

export interface ResolveContextInput {
  countryCode?: string;
  langQuery?: string;
  userPreference?: string;
  acceptLanguageHeader?: string;
}

export interface FormattedCreditsResponse {
  amount: number;
  locale: SupportedLocale;
  formatted: string;
}

export class I18nController {
  private readonly engine: I18nEngine;

  constructor(engine?: I18nEngine) {
    this.engine = engine ?? new I18nEngine();
  }

  public getEngine(): I18nEngine {
    return this.engine;
  }

  /**
   * GET/POST /api/i18n/context - Resuelve el idioma del usuario y valida geobloqueo por mercado (Reglas 7 y 11: Solo Colombia CO).
   */
  public handleResolveContext(input: ResolveContextInput): HttpHandlerResult<I18nContextResponse> {
    const locale = this.engine.resolveLocale(
      input.langQuery,
      input.userPreference,
      input.acceptLanguageHeader,
    );

    const access = this.engine.checkMarketAccess(input.countryCode);

    if (!access.allowed) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'GEO_BLOCKED_COUNTRY',
            message: this.engine.t('compliance_geo_blocked', locale),
            details: {
              countryCode: access.countryCode,
              reason: access.reason,
              resolvedLocale: locale,
            },
          },
        },
      };
    }

    const market = this.engine.getMarket(access.countryCode);

    return {
      status: 200,
      body: {
        success: true,
        data: {
          locale,
          countryCode: access.countryCode,
          isAllowedMarket: true,
          currency: 'TEST',
          marketConfig: market,
          notice: this.engine.t('compliance_age_warning', locale),
        },
      },
    };
  }

  /**
   * GET /api/i18n/translations/:locale? - Retorna el diccionario completo de traducciones para el locale solicitado.
   */
  public handleGetTranslations(localeParam?: string): HttpHandlerResult<TranslationBundleResponse> {
    const locale = this.engine.resolveLocale(localeParam);
    const translations = this.engine.getDictionary(locale);

    return {
      status: 200,
      body: {
        success: true,
        data: {
          locale,
          translations,
        },
      },
    };
  }

  /**
   * GET /api/i18n/markets - Lista los mercados operativos legalmente habilitados (por defecto solo Colombia CO).
   */
  public handleGetMarkets(): HttpHandlerResult<MarketConfig[]> {
    const markets = this.engine.getEnabledMarkets();

    return {
      status: 200,
      body: {
        success: true,
        data: markets,
      },
    };
  }

  /**
   * GET /api/i18n/format/credits?amount=...&locale=... - Formatea montos en créditos TEST con formato cultural según locale.
   */
  public handleFormatCredits(amount: number, localeParam?: string): HttpHandlerResult<FormattedCreditsResponse> {
    if (typeof amount !== 'number' || Number.isNaN(amount)) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_AMOUNT',
            message: 'El monto especificado debe ser un número válido.',
          },
        },
      };
    }

    const locale = this.engine.resolveLocale(localeParam);
    const formatted = this.engine.formatCredits(amount, locale);

    return {
      status: 200,
      body: {
        success: true,
        data: {
          amount,
          locale,
          formatted,
        },
      },
    };
  }
}
