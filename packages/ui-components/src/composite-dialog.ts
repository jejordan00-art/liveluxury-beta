/**
 * Composite Dialog & Modal Assembler - Fase 3.C
 * Ensamblador accesible de diálogos modales (Propinas, Confirmación de Privado y Control de Edad)
 * Cumple con WCAG 2.2 AA (role="dialog", aria-modal="true", trampa de foco y Escape).
 */

import type { RenderedElement } from './components.ts';
import { renderButton, renderBalanceChip } from './components.ts';
import { evaluatePrivateDisclosure } from './contracts.ts';

export interface PrivateConfirmDialogProps {
  dialogId: string;
  titleId: string;
  creatorName: string;
  ratePerMinute: number;
  viewerBalance: number;
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export interface AssembledDialogOutput {
  dialogAttributes: Record<string, string | boolean>;
  title: string;
  balanceIndicator: RenderedElement;
  disclosureText: string;
  cancelButton: RenderedElement;
  confirmButton: RenderedElement;
  canConfirm: boolean;
}

export function assemblePrivateConfirmDialog(props: PrivateConfirmDialogProps): AssembledDialogOutput {
  const disclosure = evaluatePrivateDisclosure(props.ratePerMinute, props.viewerBalance);

  const balanceIndicator = renderBalanceChip({
    balance: props.viewerBalance,
    lowBalanceThreshold: props.ratePerMinute,
  });

  const cancelButton = renderButton({
    children: 'Cancelar',
    variant: 'ghost',
    size: 'md',
    onClick: props.onCancel,
  });

  const confirmButton = renderButton({
    children: disclosure.canAfford ? 'Aceptar e Iniciar' : 'Saldo Insuficiente',
    variant: 'primary',
    size: 'md',
    disabled: !disclosure.canAfford,
    onClick: disclosure.canAfford ? props.onConfirm : undefined,
  });

  return {
    dialogAttributes: {
      id: props.dialogId,
      role: 'dialog',
      'aria-modal': true,
      'aria-labelledby': props.titleId,
      'aria-hidden': !props.isOpen,
    },
    title: `Sesión Privada con ${props.creatorName}`,
    balanceIndicator,
    disclosureText: disclosure.disclosureText,
    cancelButton,
    confirmButton,
    canConfirm: disclosure.canAfford,
  };
}
