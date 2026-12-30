/**
 * apps/api/src/auth/auth-service.ts
 * Servicio de autenticación, sesión y cookie management para NestJS - Fase 9.B
 */

import { AuthEngine } from './auth-engine.ts';
import { hashPassword, isStrongPassword, verifyPassword } from './password.ts';
import type { AuthenticatedUser, AuthTokenResult, UserRole } from './types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';

export interface CookieConfig {
  name: string;
  value: string;
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'lax' | 'strict';
  path: string;
  maxAgeMs: number;
}

export class AuthService {
  private engine: AuthEngine;
  private usersDatabase: Map<string, AuthenticatedUser> = new Map();
  private passwordHashes: Map<string, string> = new Map();
  private failedAttempts: Map<string, { count: number; lockedUntil: number }> = new Map();
  private revokedTokens: Set<string> = new Set();
  private loginAuditLog: Array<{ at: string; emailMasked: string; outcome: 'SUCCESS' | 'FAILED' | 'LOCKED' | 'LOGOUT'; reason?: string }> = [];

  constructor(secretKey?: string) {
    this.engine = new AuthEngine(secretKey);
    this.seedDemoUsers();
  }

  private maskEmail(email: string): string {
    const [local, domain] = email.split('@');
    if (!domain) return '***';
    return `${(local || '').slice(0, 2)}***@${domain}`;
  }

  private recordLoginAudit(email: string, outcome: 'SUCCESS' | 'FAILED' | 'LOCKED' | 'LOGOUT', reason?: string): void {
    this.loginAuditLog.unshift({ at: new Date().toISOString(), emailMasked: this.maskEmail(email), outcome, reason });
    if (this.loginAuditLog.length > 200) this.loginAuditLog.length = 200;
  }

  public getLoginAuditLog() {
    return [...this.loginAuditLog];
  }

  public revokeToken(token: string): void {
    if (token) this.revokedTokens.add(token);
  }

  public verifySessionToken(token: string) {
    if (!token || this.revokedTokens.has(token)) {
      return { valid: false, error: 'Sesión revocada o inválida' };
    }
    const verified = this.engine.verifySessionToken(token);
    if (!verified.valid || !verified.payload) {
      return verified;
    }
    const liveUser = this.usersDatabase.get(verified.payload.email);
    if (liveUser) {
      if ((liveUser as any).suspended === true || (liveUser as any).kycStatus === 'SUSPENDED') {
        return { valid: false, error: 'Cuenta suspendida' };
      }
      if (liveUser.role !== verified.payload.role) {
        return { valid: false, error: 'Rol modificado; sesión previa invalidada' };
      }
    }
    return verified;
  }

  public suspendUser(email: string, actorId = 'admin'): boolean {
    const key = email.trim().toLowerCase();
    const user = this.usersDatabase.get(key);
    if (!user) return false;
    (user as any).suspended = true;
    this.recordLoginAudit(key, 'LOCKED', `Suspended by ${actorId}`);
    return true;
  }

  public updateUserRole(email: string, newRole: UserRole, actorId = 'superadmin'): boolean {
    const key = email.trim().toLowerCase();
    const user = this.usersDatabase.get(key);
    if (!user) return false;
    user.role = newRole;
    this.recordLoginAudit(key, 'SUCCESS', `Role changed to ${newRole} by ${actorId}`);
    return true;
  }

  private seedDemoUsers(): void {
    if (process.env.NODE_ENV === 'production') {
      // In production mode, mock demo accounts are strictly forbidden
      return;
    }
    const demoUsers: AuthenticatedUser[] = [
      {
        id: 'user-demo-viewer',
        email: 'viewer@demo.com',
        role: 'VIEWER',
        isAgeVerified: true,
        kycStatus: 'NOT_SUBMITTED',
        country: 'CO',
      },
      {
        id: 'user-demo-model',
        email: 'model@demo.com',
        role: 'MODEL',
        isAgeVerified: true,
        kycStatus: 'APPROVED',
        country: 'CO',
      },
      {
        id: 'user-demo-admin',
        email: 'admin@demo.com',
        role: 'ADMIN',
        isAgeVerified: true,
        kycStatus: 'APPROVED',
        country: 'CO',
      },
      {
        id: 'user-demo-studio',
        email: 'studio@demo.com',
        role: 'STUDIO',
        isAgeVerified: true,
        kycStatus: 'APPROVED',
        country: 'CO',
      },
      {
        id: 'user-demo-moderator',
        email: 'moderator@demo.com',
        role: 'MODERATOR',
        isAgeVerified: true,
        kycStatus: 'APPROVED',
        country: 'CO',
      },
      {
        id: 'user-demo-superadmin',
        email: 'superadmin@demo.com',
        role: 'SUPER_ADMIN',
        isAgeVerified: true,
        kycStatus: 'APPROVED',
        country: 'CO',
      },
      {
        id: 'user-demo-unverified',
        email: 'minor@demo.com',
        role: 'ANONYMOUS',
        isAgeVerified: false,
        kycStatus: 'NOT_SUBMITTED',
        country: 'CO',
      },
    ];

    const demoPassword = process.env.DEMO_PASSWORD ?? 'demo-pass-2026';
    for (const u of demoUsers) {
      this.usersDatabase.set(u.email, u);
      this.passwordHashes.set(u.email, hashPassword(demoPassword));
    }
  }

