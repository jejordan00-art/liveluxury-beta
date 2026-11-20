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

  constructor(secretKey?: string) {
    this.engine = new AuthEngine(secretKey);
    this.seedDemoUsers();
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
    const user = this.usersDatabase.get(key);
    const passwordOk = verifyPassword(password ?? '', this.passwordHashes.get(key));
    if (!user || !passwordOk) {
      return { success: false, error: 'Credenciales inválidas' };
    }

    if (!user.isAgeVerified && user.role !== 'ANONYMOUS') {
      return {
        success: false,
        error: 'El usuario no tiene la mayoría de edad verificada',
      };
    }

    const tokenResult = this.engine.createSessionToken(user);
    const maxAgeMs = 24 * 60 * 60 * 1000;

    const cookie: CookieConfig = {
      name: 'platform_session',
      value: tokenResult.token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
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
    const verified = this.engine.verifySessionToken(token);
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
