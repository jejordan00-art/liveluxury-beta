/**
 * Motor de Lógica Financiera y Onboarding de Creadores - Fase 6.A
 */

import type { CreatorOnboardingData, RateSplitCalculation } from './types.ts';
import { AuthValidator } from '../auth/auth-validator.ts';

export class CreatorEngine {
  public static readonly MIN_PRIVATE_RATE = 30; // Créditos TEST mínimos
  public static readonly MAX_PRIVATE_RATE = 300; // Créditos TEST máximos
  public static readonly PLATFORM_FEE_PERCENT = 0.20; // 20% tarifa plataforma

  /**
   * Calcula el reparto financiero transparente para una tarifa por minuto
   */
  public static calculateRateSplit(rate: number): RateSplitCalculation {
    if (isNaN(rate) || rate < this.MIN_PRIVATE_RATE) {
      return {
        grossRate: rate,
        creatorCut: 0,
        platformCut: 0,
        isValid: false,
        error: `La tarifa mínima permitida es de ${this.MIN_PRIVATE_RATE} créditos TEST por minuto.`,
      };
    }

    if (rate > this.MAX_PRIVATE_RATE) {
      return {
        grossRate: rate,
        creatorCut: 0,
        platformCut: 0,
        isValid: false,
        error: `La tarifa máxima permitida es de ${this.MAX_PRIVATE_RATE} créditos TEST por minuto.`,
      };
    }

    const platformCut = Math.round(rate * this.PLATFORM_FEE_PERCENT);
    const creatorCut = rate - platformCut;

    return {
      grossRate: rate,
      creatorCut,
      platformCut,
      isValid: true,
    };
  }

  /**
   * Valida la información del formulario de onboarding
   */
  public static validateOnboarding(data: Partial<CreatorOnboardingData>): {
    valid: boolean;
    errors: Record<string, string>;
  } {
    const errors: Record<string, string> = {};

    if (!data.legalFullName || data.legalFullName.trim().length < 5) {
      errors.legalFullName = 'Ingrese su nombre legal completo.';
    }

    if (!data.artisticName || data.artisticName.trim().length < 3) {
      errors.artisticName = 'El seudónimo artístico debe tener al menos 3 caracteres.';
    }

    if (!data.documentNumber || data.documentNumber.trim().length < 6) {
      errors.documentNumber = 'Ingrese un número de documento válido.';
    }

    if (!data.birthDate) {
      errors.birthDate = 'La fecha de nacimiento es obligatoria.';
    } else {
      const age = AuthValidator.calculateAge(data.birthDate);
      if (age < 18) {
        errors.birthDate = 'Debe ser mayor de 18 años para postular como creador.';
      }
    }

    if (!data.consentAgreed) {
      errors.consentAgreed = 'Debe firmar la declaración jurada de consentimiento informado.';
    }

    if (!data.termsAgreed) {
      errors.termsAgreed = 'Debe aceptar los términos y condiciones de la plataforma.';
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors,
    };
  }
}
