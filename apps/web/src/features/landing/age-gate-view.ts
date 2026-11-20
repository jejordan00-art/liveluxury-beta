/**
 * Renderizador de AgeGateScreen (/age-check) - Fase 4.B
 * Manejo de verificación de edad conforme a la legislación colombiana y manejo de rechazo.
 */

export interface AgeGateScreenState {
  hasAffirmedAdult: boolean;
  hasRejected: boolean;
  redirectTarget: string;
}

export interface AgeGateScreenView {
  title: string;
  legalText: string;
  confirmActionText: string;
  rejectActionText: string;
  state: 'PROMPT' | 'CONFIRMED' | 'REJECTED';
  redirectUrl: string;
}

export function handleAgeGateChoice(isAdult: boolean): AgeGateScreenState {
  if (isAdult) {
    return {
      hasAffirmedAdult: true,
      hasRejected: false,
      redirectTarget: '/discover',
    };
  }

  return {
    hasAffirmedAdult: false,
    hasRejected: true,
    redirectTarget: 'https://www.google.com',
  };
}

export function renderAgeGateScreen(state: AgeGateScreenState): AgeGateScreenView {
  const legalText = 
    'ADVERTENCIA: Esta plataforma contiene material y transmisiones destinadas exclusivamente a personas mayores de 18 años. ' +
    'En cumplimiento de las normativas de la República de Colombia para la protección integral de menores de edad, ' +
    'está estrictamente prohibido el ingreso a personas que no hayan alcanzado la mayoría de edad legal.';

  if (state.hasRejected) {
    return {
      title: 'Acceso Denegado',
      legalText: 'Has indicado que no eres mayor de edad o no aceptas los términos. Serás redirigido fuera de la plataforma.',
      confirmActionText: '',
      rejectActionText: '',
      state: 'REJECTED',
      redirectUrl: state.redirectTarget,
    };
  }

  if (state.hasAffirmedAdult) {
    return {
      title: 'Edad Verificada',
      legalText: 'Verificación completada. Redirigiendo al catálogo de transmisiones...',
      confirmActionText: '',
      rejectActionText: '',
      state: 'CONFIRMED',
      redirectUrl: state.redirectTarget,
    };
  }

  return {
    title: 'Control Obligatorio de Mayoría de Edad (18+)',
    legalText,
    confirmActionText: 'Soy mayor de 18 años (Ingresar)',
    rejectActionText: 'Soy menor de edad (Salir)',
    state: 'PROMPT',
    redirectUrl: '',
  };
}
