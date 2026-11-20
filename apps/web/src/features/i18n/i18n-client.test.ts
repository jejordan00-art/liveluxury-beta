import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { I18nClient } from './i18n-client.ts';
import { I18nController } from '../../../../api/src/i18n/i18n-controller.ts';

describe('Fase 17.C - Cliente frontend de internacionalización y geobloqueo', () => {
  it('inicializa con valores por defecto y permite cambiar de idioma reactivamente', () => {
    const controller = new I18nController();
    const client = new I18nClient({ controller });

    assert.equal(client.getLocale(), 'es');
    assert.equal(client.t('streaming_live_badge'), 'EN VIVO');

    let notifiedLocale = '';
    const unsubscribe = client.onLocaleChange(loc => {
      notifiedLocale = loc;
    });

    client.setLocale('en');
    assert.equal(client.getLocale(), 'en');
    assert.equal(notifiedLocale, 'en');
    assert.equal(client.t('streaming_live_badge'), 'LIVE');

    client.setLocale('pt');
    assert.equal(client.getLocale(), 'pt');
    assert.equal(notifiedLocale, 'pt');
    assert.equal(client.t('streaming_live_badge'), 'AO VIVO');

    unsubscribe();
  });

  it('init valida Colombia (CO) con éxito y configura idioma solicitado', async () => {
    const controller = new I18nController();
    const client = new I18nClient({ controller });

    const ok = await client.init({
      countryCode: 'CO',
      langQuery: 'en',
    });

    assert.equal(ok, true);
    assert.equal(client.isMarketAllowed(), true);
    assert.equal(client.getCountryCode(), 'CO');
    assert.equal(client.getLocale(), 'en');
    assert.ok(client.t('compliance_age_title').includes('Adults Only'));
  });

  it('init detecta geobloqueo en país no autorizado, notifica error y expone estado bloqueado', async () => {
    const controller = new I18nController();
    const client = new I18nClient({ controller });

    let capturedError = '';
    client.onError(err => {
      capturedError = err;
    });

    const ok = await client.init({
      countryCode: 'US',
      langQuery: 'en',
    });

    assert.equal(ok, false);
    assert.equal(client.isMarketAllowed(), false);
    assert.equal(client.getCountryCode(), 'US');
    assert.equal(client.getLocale(), 'en');
    assert.ok(capturedError.includes('Restricted access'));
  });

  it('t interpola variables dinámicas y formatCredits da formato cultural', () => {
    const controller = new I18nController();
    const client = new I18nClient({ controller, initialLocale: 'es' });

    const interpolated = client.t('wallet_tip_sent', { amount: 250 });
    assert.ok(interpolated.includes('250 créditos TEST'));

    const formattedEs = client.formatCredits(1200);
    assert.ok(formattedEs.includes('créditos TEST'));

    client.setLocale('en');
    const formattedEn = client.formatCredits(1200);
    assert.ok(formattedEn.includes('TEST credits'));
  });

  it('renderLanguageSelectorHtml y renderGeoBlockedScreenHtml cumplen WCAG 2.2 AA', () => {
    const controller = new I18nController();
    const client = new I18nClient({ controller, initialLocale: 'es', countryCode: 'FR' });

    // Selector de idioma
    const selectorHtml = client.renderLanguageSelectorHtml('custom-lang-nav');
    assert.ok(selectorHtml.includes('id="custom-lang-nav"'));
    assert.ok(selectorHtml.includes('role="toolbar"'));
    assert.ok(selectorHtml.includes('aria-pressed="true"'));
    assert.ok(selectorHtml.includes('data-locale="es"'));
    assert.ok(selectorHtml.includes('data-locale="en"'));
    assert.ok(selectorHtml.includes('data-locale="pt"'));

    // Pantalla de geobloqueo
    const geoblockHtml = client.renderGeoBlockedScreenHtml();
    assert.ok(geoblockHtml.includes('role="main"'));
    assert.ok(geoblockHtml.includes('aria-labelledby="geoblock-title"'));
    assert.ok(geoblockHtml.includes('role="alert"'));
    assert.ok(geoblockHtml.includes('aria-live="assertive"'));
    assert.ok(geoblockHtml.includes('País detectado: <strong>FR</strong>'));
    assert.ok(geoblockHtml.includes('Colombia (CO)'));
  });
});
