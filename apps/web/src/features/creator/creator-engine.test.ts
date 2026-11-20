import test from 'node:test';
import assert from 'node:assert/strict';
import { CreatorEngine } from './creator-engine.ts';

test('Fase 6.A - Motor de lógica financiera y validaciones de creadores', async (t) => {
  await t.test('calculateRateSplit calcula split 80/20 exacto para tarifa válida', () => {
    const res = CreatorEngine.calculateRateSplit(100);
    assert.equal(res.isValid, true);
    assert.equal(res.grossRate, 100);
    assert.equal(res.creatorCut, 80);
    assert.equal(res.platformCut, 20);
  });

  await t.test('calculateRateSplit rechaza tarifas por debajo del mínimo (30) o encima del máximo (300)', () => {
    const tooLow = CreatorEngine.calculateRateSplit(20);
    assert.equal(tooLow.isValid, false);
    assert.match(tooLow.error || '', /mínima permitida es de 30/);

    const tooHigh = CreatorEngine.calculateRateSplit(350);
    assert.equal(tooHigh.isValid, false);
    assert.match(tooHigh.error || '', /máxima permitida es de 300/);
  });

  await t.test('validateOnboarding exige nombre legal, consentimiento firmado y mayoría de edad', () => {
    const invalid = CreatorEngine.validateOnboarding({
      legalFullName: 'Ana',
      artisticName: 'A',
      documentNumber: '',
      birthDate: '2010-01-01', // Menor
      consentAgreed: false,
      termsAgreed: false,
    });

    assert.equal(invalid.valid, false);
    assert.ok(invalid.errors.legalFullName);
    assert.ok(invalid.errors.artisticName);
    assert.ok(invalid.errors.birthDate);
    assert.ok(invalid.errors.consentAgreed);
    assert.ok(invalid.errors.termsAgreed);
  });

  await t.test('validateOnboarding aprueba datos completos y válidos', () => {
    const valid = CreatorEngine.validateOnboarding({
      legalFullName: 'Mariana Gomez Perez',
      artisticName: 'Mariana Star',
      documentNumber: '1020304050',
      documentType: 'CC',
      birthDate: '1996-08-20',
      consentAgreed: true,
      termsAgreed: true,
    });

    assert.equal(valid.valid, true);
    assert.equal(Object.keys(valid.errors).length, 0);
  });
});
