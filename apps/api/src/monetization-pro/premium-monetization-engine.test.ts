/**
 * Premium Monetization Engine Unit Tests (Fase 11)
 * LiveLuxury Technologies
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PremiumMonetizationEngine } from './premium-monetization-engine.ts';

describe('Fase 11 - Monetización Premium, Tiendas Digitales y Economía de Tokens', () => {
  it('1. Tienda Digital: crea productos multimedia y lista catálogo de la modelo', () => {
    const engine = new PremiumMonetizationEngine();
    const product = engine.createProduct({
      modelUserId: 'usr_model_valentina',
      title: 'Set Exclusivo Lencería Luxury HD',
      description: '25 Fotografías en 4K Ultra HD',
      category: 'PHOTO_SET',
      priceTokens: 200,
      previewUrl: '/thumbs/lingerie.jpg',
      fileKey: 'models/valentina/photos/set_luxury_4k.zip',
    });

    assert.ok(product.id.startsWith('PROD-'));
    assert.equal(product.priceTokens, 200);
    assert.equal(product.salesCount, 0);

    const list = engine.listModelProducts('usr_model_valentina');
    assert.equal(list.length, 1);
    assert.equal(list[0].id, product.id);
  });

  it('2. Compra de producto digital: ejecuta transferencia atómica y emite URL firmada con HMAC', () => {
    const engine = new PremiumMonetizationEngine();
    const product = engine.createProduct({
      modelUserId: 'usr_model_valentina',
      title: 'Video Detrás de Cámaras VIP',
      description: 'Video 1080p60 15 minutos',
      category: 'VIDEO',
      priceTokens: 300,
      fileKey: 'models/valentina/videos/bts_vip.mp4',
    });

    // Fondeo inicial
    engine.setBalance('usr_viewer_rich', 1000);
    engine.setBalance('usr_model_valentina', 0);

    const entitlement = engine.purchaseProduct({
      viewerUserId: 'usr_viewer_rich',
      productId: product.id,
    });

    assert.ok(entitlement.id.startsWith('ENT-'));
    assert.equal(entitlement.tokensPaid, 300);
    assert.ok(entitlement.downloadUrl.includes('token='));
    assert.ok(entitlement.downloadUrl.includes('expires='));

    // Saldo espectador: 1000 - 300 = 700
    assert.equal(engine.getBalance('usr_viewer_rich'), 700);
    // Saldo modelo: 80% de 300 = 240 (plataforma toma 20% = 60)
    assert.equal(engine.getBalance('usr_model_valentina'), 240);
    assert.equal(engine.getBalance('wallet_platform_treasury'), 60);
  });

  it('3. Aplica cupón de descuento promocional VIP20 reduciendo el costo final', () => {
    const engine = new PremiumMonetizationEngine();
    const product = engine.createProduct({
      modelUserId: 'usr_model_valentina',
      title: 'Álbum Fotográfico Especial',
      description: 'Colección Verano',
      category: 'ALBUM',
      priceTokens: 500,
      fileKey: 'models/valentina/album.zip',
    });

    engine.setBalance('usr_viewer_coupon', 1000);
    const entitlement = engine.purchaseProduct({
      viewerUserId: 'usr_viewer_coupon',
      productId: product.id,
      couponCode: 'VIP20', // 20% de descuento -> 400 tokens
    });

    assert.equal(entitlement.tokensPaid, 400);
    assert.equal(engine.getBalance('usr_viewer_coupon'), 600);
  });

  it('4. Rechaza compra si el espectador no cuenta con saldo suficiente', () => {
    const engine = new PremiumMonetizationEngine();
    const product = engine.createProduct({
      modelUserId: 'usr_model_valentina',
      title: 'Video Masterclass',
      description: 'Exclusivo',
      category: 'VIDEO',
      priceTokens: 800,
      fileKey: 'models/valentina/masterclass.mp4',
    });

    engine.setBalance('usr_viewer_broke', 150);
    assert.throws(
      () =>
        engine.purchaseProduct({
          viewerUserId: 'usr_viewer_broke',
          productId: product.id,
        }),
      /INSUFFICIENT_FUNDS/
    );
  });

  it('5. Reparto de comisiones de doble entrada: suma exacta y cero discrepancia con estudio', () => {
    const engine = new PremiumMonetizationEngine();
    const split = engine.calculateRevenueSplit({
      grossTokens: 1000,
      hasStudio: true,
      studioCutPct: 25,
      platformCutPct: 20,
    });

    assert.equal(split.grossTokens, 1000);
    assert.equal(split.platformTokens, 200); // 20%
    assert.equal(split.studioTokens, 250); // 25%
    assert.equal(split.creatorTokens, 550); // 55%
    assert.equal(split.discrepancy, 0); // 1000 - (550 + 250 + 200) === 0
  });

  it('6. Membresías Multinivel: activa suscripción mensual en tokens y otorga beneficios', () => {
    const engine = new PremiumMonetizationEngine();
    engine.setBalance('usr_viewer_fan', 800);

    const sub = engine.subscribeMembership({
      viewerUserId: 'usr_viewer_fan',
      modelUserId: 'usr_model_valentina',
      tierLevel: 'VIP', // 400 tokens
    });

    assert.ok(sub.id.startsWith('SUB-'));
    assert.equal(sub.status, 'ACTIVE');
    assert.equal(sub.monthlyTokens, 400);
    assert.ok(sub.perks.includes('Insignia VIP Dorado'));
    assert.equal(engine.getBalance('usr_viewer_fan'), 400);

    const active = engine.getActiveMembership('usr_viewer_fan', 'usr_model_valentina');
    assert.ok(active);
    assert.equal(active.tierLevel, 'VIP');
  });

  it('7. Cancelación voluntaria de membresía sin cargos adicionales', () => {
    const engine = new PremiumMonetizationEngine();
    engine.setBalance('usr_fan_cancel', 500);

    engine.subscribeMembership({
      viewerUserId: 'usr_fan_cancel',
      modelUserId: 'usr_model_valentina',
      tierLevel: 'FAN',
    });

    const cancelled = engine.cancelMembership('usr_fan_cancel', 'usr_model_valentina');
    assert.equal(cancelled, true);

    const active = engine.getActiveMembership('usr_fan_cancel', 'usr_model_valentina');
    assert.equal(active, undefined);
  });

  it('8. Regalos Virtuales: despacha regalo animado con débito al espectador y crédito a la modelo', () => {
    const engine = new PremiumMonetizationEngine();
    engine.setBalance('usr_gifter', 500);
    engine.setBalance('usr_model_valentina', 0);

    const giftEvent = engine.sendVirtualGift({
      viewerUserId: 'usr_gifter',
      modelUserId: 'usr_model_valentina',
      giftId: 'GIFT_CHAMPAGNE', // 100 tokens
      message: '¡Excelente show Valentina!',
    });

    assert.equal(giftEvent.giftName, 'Champán VIP');
    assert.equal(giftEvent.tokensSpent, 100);
    assert.equal(giftEvent.animationType, 'POP_FOAM');
    assert.equal(engine.getBalance('usr_gifter'), 400);
    assert.equal(engine.getBalance('usr_model_valentina'), 80); // 80% creadora
  });

  it('9. AI Monetization Advisor y Dashboard Financiero retornan métricas de rentabilidad', () => {
    const engine = new PremiumMonetizationEngine();
    const advice = engine.generateMonetizationAdvice('usr_model_valentina');
    assert.ok(advice.estimatedRevenueUpliftPct > 0);
    assert.ok(advice.priceElasticityAdvice.includes('tokens'));

    const dashboard = engine.getFinancialDashboard();
    assert.ok(dashboard.totalGrossTokensCirculated > 0);
    assert.ok(dashboard.topMonetizationChannels.digitalStorePct > 0);
    assert.ok(dashboard.topMonetizationChannels.membershipsPct > 0);
  });
});
