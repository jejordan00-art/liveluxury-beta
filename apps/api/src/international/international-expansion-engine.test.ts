/**
 * apps/api/src/international/international-expansion-engine.test.ts
 * Pruebas unitarias de Expansión Internacional, Multidivisa, Cumplimiento y Protección de Contenido (Fase 6)
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { InternationalExpansionEngine } from './international-expansion-engine.ts';

describe('InternationalExpansionEngine (Fase 6: Expansión Internacional y Protección)', () => {
  const engine = new InternationalExpansionEngine('test_secret_intl_2026');

  test('1. Consulta de divisas internacionales soportadas con fuentes oficiales', () => {
    const list = engine.getSupportedCurrencies();
    assert.equal(list.length, 6);

    const cop = list.find((c) => c.currency === 'COP');
    assert.ok(cop);
    assert.equal(cop?.symbol, 'COL$');
    assert.ok(cop?.source.includes('Banco de la República'));

    const eur = list.find((c) => c.currency === 'EUR');
    assert.ok(eur);
    assert.equal(eur?.symbol, '€');
  });

  test('2. Conversión transparente de fichas TEST a COP y USD sin costos ocultos', () => {
    // 100 fichas TEST = 5 USD = 21,750 COP (a tasa 4350)
    const resultCop = engine.convertTokensToCurrency(100, 'COP');
    assert.equal(resultCop.tokens, 100);
    assert.equal(resultCop.usdEquivalent, 5.0);
    assert.equal(resultCop.targetCurrency, 'COP');
    assert.equal(resultCop.fiatAmount, 21750.0);
    assert.equal(resultCop.isTransparentWithoutHiddenFees, true);
    assert.equal(resultCop.pricePerTokenInTarget, 217.5);

    // 250 fichas TEST a USD
    const resultUsd = engine.convertTokensToCurrency(250, 'USD');
    assert.equal(resultUsd.fiatAmount, 12.5);
  });

  test('3. Conversión a EUR, MXN y BRL con redondeo exacto', () => {
    // 100 fichas = 5 USD * 0.92 = 4.60 EUR
    const resEur = engine.convertTokensToCurrency(100, 'EUR');
    assert.equal(resEur.fiatAmount, 4.6);

    // 100 fichas = 5 USD * 18.5 = 92.50 MXN
    const resMxn = engine.convertTokensToCurrency(100, 'MXN');
    assert.equal(resMxn.fiatAmount, 92.5);
  });

  test('4. Rechazo de montos negativos o divisas no soportadas', () => {
    assert.throws(() => {
      engine.convertTokensToCurrency(-50, 'USD');
    }, /INVALID_TOKEN_AMOUNT/);

    assert.throws(() => {
      engine.convertTokensToCurrency(100, 'JPY' as any);
    }, /UNSUPPORTED_CURRENCY/);
  });

  test('5. Matriz de cumplimiento legal para Colombia (Leyes 679/1336 y residencia de datos)', () => {
    const ruleCo = engine.getCountryCompliance('CO');
    assert.equal(ruleCo.countryCode, 'CO');
    assert.equal(ruleCo.isLiveAllowed, true);
    assert.equal(ruleCo.isSandboxOnly, false);
    assert.equal(ruleCo.minAgeRequired, 18);
    assert.ok(ruleCo.applicableRegulations.some((r) => r.includes('679/2001')));
    assert.equal(ruleCo.dataResidencyRegion, 'SA_BOG1');
  });

  test('6. Matriz de cumplimiento para Estados Unidos (18 USC 2257 y sandbox activo)', () => {
    const ruleUs = engine.getCountryCompliance('US');
    assert.equal(ruleUs.countryCode, 'US');
    assert.equal(ruleUs.isLiveAllowed, true);
    assert.equal(ruleUs.isSandboxOnly, true);
    assert.equal(ruleUs.requires2257RecordKeeping, true);
    assert.ok(ruleUs.applicableRegulations.some((r) => r.includes('2257')));
  });

  test('7. Bloqueo estricto por defecto para territorios no habilitados (Regla 7)', () => {
    const ruleUnknown = engine.getCountryCompliance('XX');
    assert.equal(ruleUnknown.isLiveAllowed, false);
    assert.equal(ruleUnknown.isSandboxOnly, true);
    assert.equal(engine.isCountryPermitted('XX'), false);
  });

  test('8. Generación de marca de agua dinámica anti-ripping con firma HMAC', () => {
    const wmk = engine.generateWatermarkToken({
      viewerUserId: 'usr_viewer_andres_01',
      viewerUsername: 'AndresBogota',
      roomId: 'room_valentina_live',
    });

    assert.ok(wmk.watermarkId.startsWith('wmk_'));
    assert.ok(wmk.viewerMaskedId.includes('***'));
    assert.ok(wmk.displayLine.includes('room_valentina_live'));
    assert.ok(wmk.tamperProofHmac.length > 30);
  });

  test('9. Tramitación prioritaria de retirada urgente DMCA / 2257 con SLA < 2 horas', () => {
    const claim = engine.submitUrgentTakedownClaim({
      claimantName: 'Valeria Restrepo Representación Legal',
      claimantEmail: 'legal@valeriacams.co',
      infringingUrl: 'https://liveluxury.co/ppv/leak_unauthorized_photo.jpg',
      workDescription: 'Fotografía no consentida protegida bajo USC 2257',
    });

    assert.ok(claim.claimId.startsWith('dmca_'));
    assert.equal(claim.urgencySlaHours, 2);
    assert.equal(claim.status, 'CONTENT_TEMPORARILY_BLOCKED');

    const fetched = engine.getTakedownClaim(claim.claimId);
    assert.equal(fetched?.claimId, claim.claimId);
    assert.equal(fetched?.status, 'CONTENT_TEMPORARILY_BLOCKED');
  });
});
