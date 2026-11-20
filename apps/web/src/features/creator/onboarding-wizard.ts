/**
 * Asistente de Onboarding por Pasos para Creadores - Fase 6.C
 * Maneja navegación accesible entre pasos (aria-current="step") y validación por etapa.
 */

import type { CreatorOnboardingData } from './types.ts';
import { CreatorEngine } from './creator-engine.ts';

export type OnboardingStepNumber = 1 | 2 | 3;

export class OnboardingWizard {
  private currentStep: OnboardingStepNumber = 1;
  private formData: Partial<CreatorOnboardingData> = {
    documentType: 'CC',
    status: 'DRAFT',
  };

  public getCurrentStep(): OnboardingStepNumber {
    return this.currentStep;
  }

  public getFormData(): Partial<CreatorOnboardingData> {
    return { ...this.formData };
  }

  public updateFormData(patch: Partial<CreatorOnboardingData>): void {
    this.formData = { ...this.formData, ...patch };
  }

  /**
   * Valida el paso actual y avanza al siguiente si es correcto
   */
  public nextStep(): { success: boolean; error?: string } {
    if (this.currentStep === 1) {
      if (!this.formData.legalFullName || !this.formData.artisticName || !this.formData.birthDate || !this.formData.documentNumber) {
        return { success: false, error: 'Complete todos los datos de identidad requeridos.' };
      }
      this.currentStep = 2;
      return { success: true };
    }

    if (this.currentStep === 2) {
      if (!this.formData.consentAgreed || !this.formData.termsAgreed) {
        return { success: false, error: 'Debe aceptar los términos legales y la declaración de consentimiento.' };
      }
      this.currentStep = 3;
      return { success: true };
    }

    return { success: true };
  }

  public prevStep(): void {
    if (this.currentStep > 1) {
      this.currentStep = (this.currentStep - 1) as OnboardingStepNumber;
    }
  }

  /**
   * Finaliza el envío a la cola de moderación
   */
  public submit(): { success: boolean; status: 'UNDER_REVIEW' | 'DRAFT'; error?: string } {
    const validation = CreatorEngine.validateOnboarding(this.formData);
    if (!validation.valid) {
      const firstErr = Object.values(validation.errors)[0];
      return { success: false, status: 'DRAFT', error: firstErr };
    }

    this.formData.status = 'SUBMITTED';
    return { success: true, status: 'UNDER_REVIEW' };
  }
}
