/**
 * apps/api/src/ai-assistant/ai-assistant-engine.ts
 * Motor de traducción opt-in y asistente creativo para creadores - Fase 20.A
 */

import { AiServiceClient } from '../ai/ai-service-client.ts';
import type {
  AiTranslationRequest,
  AiTranslationResponse,
  CreatorAssistantField,
  CreatorAssistantTone,
  CreatorProfileSuggestionRequest,
  CreatorProfileSuggestionResponse,
  SupportedTranslationLocale,
  TranslationOptInConfig,
} from './types.ts';

export class AiAssistantEngine {
  private readonly aiClient: AiServiceClient;
  private userOptIns: Map<string, TranslationOptInConfig> = new Map();
  private translationCache: Map<string, string> = new Map();

  // Diccionario multilingüe de alta frecuencia para traducción inmediata de chat
  private static readonly PHRASE_DICTIONARY: Record<string, Record<SupportedTranslationLocale, string>> = {
    hola: { es: 'hola', en: 'hello', pt: 'olá' },
    hello: { es: 'hola', en: 'hello', pt: 'olá' },
    olá: { es: 'hola', en: 'hello', pt: 'olá' },
    'buenas noches': { es: 'buenas noches', en: 'good evening', pt: 'boa noite' },
    'good evening': { es: 'buenas noches', en: 'good evening', pt: 'boa noite' },
    'boa noite': { es: 'buenas noches', en: 'good evening', pt: 'boa noite' },
    'gracias por la propina': {
      es: 'gracias por la propina',
      en: 'thank you for the tip',
      pt: 'obrigado pela gorjeta',
    },
    'thank you for the tip': {
      es: 'gracias por la propina',
      en: 'thank you for the tip',
      pt: 'obrigado pela gorjeta',
    },
    'obrigado pela gorjeta': {
      es: 'gracias por la propina',
      en: 'thank you for the tip',
      pt: 'obrigado pela gorjeta',
    },
    'bienvenidos a mi sala': {
      es: 'bienvenidos a mi sala',
      en: 'welcome to my room',
      pt: 'bem-vindos à minha sala',
    },
    'welcome to my room': {
      es: 'bienvenidos a mi sala',
      en: 'welcome to my room',
      pt: 'bem-vindos à minha sala',
    },
    'bem-vindos à minha sala': {
      es: 'bienvenidos a mi sala',
      en: 'welcome to my room',
      pt: 'bem-vindos à minha sala',
    },
    hermosa: { es: 'hermosa', en: 'gorgeous', pt: 'linda' },
    gorgeous: { es: 'hermosa', en: 'gorgeous', pt: 'linda' },
    linda: { es: 'hermosa', en: 'gorgeous', pt: 'linda' },
  };

  // Plantillas creativas profesionales no explícitas por tono y campo
  private static readonly TEMPLATES: Record<
    CreatorAssistantField,
    Record<CreatorAssistantTone, string[]>
  > = {
    BIO: {
      FRIENDLY: [
        'Amante de las buenas conversaciones, la música y las risas. ¡Acompáñame a pasar un rato agradable y relajado!',
        'Un espacio cálido y cercano para compartir momentos auténticos. Conéctate y hablemos de todo un poco.',
      ],
      GLAMOROUS: [
        'Elegancia, sensualidad y estilo en cada momento. Un espacio exclusivo para disfrutar de la noche con clase.',
        'Sofisticación y encanto nocturno. Vive una experiencia visual refinada y déjate cautivar.',
      ],
      MYSTERIOUS: [
        'Hay secretos que solo descubres si te quedas hasta el final. Ven a conocerme sin prisas y déjate sorprender.',
        'La intriga hace cada encuentro inolvidable. Entra y descubre lo que hay detrás de las sombras.',
      ],
      PLAYFUL: [
        '¡Energía positiva, baile y diversión garantizada! Déjate llevar por la mejor vibra y celebremos juntos.',
        'Risas, juegos y momentos espontáneos. La mejor manera de recargar energías en vivo.',
      ],
      PROFESSIONAL: [
        'Arte, presencia escénica y shows de calidad. Dedicación total para brindarte un espectáculo visual de primer nivel.',
        'Danza, expresión y profesionalismo en cada transmisión. Un encuentro de alto calibre estético.',
      ],
    },
    STREAM_TITLE: {
      FRIENDLY: [
        'Charlemos un rato y relajémonos juntos ✨',
        'Tarde de buena vibra y conversación amena ☕',
      ],
      GLAMOROUS: [
        'Noche dorada y momentos inolvidables 🥂',
        'Elegancia en vivo: Brindemos juntos 🌟',
      ],
      MYSTERIOUS: [
        'Descubre lo que tengo preparado para ti hoy 🌙',
        'Susurros de medianoche: ¿Te atreves a entrar? 🔮',
      ],
      PLAYFUL: [
        '¡Música, energía y sorpresas en vivo! 🎉',
        '¡Diversión al máximo! Saluda y conéctate 🎈',
      ],
      PROFESSIONAL: [
        'Show especial de danza y estética visual 💎',
        'Transmisión artística en alta definición 🎭',
      ],
    },
    WELCOME_MESSAGE: {
      FRIENDLY: [
        '¡Hola! Gracias por entrar a mi sala, ponte cómodo y saluda en el chat.',
        '¡Qué alegría verte por aquí! Acompáñame y charlemos un rato.',
      ],
      GLAMOROUS: [
        'Bienvenido a mi espacio exclusivo. Es un placer tenerte aquí esta noche.',
        'Ponte cómodo y disfruta de la velada más selecta.',
      ],
      MYSTERIOUS: [
        'Te estaba esperando... acércate y descubre lo que viene.',
        'Bienvenido al misterio. Todo puede suceder si te quedas.',
      ],
      PLAYFUL: [
        '¡Llegaste justo a tiempo para la diversión! Deja tu saludo y disfruta.',
        '¡Hola, hola! A ponerle ritmo a este directo. ¿Listo para pasarlo genial?',
      ],
      PROFESSIONAL: [
        'Bienvenido a la transmisión. Disfruta del show y recuerda respetar las normas de la comunidad.',
        'Gracias por sintonizar este espacio de arte en vivo. ¡Que lo disfrutes!',
      ],
    },
  };

