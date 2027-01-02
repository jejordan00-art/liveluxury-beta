/**
 * apps/api/src/auth/auth-service.ts
 * Servicio de autenticación, sesión, revocación persistente y recuperación de contraseña.
 * - Soporta persistencia atómica en archivo JSON (AUTH_STATE_FILE) para sobrevivir reinicios.
 * - Rechaza sesiones de usuarios eliminados, inexistentes, suspendidos o con rol/KYC/edad alterados.
 * - Almacena solo hashes SHA-256 de tokens revocados y tokens de recuperación (nunca tokens en claro).
 */

import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { AuthEngine } from './auth-engine.ts';
import { hashPassword, isStrongPassword, verifyPassword } from './password.ts';
import {
  normalizeUserRole,
  type AuthenticatedUser,
  type AuthSessionPayload,
  type AuthTokenResult,
  type KycStatus,
  type UserRole,
} from './types.ts';

export type { AuthSessionPayload };

export interface CookieConfig {
  name: string;
  value: string;
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'lax' | 'strict';
  path: string;
  maxAgeMs: number;
}

export interface AuthServiceOptions {
  persistenceFilePath?: string;
}

interface PersistedAuthState {
  version: 1;
  users: Array<[string, AuthenticatedUser]>;
  passwordHashes: Array<[string, string]>;
  revokedTokenHashes: Array<[string, number]>;
  failedAttempts: Array<[string, { count: number; lockedUntil: number }]>;
  resetTokens: Array<[string, { email: string; expiresAt: number }]>;
}

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

export class AuthService {
  private engine: AuthEngine;
  private persistenceFilePath?: string;
  private usersDatabase: Map<string, AuthenticatedUser> = new Map();
  private passwordHashes: Map<string, string> = new Map();
  private failedAttempts: Map<string, { count: number; lockedUntil: number }> = new Map();
  private revokedTokenHashes: Map<string, number> = new Map();
  private resetTokens: Map<string, { email: string; expiresAt: number }> = new Map();
  private loginAuditLog: Array<{ at: string; emailMasked: string; outcome: 'SUCCESS' | 'FAILED' | 'LOCKED' | 'LOGOUT'; reason?: string }> = [];

  constructor(secretKey?: string, options?: AuthServiceOptions) {
    this.engine = new AuthEngine(secretKey);
    this.persistenceFilePath = options?.persistenceFilePath ?? process.env.AUTH_STATE_FILE;
    this.loadState();
    this.seedDemoUsers();
  }

