/**
 * Implementación de Componentes del Sistema de Diseño - Fase 3.B
 * Renderizadores de componentes accesibles con tokens de diseño y WCAG 2.2 AA.
 */

import type { ButtonProps, BalanceChipProps, StopStreamActionProps } from './contracts.ts';
import { evaluateBalanceState } from './contracts.ts';

export interface RenderedElement {
  tag: string;
  attributes: Record<string, string | boolean | undefined>;
  textContents: string;
  innerHtml?: string;
}

/**
 * Renderizador de Button accesible
 */
export function renderButton(props: ButtonProps): RenderedElement {
  const variant = props.variant || 'primary';
  const size = props.size || 'md';
  const isActionDisabled = props.disabled || props.loading;

  const baseClasses = `btn btn-${variant} btn-${size}`;
  const focusClasses = 'focus-visible:ring-2 focus-visible:ring-offset-2';
  const stateClasses = props.loading ? 'btn-loading cursor-wait' : props.disabled ? 'opacity-50 cursor-not-allowed' : '';

  return {
    tag: 'button',
    attributes: {
      id: props.id,
      type: props.type || 'button',
      class: `${baseClasses} ${focusClasses} ${stateClasses} ${props.className || ''}`.trim(),
      disabled: isActionDisabled ? true : undefined,
      'aria-disabled': isActionDisabled ? 'true' : undefined,
      'aria-busy': props.loading ? 'true' : undefined,
      'aria-label': props['aria-label'] || props.children,
    },
    textContents: props.loading ? 'Cargando...' : props.children,
  };
}

/**
 * Renderizador de BalanceChip accesible
 */
export function renderBalanceChip(props: BalanceChipProps): RenderedElement {
  const state = evaluateBalanceState(props.balance, props.lowBalanceThreshold);

  return {
    tag: 'div',
    attributes: {
      id: props.id,
      class: `balance-chip ${state.statusClass} ${props.className || ''}`.trim(),
      role: 'status',
      'aria-live': 'polite',
      'aria-label': state.accessibleAnnouncement,
      'data-low-balance': state.isLowBalance,
    },
    textContents: `${props.balance} créditos`,
  };
}

/**
 * Renderizador de StopStreamAction (Botón de Pánico de Transmisión)
 */
export function renderStopStreamButton(props: StopStreamActionProps): RenderedElement {
  return {
    tag: 'button',
    attributes: {
      id: props.id || 'btn-emergency-stop',
      class: 'btn btn-danger font-bold uppercase tracking-wider focus-visible:ring-4',
      type: 'button',
      'aria-label': 'Finalizar transmisión inmediatamente',
      'aria-keyshortcuts': 'Alt+X',
      title: 'Finalizar transmisión de inmediato (Alt + X)',
    },
    textContents: 'FINALIZAR DIRECTO',
  };
}
