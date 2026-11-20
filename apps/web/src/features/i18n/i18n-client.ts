/**
 * apps/web/src/features/i18n/i18n-client.ts
 * Cliente frontend para internacionalización (ES/EN/PT), control de mercado y pantallas accesibles - Fase 17.C
 */

import type { I18nController } from '../../../../api/src/i18n/i18n-controller.ts';
import type {
  MarketConfig,
  SupportedLocale,
  TranslationDictionary,
  TranslationKey,
} from '../../../../api/src/i18n/types.ts';

export interface I18nClientOptions {
  controller: I18nController;
  initialLocale?: SupportedLocale;
  countryCode?: string;
}

export type LocaleListener = (locale: SupportedLocale) => void;
export type ErrorListener = (error: string) => void;

export class I18nClient {
  private readonly controller: I18nController;
  private currentLocale: SupportedLocale = 'es';
  private currentCountryCode: string = 'CO';
  private isAllowedMarket: boolean = true;
  private marketConfig?: MarketConfig;
  private translations: TranslationDictionary;

  private localeListeners: Set<LocaleListener> = new Set();
  private errorListeners: Set<ErrorListener> = new Set();

  constructor(options: I18nClientOptions) {
    this.controller = options.controller;
    this.currentLocale = options.initialLocale ?? 'es';
    this.currentCountryCode = options.countryCode ?? 'CO';

    // Cargar diccionario inicial desde el backend/controlador
    const initialDictRes = this.controller.handleGetTranslations(this.currentLocale);
    if (initialDictRes.body.success) {
      this.translations = initialDictRes.body.data.translations;
    } else {
      throw new Error('Error al cargar diccionario de internacionalización.');
    }
  }

  /**
   * Inicializa el contexto de mercado e idioma resolviendo geobloqueo en servidor.
   */
  public async init(params: {
    countryCode?: string;
    langQuery?: string;
    userPreference?: string;
    acceptLanguageHeader?: string;
  } = {}): Promise<boolean> {
    const res = this.controller.handleResolveContext({
      countryCode: params.countryCode ?? this.currentCountryCode,
      langQuery: params.langQuery,
      userPreference: params.userPreference,
      acceptLanguageHeader: params.acceptLanguageHeader,
    });

    if (!res.body.success) {
      this.isAllowedMarket = false;
      this.currentCountryCode = (res.body.error.details as Record<string, unknown>)?.countryCode as string ?? 'UNKNOWN';
      const resolved = (res.body.error.details as Record<string, unknown>)?.resolvedLocale as SupportedLocale;
      if (resolved && (resolved === 'es' || resolved === 'en' || resolved === 'pt')) {
        this.setLocale(resolved);
      }
      this.notifyError(res.body.error.message);
      return false;
    }

    this.isAllowedMarket = true;
    this.currentCountryCode = res.body.data.countryCode;
    this.marketConfig = res.body.data.marketConfig;
    this.setLocale(res.body.data.locale);
    return true;
  }

  public getLocale(): SupportedLocale {
    return this.currentLocale;
  }

  public getCountryCode(): string {
    return this.currentCountryCode;
  }

  public isMarketAllowed(): boolean {
    return this.isAllowedMarket;
  }

  public getMarketConfig(): MarketConfig | undefined {
    return this.marketConfig;
  }

  /**
   * Cambia el idioma activo, actualiza traducciones y notifica a observadores reactivos.
   */
  public setLocale(locale: SupportedLocale): void {
    const res = this.controller.handleGetTranslations(locale);
    if (res.body.success) {
      this.currentLocale = res.body.data.locale;
      this.translations = res.body.data.translations;
      this.notifyLocale();
    }
  }

  /**
   * Traduce una clave con soporte para interpolación de parámetros.
   */
  public t(key: TranslationKey, params?: Record<string, string | number>): string {
    let text = this.translations[key] || key;
    if (params) {
      for (const [pKey, pVal] of Object.entries(params)) {
        text = text.replace(new RegExp(`\\{${pKey}\\}`, 'g'), String(pVal));
      }
    }
    return text;
  }

  /**
   * Formatea un monto de créditos TEST según el locale activo.
   */
  public formatCredits(amount: number): string {
    const res = this.controller.handleFormatCredits(amount, this.currentLocale);
    if (res.body.success) {
      return res.body.data.formatted;
    }
    return `${amount} TEST`;
  }

  /**
   * Suscribe a cambios de idioma.
   */
  public onLocaleChange(listener: LocaleListener): () => void {
    this.localeListeners.add(listener);
    return () => this.localeListeners.delete(listener);
  }

  /**
   * Suscribe a notificaciones de error.
   */
  public onError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  private notifyLocale(): void {
    for (const listener of this.localeListeners) {
      listener(this.currentLocale);
    }
  }

  private notifyError(message: string): void {
    for (const listener of this.errorListeners) {
      listener(message);
    }
  }

  /**
   * Renderiza el selector de idiomas con atributos accesibles WCAG 2.2 AA.
   */
  public renderLanguageSelectorHtml(id = 'language-selector'): string {
    const locales: Array<{ code: SupportedLocale; label: string; flag: string }> = [
      { code: 'es', label: 'Español', flag: '🇨🇴' },
      { code: 'en', label: 'English', flag: '🇺🇸' },
      { code: 'pt', label: 'Português', flag: '🇧🇷' },
    ];

    const buttonsHtml = locales
      .map(loc => {
        const isCurrent = this.currentLocale === loc.code;
        return `
        <button
          type="button"
          class="lang-pill ${isCurrent ? 'active' : ''}"
          data-locale="${loc.code}"
          aria-pressed="${isCurrent}"
          aria-label="${loc.label} (${loc.code.toUpperCase()})"
        >
          <span class="lang-flag" aria-hidden="true">${loc.flag}</span>
          <span class="lang-text">${loc.label}</span>
        </button>
      `.trim();
      })
      .join('\n');

    return `
      <nav id="${id}" class="language-nav" aria-label="${this.t('compliance_age_title')} - Selector de idioma">
        <div class="language-pills-group" role="toolbar" aria-label="Idiomas disponibles">
          ${buttonsHtml}
        </div>
      </nav>
    `.trim();
  }

  /**
   * Renderiza la pantalla formal y amigable de geobloqueo territorial (WCAG 2.2 AA).
   */
  public renderGeoBlockedScreenHtml(): string {
    const title = this.t('compliance_age_title');
    const warning = this.t('compliance_geo_blocked');
    const selector = this.renderLanguageSelectorHtml('geoblock-lang-nav');

    return `
      <main class="geoblocked-layout" role="main" aria-labelledby="geoblock-title">
        <div class="geoblocked-card" role="region" aria-label="Restricción Territorial">
          <div class="geoblocked-header">
            <div class="geoblocked-badge" aria-hidden="true">🔒 GEO-RESTRICTED</div>
            <h1 id="geoblock-title" class="geoblocked-title">${title}</h1>
          </div>
          <div class="geoblocked-body" role="alert" aria-live="assertive">
            <p class="geoblocked-message">${warning}</p>
            <p class="geoblocked-details">
              País detectado: <strong>${this.currentCountryCode}</strong>.
              El servicio opera con exclusividad y regulación estricta en el territorio de <strong>Colombia (CO)</strong>.
            </p>
          </div>
          <div class="geoblocked-footer">
            ${selector}
          </div>
        </div>
      </main>
    `.trim();
  }
}