  private loadState(): void {
    if (!this.persistenceFilePath || !existsSync(this.persistenceFilePath)) return;
    try {
      const raw = readFileSync(this.persistenceFilePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedAuthState>;
      if (Array.isArray(parsed.users)) {
        this.usersDatabase = new Map(parsed.users);
      }
      if (Array.isArray(parsed.passwordHashes)) {
        this.passwordHashes = new Map(parsed.passwordHashes);
      }
      if (Array.isArray(parsed.revokedTokenHashes)) {
        const now = Date.now();
        this.revokedTokenHashes = new Map(
          parsed.revokedTokenHashes.filter(([, exp]) => typeof exp === 'number' && exp > now),
        );
      }
      if (Array.isArray(parsed.failedAttempts)) {
        this.failedAttempts = new Map(parsed.failedAttempts);
      }
      if (Array.isArray(parsed.resetTokens)) {
        const now = Date.now();
        this.resetTokens = new Map(
          parsed.resetTokens.filter(([, meta]) => meta && typeof meta.expiresAt === 'number' && meta.expiresAt > now),
        );
      }
    } catch {
      // Estado corrupto o ilegible: continuar con mapas vacíos para fallar cerrado (deny-by-default)
    }
  }

  private saveState(): void {
    if (!this.persistenceFilePath) return;
    try {
      const dir = dirname(this.persistenceFilePath);
      if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
      const payload: PersistedAuthState = {
        version: 1,
        users: Array.from(this.usersDatabase.entries()),
        passwordHashes: Array.from(this.passwordHashes.entries()),
        revokedTokenHashes: Array.from(this.revokedTokenHashes.entries()),
        failedAttempts: Array.from(this.failedAttempts.entries()),
        resetTokens: Array.from(this.resetTokens.entries()),
      };
      const tmpPath = `${this.persistenceFilePath}.tmp`;
      writeFileSync(tmpPath, JSON.stringify(payload), 'utf8');
      renameSync(tmpPath, this.persistenceFilePath);
    } catch {
      // Silencioso si el FS es solo lectura; en producción se recomienda PostgreSQL + Redis
    }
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

  public revokeToken(token: string, expiresAt?: number): void {
    if (!token) return;
    const exp = expiresAt && expiresAt > Date.now() ? expiresAt : Date.now() + 24 * 60 * 60 * 1000;
    this.revokedTokenHashes.set(sha256(token), exp);
    this.saveState();
  }

  public verifySessionToken(token: string) {
    if (!token || this.revokedTokenHashes.has(sha256(token))) {
      return { valid: false, error: 'Sesión revocada o inválida' };
    }
    const verified = this.engine.verifySessionToken(token);
    if (!verified.valid || !verified.payload) {
      return verified;
    }

    const emailKey = verified.payload.email.trim().toLowerCase();
    const liveUser = this.usersDatabase.get(emailKey);
    // Denegación estricta: si el usuario fue eliminado o no existe, la sesión es inválida
    if (!liveUser) {
      return { valid: false, error: 'Usuario eliminado o inexistente' };
    }
    if (liveUser.suspended === true || liveUser.kycStatus === 'SUSPENDED') {
      return { valid: false, error: 'Cuenta suspendida' };
    }
    if (normalizeUserRole(liveUser.role) !== normalizeUserRole(verified.payload.role)) {
      return { valid: false, error: 'Rol modificado; sesión previa invalidada' };
    }
    if (liveUser.isAgeVerified !== verified.payload.isAgeVerified) {
      return { valid: false, error: 'Estado de mayoría de edad modificado; sesión previa invalidada' };
    }
    if (liveUser.kycStatus !== verified.payload.kycStatus) {
      return { valid: false, error: 'Estado de verificación KYC modificado; sesión previa invalidada' };
    }
    const liveVersion = liveUser.tokenVersion ?? 1;
    const tokenVersion = verified.payload.tokenVersion ?? 1;
    if (liveVersion !== tokenVersion) {
      return { valid: false, error: 'Sesión invalidada por cambio de seguridad' };
    }
    return { valid: true, payload: { ...verified.payload, role: normalizeUserRole(liveUser.role) } };
  }

  public suspendUser(email: string, actorId = 'admin'): boolean {
    const key = email.trim().toLowerCase();
    const user = this.usersDatabase.get(key);
    if (!user) return false;
    user.suspended = true;
    user.tokenVersion = (user.tokenVersion ?? 1) + 1;
    this.recordLoginAudit(key, 'LOCKED', `Suspended by ${actorId}`);
    this.saveState();
    return true;
  }

  public deleteUser(email: string, actorId = 'admin'): boolean {
    const key = email.trim().toLowerCase();
    if (!this.usersDatabase.has(key)) return false;
    this.usersDatabase.delete(key);
    this.passwordHashes.delete(key);
    this.failedAttempts.delete(key);
    this.recordLoginAudit(key, 'LOGOUT', `Deleted by ${actorId}`);
    this.saveState();
    return true;
  }

  public updateUserRole(email: string, newRole: UserRole, actorId = 'superadmin'): boolean {
    const key = email.trim().toLowerCase();
    const user = this.usersDatabase.get(key);
    if (!user) return false;
    user.role = normalizeUserRole(newRole);
    user.tokenVersion = (user.tokenVersion ?? 1) + 1;
    this.recordLoginAudit(key, 'SUCCESS', `Role changed to ${user.role} by ${actorId}`);
    this.saveState();
    return true;
  }

  public updateKycStatus(email: string, kycStatus: KycStatus, actorId = 'compliance'): boolean {
    const key = email.trim().toLowerCase();
    const user = this.usersDatabase.get(key);
    if (!user) return false;
    user.kycStatus = kycStatus;
    user.tokenVersion = (user.tokenVersion ?? 1) + 1;
    this.recordLoginAudit(key, 'SUCCESS', `KYC status changed to ${kycStatus} by ${actorId}`);
    this.saveState();
    return true;
  }

  public requestPasswordReset(email: string): { success: boolean; resetToken?: string; expiresAt?: number } {
    const key = email.trim().toLowerCase();
    if (!this.usersDatabase.has(key)) {
      // No filtrar existencia del correo en respuestas públicas
      return { success: true };
    }
    const rawToken = randomBytes(24).toString('base64url');
    const expiresAt = Date.now() + 30 * 60 * 1000;
    this.resetTokens.set(sha256(rawToken), { email: key, expiresAt });
    this.saveState();
    return { success: true, resetToken: rawToken, expiresAt };
  }

  public confirmPasswordReset(rawToken: string, newPassword: string): { success: boolean; error?: string } {
    if (!rawToken) return { success: false, error: 'Token de recuperación obligatorio' };
    if (!isStrongPassword(newPassword)) {
      return { success: false, error: 'La contraseña debe tener al menos 10 caracteres, letras y números' };
    }
    const tokenHash = sha256(rawToken);
    const meta = this.resetTokens.get(tokenHash);
    if (!meta || meta.expiresAt <= Date.now()) {
      this.resetTokens.delete(tokenHash);
      this.saveState();
      return { success: false, error: 'Token de recuperación inválido o expirado' };
    }
    const user = this.usersDatabase.get(meta.email);
    if (!user) {
      this.resetTokens.delete(tokenHash);
      this.saveState();
      return { success: false, error: 'Usuario inexistente' };
    }
    this.passwordHashes.set(meta.email, hashPassword(newPassword));
    user.tokenVersion = (user.tokenVersion ?? 1) + 1; // Invalida todas las sesiones previas
    this.failedAttempts.delete(meta.email);
    this.resetTokens.delete(tokenHash);
    this.recordLoginAudit(meta.email, 'SUCCESS', 'Password reset completed');
    this.saveState();
    return { success: true };
  }

  private seedDemoUsers(): void {
    if (process.env.NODE_ENV === 'production') {
      return;
    }
    const demoUsers: AuthenticatedUser[] = [
      { id: 'user-demo-viewer', email: 'viewer@demo.com', role: 'VIEWER', isAgeVerified: true, kycStatus: 'NOT_SUBMITTED', country: 'CO', tokenVersion: 1 },
      { id: 'user-demo-model', email: 'model@demo.com', role: 'MODEL', isAgeVerified: true, kycStatus: 'APPROVED', country: 'CO', tokenVersion: 1 },
      { id: 'user-demo-admin', email: 'admin@demo.com', role: 'ADMIN', isAgeVerified: true, kycStatus: 'APPROVED', country: 'CO', tokenVersion: 1 },
      { id: 'user-demo-studio', email: 'studio@demo.com', role: 'STUDIO', isAgeVerified: true, kycStatus: 'APPROVED', country: 'CO', studioId: 'studio-demo-1', tokenVersion: 1 },
      { id: 'user-demo-monitor', email: 'monitor@demo.com', role: 'MONITOR', isAgeVerified: true, kycStatus: 'APPROVED', country: 'CO', assignedModelIds: ['user-demo-model'], tokenVersion: 1 },
      { id: 'user-demo-moderator', email: 'moderator@demo.com', role: 'MODERATOR', isAgeVerified: true, kycStatus: 'APPROVED', country: 'CO', tokenVersion: 1 },
      { id: 'user-demo-support', email: 'support@demo.com', role: 'SUPPORT', isAgeVerified: true, kycStatus: 'APPROVED', country: 'CO', tokenVersion: 1 },
      { id: 'user-demo-superadmin', email: 'superadmin@demo.com', role: 'SUPER_ADMIN', isAgeVerified: true, kycStatus: 'APPROVED', country: 'CO', tokenVersion: 1 },
      { id: 'user-demo-unverified', email: 'minor@demo.com', role: 'ANONYMOUS', isAgeVerified: false, kycStatus: 'NOT_SUBMITTED', country: 'CO', tokenVersion: 1 },
    ];

    const demoPassword = process.env.DEMO_PASSWORD ?? 'demo-pass-2026';
    for (const u of demoUsers) {
      if (!this.usersDatabase.has(u.email)) {
        this.usersDatabase.set(u.email, u);
        this.passwordHashes.set(u.email, hashPassword(demoPassword));
      }
    }
  }

  public getEngine(): AuthEngine {
    return this.engine;
  }

  public registerUser(user: AuthenticatedUser, password: string): { success: boolean; error?: string; code?: string } {
    const email = user.email.trim().toLowerCase();
    if (this.usersDatabase.has(email)) {
      return { success: false, code: 'DUPLICATE_EMAIL', error: 'El correo ya está registrado' };
    }
    if (!isStrongPassword(password)) {
      return { success: false, code: 'WEAK_PASSWORD', error: 'La contraseña debe tener al menos 10 caracteres, letras y números' };
    }
    const normalized: AuthenticatedUser = {
      ...user,
      email,
      role: normalizeUserRole(user.role),
      tokenVersion: user.tokenVersion ?? 1,
    };
    this.usersDatabase.set(email, normalized);
    this.passwordHashes.set(email, hashPassword(password));
    this.saveState();
    return { success: true };
  }

  public login(
    email: string,
    password: string,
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
      this.saveState();
      return {
        success: false,
        error: lockedUntil > 0
          ? 'Demasiados intentos fallidos. Acceso bloqueado temporalmente por 15 minutos.'
          : 'Credenciales inválidas',
      };
    }

    this.failedAttempts.delete(key);

    if (user.suspended === true || user.kycStatus === 'SUSPENDED') {
      this.recordLoginAudit(key, 'LOCKED', 'Account suspended');
      return {
        success: false,
        error: 'Cuenta suspendida por seguridad o cumplimiento.',
      };
    }

    if (!user.isAgeVerified && normalizeUserRole(user.role) !== 'ANONYMOUS') {
      this.recordLoginAudit(key, 'FAILED', 'Age not verified');
      return {
        success: false,
        error: 'El usuario no tiene la mayoría de edad verificada',
      };
    }

    const tokenResult = this.engine.createSessionToken(user);
    this.recordLoginAudit(key, 'SUCCESS');
    this.saveState();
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

  public getMe(token: string): {
    success: boolean;
    user?: AuthenticatedUser;
    error?: string;
  } {
    const verified = this.verifySessionToken(token);
    if (!verified.valid || !verified.payload) {
      return { success: false, error: verified.error ?? 'Sesión inválida' };
    }

    const user = this.usersDatabase.get(verified.payload.email.trim().toLowerCase());
    if (!user) {
      return { success: false, error: 'Usuario ya no existe' };
    }

    return { success: true, user };
  }

  public logout(token?: string): { cookie: CookieConfig } {
    if (token) {
      this.revokeToken(token);
    }
    return {
      cookie: {
        name: 'platform_session',
        value: '',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'staging',
        sameSite: 'lax',
        path: '/',
        maxAgeMs: 0,
      },
    };
  }
}
