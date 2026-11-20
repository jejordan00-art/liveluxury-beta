import test from 'node:test';
import assert from 'node:assert/strict';
import { AuthValidator } from './auth-validator.ts';

test('Fase 4.A - Validaciones de autenticación DEMO y cálculo de mayoría de edad', async (t) => {
  await t.test('calculateAge calcula la edad correctamente con fechas válidas', () => {
    // Calculamos una fecha de exactamente 20 años atrás
    const today = new Date();
    const adultYear = today.getFullYear() - 20;
    const dateStr = `${adultYear}-01-15`;

    assert.equal(AuthValidator.calculateAge(dateStr) >= 18, true);
  });

  await t.test('validateSignup rechaza usuarios menores de 18 años', () => {
    const today = new Date();
    const minorYear = today.getFullYear() - 16;
    const res = AuthValidator.validateSignup({
      email: 'menor@ejemplo.com',
      password: 'password123',
      confirmPassword: 'password123',
      birthDate: `${minorYear}-05-10`,
      accountType: 'VIEWER',
      acceptedTerms: true,
    });

    assert.equal(res.valid, false);
    assert.match(res.fieldErrors.birthDate, /mayor de 18 años/);
  });

  await t.test('validateSignup aprueba usuario mayor de edad con datos consistentes', () => {
    const res = AuthValidator.validateSignup({
      email: 'adulto@ejemplo.com',
      password: 'passwordSeguro123',
      confirmPassword: 'passwordSeguro123',
      birthDate: '1998-04-12',
      accountType: 'VIEWER',
      acceptedTerms: true,
    });

    assert.equal(res.valid, true);
    assert.equal(Object.keys(res.fieldErrors).length, 0);
  });

  await t.test('validateLogin permite acceso rápido en modo DEMO', () => {
    const res = AuthValidator.validateLogin({
      email: '',
      isQuickDemo: true,
      selectedRole: 'MODEL',
    });

    assert.equal(res.valid, true);
  });
});
