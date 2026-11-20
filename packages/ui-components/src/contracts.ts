/**
 * @platform/ui-components - Contratos y Especificación de Componentes
 * Fase 3.A
 */

export interface BaseComponentProps {
  id?: string;
  className?: string;
  'aria-label'?: string;
}

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends BaseComponentProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  children: string;
}

export interface StreamCardProps extends BaseComponentProps {
  creatorId: string;
  creatorName: string;
  roomSlug: string;
  thumbnailUrl: string;
  isLive: boolean;
  viewerCount: number;
  category: string;
  pricePerMinute?: number;
}

export interface BalanceChipProps extends BaseComponentProps {
  balance: number;
  lowBalanceThreshold?: number; // Por defecto 60 créditos TEST
  onTopUpClick?: () => void;
}

export interface PriceDisclosureProps extends BaseComponentProps {
  ratePerMinute: number;
  viewerBalance: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export interface StopStreamActionProps extends BaseComponentProps {
  onStop: () => void;
  instantBypass?: boolean; // Permite corte instantáneo con atajo
}

/**
 * Validador de lógica de BalanceChip
 */
export function evaluateBalanceState(balance: number, threshold = 60): {
  isLowBalance: boolean;
  statusClass: string;
  accessibleAnnouncement: string;
} {
  const isLow = balance < threshold;
  return {
    isLowBalance: isLow,
    statusClass: isLow ? 'balance-warning' : 'balance-normal',
    accessibleAnnouncement: isLow
      ? `Saldo bajo: ${balance} créditos restantes. Menos de 1 minuto disponible.`
      : `Saldo disponible: ${balance} créditos.`,
  };
}

/**
 * Validador de divulgación de precio de sesión privada
 */
export function evaluatePrivateDisclosure(ratePerMinute: number, balance: number): {
  canAfford: boolean;
  minutesAvailable: number;
  disclosureText: string;
} {
  const minutes = ratePerMinute > 0 ? Math.floor(balance / ratePerMinute) : 0;
  const canAfford = minutes >= 1;

  return {
    canAfford,
    minutesAvailable: minutes,
    disclosureText: `Tarifa: ${ratePerMinute} créditos/minuto. Tu saldo actual (${balance}) te permite hasta ${minutes} minuto(s) de sesión.`,
  };
}
