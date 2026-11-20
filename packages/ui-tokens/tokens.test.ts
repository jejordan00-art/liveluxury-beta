import test from 'node:test';
import assert from 'node:assert/strict';
import { darkTheme, lightTheme, getContrastRatio } from './index.ts';

test('Fase 2.A - Verificación de contraste WCAG 2.2 AA para temas claro y oscuro', async (t) => {
  await t.test('Modo oscuro: texto primario sobre canvas y surface supera ratio 4.5:1', () => {
    const ratioCanvas = getContrastRatio(darkTheme.textPrimary, darkTheme.canvas);
    const ratioSurface = getContrastRatio(darkTheme.textPrimary, darkTheme.surface);

    assert.ok(
      ratioCanvas >= 7.0,
      `Contraste texto primario / canvas oscuro debe ser excelente (actual: ${ratioCanvas.toFixed(2)})`
    );
    assert.ok(
      ratioSurface >= 7.0,
      `Contraste texto primario / surface oscura debe ser excelente (actual: ${ratioSurface.toFixed(2)})`
    );
  });

  await t.test('Modo oscuro: texto secundario/muted sobre canvas y surface cumple WCAG AA (>= 4.5:1)', () => {
    const ratioCanvas = getContrastRatio(darkTheme.textMuted, darkTheme.canvas);
    const ratioSurface = getContrastRatio(darkTheme.textMuted, darkTheme.surface);

    assert.ok(
      ratioCanvas >= 4.5,
      `Contraste texto muted / canvas oscuro debe ser >= 4.5:1 (actual: ${ratioCanvas.toFixed(2)})`
    );
    assert.ok(
      ratioSurface >= 4.5,
      `Contraste texto muted / surface oscura debe ser >= 4.5:1 (actual: ${ratioSurface.toFixed(2)})`
    );
  });

  await t.test('Modo claro: texto primario sobre canvas y surface supera ratio 7.0:1', () => {
    const ratioCanvas = getContrastRatio(lightTheme.textPrimary, lightTheme.canvas);
    const ratioSurface = getContrastRatio(lightTheme.textPrimary, lightTheme.surface);

    assert.ok(
      ratioCanvas >= 7.0,
      `Contraste texto primario / canvas claro debe ser >= 7.0:1 (actual: ${ratioCanvas.toFixed(2)})`
    );
    assert.ok(
      ratioSurface >= 7.0,
      `Contraste texto primario / surface clara debe ser >= 7.0:1 (actual: ${ratioSurface.toFixed(2)})`
    );
  });

  await t.test('Modo claro: texto secundario/muted sobre surface cumple WCAG AA (>= 4.5:1)', () => {
    const ratioSurface = getContrastRatio(lightTheme.textMuted, lightTheme.surface);
    assert.ok(
      ratioSurface >= 4.5,
      `Contraste texto muted / surface clara debe ser >= 4.5:1 (actual: ${ratioSurface.toFixed(2)})`
    );
  });

  await t.test('Indicadores de foco visible superan ratio mínimo de 3.0:1 contra fondos', () => {
    const focusDark = getContrastRatio(darkTheme.focus, darkTheme.canvas);
    const focusLight = getContrastRatio(lightTheme.focus, lightTheme.canvas);

    assert.ok(
      focusDark >= 3.0,
      `Foco visible en modo oscuro debe ser >= 3.0:1 (actual: ${focusDark.toFixed(2)})`
    );
    assert.ok(
      focusLight >= 3.0,
      `Foco visible en modo claro debe ser >= 3.0:1 (actual: ${focusLight.toFixed(2)})`
    );
  });
});
