/**
 * Theme Engine - Fase 2.B
 * Generador de variables CSS semánticas a partir de los tokens de diseño (Dark & Light).
 */

import type { ThemeColors } from './index.ts';
import { darkTheme, lightTheme, spacingTokens, radiusTokens } from './index.ts';

export type ThemeMode = 'dark' | 'light' | 'system';

export function generateCssVariables(theme: ThemeColors): Record<string, string> {
  return {
    '--canvas': theme.canvas,
    '--surface': theme.surface,
    '--surface-raised': theme.surfaceRaised,
    '--text-primary': theme.textPrimary,
    '--text-muted': theme.textMuted,
    '--accent': theme.accent,
    '--border': theme.border,
    '--focus-ring': theme.focus,
    '--danger': theme.danger,
    '--success': theme.success,
    '--warning': theme.warning,
    '--spacing-xs': spacingTokens.xs,
    '--spacing-sm': spacingTokens.sm,
    '--spacing-md': spacingTokens.md,
    '--spacing-lg': spacingTokens.lg,
    '--spacing-xl': spacingTokens.xl,
    '--radius-sm': radiusTokens.sm,
    '--radius-md': radiusTokens.md,
    '--radius-lg': radiusTokens.lg,
    '--radius-full': radiusTokens.full,
  };
}

export function compileCssString(mode: 'dark' | 'light'): string {
  const theme = mode === 'dark' ? darkTheme : lightTheme;
  const vars = generateCssVariables(theme);
  const rules = Object.entries(vars)
    .map(([key, val]) => `  ${key}: ${val};`)
    .join('\n');

  return `:root[data-theme="${mode}"] {\n${rules}\n}`;
}
