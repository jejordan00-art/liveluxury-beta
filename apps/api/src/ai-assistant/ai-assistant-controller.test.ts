import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AiAssistantController } from './ai-assistant-controller.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

const mockCreatorSession: AuthSessionPayload = {
  userId: 'usr_creator_assistant',
  email: 'creator_assistant@example.com',
  username: 'artistic_creator',
  role: 'MODEL',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockUnverifiedKycCreator: AuthSessionPayload = {
  ...mockCreatorSession,
  userId: 'usr_unverified_creator',
  kycStatus: 'PENDING',
};

const mockViewerSession: AuthSessionPayload = {
  userId: 'usr_viewer_assistant',
  email: 'viewer_assistant@example.com',
  username: 'chat_viewer',
  role: 'VIEWER',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'NOT_SUBMITTED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockUnderageSession: AuthSessionPayload = {
  ...mockViewerSession,
  userId: 'usr_underage_assistant',
  isAgeVerified: false,
};

describe('Fase 20.B - Controlador HTTP de Traducción Opt-In y Asistente de Creadores', () => {
  it('handleSetTranslationOptIn valida edad (403), inputs (400) y almacena configuración voluntaria (200)', () => {
    const controller = new AiAssistantController();

    // 1. Sin sesión -> 401
    const noAuth = controller.handleSetTranslationOptIn(undefined, { enabled: true, targetLocale: 'en' });
    assert.equal(noAuth.status, 401);

    // 2. Sin mayoría de edad verificada -> 403
    const underage = controller.handleSetTranslationOptIn(mockUnderageSession, { enabled: true, targetLocale: 'en' });
    assert.equal(underage.status, 403);
    if (!underage.body.success) {
      assert.equal(underage.body.error.code, 'AGE_VERIFICATION_REQUIRED');
    }

    // 3. Input inválido (enabled no booleano) -> 400
    const invalidBool = controller.handleSetTranslationOptIn(mockViewerSession, { enabled: undefined });
    assert.equal(invalidBool.status, 400);

    // 4. Configuración válida -> 200
    const ok = controller.handleSetTranslationOptIn(mockViewerSession, { enabled: true, targetLocale: 'pt' });
    assert.equal(ok.status, 200);
    if (ok.body.success) {
      assert.equal(ok.body.data.enabled, true);
      assert.equal(ok.body.data.targetLocale, 'pt');
    }

    // 5. Consulta de configuración actual -> 200
    const current = controller.handleGetTranslationOptIn(mockViewerSession);
    assert.equal(current.status, 200);
    if (current.body.success) {
      assert.equal(current.body.data.enabled, true);
      assert.equal(current.body.data.targetLocale, 'pt');
    }
  });

  it('handleTranslateText valida inputs (400), edad (403) y traduce respetando idioma opt-in o explícito (200)', async () => {
    const controller = new AiAssistantController();

    // Configurar opt-in en inglés para el usuario
    controller.handleSetTranslationOptIn(mockViewerSession, { enabled: true, targetLocale: 'en' });

    // Texto vacío -> 400
    const emptyText = await controller.handleTranslateText(mockViewerSession, { text: '   ' });
    assert.equal(emptyText.status, 400);

    // Traducción de frase conocida -> 200
    const ok = await controller.handleTranslateText(mockViewerSession, { text: 'hola' });
    assert.equal(ok.status, 200);
    if (ok.body.success) {
      assert.equal(ok.body.data.translatedText, 'hello');
      assert.equal(ok.body.data.targetLocale, 'en');
    }

    // Traducción con idioma explícito sobrescrito -> 200
    const explicitPt = await controller.handleTranslateText(mockViewerSession, { text: 'hola', targetLocale: 'pt' });
    assert.equal(explicitPt.status, 200);
    if (explicitPt.body.success) {
      assert.equal(explicitPt.body.data.translatedText, 'olá');
      assert.equal(explicitPt.body.data.targetLocale, 'pt');
    }
  });

  it('handleGenerateCreatorSuggestions restringe a creadores con KYC (403), valida tonos (400) y genera sugerencias (200)', async () => {
    const controller = new AiAssistantController();

    // 1. Espectador intenta acceder al asistente de creadores -> 403 FORBIDDEN
    const forbiddenViewer = await controller.handleGenerateCreatorSuggestions(mockViewerSession, {
      tone: 'GLAMOROUS',
      targetField: 'BIO',
    });
    assert.equal(forbiddenViewer.status, 403);
    if (!forbiddenViewer.body.success) {
      assert.equal(forbiddenViewer.body.error.code, 'FORBIDDEN');
    }

    // 2. Creadora sin KYC aprobado -> 403 KYC_REQUIRED
    const noKyc = await controller.handleGenerateCreatorSuggestions(mockUnverifiedKycCreator, {
      tone: 'GLAMOROUS',
      targetField: 'BIO',
    });
    assert.equal(noKyc.status, 403);
    if (!noKyc.body.success) {
      assert.equal(noKyc.body.error.code, 'KYC_REQUIRED');
    }

    // 3. Tono inválido -> 400
    const invalidTone = await controller.handleGenerateCreatorSuggestions(mockCreatorSession, {
      tone: 'INVALIDO' as any,
      targetField: 'BIO',
    });
    assert.equal(invalidTone.status, 400);

    // 4. Creadora con KYC aprobado -> 200 OK
    const ok = await controller.handleGenerateCreatorSuggestions(mockCreatorSession, {
      tone: 'GLAMOROUS',
      targetField: 'BIO',
    });
    assert.equal(ok.status, 200);
    if (ok.body.success) {
      assert.ok(ok.body.data.suggestions.length > 0);
      assert.equal(ok.body.data.tone, 'GLAMOROUS');
      assert.equal(ok.body.data.isExplicitBlocked, false);
    }
  });
});
