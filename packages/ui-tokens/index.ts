/**
 * @platform/ui-tokens
 * Tokens semánticos de diseño para modo oscuro y claro con verificación WCAG 2.2 AA.
 */

export interface ThemeColors {
  canvas: string;
  surface: string;
  surfaceRaised: string;
  textPrimary: string;
  textMuted: string;
  accent: string;
  border: string;
  focus: string;
  danger: string;
  success: string;
  warning: string;
}

export const darkTheme: ThemeColors = {
  canvas: '#0f1117',
  surface: '#1a1d26',
  surfaceRaised: '#242836',
  textPrimary: '#f8fafc',
  textMuted: '#94a3b8',
  accent: '#a855f7',
  border: '#334155',
  focus: '#38bdf8',
  danger: '#ef4444',
  success: '#10b981',
  warning: '#f59e0b',
};

export const lightTheme: ThemeColors = {
  canvas: '#f8fafc',
  surface: '#ffffff',
  surfaceRaised: '#f1f5f9',
  textPrimary: '#0f172a',
  textMuted: '#475569',
  accent: '#9333ea',
  border: '#cbd5e1',
  focus: '#0284c7',
  danger: '#dc2626',
  success: '#059669',
  warning: '#d97706',
};

export const spacingTokens = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  '2xl': '48px',
};

export const radiusTokens = {
  sm: '4px',
  md: '8px',
  lg: '12px',
  full: '9999px',
};

/**
 * Calcula la luminancia relativa según estándar WCAG 2.1 / 2.2
 */
export function getRelativeLuminance(hexColor: string): number {
  const hex = hexColor.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

  const R = toLinear(r);
  const G = toLinear(g);
  const B = toLinear(b);

  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/**
 * Calcula el ratio de contraste entre dos colores HEX (rango 1.0 a 21.0)
 */
export function getContrastRatio(colorA: string, colorB: string): number {
  const lumA = getRelativeLuminance(colorA);
  const lumB = getRelativeLuminance(colorB);

  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);

  return (lighter + 0.05) / (darker + 0.05);
}
