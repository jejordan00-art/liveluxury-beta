/**
 * apps/api/src/i18n/i18n-engine.ts
 * Motor de internacionalización multi-idioma (ES/EN/PT) y control de mercados - Fase 17.A
 */

import type {
  MarketAccessResult,
  MarketConfig,
  SupportedLocale,
  TranslationDictionary,
  TranslationKey,
} from './types.ts';

export class I18nEngine {
  private readonly defaultLocale: SupportedLocale = 'es';
  private enabledMarkets: Map<string, MarketConfig> = new Map();

  private static readonly DICTIONARIES: Record<SupportedLocale, TranslationDictionary> = {
    es: {
      compliance_age_title: 'Contenido Exclusivo para Adultos (+18)',
      compliance_age_warning: 'El acceso a esta plataforma requiere mayoría de edad legal (+18 años) y residencia en Colombia.',
      compliance_geo_blocked: 'Acceso restringido: Plataforma disponible exclusivamente en el territorio de Colombia.',
      streaming_live_badge: 'EN VIVO',
      streaming_paused_privacy: 'Transmisión en pausa por cortina de privacidad.',
      streaming_ended: 'La transmisión ha finalizado.',
      chat_rules_warning: 'Chat moderado en vivo. Respeta las normas comunitarias.',
      chat_message_blocked: 'Mensaje bloqueado preventivamente por violar políticas de seguridad.',
      chat_user_muted: 'Te encuentras temporalmente en silencio en esta sala.',
      wallet_balance_label: 'Saldo disponible',
      wallet_insufficient_funds: 'Saldo insuficiente ({available} TEST disponibles, requiere {required} TEST).',
      wallet_tip_sent: 'Propina de {amount} créditos TEST enviada a la creadora.',
      private_rate_label: 'Tarifa: {rate} TEST por minuto',
      private_terminated_funds: 'Show privado desconectado automáticamente por fondos insuficientes.',
      error_unauthorized: 'Inicie sesión para continuar.',
    },
    en: {
      compliance_age_title: 'Adults Only Content (+18)',
      compliance_age_warning: 'Access to this platform requires legal adult age (+18 years old) and residence in Colombia.',
      compliance_geo_blocked: 'Restricted access: Platform is currently available exclusively in Colombia.',
      streaming_live_badge: 'LIVE',
      streaming_paused_privacy: 'Stream temporarily paused by creator privacy curtain.',
      streaming_ended: 'The broadcast has ended.',
      chat_rules_warning: 'Live moderated chat. Please follow community guidelines.',
      chat_message_blocked: 'Message proactively blocked due to security policy violations.',
      chat_user_muted: 'You are temporarily muted in this room.',
      wallet_balance_label: 'Available balance',
      wallet_insufficient_funds: 'Insufficient funds ({available} TEST available, {required} TEST required).',
      wallet_tip_sent: 'Tip of {amount} TEST credits sent to creator.',
      private_rate_label: 'Rate: {rate} TEST per minute',
      private_terminated_funds: 'Private show automatically disconnected due to insufficient funds.',
      error_unauthorized: 'Please log in to continue.',
    },
    pt: {
      compliance_age_title: 'Conteúdo Exclusivo para Adultos (+18)',
      compliance_age_warning: 'O acesso a esta plataforma requer maioridade legal (+18 anos) e residência na Colômbia.',
      compliance_geo_blocked: 'Acesso restrito: Plataforma disponível exclusivamente no território da Colômbia.',
      streaming_live_badge: 'AO VIVO',
      streaming_paused_privacy: 'Transmissão em pausa por cortina de privacidade.',
      streaming_ended: 'A transmissão foi encerrada.',
      chat_rules_warning: 'Chat moderado ao vivo. Respeite as regras da comunidade.',
      chat_message_blocked: 'Mensagem bloqueada preventivamente por violar políticas de segurança.',
      chat_user_muted: 'Você está temporariamente silenciado nesta sala.',
      wallet_balance_label: 'Saldo disponível',
      wallet_insufficient_funds: 'Saldo insuficiente ({available} TEST disponíveis, requer {required} TEST).',
      wallet_tip_sent: 'Gorjeta de {amount} créditos TEST enviada para a criadora.',
      private_rate_label: 'Tarifa: {rate} TEST por minuto',
      private_terminated_funds: 'Show privado desconectado automaticamente por saldo insuficiente.',
      error_unauthorized: 'Inicie sessão para continuar.',
    },
  };