  /**
   * Inicio de sesión por credenciales (correo) o presets de demo
   */
  /**
   * Registra un usuario con contraseña segura (mínimo 10 caracteres, letras y números).
   */
  public getEngine(): AuthEngine {
    return this.engine;
  }

  public registerUser(user: AuthenticatedUser, password: string): { success: boolean; error?: string } {
    const email = user.email.trim().toLowerCase();
    if (this.usersDatabase.has(email)) {
      return { success: false, error: 'El correo ya está registrado' };
    }
    if (!isStrongPassword(password)) {
      return { success: false, error: 'La contraseña debe tener al menos 10 caracteres, letras y números' };
    }
    this.usersDatabase.set(email, { ...user, email });
    this.passwordHashes.set(email, hashPassword(password));
    return { success: true };
  }

  public login(
    email: string,
    password: string
  ): {
    success: boolean;
    data?: AuthTokenResult;
    cookie?: CookieConfig;
    error?: string;
  } {
    const key = email.trim().toLowerCase();
    const now = Date.now();
    const lockState = this.failedAttempts.get(key);
    if (lockState && lockState.lockedUntil > now) {
      this.recordLoginAudit(key, 'LOCKED', 'Brute-force temporary lockout active');
      return { success: false, error: 'Cuenta bloqueada temporalmente por múltiples intentos fallidos. Intenta en 15 minutos.' };
    }

    const user = this.usersDatabase.get(key);
    const passwordOk = verifyPassword(password ?? '', this.passwordHashes.get(key));
    if (!user || !passwordOk) {
      const nextCount = (lockState?.count || 0) + 1;
      const lockedUntil = nextCount >= 5 ? now + 15 * 60 * 1000 : 0;
      this.failedAttempts.set(key, { count: nextCount, lockedUntil });
      this.recordLoginAudit(key, lockedUntil > 0 ? 'LOCKED' : 'FAILED', 'Invalid credentials');
      return {
        success: false,
        error: lockedUntil > 0
          ? 'Demasiados intentos fallidos. Acceso bloqueado temporalmente por 15 minutos.'
          : 'Credenciales inválidas',
      };
    }

    this.failedAttempts.delete(key);

    if ((user as any).suspended === true || (user as any).kycStatus === 'SUSPENDED') {
      this.recordLoginAudit(key, 'LOCKED', 'Account suspended');
      return {
        success: false,
        error: 'Cuenta suspendida por seguridad o cumplimiento.',
      };
    }

    if (!user.isAgeVerified && user.role !== 'ANONYMOUS') {
      this.recordLoginAudit(key, 'FAILED', 'Age not verified');
      return {
        success: false,
        error: 'El usuario no tiene la mayoría de edad verificada',
      };
    }

    const tokenResult = this.engine.createSessionToken(user);
    this.recordLoginAudit(key, 'SUCCESS');
    const maxAgeMs = 24 * 60 * 60 * 1000;

    const cookie: CookieConfig = {
      name: 'platform_session',
      value: tokenResult.token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'staging',
      sameSite: 'lax',
      path: '/',
      maxAgeMs,
    };

    return {
      success: true,
      data: tokenResult,
      cookie,
    };
  }

  /**
   * Obtiene y valida el perfil a partir del token de sesión
   */
  public getMe(token: string): {
    success: boolean;
    user?: AuthenticatedUser;
    error?: string;
  } {
    const verified = this.verifySessionToken(token);
    if (!verified.valid || !verified.payload) {
      return { success: false, error: verified.error ?? 'Sesión inválida' };
    }

    const user = this.usersDatabase.get(verified.payload.email);
    if (!user) {
      return { success: false, error: 'Usuario ya no existe' };
    }

    return { success: true, user };
  }

  /**
   * Genera la directiva de eliminación de cookie para logout
   */
  public logout(): { cookie: CookieConfig } {
    return {
      cookie: {
        name: 'platform_session',
        value: '',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAgeMs: 0,
      },
    };
  }
}
