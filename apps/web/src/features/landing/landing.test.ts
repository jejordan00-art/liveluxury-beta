import test from 'node:test';
import assert from 'node:assert/strict';
import { renderNeutralLanding } from './landing-page.ts';
import { handleAgeGateChoice, renderAgeGateScreen } from './age-gate-view.ts';

test('Fase 4.B - Flujo vertical de Portada Neutra y Age Gate', async (t) => {
  await t.test('Portada neutra no contiene medios explícitos y dirige al Age Gate', () => {
    const landing = renderNeutralLanding();
    assert.equal(landing.hasExplicitMedia, false);
    assert.equal(landing.ctaTargetRoute, '/age-check');
    assert.match(landing.legalNotice, /ley 679 de 2001/i);
    assert.ok(landing.features.length >= 3);
  });

  await t.test('Age Gate en estado inicial muestra opciones explícitas de confirmación y salida', () => {
    const initialState = { hasAffirmedAdult: false, hasRejected: false, redirectTarget: '' };
    const view = renderAgeGateScreen(initialState);

    assert.equal(view.state, 'PROMPT');
    assert.match(view.title, /18\+/);
    assert.equal(view.confirmActionText, 'Soy mayor de 18 años (Ingresar)');
    assert.equal(view.rejectActionText, 'Soy menor de edad (Salir)');
  });

  await t.test('Age Gate con confirmación adulta redirige a /discover', () => {
    const state = handleAgeGateChoice(true);
    assert.equal(state.hasAffirmedAdult, true);
    assert.equal(state.redirectTarget, '/discover');

    const view = renderAgeGateScreen(state);
    assert.equal(view.state, 'CONFIRMED');
    assert.equal(view.redirectUrl, '/discover');
  });

  await t.test('Age Gate con rechazo/menor de edad redirige a sitio externo seguro y bloquea acceso', () => {
    const state = handleAgeGateChoice(false);
    assert.equal(state.hasRejected, true);
    assert.match(state.redirectTarget, /google\.com/);

    const view = renderAgeGateScreen(state);
    assert.equal(view.state, 'REJECTED');
    assert.match(view.redirectUrl, /google\.com/);
  });
});
