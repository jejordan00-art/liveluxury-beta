import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { I18nController } from './i18n-controller.ts';

describe('Fase 17.B - Controlador HTTP de Internacionalización y Mercados', () => {
  it('handleResolveContext valida acceso de Colombia (CO) y resuelve locale por prioridad', () => {
    const controller = new I18nController();

    // Acceso permitido para Colombia con query param 'en'
    const resEn = controller.handleResolveContext({
      countryCode: 'CO',
      langQuery: 'en',
    });

    assert.equal(resEn.status, 200);
    assert.equal(resEn.body.success, true);
    if (resEn.body.success) {
      assert.equal(resEn.body.data.locale, 'en');
      assert.equal(resEn.body.data.countryCode, 'CO');
      assert.equal(resEn.body.data.isAllowedMarket, true);
      assert.equal(resEn.body.data.currency, 'TEST');
      assert.ok(resEn.body.data.notice?.includes('legal adult age'));
    }

    // Acceso permitido para Colombia con fallback a 'es'
    const resEs = controller.handleResolveContext({
      countryCode: 'co',
    });

    assert.equal(resEs.status, 200);
    assert.equal(resEs.body.success, true);
    if (resEs.body.success) {
      assert.equal(resEs.body.data.locale, 'es');
      assert.equal(resEs.body.data.countryCode, 'CO');
      assert.ok(resEs.body.data.notice?.includes('mayoría de edad'));
    }
  });

  it('handleResolveContext bloquea países ajenos a Colombia con 403 GEO_BLOCKED_COUNTRY y mensaje localizado', () => {
    const controller = new I18nController();

    // Intento desde Estados Unidos (US) con preferencia 'en'
    const resUS = controller.handleResolveContext({
      countryCode: 'US',
      langQuery: 'en',
    });

    assert.equal(resUS.status, 403);
    assert.equal(resUS.body.success, false);
    if (!resUS.body.success) {
      assert.equal(resUS.body.error.code, 'GEO_BLOCKED_COUNTRY');
      assert.ok(resUS.body.error.message.includes('Restricted access'));
      const details = resUS.body.error.details as Record<string, unknown>;
      assert.equal(details.countryCode, 'US');
      assert.equal(details.resolvedLocale, 'en');
    }

    // Intento sin país detectado con preferencia 'pt'
    const resUnknown = controller.handleResolveContext({
      countryCode: undefined,
      acceptLanguageHeader: 'pt-BR,pt;q=0.9',
    });

    assert.equal(resUnknown.status, 403);
    assert.equal(resUnknown.body.success, false);
    if (!resUnknown.body.success) {
      assert.equal(resUnknown.body.error.code, 'GEO_BLOCKED_COUNTRY');
      assert.ok(resUnknown.body.error.message.includes('Acesso restrito'));
    }
  });

  it('handleGetTranslations retorna diccionario completo y realiza fallback a es', () => {
    const controller = new I18nController();

    const resPt = controller.handleGetTranslations('pt');
    assert.equal(resPt.status, 200);
    assert.equal(resPt.body.success, true);
    if (resPt.body.success) {
      assert.equal(resPt.body.data.locale, 'pt');
      assert.equal(resPt.body.data.translations.streaming_live_badge, 'AO VIVO');
    }

    const resFallback = controller.handleGetTranslations('de'); // No soportado -> fallback 'es'
    assert.equal(resFallback.status, 200);
    assert.equal(resFallback.body.success, true);
    if (resFallback.body.success) {
      assert.equal(resFallback.body.data.locale, 'es');
      assert.equal(resFallback.body.data.translations.streaming_live_badge, 'EN VIVO');
    }
  });

  it('handleGetMarkets retorna solo mercados legalmente autorizados (CO habilitado)', () => {
    const controller = new I18nController();
    const res = controller.handleGetMarkets();

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    if (res.body.success) {
      assert.equal(res.body.data.length, 1);
      assert.equal(res.body.data[0].countryCode, 'CO');
      assert.equal(res.body.data[0].enabled, true);
      assert.equal(res.body.data[0].currencyCode, 'TEST');
    }
  });

  it('handleFormatCredits valida montos y formatea culturalmente en TEST credits', () => {
    const controller = new I18nController();

    const invalid = controller.handleFormatCredits(NaN);
    assert.equal(invalid.status, 400);
    assert.equal(invalid.body.success, false);

    const resEs = controller.handleFormatCredits(1500, 'es');
    assert.equal(resEs.status, 200);
    if (resEs.body.success) {
      assert.ok(resEs.body.data.formatted.includes('créditos TEST'));
    }

    const resEn = controller.handleFormatCredits(1500, 'en');
    assert.equal(resEn.status, 200);
    if (resEn.body.success) {
      assert.ok(resEn.body.data.formatted.includes('TEST credits'));
    }
  });
});
