/**
 * Gestor de Autenticación y Selector de Perfiles DEMO - Fase 4.C
 * Permite cambiar de rol de forma instantánea en modo demostración con datos sintéticos seguros.
 */

import type { AuthRole, DemoLoginPayload } from './types.ts';
import { AuthValidator } from './auth-validator.ts';

export interface AuthenticatedUserSession {
  userId: string;
  email: string;
  displayName: string;
  role: AuthRole;
  isAdult: boolean;
  kycApproved: boolean;
  tokenBalance: number;
  sessionToken: string;
  isDemoAccount: boolean;
}

export const PRESET_DEMO_USERS: Record<AuthRole, AuthenticatedUserSession> = {
  VIEWER: {
    userId: 'demo-viewer-uuid-001',
    email: 'espectador.demo@plataforma.co',
    displayName: 'Carlos (Espectador Demo)',
    role: 'VIEWER',
    isAdult: true,
    kycApproved: false,
    tokenBalance: 500, // 500 créditos TEST
    sessionToken: 'demo-session-token-viewer-fake',
    isDemoAccount: true,
  },
  MODEL: {
    userId: 'demo-model-uuid-002',
    email: 'valeria.modelo@plataforma.co',
    displayName: 'Valeria R. (Modelo Verificada)',
    role: 'MODEL',
    isAdult: true,
    kycApproved: true,
    tokenBalance: 0,
    sessionToken: 'demo-session-token-model-fake',
    isDemoAccount: true,
  },
  ADMIN: {
    userId: 'demo-admin-uuid-003',
    email: 'admin.seguridad@plataforma.co',
    displayName: 'Supervisión de Seguridad',
    role: 'ADMIN',
    isAdult: true,
    kycApproved: false,
    tokenBalance: 0,
    sessionToken: 'demo-session-token-admin-fake',
    isDemoAccount: true,
  },
};

export class DemoAuthManager {
  private currentSession: AuthenticatedUserSession | null = null;

  public loginWithPreset(role: AuthRole): AuthenticatedUserSession {
    const preset = PRESET_DEMO_USERS[role];
    this.currentSession = { ...preset };
    return this.currentSession;
  }

  public loginWithCredentials(payload: DemoLoginPayload): {
    success: boolean;
    session?: AuthenticatedUserSession;
    error?: string;
  } {
    const validation = AuthValidator.validateLogin(payload);
    if (!validation.valid) {
      const firstError = Object.values(validation.fieldErrors)[0] || 'Credenciales inválidas.';
      return { success: false, error: firstError };
    }

    if (payload.isQuickDemo && payload.selectedRole) {
      return {
        success: true,
        session: this.loginWithPreset(payload.selectedRole),
      };
    }

    // Login genérico simulado
    this.currentSession = {
      userId: `user-sim-${Date.now()}`,
      email: payload.email,
      displayName: payload.email.split('@')[0],
      role: payload.selectedRole || 'VIEWER',
      isAdult: true,
      kycApproved: false,
      tokenBalance: 100, // 100 créditos TEST de bienvenida
      sessionToken: `demo-token-${Date.now()}`,
      isDemoAccount: true,
    };

    return {
      success: true,
      session: this.currentSession,
    };
  }

  public getSession(): AuthenticatedUserSession | null {
    return this.currentSession;
  }

  public logout(): void {
    this.currentSession = null;
  }
}
