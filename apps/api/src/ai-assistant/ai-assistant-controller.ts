/**
 * apps/api/src/ai-assistant/ai-assistant-controller.ts
 * Controlador HTTP para traducción opt-in y asistente creativo para creadores - Fase 20.B
 */

import { AiAssistantEngine } from './ai-assistant-engine.ts';
import type {
  AiTranslationResponse,
  CreatorAssistantField,
  CreatorAssistantTone,
  CreatorProfileSuggestionResponse,
  SupportedTranslationLocale,
  TranslationOptInConfig,
} from './types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';
import type { AuthSessionPayload } from '../auth/types.ts';

export interface HttpHandlerResult<T> {
  status: number;
  body: ApiResponse<T> | ApiErrorResponse;
}

export interface SetOptInInput {
  enabled?: boolean;
  targetLocale?: SupportedTranslationLocale;
}

export interface TranslateTextInput {
  text?: string;
  sourceLocale?: SupportedTranslationLocale;
  targetLocale?: SupportedTranslationLocale;
}

export interface GenerateSuggestionsInput {
  category?: string;
  tone?: CreatorAssistantTone;
  targetField?: CreatorAssistantField;
  keywords?: string[];
}

export class AiAssistantController {
  private readonly engine: AiAssistantEngine;

  constructor(engine?: AiAssistantEngine) {
    this.engine = engine ?? new AiAssistantEngine();
  }

  public getEngine(): AiAssistantEngine {
    return this.engine;
  }

  /**
   * POST /api/assistant/translation/opt-in - Configura la activación voluntaria de traducción en tiempo real.
   */
  public handleSetTranslationOptIn(
    session: AuthSessionPayload | undefined,
    input: SetOptInInput,
  ): HttpHandlerResult<TranslationOptInConfig> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión para configurar la traducción asistida.',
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

    if (typeof input.enabled !== 'boolean') {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: "El parámetro 'enabled' es obligatorio y debe ser un valor booleano.",
          },
        },
      };
    }

    const locale = input.targetLocale ?? 'es';
    if (locale !== 'es' && locale !== 'en' && locale !== 'pt') {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: "Idioma no soportado. Idiomas válidos: 'es', 'en', 'pt'.",
          },
        },
      };
    }

    const saved = this.engine.setTranslationOptIn({
      userId: session.userId,
      enabled: input.enabled,
      targetLocale: locale,
    });

    return {
      status: 200,
      body: {
        success: true,
        data: saved,
      },
    };
  }

  /**
   * GET /api/assistant/translation/opt-in - Consulta la configuración de traducción opt-in del usuario.
   */
  public handleGetTranslationOptIn(
    session: AuthSessionPayload | undefined,
  ): HttpHandlerResult<TranslationOptInConfig> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida.',
          },
        },
      };
    }

    const current = this.engine.getTranslationOptIn(session.userId) ?? {
      userId: session.userId,
      enabled: false,
      targetLocale: 'es',
    };

    return {
      status: 200,
      body: {
        success: true,
        data: current,
      },
    };
  }

  /**
   * POST /api/assistant/translate - Traduce texto si el usuario tiene opt-in o si solicita traducción explícita.
   */
  public async handleTranslateText(
    session: AuthSessionPayload | undefined,
    input: TranslateTextInput,
  ): Promise<HttpHandlerResult<AiTranslationResponse>> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Inicie sesión para utilizar la traducción en vivo.',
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

    if (!input.text || typeof input.text !== 'string' || input.text.trim().length === 0) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El texto a traducir no puede estar vacío.',
          },
        },
      };
    }

    if (input.text.length > 1000) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El texto excede el límite máximo permitido de 1000 caracteres.',
          },
        },
      };
    }

    // Comprobación de opt-in: determinar idioma objetivo
    const userOptIn = this.engine.getTranslationOptIn(session.userId);
    const targetLocale = input.targetLocale ?? userOptIn?.targetLocale ?? 'es';

    const translation = await this.engine.translateText({
      text: input.text.trim(),
      sourceLocale: input.sourceLocale,
      targetLocale,
    });

    return {
      status: 200,
      body: {
        success: true,
        data: translation,
      },
    };
  }

  /**
   * POST /api/assistant/creator/suggestions - Genera sugerencias no explícitas de bio, títulos o mensajes (exclusivo Creadores).
   */
  public async handleGenerateCreatorSuggestions(
    session: AuthSessionPayload | undefined,
    input: GenerateSuggestionsInput,
  ): Promise<HttpHandlerResult<CreatorProfileSuggestionResponse>> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida para acceder al asistente de creadores.',
          },
        },
      };
    }

    // Salvaguarda RBAC: solo creadores verificados o administradores
    if (session.role !== 'MODEL' && session.role !== 'ADMIN') {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Acceso restringido exclusivamente a creadores y administradores.',
          },
        },
      };
    }

    if (session.role === 'MODEL' && session.kycStatus !== 'APPROVED') {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'KYC_REQUIRED',
            message: 'Se requiere verificación KYC aprobada para utilizar el asistente de perfil.',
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

    const validTones: CreatorAssistantTone[] = [
      'FRIENDLY',
      'GLAMOROUS',
      'MYSTERIOUS',
      'PLAYFUL',
      'PROFESSIONAL',
    ];

    const tone = input.tone ?? 'FRIENDLY';
    if (!validTones.includes(tone)) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: `Tono inválido. Opciones disponibles: ${validTones.join(', ')}.`,
          },
        },
      };
    }

    const validFields: CreatorAssistantField[] = ['BIO', 'STREAM_TITLE', 'WELCOME_MESSAGE'];
    const targetField = input.targetField ?? 'BIO';
    if (!validFields.includes(targetField)) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: `Campo objetivo inválido. Opciones disponibles: ${validFields.join(', ')}.`,
          },
        },
      };
    }

    const suggestions = await this.engine.generateCreatorSuggestions({
      creatorId: session.userId,
      category: input.category,
      tone,
      targetField,
      keywords: input.keywords,
    });

    return {
      status: 200,
      body: {
        success: true,
        data: suggestions,
      },
    };
  }
}
