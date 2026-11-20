import test from 'node:test';
import assert from 'node:assert/strict';
import { OnboardingWizard } from './onboarding-wizard.ts';
import { EarningsManager } from './earnings-manager.ts';

test('Fase 6.C - Pruebas de integración de OnboardingWizard y EarningsManager', async (t) => {
  await t.test('OnboardingWizard no permite avanzar a paso 2 sin datos completos de identidad', () => {
    const wizard = new OnboardingWizard();
    assert.equal(wizard.getCurrentStep(), 1);

    const res = wizard.nextStep();
    assert.equal(res.success, false);
    assert.match(res.error || '', /datos de identidad requeridos/);
    assert.equal(wizard.getCurrentStep(), 1);

    wizard.updateFormData({
      legalFullName: 'Carolina Restrepo',
      artisticName: 'Caro Sunset',
      documentNumber: '1098765432',
      birthDate: '1995-12-04',
    });

    const resValid = wizard.nextStep();
    assert.equal(resValid.success, true);
    assert.equal(wizard.getCurrentStep(), 2);
  });

  await t.test('OnboardingWizard exige consentimiento antes de pasar a paso 3 y finalizar', () => {
    const wizard = new OnboardingWizard();
    wizard.updateFormData({
      legalFullName: 'Carolina Restrepo',
      artisticName: 'Caro Sunset',
      documentNumber: '1098765432',
      birthDate: '1995-12-04',
    });
    wizard.nextStep(); // Paso 2

    assert.equal(wizard.nextStep().success, false);

    wizard.updateFormData({
      consentAgreed: true,
      termsAgreed: true,
    });
    assert.equal(wizard.nextStep().success, true);
    assert.equal(wizard.getCurrentStep(), 3);

    const submitRes = wizard.submit();
    assert.equal(submitRes.success, true);
    assert.equal(submitRes.status, 'UNDER_REVIEW');
  });

  await t.test('EarningsManager acredita sesión privada descontando 20% y permite retiros simulados', () => {
    const earnings = new EarningsManager(0);

    // Sesión privada de 10 minutos a 60 créditos/min = 600 créditos brutos
    // Fee 20% = 120, neto creadora = 480 créditos TEST
    earnings.recordEarning(600, 'PRIVATE_SESSION', 'Privado 10 min');
    assert.equal(earnings.getBalance(), 480);

    // Propina pública de 200 créditos brutos -> fee 40, neto 160 -> balance = 640
    earnings.recordEarning(200, 'TIP_PUBLIC', 'Propina');
    assert.equal(earnings.getBalance(), 640);

    // Intento de retiro por encima del saldo disponible
    const overdraw = earnings.requestPayout(1000);
    assert.equal(overdraw.success, false);
    assert.match(overdraw.error || '', /Saldo insuficiente/);

    // Retiro exitoso de 500 créditos TEST
    const validPayout = earnings.requestPayout(500);
    assert.equal(validPayout.success, true);
    assert.equal(validPayout.newBalance, 140);
    assert.equal(earnings.getBalance(), 140);
    assert.equal(earnings.getTransactions().length, 3);
  });
});
