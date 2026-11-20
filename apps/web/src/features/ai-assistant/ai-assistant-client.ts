/**
 * apps/web/src/features/ai-assistant/ai-assistant-client.ts
 * Cliente frontend para traducción opt-in y asistente creativo para creadores - Fase 20.C
 */

import type { AiAssistantController } from '../../../../api/src/ai-assistant/ai-assistant-controller.ts';
import type {
  CreatorAssistantField,
  CreatorAssistantTone,
  SupportedTranslationLocale,
  TranslationOptInConfig,
} from '../../../../api/src/ai-assistant/types.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

export interface AiAssistantClientOptions {
  controller: AiAssistantController;
  session?: AuthSessionPayload;
}

export type ErrorListener = (error: string) => void;

export class AiAssistantClient {
  private controller: AiAssistantController;
  private session?: AuthSessionPayload;
  private errorListeners: Set<ErrorListener> = new Set();
  private optInConfig: TranslationOptInConfig = {
    userId: '',
    enabled: false,
    targetLocale: 'es',
  };

  constructor(options: AiAssistantClientOptions) {
    this.controller = options.controller;
    this.session = options.session;
    if (this.session) {
      this.optInConfig.userId = this.session.userId;
    }
  }

  public setSession(session: AuthSessionPayload | undefined): void {
    this.session = session;
    if (this.session) {
      this.optInConfig.userId = this.session.userId;
    }
  }

  public onError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  private notifyError(message: string): void {
    for (const listener of this.errorListeners) {
      listener(message);
    }
  }

  /**
   * Configura la preferencia de traducción opt-in voluntaria.
   */
  public async setOptIn(
    enabled: boolean,
    targetLocale: SupportedTranslationLocale,
  ): Promise<TranslationOptInConfig | null> {
    const res = this.controller.handleSetTranslationOptIn(this.session, { enabled, targetLocale });
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    this.optInConfig = res.body.data;
    return this.optInConfig;
  }

  /**
   * Obtiene la configuración actual de traducción opt-in.
   */
  public async getOptIn(): Promise<TranslationOptInConfig> {
    const res = this.controller.handleGetTranslationOptIn(this.session);
    if (res.body.success) {
      this.optInConfig = res.body.data;
    }
    return this.optInConfig;
  }

  /**
   * Traduce un mensaje de chat si el opt-in está activo o si se pide explícitamente.
   */
  public async translateMessage(
    text: string,
    sourceLocale?: SupportedTranslationLocale,
    targetLocale?: SupportedTranslationLocale,
  ): Promise<string> {
    if (!this.optInConfig.enabled && !targetLocale) {
      return text;
    }

    const res = await this.controller.handleTranslateText(this.session, {
      text,
      sourceLocale,
      targetLocale: targetLocale ?? this.optInConfig.targetLocale,
    });

    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return text;
    }

