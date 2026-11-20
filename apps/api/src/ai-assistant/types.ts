/**
 * apps/api/src/ai-assistant/types.ts
 * Tipos y contratos para traducción opt-in y asistente creativo para creadores - Fase 20.A
 */

export type SupportedTranslationLocale = 'es' | 'en' | 'pt';

export interface TranslationOptInConfig {
  userId: string;
  enabled: boolean;
  targetLocale: SupportedTranslationLocale;
}

export interface AiTranslationRequest {
  text: string;
  sourceLocale?: SupportedTranslationLocale;
  targetLocale: SupportedTranslationLocale;
}

export interface AiTranslationResponse {
  originalText: string;
  translatedText: string;
  sourceLocale: string;
  targetLocale: SupportedTranslationLocale;
  confidence: number;
  cached: boolean;
  fallbackUsed: boolean;
}

export type CreatorAssistantTone =
  | 'FRIENDLY'
  | 'GLAMOROUS'
  | 'MYSTERIOUS'
  | 'PLAYFUL'
  | 'PROFESSIONAL';

export type CreatorAssistantField = 'BIO' | 'STREAM_TITLE' | 'WELCOME_MESSAGE';

export interface CreatorProfileSuggestionRequest {
  creatorId: string;
  category?: string;
  tone: CreatorAssistantTone;
  targetField: CreatorAssistantField;
  keywords?: string[];
}

export interface CreatorProfileSuggestionResponse {
  suggestions: string[];
  tone: CreatorAssistantTone;
  targetField: CreatorAssistantField;
  fallbackUsed: boolean;
  isExplicitBlocked: boolean;
}
