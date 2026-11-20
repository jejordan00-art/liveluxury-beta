/**
 * Validador de formularios y reglas de acceso de autenticación - Fase 4.A
 */

import type { DemoSignupPayload, DemoLoginPayload, AuthValidationResult } from './types.ts';

export class AuthValidator {
  /**
   * Valida la edad calculada a partir de la fecha de nacimiento (mínimo 18 años requeridos).
   */
  public static calculateAge(birthDateString: string): number {
    const today = new Date();
    const birthDate = new Date(birthDateString);
    if (isNaN(birthDate.getTime())) return -1;

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }

  public static validateSignup(payload: DemoSignupPayload): AuthValidationResult {
    const fieldErrors: Record<string, string> = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!payload.email || !emailRegex.test(payload.email)) {
      fieldErrors.email = 'Ingrese un correo electrónico válido.';
    }

    if (!payload.password || payload.password.length < 8) {
      fieldErrors.password = 'La contraseña debe contener al menos 8 caracteres.';
    }

    if (payload.password !== payload.confirmPassword) {
      fieldErrors.confirmPassword = 'Las contraseñas no coinciden.';
    }

    const age = this.calculateAge(payload.birthDate);
    if (age === -1) {
      fieldErrors.birthDate = 'Ingrese una fecha de nacimiento válida.';
    } else if (age < 18) {
      fieldErrors.birthDate = 'Debe ser mayor de 18 años para registrarse.';
    }

    if (!payload.acceptedTerms) {
      fieldErrors.acceptedTerms = 'Debe aceptar los términos de servicio y la política de mayoría de edad.';
    }

    return {
      valid: Object.keys(fieldErrors).length === 0,
      fieldErrors,
    };
  }

  public static validateLogin(payload: DemoLoginPayload): AuthValidationResult {
    const fieldErrors: Record<string, string> = {};

    if (payload.isQuickDemo) {
      return { valid: true, fieldErrors: {} };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!payload.email || !emailRegex.test(payload.email)) {
      fieldErrors.email = 'Ingrese un correo electrónico válido.';
    }

    if (!payload.password) {
      fieldErrors.password = 'Ingrese su contraseña.';
    }

    return {
      valid: Object.keys(fieldErrors).length === 0,
      fieldErrors,
    };
  }
}
