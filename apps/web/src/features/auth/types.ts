/**
 * Tipos y Contratos de Autenticación y Age Gate - Fase 4.A
 */

export type AuthRole = 'VIEWER' | 'MODEL' | 'ADMIN';

export interface AgeGateResult {
  isVerified: boolean;
  timestamp: string;
  userAcceptedLegalTerms: boolean;
}

export interface DemoLoginPayload {
  email: string;
  password?: string;
  selectedRole?: AuthRole;
  isQuickDemo?: boolean;
}

export interface DemoSignupPayload {
  email: string;
  password: string;
  confirmPassword: string;
  birthDate: string; // YYYY-MM-DD
  accountType: 'VIEWER' | 'MODEL';
  acceptedTerms: boolean;
}

export interface AuthValidationResult {
  valid: boolean;
  fieldErrors: Record<string, string>;
  generalError?: string;
}
