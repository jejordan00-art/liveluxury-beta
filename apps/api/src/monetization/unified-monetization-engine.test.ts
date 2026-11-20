/**
 * apps/api/src/monetization/unified-monetization-engine.test.ts
 * Pruebas automatizadas del Paso 5: Monetización, Billeteras, Shows Privados, Cam2Cam y Pasarelas
 */

import { describe, it } from 'node:test';
import { strictEqual, ok, deepStrictEqual } from 'node:assert';
import { UnifiedMonetizationEngine } from './unified-monetization-engine.ts';

describe('Paso 5 - Sistema Integral de Monetización, Billeteras Segregadas y Shows Privados', () => {
  const engine = new UnifiedMonetizationEngine('test_secret_monetization_2026');

  it('obtiene la billetera segregada del usuario con saldo inicial', () => {
    const wallet = engine.getWallet('usr_viewer_monetization');
    strictEqual(wallet.userId, 'usr_viewer_monetization');
    strictEqual(wallet.purchasedTokens, 1250);
    strictEqual(wallet.totalAvailableTokens, 1250);
  });

  it('procesa compra de paquete con pasarela Segpay y bonificación quincenal los días 15/30', () => {
    // Simulamos día de quincena 15
    const purchaseResult = engine.purchaseTokenPackage({
      userId: 'usr_viewer_monetization',
      packageId: 'pkg_500',
      provider: 'SEGPAY',
      isoDate: '2026-11-15T12:00:00Z',
    });

    strictEqual(purchaseResult.success, true);
    ok(purchaseResult.quote);
    strictEqual(purchaseResult.quote.baseTokens, 500);
    strictEqual(purchaseResult.quote.bonusPromoTokens, 75); // 15% bonus en quincena
    strictEqual(purchaseResult.quote.discountPercentApplied, 20); // 20% descuento
    ok(purchaseResult.wallet!.purchasedTokens >= 1750);
  });

  it('envía propinas deduciendo del espectador y acreditando el 80% a la modelo', () => {
    const tipResult = engine.sendTip({
      senderUserId: 'usr_viewer_monetization',
      creatorUserId: 'model_valen_id',
      roomId: 'room_valen_monetization',
      amount: 100,
      description: 'Propina de baile',
    });

    strictEqual(tipResult.success, true);
    strictEqual(tipResult.creatorWallet?.earnedTokens, 80); // 80% de 100
    strictEqual(tipResult.goalStatus.currentTokens, 100);
    strictEqual(tipResult.goalStatus.percent, 10);
  });

  it('inicia show privado 1-a-1 y factura minuto a minuto hasta finalizar', () => {
    // 1. Iniciar show privado individual a 60 tokens/min
    const startResult = engine.startPrivateSession({
      roomId: 'room_valen_monetization',
      creatorUserId: 'model_valen_id',
      viewerUserId: 'usr_viewer_monetization',
      mode: 'SOLO_1_ON_1',
      cam2Cam: true,
    });

    strictEqual(startResult.success, true);
    ok(startResult.session);
    strictEqual(startResult.session?.ratePerMinute, 60);
    strictEqual(startResult.session?.cam2CamActive, true);
    const sessionId = startResult.session!.sessionId;

    // 2. Facturar primer minuto
    const billResult = engine.billPrivateSessionMinute(sessionId);
    strictEqual(billResult.success, true);
    strictEqual(billResult.billedAmount, 60);
    strictEqual(billResult.session?.elapsedSeconds, 60);
    strictEqual(billResult.session?.totalTokensBilled, 60);

    // 3. Finalizar sesión voluntariamente
    const endResult = engine.endPrivateSession(sessionId, 'VIEWER');
    strictEqual(endResult.success, true);
    strictEqual(endResult.session?.status, 'ENDED_BY_VIEWER');
  });

  it('permite suscribirse al Club de Fans mensual con renovación y descuento de tokens', () => {
    const subResult = engine.subscribeToFanClub({
      userId: 'usr_viewer_monetization',
      creatorUserId: 'model_valen_id',
      monthlyFeeTokens: 250,
    });

    strictEqual(subResult.success, true);
    ok(subResult.subscription);
    strictEqual(subResult.subscription?.status, 'ACTIVE');
    strictEqual(subResult.subscription?.monthlyFeeTokens, 250);
    strictEqual(subResult.subscription?.autoRenew, true);
  });
});
