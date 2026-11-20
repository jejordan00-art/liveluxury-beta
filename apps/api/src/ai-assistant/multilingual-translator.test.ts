/**
 * apps/api/src/ai-assistant/multilingual-translator.test.ts
 * Pruebas unitarias de Traducción Automática Multilingüe (10 idiomas) y Subtítulos en Vivo
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MultilingualTranslatorEngine } from './multilingual-translator.ts';

describe('Traducción Automática Multilingüe para Modelos y Espectadores (10 Idiomas)', () => {
  it('detecta el idioma automáticamente y traduce entre los 10 idiomas preservando el original inmutable', () => {
    const engine = new MultilingualTranslatorEngine();

    const enToEs = engine.translateChatMessage({
      messageId: 'msg_01',
      senderId: 'usr_john_us',
      senderName: 'John_NY',
      channel: 'PUBLIC_CHAT',
      text: 'Hello, how are you?',
      targetLanguage: 'es'
    });

    assert.equal(enToEs.detectedSourceLanguage, 'en');
    assert.equal(enToEs.originalText, 'Hello, how are you?');
    assert.equal(enToEs.translatedText, 'Hola, ¿cómo estás?');
    assert.equal(enToEs.wasTranslated, true);

    // Traducción de Español a Japonés y Francés para espectadores internacionales
    const esToJa = engine.translateChatMessage({
      messageId: 'msg_02',
      senderId: 'usr_model_valentina',
      senderName: 'Valentina',
      channel: 'MODEL_ANNOUNCEMENT',
      text: 'Bienvenidos a mi sala en vivo',
      sourceLanguage: 'es',
      targetLanguage: 'ja'
    });
    assert.equal(esToJa.translatedText, '私のライブルームへようこそ');
  });

  it('NO traduce ni altera nombres de usuario (@user), comandos (/wheel, /dice) ni montos de tokens (45 TEST)', () => {
    const engine = new MultilingualTranslatorEngine();

    const res = engine.translateChatMessage({
      messageId: 'msg_03',
      senderId: 'usr_vip',
      senderName: 'VIP_Fan',
      channel: 'PUBLIC_CHAT',
      text: '@valentina_cams thank you for the tip 45 TEST /wheel',
      sourceLanguage: 'en',
      targetLanguage: 'es'
    });

    assert.ok(res.translatedText.includes('@valentina_cams'));
    assert.ok(res.translatedText.includes('45 TEST'));
    assert.ok(res.translatedText.includes('/wheel'));
    assert.ok(res.translatedText.includes('¡Gracias por la propina!'));
  });

  it('protege la privacidad de mensajes privados (Whispers) sin consentimiento y mantiene vivo el chat ante caída del proveedor', () => {
    const engine = new MultilingualTranslatorEngine();

    // Sin consentimiento en mensaje privado: no se envía a proveedor externo
    const noConsent = engine.translateChatMessage({
      messageId: 'msg_04',
      senderId: 'usr_01',
      senderName: 'Viewer1',
      channel: 'PRIVATE_WHISPER',
      text: 'Hello, how are you?',
      targetLanguage: 'es',
      privateConsentGranted: false
    });
    assert.equal(noConsent.wasTranslated, false);
    assert.equal(noConsent.translatedText, 'Hello, how are you?');

    // Caída simulada del proveedor: fallback sin interrumpir el chat
    const outage = engine.translateChatMessage({
      messageId: 'msg_05',
      senderId: 'usr_01',
      senderName: 'Viewer1',
      channel: 'PUBLIC_CHAT',
      text: 'Hello, how are you?',
      targetLanguage: 'es',
      simulateProviderOutage: true
    });
    assert.equal(outage.providerUsed, 'FALLBACK_ORIGINAL');
    assert.equal(outage.translatedText, 'Hello, how are you?');
  });

  it('genera subtítulos traducidos en vivo solo cuando la modelo otorga consentimiento de audio', () => {
    const engine = new MultilingualTranslatorEngine();

    assert.throws(() => {
      engine.generateLiveAudioSubtitle({
        roomId: 'room_valentina',
        speakerName: 'Valentina',
        spokenLanguage: 'es',
        transcript: 'Bienvenidos a mi sala en vivo',
        targetLanguage: 'en',
        modelAudioConsentGranted: false
      });
    }, /MODEL_AUDIO_SUBTITLE_CONSENT_REQUIRED/);

    const sub = engine.generateLiveAudioSubtitle({
      roomId: 'room_valentina',
      speakerName: 'Valentina',
      spokenLanguage: 'es',
      transcript: 'Bienvenidos a mi sala en vivo',
      targetLanguage: 'en',
      modelAudioConsentGranted: true
    });
    assert.equal(sub.translatedSubtitle, 'Welcome to my live room');
    assert.ok(sub.latencyMs <= 300);
  });
});
