import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { I18nEngine } from './i18n-engine.ts';

describe('Fase 17.A - Motor de internacionalización (ES/EN/PT) y control de mercados', () => {
  it('checkMarketAccess aprueba estrictamente Colombia (CO) y bloquea países no habilitados', () => {
    const engine = new I18nEngine();

    // Colombia habilitado
    const coRes = engine.checkMarketAccess('CO');
    assert.equal(coRes.allowed, true);
    assert.equal(coRes.countryCode, 'CO');

    // Manejo de minúsculas y espacios
    const coLower = engine.checkMarketAccess(' co ');
    assert.equal(coLower.allowed, true);

    // Países no autorizados bloqueados por defecto
    const usRes = engine.checkMarketAccess('US');
    assert.equal(usRes.allowed, false);
    assert.match(usRes.reason!, /no habilitado/i);

    const brRes = engine.checkMarketAccess('BR');
    assert.equal(brRes.allowed, false);

    const esRes = engine.checkMarketAccess('ES');
    assert.equal(esRes.allowed, false);

    // Sin país
    const noneRes = engine.checkMarketAccess(undefined);
    assert.equal(noneRes.allowed, false);
  });

  it('resolveLocale respeta orden de prioridad y hace fallback a español (es)', () => {
    const engine = new I18nEngine();

    // 1. Query param tiene máxima prioridad
    assert.equal(engine.resolveLocale('en', 'pt', 'es-CO'), 'en');

    // 2. Preferencia de usuario
    assert.equal(engine.resolveLocale(undefined, 'pt', 'en-US'), 'pt');

    // 3. Cabecera Accept-Language
    assert.equal(engine.resolveLocale(undefined, undefined, 'en-US,en;q=0.9'), 'en');
    assert.equal(engine.resolveLocale(undefined, undefined, 'pt-BR,pt;q=0.8'), 'pt');

    // 4. Fallback a 'es'
    assert.equal(engine.resolveLocale(undefined, undefined, undefined), 'es');
    assert.equal(engine.resolveLocale('de', 'fr', 'it'), 'es'); // idiomas no soportados
  });

  it('t traduce correctamente a ES, EN y PT con sustitución de variables dinámicas', () => {
    const engine = new I18nEngine();

    // Traducción simple en los 3 idiomas
    assert.equal(engine.t('streaming_live_badge', 'es'), 'EN VIVO');
    assert.equal(engine.t('streaming_live_badge', 'en'), 'LIVE');
    assert.equal(engine.t('streaming_live_badge', 'pt'), 'AO VIVO');

    // Reemplazo de parámetros dinámicos
    const esText = engine.t('wallet_insufficient_funds', 'es', { available: 50, required: 100 });
    assert.equal(esText, 'Saldo insuficiente (50 TEST disponibles, requiere 100 TEST).');

    const enText = engine.t('wallet_insufficient_funds', 'en', { available: 50, required: 100 });
    assert.equal(enText, 'Insufficient funds (50 TEST available, 100 TEST required).');

    const ptText = engine.t('wallet_insufficient_funds', 'pt', { available: 50, required: 100 });
    assert.equal(ptText, 'Saldo insuficiente (50 TEST disponíveis, requer 100 TEST).');
  });

  it('formatCredits y formatDate aplican convenciones culturales según locale', () => {
    const engine = new I18nEngine();

    // Formateo de créditos TEST
    assert.equal(engine.formatCredits(1000, 'es'), '1.000 créditos TEST');
    assert.equal(engine.formatCredits(1000, 'en'), '1,000 TEST credits');
    assert.equal(engine.formatCredits(1000, 'pt'), '1.000 créditos TEST');

    // Formateo de fechas
    const testDate = new Date('2026-11-13T17:00:00Z');
    const esDate = engine.formatDate(testDate, 'es');
    const enDate = engine.formatDate(testDate, 'en');
    const ptDate = engine.formatDate(testDate, 'pt');

    assert.ok(esDate.length > 0);
    assert.ok(enDate.length > 0);
    assert.ok(ptDate.length > 0);
  });
});
