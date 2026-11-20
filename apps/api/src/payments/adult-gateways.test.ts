/**
 * apps/api/src/payments/adult-gateways.test.ts
 * Pruebas unitarias para Segpay, CCBill y Descuentos Quincenales (Días 15 y 30)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AdultPaymentGatewaysEngine } from './adult-gateways.ts';

describe('Fase 5 - Pasarelas Segpay/CCBill y Campañas Automáticas de Quincena (Días 15 y 30)', () => {
  it('aplica automáticamente 20% de descuento y +15% de fichas promocionales los días 15 y 30 del mes', () => {
    const engine = new AdultPaymentGatewaysEngine('secret_segpay_123');

    // Día normal (17 de noviembre)
    const regularQuote = engine.quoteTokenPackage({
      packageId: 'pkg_500',
      provider: 'SEGPAY',
      isoDate: '2026-11-17T12:00:00Z'
    });
    assert.equal(regularQuote.isQuincenaCampaignActive, false);
    assert.equal(regularQuote.discountPercentApplied, 0);
    assert.equal(regularQuote.totalTokensCredited, 500);

    // Día 15 de quincena
    const quincena15 = engine.quoteTokenPackage({
      packageId: 'pkg_500',
      provider: 'SEGPAY',
      isoDate: '2026-11-15T12:00:00Z'
    });
    assert.equal(quincena15.isQuincenaCampaignActive, true);
    assert.equal(quincena15.discountPercentApplied, 20);
    assert.equal(quincena15.bonusPromoTokens, 75);
    assert.equal(quincena15.totalTokensCredited, 575);

    // Día 30 de quincena
    const quincena30 = engine.quoteTokenPackage({
      packageId: 'pkg_1000',
      provider: 'CCBILL',
      isoDate: '2026-11-30T18:00:00Z'
    });
    assert.equal(quincena30.isQuincenaCampaignActive, true);
    assert.equal(quincena30.totalTokensCredited, 1150);
  });

  it('procesa postback firmado de Segpay/CCBill y bloquea transacciones duplicadas por idempotencia', () => {
    const engine = new AdultPaymentGatewaysEngine('secret_segpay_123');
    const sig = engine.signPostback('tx_seg_9001', 'usr_viewer_01', 'pkg_250', 1999);

    const res = engine.processGatewayPostback({
      transactionId: 'tx_seg_9001',
      provider: 'SEGPAY',
      userId: 'usr_viewer_01',
      packageId: 'pkg_250',
      chargedUsdCents: 1999,
      signature: sig,
      isoDate: '2026-11-15T10:00:00Z'
    });

    assert.equal(res.status, 'CREDITED');
    assert.equal(res.purchasedTokensAdded, 250);
    assert.equal(res.promoTokensAdded, 38);

    // Intento de replay / doble acreditación debe fallar
    assert.throws(() => {
      engine.processGatewayPostback({
        transactionId: 'tx_seg_9001',
        provider: 'SEGPAY',
        userId: 'usr_viewer_01',
        packageId: 'pkg_250',
        chargedUsdCents: 1999,
        signature: sig
      });
    }, /DUPLICATE_POSTBACK_TRANSACTION/);
  });
});
