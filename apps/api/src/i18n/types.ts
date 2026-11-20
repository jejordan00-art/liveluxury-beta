/**
 * apps/api/src/i18n/types.ts
 * Tipos y contratos para internacionalización (ES/EN/PT) y control de mercados - Fase 17.A
 */

export type SupportedLocale = 'es' | 'en' | 'pt';

export type TranslationKey =
  | 'compliance_age_title'
  | 'compliance_age_warning'
  | 'compliance_geo_blocked'
  | 'streaming_live_badge'
  | 'streaming_paused_privacy'
  | 'streaming_ended'
  | 'chat_rules_warning'
  | 'chat_message_blocked'
  | 'chat_user_muted'
  | 'wallet_balance_label'
  | 'wallet_insufficient_funds'
  | 'wallet_tip_sent'
  | 'private_rate_label'
  | 'private_terminated_funds'
  | 'error_unauthorized';

export interface MarketConfig {
  countryCode: string;
  enabled: boolean;
  defaultLocale: SupportedLocale;
  currencyCode: 'TEST';
  requiresAgeVerification: boolean;
}

export interface MarketAccessResult {
  allowed: boolean;
  countryCode: string;
  reason?: string;
}

export type TranslationDictionary = Record<TranslationKey, string>;

export interface I18nContextResponse {
  locale: SupportedLocale;
  countryCode: string;
  isAllowedMarket: boolean;
  currency: 'TEST';
  marketConfig?: MarketConfig;
  notice?: string;
}

export interface TranslationBundleResponse {
  locale: SupportedLocale;
  translations: TranslationDictionary;
}
