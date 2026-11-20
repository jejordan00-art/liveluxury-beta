import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateAccessFlow } from './access-control.ts';

test('Fase 0.B - Flujo vertical de validación de acceso y errores', async (t) => {
  await t.test('Permite ver landing neutra desde cualquier país', () => {
    const res = evaluateAccessFlow({
      countryCode: 'US',
      role: 'ANONYMOUS',
      action: 'VIEW_LANDING',
    });
    assert.equal(res.allowed, true);
  });

  await t.test('Bloquea acceso a catálogo desde país no autorizado', () => {
    const res = evaluateAccessFlow({
      countryCode: 'AR',
      role: 'VIEWER',
      age: 25,
      action: 'ACCESS_CATALOG',
    });
    assert.equal(res.allowed, false);
    assert.equal(res.errorCode, 'ERR_GEO_BLOCKED');
    assert.equal(res.redirectRoute, '/geo-blocked');
  });

  await t.test('Bloquea acceso a menor de edad en Colombia', () => {
    const res = evaluateAccessFlow({
      countryCode: 'CO',
      role: 'ANONYMOUS',
      age: 17,
      action: 'ACCESS_CATALOG',
    });
    assert.equal(res.allowed, false);
    assert.equal(res.errorCode, 'ERR_UNDERAGE_BLOCKED');
    assert.equal(res.redirectRoute, '/restricted');
  });

  await t.test('Exige verificación de edad si age es undefined', () => {
    const res = evaluateAccessFlow({
      countryCode: 'CO',
      role: 'ANONYMOUS',
      action: 'ACCESS_CATALOG',
    });
    assert.equal(res.allowed, false);
    assert.equal(res.errorCode, 'ERR_AGE_VERIFICATION_REQUIRED');
    assert.equal(res.redirectRoute, '/age-check');
  });

  await t.test('Permite espectador adulto de Colombia ver catálogo', () => {
    const res = evaluateAccessFlow({
      countryCode: 'CO',
      role: 'VIEWER',
      age: 21,
      action: 'ACCESS_CATALOG',
    });
    assert.equal(res.allowed, true);
  });

  await t.test('Bloquea inicio de stream si modelo no tiene KYC aprobado', () => {
    const res = evaluateAccessFlow({
      countryCode: 'CO',
      role: 'MODEL',
      age: 23,
      kycStatus: 'SUBMITTED',
      action: 'START_STREAM',
    });
    assert.equal(res.allowed, false);
    assert.equal(res.errorCode, 'ERR_KYC_REQUIRED');
    assert.equal(res.redirectRoute, '/creator/verification');
  });

  await t.test('Permite inicio de stream a modelo con KYC aprobado', () => {
    const res = evaluateAccessFlow({
      countryCode: 'CO',
      role: 'MODEL',
      age: 23,
      kycStatus: 'APPROVED',
      action: 'START_STREAM',
    });
    assert.equal(res.allowed, true);
  });
});
