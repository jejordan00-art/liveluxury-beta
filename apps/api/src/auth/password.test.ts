import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, isStrongPassword, verifyPassword } from './password.ts';
import { AuthService } from './auth-service.ts';

test('password: hash válido y verificación', () => {
  const h = hashPassword('clave-segura-123');
  assert.ok(h.startsWith('scrypt$'));
  assert.equal(verifyPassword('clave-segura-123', h), true);
  assert.equal(verifyPassword('otra-clave-123', h), false);
  assert.equal(verifyPassword('x', undefined), false);
});

test('password: fortaleza mínima', () => {
  assert.equal(isStrongPassword('corta1'), false);
  assert.equal(isStrongPassword('sololetrasaqui'), false);
  assert.equal(isStrongPassword('clave-segura-123'), true);
});

test('AuthService: contraseña incorrecta y registro', () => {
  const svc = new AuthService();
  assert.equal(svc.login('viewer@demo.com', 'mal').success, false);
  assert.equal(svc.login('viewer@demo.com', 'demo-pass-2026').success, true);
  const user = { id: 'u-1', email: 'Nuevo@Correo.com', role: 'VIEWER' as const, isAgeVerified: true, kycStatus: 'NOT_SUBMITTED' as const, country: 'CO' };
  assert.equal(svc.registerUser(user, 'debil').success, false);
  assert.equal(svc.registerUser(user, 'clave-segura-123').success, true);
  assert.equal(svc.registerUser(user, 'clave-segura-123').success, false);
  assert.equal(svc.login('nuevo@correo.com', 'clave-segura-123').success, true);
});