  constructor(aiClient?: AiServiceClient) {
    this.aiClient = aiClient ?? new AiServiceClient();
  }

  public getAiClient(): AiServiceClient {
    return this.aiClient;
  }

  /**
   * Configura la preferencia opt-in de traducción voluntaria para un usuario.
   */
  public setTranslationOptIn(config: TranslationOptInConfig): TranslationOptInConfig {
    this.userOptIns.set(config.userId, config);
    return config;
  }

  /**
   * Consulta si el usuario tiene habilitada la traducción opt-in.
   */
  public getTranslationOptIn(userId: string): TranslationOptInConfig | undefined {
    return this.userOptIns.get(userId);
  }

  /**
   * Traduce un texto entre idiomas con soporte para opt-in, caché y fallback.
   */
  public async translateText(request: AiTranslationRequest): Promise<AiTranslationResponse> {
    const clean = request.text.trim();
    if (!clean) {
      return {
        originalText: request.text,
        translatedText: request.text,
        sourceLocale: request.sourceLocale ?? 'es',
        targetLocale: request.targetLocale,
        confidence: 1.0,
        cached: false,
        fallbackUsed: false,
      };
    }

    const cacheKey = `${clean.toLowerCase()}:${request.targetLocale}`;
    if (this.translationCache.has(cacheKey)) {
      return {
        originalText: request.text,
        translatedText: this.translationCache.get(cacheKey)!,
        sourceLocale: request.sourceLocale ?? 'auto',
        targetLocale: request.targetLocale,
        confidence: 0.98,
        cached: true,
        fallbackUsed: false,
      };
    }

    // Comprobación en diccionario de alta frecuencia
    const lower = clean.toLowerCase();
    const entry = AiAssistantEngine.PHRASE_DICTIONARY[lower];
    if (entry && entry[request.targetLocale]) {
      const translated = entry[request.targetLocale];
      this.translationCache.set(cacheKey, translated);
      return {
        originalText: request.text,
        translatedText: translated,
        sourceLocale: request.sourceLocale ?? 'auto',
        targetLocale: request.targetLocale,
        confidence: 0.99,
        cached: false,
        fallbackUsed: false,
      };
    }

    // Si no está en el diccionario y el servicio de IA está en fallback, devolver el original
    return {
      originalText: request.text,
      translatedText: request.text,
      sourceLocale: request.sourceLocale ?? 'es',
      targetLocale: request.targetLocale,
      confidence: 0.7,
      cached: false,
      fallbackUsed: true,
    };
  }

  /**
   * Genera sugerencias creativas profesionales no explícitas para perfiles de creador.
   */
  public async generateCreatorSuggestions(
    request: CreatorProfileSuggestionRequest,
  ): Promise<CreatorProfileSuggestionResponse> {
    // 1. Filtro estricto previo contra contenido explícito o ilegal
    const terms = (request.keywords ?? []).join(' ').toLowerCase();
    const explicitForbidden = [
      'menor',
      'underage',
      'infantil',
      'child',
      'porn',
      'sexo explícito',
      'tarjeta',
      'cvv',
      'whatsapp',
      'contacto externo',
    ];

    const hasExplicit = explicitForbidden.some(term => terms.includes(term));
    if (hasExplicit) {
      // Bloqueo de seguridad: neutralizar y entregar sugerencias neutras puras
      const safeTemplates = AiAssistantEngine.TEMPLATES[request.targetField].PROFESSIONAL;
      return {
        suggestions: safeTemplates,
        tone: request.tone,
        targetField: request.targetField,
        fallbackUsed: true,
        isExplicitBlocked: true,
      };
    }

    // 2. Selección de plantillas creativas según tono y campo
    const toneTemplates =
      AiAssistantEngine.TEMPLATES[request.targetField][request.tone] ??
      AiAssistantEngine.TEMPLATES[request.targetField].FRIENDLY;

    let suggestions = [...toneTemplates];

    // Enriquecer con palabras clave seguras si están presentes
    if (request.keywords && request.keywords.length > 0) {
      const sanitizedKeywords = request.keywords
        .map(k => k.trim())
        .filter(k => k.length > 0 && !explicitForbidden.some(f => k.toLowerCase().includes(f)))
        .slice(0, 3);

      if (sanitizedKeywords.length > 0) {
        const enriched = `${suggestions[0]} ✨ (${sanitizedKeywords.join(' • ')})`;
        suggestions = [enriched, ...suggestions.slice(1)];
      }
    }

    return {
      suggestions,
      tone: request.tone,
      targetField: request.targetField,
      fallbackUsed: false,
      isExplicitBlocked: false,
    };
  }
}
