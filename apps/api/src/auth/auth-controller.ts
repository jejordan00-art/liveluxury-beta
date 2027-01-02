/**
 * apps/api/src/auth/auth-controller.ts
 * Controlador HTTP de autenticación para NestJS - Fase 9.B
 */

import { AuthService } from './auth-service.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';
import type { AuthenticatedUser } from './types.ts';

export class AuthController {
  private authService: AuthService;

  constructor(authService: AuthService) {
    this.authService = authService;
  }

  /**
   * POST /api/auth/login
   */
  public handleLogin(body: { email?: string; password?: string }): {
    status: number;
    body: ApiResponse<{ user: AuthenticatedUser; token: string }> | ApiErrorResponse;
    setCookieHeader?: string;
  } {
    const email = body?.email;
    const password = body?.password;
    if (!email || !password) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El correo y la contraseña son obligatorios',
          },
        },
      };
    }

    const result = this.authService.login(email, password);
    if (!result.success || !result.data || !result.cookie) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'AUTH_FAILED',
            message: result.error ?? 'Credenciales inválidas',
          },
        },
      };
    }

    const secureFlag = result.cookie.secure ? '; Secure' : '';
    const cookieHeader = `${result.cookie.name}=${result.cookie.value}; Path=${result.cookie.path}; HttpOnly${secureFlag}; SameSite=${result.cookie.sameSite}; Max-Age=${result.cookie.maxAgeMs / 1000}`;

    return {
      status: 200,
      body: {
        success: true,
        data: {
          user: result.data.user,
          token: result.data.token,
        },
      },
      setCookieHeader: cookieHeader,
    };
  }

  /**
   * GET /api/auth/me
   */
  public handleMe(token?: string): {
    status: number;
    body: ApiResponse<AuthenticatedUser> | ApiErrorResponse;
  } {
    if (!token) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'No se proveyó sesión activa',
          },
        },
      };
    }

    const result = this.authService.getMe(token);
    if (!result.success || !result.user) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'SESSION_EXPIRED',
            message: result.error ?? 'La sesión es inválida o ha expirado',
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: result.user,
      },
    };
  }

  /**
   * POST /api/auth/logout
   */
  public handleLogout(token?: string): {
    status: number;
    body: ApiResponse<{ message: string }>;
    clearCookieHeader: string;
  } {
    const { cookie } = this.authService.logout(token);
    const secureFlag = cookie.secure ? '; Secure' : '';
    const clearCookieHeader = `${cookie.name}=; Path=${cookie.path}; HttpOnly${secureFlag}; SameSite=${cookie.sameSite}; Max-Age=0`;

    return {
      status: 200,
      body: {
        success: true,
        data: { message: 'Sesión cerrada exitosamente' },
      },
      clearCookieHeader,
    };
  }
}
