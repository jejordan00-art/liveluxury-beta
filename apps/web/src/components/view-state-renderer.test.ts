import test from 'node:test';
import assert from 'node:assert/strict';
import { renderViewState } from './view-state-renderer.ts';
import { compileCssString } from '../../../../packages/ui-tokens/theme-engine.ts';

test('Fase 2.B - Flujo vertical UX de estados de vista y variables CSS', async (t) => {
  await t.test('Genera bloques CSS válidos para modo claro y oscuro con tokens', () => {
    const darkCss = compileCssString('dark');
    assert.match(darkCss, /:root\[data-theme="dark"\]/);
    assert.match(darkCss, /--canvas: #0f1117/);
    assert.match(darkCss, /--focus-ring: #38bdf8/);

    const lightCss = compileCssString('light');
    assert.match(lightCss, /:root\[data-theme="light"\]/);
    assert.match(lightCss, /--canvas: #f8fafc/);
    assert.match(lightCss, /--focus-ring: #0284c7/);
  });

  await t.test('Estado LOADING define aria-busy=true y aria-live=polite', () => {
    const res = renderViewState({ state: 'LOADING' });
    assert.equal(res.ariaBusy, true);
    assert.equal(res.ariaLive, 'polite');
    assert.equal(res.accessibleTitle, 'Cargando contenido...');
  });

  await t.test('Estado ERROR define role="alert", aria-live=assertive y botón de reintento', () => {
    let retried = false;
    const res = renderViewState({
      state: 'ERROR',
      userFacingMessage: 'La conexión con el estudio se interrumpió.',
      retryAction: () => {
        retried = true;
      },
    });

    assert.equal(res.htmlRole, 'alert');
    assert.equal(res.ariaLive, 'assertive');
    assert.equal(res.displayBody, 'La conexión con el estudio se interrumpió.');
    assert.equal(res.primaryActionLabel, 'Reintentar');
    assert.equal(res.variant, 'danger');
  });

  await t.test('Estado RESTRICTED genera advertencia legal clara según la causa', () => {
    const underage = renderViewState({ state: 'RESTRICTED', restrictionReason: 'UNDERAGE' });
    assert.match(underage.displayBody, /mayores de 18 años/);
    assert.equal(underage.variant, 'warning');

    const geo = renderViewState({ state: 'RESTRICTED', restrictionReason: 'GEO_BLOCKED' });
    assert.match(geo.displayBody, /ubicación geográfica/);

    const kyc = renderViewState({ state: 'RESTRICTED', restrictionReason: 'KYC_PENDING' });
    assert.match(kyc.displayBody, /validación de identidad/);
  });

  await t.test('Estado EMPTY entrega orientación sin errores técnicos', () => {
    const empty = renderViewState({
      state: 'EMPTY',
      emptyMessage: 'No hay modelos en vivo en esta categoría en este momento.',
    });
    assert.equal(empty.displayBody, 'No hay modelos en vivo en esta categoría en este momento.');
    assert.equal(empty.primaryActionLabel, 'Explorar salas públicas');
  });
});