    return res.body.data.translatedText;
  }

  /**
   * Genera sugerencias creativas profesionales no explícitas para perfiles de creador.
   */
  public async generateSuggestions(
    field: CreatorAssistantField,
    tone: CreatorAssistantTone,
    keywords?: string[],
  ): Promise<{ suggestions: string[]; isExplicitBlocked: boolean } | null> {
    const res = await this.controller.handleGenerateCreatorSuggestions(this.session, {
      targetField: field,
      tone,
      keywords,
    });

    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }

    return {
      suggestions: res.body.data.suggestions,
      isExplicitBlocked: res.body.data.isExplicitBlocked,
    };
  }

  /**
   * Renderiza el control accesible de opt-in de traducción para el chat (WCAG 2.2 AA).
   */
  public renderTranslationOptInToggleHtml(id = 'chat-translation-optin'): string {
    const isChecked = this.optInConfig.enabled;
    const currentLocale = this.optInConfig.targetLocale;

    return `
      <div id="${id}" class="translation-optin-toolbar" role="region" aria-label="Ajustes de traducción en vivo">
        <label class="toggle-switch" for="toggle-input-${id}">
          <input
            type="checkbox"
            id="toggle-input-${id}"
            role="switch"
            aria-checked="${isChecked}"
            ${isChecked ? 'checked' : ''}
            data-action="toggle-translation"
          />
          <span class="toggle-slider" aria-hidden="true"></span>
          <span class="toggle-label">Traducir chat al:</span>
        </label>

        <select
          id="select-locale-${id}"
          class="select-sm select-locale"
          aria-label="Idioma de destino para traducción"
          data-action="change-target-locale"
          ${!isChecked ? 'disabled' : ''}
        >
          <option value="es" ${currentLocale === 'es' ? 'selected' : ''}>Español (ES)</option>
          <option value="en" ${currentLocale === 'en' ? 'selected' : ''}>English (EN)</option>
          <option value="pt" ${currentLocale === 'pt' ? 'selected' : ''}>Português (PT)</option>
        </select>
      </div>
    `.trim();
  }

  /**
   * Renderiza el widget accesible del asistente creativo de perfil en Studio (WCAG 2.2 AA).
   */
  public renderCreatorAssistantWidgetHtml(options: {
    field: CreatorAssistantField;
    tone: CreatorAssistantTone;
    suggestions: string[];
    isExplicitBlocked?: boolean;
  }): string {
    const fieldTitles: Record<CreatorAssistantField, string> = {
      BIO: 'Biografía del Perfil',
      STREAM_TITLE: 'Título de la Transmisión',
      WELCOME_MESSAGE: 'Mensaje de Bienvenida al Chat',
    };

    const tones: CreatorAssistantTone[] = [
      'FRIENDLY',
      'GLAMOROUS',
      'MYSTERIOUS',
      'PLAYFUL',
      'PROFESSIONAL',
    ];

    const tonePillsHtml = tones
      .map(t => {
        const isCurrent = t === options.tone;
        return `
          <button
            type="button"
            class="tone-pill ${isCurrent ? 'active' : ''}"
            data-tone="${t}"
            aria-pressed="${isCurrent}"
            aria-label="Tono ${t}"
          >
            ${t}
          </button>
        `.trim();
      })
      .join('\n');

    const safetyNoticeHtml = options.isExplicitBlocked
      ? `
        <div class="safety-alert" role="alert" aria-live="polite">
          <span class="alert-icon" aria-hidden="true">🛡️</span>
          <span>Términos explícitos neutralizados. Se aplicaron plantillas profesionales seguras.</span>
        </div>
      `.trim()
      : '';

    const suggestionsListHtml = options.suggestions
      .map((s, idx) => {
        return `
          <li class="suggestion-item" role="listitem">
            <p class="suggestion-text">${s}</p>
            <button
              type="button"
              class="button button-sm button-secondary apply-suggestion-btn"
              data-suggestion="${s.replace(/"/g, '&quot;')}"
              aria-label="Aplicar sugerencia ${idx + 1}"
            >
              Usar esta
            </button>
          </li>
        `.trim();
      })
      .join('\n');

    return `
      <section class="creator-assistant-panel" role="region" aria-labelledby="assistant-title">
        <div class="assistant-header">
          <div class="assistant-title-group">
            <span class="ai-sparkle-icon" aria-hidden="true">✨</span>
            <h3 id="assistant-title" class="assistant-heading">Asistente Creativo: ${fieldTitles[options.field]}</h3>
          </div>
          <span class="badge badge-subtle">No Explícito / Ético</span>
        </div>

        ${safetyNoticeHtml}

        <div class="tones-selector-group" role="toolbar" aria-label="Seleccionar tono creativo">
          ${tonePillsHtml}
        </div>

        <ul class="suggestions-list" role="list" aria-label="Sugerencias generadas">
          ${suggestionsListHtml}
        </ul>
      </section>
    `.trim();
  }
}
