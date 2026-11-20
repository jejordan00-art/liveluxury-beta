/**
 * apps/api/src/auth/password.ts
 * Hash y verificación de contraseñas con scrypt (node:crypto), comparación en tiempo constante.
 */
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const KEY_LEN = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('base64url');
  const hash = scryptSync(password, salt, KEY_LEN).toString('base64url');
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string | undefined): boolean {
  // Siempre se calcula un hash, exista o no el usuario, para no filtrar su existencia por tiempo.
  const parts = (stored ?? '').split('$');
  const valid = parts.length === 3 && parts[0] === 'scrypt';
  const salt = valid ? parts[1]! : 'dummy-salt-for-timing';
  const expected = valid ? Buffer.from(parts[2]!, 'base64url') : Buffer.alloc(KEY_LEN);
  const actual = scryptSync(password, salt, KEY_LEN);
  return valid && actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function isStrongPassword(password: string): boolean {
  return typeof password === 'string' && password.length >= 10 && /[A-Za-z]/.test(password) && /\d/.test(password);
}
