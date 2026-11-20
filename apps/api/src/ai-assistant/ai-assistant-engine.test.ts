import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AiAssistantEngine } from './ai-assistant-engine.ts';

describe('Fase 20.A - Motor de traducción opt-in y asistente creativo para creadores', () => {
  it('gestiona preferencias opt-in de traducción por usuario', () => {
    const engine = new AiAssistantEngine();

    const config = engine.setTranslationOptIn({
      userId: 'usr_viewer_optin',
      enabled: true,
      targetLocale: 'en',
    });

    assert.equal(config.enabled, true);
    assert.equal(config.targetLocale, 'en');

    const retrieved = engine.getTranslationOptIn('usr_viewer_optin');
    assert.deepEqual(retrieved, config);

    const nonExistent = engine.getTranslationOptIn('usr_unknown');
    assert.equal(nonExistent, undefined);
  });

  it('traduce frases de chat, utiliza memoria caché y degrada con fallback para textos desconocidos', async () => {
    const engine = new AiAssistantEngine();

    // 1. Traducción directa es -> en
    const res1 = await engine.translateText({
      text: 'hola',
      sourceLocale: 'es',
      targetLocale: 'en',
    });

    assert.equal(res1.translatedText, 'hello');
    assert.equal(res1.cached, false);

    // 2. Traducción en caché
    const resCached = await engine.translateText({
      text: 'hola',
      sourceLocale: 'es',
      targetLocale: 'en',
    });

    assert.equal(resCached.translatedText, 'hello');
    assert.equal(resCached.cached, true);

    // 3. Traducción es -> pt
    const resPt = await engine.translateText({
      text: 'gracias por la propina',
      targetLocale: 'pt',
    });
    assert.equal(resPt.translatedText, 'obrigado pela gorjeta');

    // 4. Frase desconocida con fallback seguro (devuelve el original)
    const resFallback = await engine.translateText({
      text: 'Una frase muy específica que no está en caché',
      targetLocale: 'en',
    });
    assert.equal(resFallback.fallbackUsed, true);
    assert.equal(resFallback.translatedText, 'Una frase muy específica que no está en caché');
  });

  it('genera sugerencias de biografía, título y bienvenida según tono sin contenido explícito', async () => {
    const engine = new AiAssistantEngine();

    // Generar Bio Glamurosa
    const bioRes = await engine.generateCreatorSuggestions({
      creatorId: 'mod_1',
      tone: 'GLAMOROUS',
      targetField: 'BIO',
    });

    assert.equal(bioRes.isExplicitBlocked, false);
    assert.ok(bioRes.suggestions.length > 0);
    assert.ok(bioRes.suggestions[0].includes('Elegancia') || bioRes.suggestions[0].includes('Sofisticación'));

    // Generar Título de Transmisión Lúdico con keywords
    const titleRes = await engine.generateCreatorSuggestions({
      creatorId: 'mod_1',
      tone: 'PLAYFUL',
      targetField: 'STREAM_TITLE',
      keywords: ['baile', 'música'],
    });

    assert.equal(titleRes.isExplicitBlocked, false);
    assert.ok(titleRes.suggestions[0].includes('¡Música, energía y sorpresas en vivo!'));
    assert.ok(titleRes.suggestions[0].includes('baile • música'));

    // Generar Mensaje de Bienvenida Misterioso
    const welcomeRes = await engine.generateCreatorSuggestions({
      creatorId: 'mod_1',
      tone: 'MYSTERIOUS',
      targetField: 'WELCOME_MESSAGE',
    });

    assert.equal(welcomeRes.isExplicitBlocked, false);
    assert.ok(welcomeRes.suggestions[0].includes('esperando'));
  });

  it('bloquea términos explícitos o ilegales en keywords y neutraliza con plantillas seguras', async () => {
    const engine = new AiAssistantEngine();

    const blockedRes = await engine.generateCreatorSuggestions({
      creatorId: 'mod_2',
      tone: 'FRIENDLY',
      targetField: 'BIO',
      keywords: ['contenido infantil prohibido'],
    });

    assert.equal(blockedRes.isExplicitBlocked, true);
    assert.equal(blockedRes.fallbackUsed, true);
    // Debe entregar plantilla segura profesional sin rastro del término prohibido
    assert.ok(!blockedRes.suggestions[0].includes('infantil'));
    assert.ok(blockedRes.suggestions[0].includes('Arte, presencia escénica'));
  });
});
