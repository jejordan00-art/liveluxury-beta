/**
 * View State Renderer - Fase 2.B
 * Modela y renderiza estados visuales de acuerdo a WCAG 2.2 AA:
 * LOADING (con aria-busy), EMPTY (informativo), ERROR (role="alert"), RESTRICTED (legal/edad).
 */

export type ScreenState = 'LOADING' | 'EMPTY' | 'ERROR' | 'RESTRICTED' | 'SUCCESS';

export interface ViewStateProps<T> {
  state: ScreenState;
  data?: T;
  errorMessage?: string;
  userFacingMessage?: string;
  retryAction?: () => void;
  emptyMessage?: string;
  restrictionReason?: 'UNDERAGE' | 'GEO_BLOCKED' | 'KYC_PENDING';
}

export interface RenderedViewStateOutput {
  htmlRole?: string;
  ariaLive?: 'polite' | 'assertive';
  ariaBusy?: boolean;
  accessibleTitle: string;
  displayBody: string;
  primaryActionLabel?: string;
  variant: 'default' | 'danger' | 'warning' | 'muted';
}

export function renderViewState<T>(props: ViewStateProps<T>): RenderedViewStateOutput {
  switch (props.state) {
    case 'LOADING':
      return {
        ariaBusy: true,
        ariaLive: 'polite',
        accessibleTitle: 'Cargando contenido...',
        displayBody: 'Obteniendo la información más reciente de forma segura.',
        variant: 'muted',
      };

    case 'EMPTY':
      return {
        accessibleTitle: 'No hay elementos disponibles',
        displayBody: props.emptyMessage || 'No se encontraron resultados en esta categoría.',
        primaryActionLabel: 'Explorar salas públicas',
        variant: 'muted',
      };

    case 'ERROR':
      return {
        htmlRole: 'alert',
        ariaLive: 'assertive',
        accessibleTitle: 'Ocurrió un inconveniente',
        displayBody: props.userFacingMessage || props.errorMessage || 'No pudimos procesar la solicitud.',
        primaryActionLabel: props.retryAction ? 'Reintentar' : undefined,
        variant: 'danger',
      };

    case 'RESTRICTED':
      let legalNotice = 'Contenido restringido según normativas aplicables.';
      if (props.restrictionReason === 'UNDERAGE') {
        legalNotice = 'Acceso estrictamente reservado para mayores de 18 años.';
      } else if (props.restrictionReason === 'GEO_BLOCKED') {
        legalNotice = 'Este servicio no se encuentra disponible temporalmente en su ubicación geográfica.';
      } else if (props.restrictionReason === 'KYC_PENDING') {
        legalNotice = 'Su cuenta requiere validación de identidad antes de poder acceder.';
      }

      return {
        htmlRole: 'alert',
        ariaLive: 'assertive',
        accessibleTitle: 'Acceso Restringido',
        displayBody: legalNotice,
        primaryActionLabel: 'Ver detalles de verificación',
        variant: 'warning',
      };

    case 'SUCCESS':
    default:
      return {
        accessibleTitle: 'Contenido disponible',
        displayBody: '',
        variant: 'default',
      };
  }
}
