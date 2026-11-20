import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AiAssistantClient } from './ai-assistant-client.ts';
import { AiAssistantController } from '../../../../api/src/ai-assistant/ai-assistant-controller.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

const mockCreatorSession: AuthSessionPayload = {
  userId: 'usr_creator_web',
  email: 'creator_web@example.com',
  username: 'web_creator',
  role: 'MODEL',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockViewerSession: AuthSessionPayload = {
  userId: 'usr_viewer_web',
  email: 'viewer_web@example.com',
  username: 'web_viewer',
  role: 'VIEWER',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'NOT_SUBMITTED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

describe('Fase 20.C - Cliente frontend de traducción opt-in y asistente de creadores', () => {
  it('gestiona opt-in de traducción voluntaria y traduce solo si está habilitado', async () => {
    const controller = new AiAssistantController();
    const client = new AiAssistantClient({ controller, session: mockViewerSession });

    // Estado inicial: opt-in desactivado
    const initialConfig = await client.getOptIn();
    assert.equal(initialConfig.enabled, false);

    // Mensaje traducido con opt-in inactivo -> devuelve el texto original
    const msgOriginal = await client.translateMessage('hola');
    assert.equal(msgOriginal, 'hola');

    // Activar opt-in en inglés
    const updated = await client.setOptIn(true, 'en');
    assert.notEqual(updated, null);
    assert.equal(updated?.enabled, true);
    assert.equal(updated?.targetLocale, 'en');

    // Ahora traduce automáticamente a inglés
    const translatedEn = await client.translateMessage('hola');
    assert.equal(translatedEn, 'hello');
  });

  it('generateSuggestions restringe a creadores (rechaza espectadores) y entrega sugerencias', async () => {
    const controller = new AiAssistantController();

    // Intento con espectador -> error notificado y retorna null
    const viewerClient = new AiAssistantClient({ controller, session: mockViewerSession });
    let capturedError = '';
    viewerClient.onError(err => {
      capturedError = err;
    });

    const denied = await viewerClient.generateSuggestions('BIO', 'GLAMOROUS');
    assert.equal(denied, null);
    assert.ok(capturedError.includes('creadores y administradores'));

    // Intento con modelo verificada -> éxito
    const creatorClient = new AiAssistantClient({ controller, session: mockCreatorSession });
    const suggestions = await creatorClient.generateSuggestions('STREAM_TITLE', 'PLAYFUL', ['música']);
    assert.notEqual(suggestions, null);
    assert.ok(suggestions?.suggestions.length! > 0);
    assert.equal(suggestions?.isExplicitBlocked, false);
  });

  it('renderTranslationOptInToggleHtml y renderCreatorAssistantWidgetHtml cumplen WCAG 2.2 AA', () => {
    const controller = new AiAssistantController();
    const client = new AiAssistantClient({ controller, session: mockCreatorSession });

    // Renderizado del switch opt-in de traducción
    const toggleHtml = client.renderTranslationOptInToggleHtml('test-toggle');
    assert.ok(toggleHtml.includes('role="region"'));
    assert.ok(toggleHtml.includes('role="switch"'));
    assert.ok(toggleHtml.includes('aria-checked="false"'));
    assert.ok(toggleHtml.includes('data-action="toggle-translation"'));
    assert.ok(toggleHtml.includes('data-action="change-target-locale"'));

    // Renderizado del asistente de perfil
    const widgetHtml = client.renderCreatorAssistantWidgetHtml({
      field: 'BIO',
      tone: 'GLAMOROUS',
      suggestions: ['Texto de bio sofisticada 1', 'Texto de bio sofisticada 2'],
      isExplicitBlocked: true,
    });

    assert.ok(widgetHtml.includes('role="region"'));
    assert.ok(widgetHtml.includes('aria-labelledby="assistant-title"'));
    assert.ok(widgetHtml.includes('role="alert"'));
    assert.ok(widgetHtml.includes('aria-live="polite"'));
    assert.ok(widgetHtml.includes('role="toolbar"'));
    assert.ok(widgetHtml.includes('aria-pressed="true"'));
    assert.ok(widgetHtml.includes('role="list"'));
    assert.ok(widgetHtml.includes('role="listitem"'));
    assert.ok(widgetHtml.includes('aria-label="Aplicar sugerencia 1"'));
  });
});
