/**
 * Renderizador de Portada Neutra (/) - Fase 4.B
 * Garantiza cumplimiento de seguridad: cero contenido explícito ni precarga multimedia antes del Age Gate.
 */

export interface NeutralLandingOutput {
  brandName: string;
  heroHeadline: string;
  heroSubtitle: string;
  ctaButtonText: string;
  ctaTargetRoute: string;
  hasExplicitMedia: boolean;
  legalNotice: string;
  features: Array<{ title: string; description: string }>;
}

export function renderNeutralLanding(): NeutralLandingOutput {
  return {
    brandName: 'Plataforma Streaming Colombia',
    heroHeadline: 'Transmisiones en Vivo y Experiencias Exclusivas',
    heroSubtitle: 'Conecta con creadores verificados en salas públicas y sesiones privadas 1-a-1 de alta fidelidad.',
    ctaButtonText: 'Verificar Edad y Explorar',
    ctaTargetRoute: '/age-check',
    hasExplicitMedia: false, // Invariante de seguridad crítico
    legalNotice: 'Servicio exclusivo para adultos. Cumplimiento estricto de la Ley 679 de 2001 y Ley 1336 de 2009.',
    features: [
      {
        title: 'Calidad y Privacidad',
        description: 'Transmisiones WebRTC ultra rápidas con controles soberanos de privacidad para modelos y espectadores.',
      },
      {
        title: 'Sesiones Privadas Claras',
        description: 'Tarifas por minuto transparentes con divulgación de costos previa y corte seguro sin sorpresas.',
      },
      {
        title: 'Creadores 100% Verificados',
        description: 'Verificación estricta de identidad (KYC) y consentimiento formal de todos los participantes.',
      },
    ],
  };
}