  constructor(customMarkets?: MarketConfig[]) {
    // Configuración estricta de mercados: Colombia (CO) es el único mercado habilitado por defecto
    const defaultMarkets: MarketConfig[] = [
      {
        countryCode: 'CO',
        enabled: true,
        defaultLocale: 'es',
        currencyCode: 'TEST',
        requiresAgeVerification: true,
      },
    ];

    const markets = customMarkets ?? defaultMarkets;
    for (const m of markets) {
      this.enabledMarkets.set(m.countryCode.toUpperCase(), m);
    }
  }

  /**
   * Valida acceso geográfico estricto por mercado (Regla 7 y 11: Solo Colombia).
   */
  public checkMarketAccess(countryCode?: string): MarketAccessResult {
    if (!countryCode) {
      return {
        allowed: false,
        countryCode: 'UNKNOWN',
        reason: 'Código de país no detectado. Acceso restringido a Colombia.',
      };
    }

    const normalized = countryCode.trim().toUpperCase();
    const config = this.enabledMarkets.get(normalized);

    if (!config || !config.enabled) {
      return {
        allowed: false,
        countryCode: normalized,
        reason: `Mercado (${normalized}) no habilitado. Acceso restringido exclusivamente a Colombia.`,
      };
    }

    return {
      allowed: true,
      countryCode: normalized,
    };
  }

  /**
   * Resuelve el idioma adecuado según prioridad (query param > preferencia usuario > Accept-Language > 'es').
   */
  public resolveLocale(queryParam?: string, userPreference?: string, acceptLanguageHeader?: string): SupportedLocale {
    if (queryParam && this.isSupportedLocale(queryParam)) {
      return queryParam.toLowerCase() as SupportedLocale;
    }

    if (userPreference && this.isSupportedLocale(userPreference)) {
      return userPreference.toLowerCase() as SupportedLocale;
    }

    if (acceptLanguageHeader) {
      const parsed = this.parseAcceptLanguage(acceptLanguageHeader);
      if (parsed) return parsed;
    }

    return this.defaultLocale;
  }

  private isSupportedLocale(lang: string): boolean {
    const l = lang.toLowerCase();
    return l === 'es' || l === 'en' || l === 'pt';
  }

  private parseAcceptLanguage(header: string): SupportedLocale | null {
    const tokens = header.split(',').map(t => t.trim().split(';')[0].substring(0, 2).toLowerCase());
    for (const token of tokens) {
      if (this.isSupportedLocale(token)) {
        return token as SupportedLocale;
      }
    }
    return null;
  }

  /**
   * Traduce una clave al idioma solicitado con reemplazo de parámetros dinámicos.
   */
  public t(key: TranslationKey, locale?: SupportedLocale, params?: Record<string, string | number>): string {
    const loc = locale && I18nEngine.DICTIONARIES[locale] ? locale : this.defaultLocale;
    let text = I18nEngine.DICTIONARIES[loc][key] || I18nEngine.DICTIONARIES[this.defaultLocale][key] || key;

    if (params) {
      for (const [pKey, pVal] of Object.entries(params)) {
        text = text.replace(new RegExp(`\\{${pKey}\\}`, 'g'), String(pVal));
      }
    }

    return text;
  }

  /**
   * Obtiene el diccionario completo de traducciones para un locale dado.
   */
  public getDictionary(locale: SupportedLocale = 'es'): TranslationDictionary {
    return I18nEngine.DICTIONARIES[locale] ?? I18nEngine.DICTIONARIES[this.defaultLocale];
  }

  /**
   * Obtiene la lista de mercados configurados y su estado.
   */
  public getEnabledMarkets(): MarketConfig[] {
    return Array.from(this.enabledMarkets.values());
  }

  /**
   * Obtiene la configuración de un mercado específico si existe.
   */
  public getMarket(countryCode: string): MarketConfig | undefined {
    return this.enabledMarkets.get(countryCode.toUpperCase());
  }

  /**
   * Formatea visualmente montos en créditos TEST según el locale.
   */
  public formatCredits(amount: number, locale: SupportedLocale = 'es'): string {
    const formattedNum = new Intl.NumberFormat(locale === 'es' ? 'es-CO' : locale === 'en' ? 'en-US' : 'pt-BR').format(amount);
    if (locale === 'en') {
      return `${formattedNum} TEST credits`;
    }
    return `${formattedNum} créditos TEST`;
  }

  /**
   * Formatea una fecha según las convenciones del idioma.
   */
  public formatDate(date: string | Date, locale: SupportedLocale = 'es'): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    const loc = locale === 'es' ? 'es-CO' : locale === 'en' ? 'en-US' : 'pt-BR';
    return new Intl.DateTimeFormat(loc, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  }
}
