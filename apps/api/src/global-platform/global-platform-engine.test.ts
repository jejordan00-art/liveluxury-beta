import { describe, it } from 'node:test';
import assert from 'node:assert';
import { GlobalPlatformEngine } from './global-platform-engine.ts';

describe('Fase 27: Global Platform Intelligence 8.0', () => {
  const engine = new GlobalPlatformEngine('test-global-secret-seed-fase27');

  it('1. getCommandCenterOverview debe retornar métricas de mercados y Colombia como mercado principal activo', () => {
    const overview = engine.getCommandCenterOverview();
    assert.strictEqual(overview.version, '8.0.0');
    assert.strictEqual(overview.totalMarkets, 8);
    assert.strictEqual(overview.marketsByStatus.enabled, 1); // Solo Colombia habilitado
    assert.strictEqual(overview.marketsByStatus.configured, 3); // US, ES, CA
    assert.strictEqual(overview.marketsByStatus.inReview, 3); // MX, BR, GB
    assert.strictEqual(overview.marketsByStatus.restricted, 1); // DE
    assert.strictEqual(overview.availableLanguages.length, 10);
  });

  it('2. getMarket debe retornar la configuración de Colombia con 18+ y Ley 1581', () => {
    const col = engine.getMarket('CO');
    assert.ok(col);
    assert.strictEqual(col.isoCode, 'CO');
    assert.strictEqual(col.status, 'HABILITADO');
    assert.strictEqual(col.minimumAge, 18);
    assert.strictEqual(col.primaryCurrency, 'COP');
    assert.strictEqual(col.privacyFramework, 'LEY_1581');
    assert.strictEqual(col.taxRatePercent, 19.0);
  });

  it('3. updateMarketStatus debe bloquear la habilitación de un mercado sin justificación contractual (Regla 7)', () => {
    assert.throws(() => {
      engine.updateMarketStatus('US', 'HABILITADO', 'admin_1', 'Habilitar para probar');
    }, /No es posible habilitar comercialmente "US" sin justificación de contrato formal/);
  });

  it('4. updateMarketStatus debe permitir cambiar estado a CONFIGURADO o HABILITADO con justificación formal', () => {
    const updated = engine.updateMarketStatus(
      'US',
      'CONFIGURADO',
      'compliance_lead',
      'Actualización de configuración técnica y revisión legal 2257'
    );
    assert.strictEqual(updated.status, 'CONFIGURADO');
    assert.strictEqual(updated.lastReviewedBy, 'compliance_lead');
  });

  it('5. getTranslation debe entregar textos en los 10 idiomas y usar fallback seguro', () => {
    const es = engine.getTranslation('es', 'btn_tip');
    const en = engine.getTranslation('en', 'btn_tip');
    const pt = engine.getTranslation('pt', 'btn_tip');
    const fr = engine.getTranslation('fr', 'btn_tip');
    const de = engine.getTranslation('de', 'btn_tip');
    const it = engine.getTranslation('it', 'btn_tip');
    const ja = engine.getTranslation('ja', 'btn_tip');
    const ko = engine.getTranslation('ko', 'btn_tip');
    const pl = engine.getTranslation('pl', 'btn_tip');
    const nl = engine.getTranslation('nl', 'btn_tip');

    assert.strictEqual(es, 'Enviar Propina');
    assert.strictEqual(en, 'Send Tip');
    assert.strictEqual(pt, 'Enviar Gorjeta');
    assert.strictEqual(fr, 'Envoyer un Pourboire');
    assert.strictEqual(de, 'Trinkgeld Senden');
    assert.strictEqual(it, 'Invia Mancia');
    assert.strictEqual(ja, 'チップを送る');
    assert.strictEqual(ko, '팁 보내기');
    assert.strictEqual(pl, 'Wyślij Napiwek');
    assert.strictEqual(nl, 'Fooi Sturen');

    // Fallback a español si la clave no existe
    const fallback = engine.getTranslation('xx', 'btn_tip');
    assert.strictEqual(fallback, 'Enviar Propina');
  });

  it('6. translateChatMessage debe traducir preservando el mensaje original inalterado (Módulo 4)', () => {
    const result = engine.translateChatMessage('Hola hermosa, gracias por el show', 'en', 'usr_viewer_1');
    assert.strictEqual(result.originalText, 'Hola hermosa, gracias por el show');
    assert.strictEqual(result.translatedText, 'hello beautiful, thank you por el show');
    assert.strictEqual(result.isModified, false);
    assert.strictEqual(result.lang, 'en');
  });

  it('7. getFxQuote debe cotizar tasas de cambio con spread transparente y timestamp auditado', () => {
    const quote = engine.getFxQuote('USD', 'COP');
    assert.strictEqual(quote.fromCurrency, 'USD');
    assert.strictEqual(quote.toCurrency, 'COP');
    assert.strictEqual(quote.rate, 4150);
    assert.strictEqual(quote.spreadPercent, 1.5);
    assert.ok(quote.effectiveRate < quote.rate);
    assert.strictEqual(quote.isStale, false);
  });

  it('8. convertTokensToDisplayCurrency debe aplicar la tasa fija 1 TEST = $0.05 USD y no alterar saldos de tokens', () => {
    const tokens = 1000;
    const copDisplay = engine.convertTokensToDisplayCurrency(tokens, 'COP');
    assert.strictEqual(copDisplay.tokenAmount, 1000); // Saldo inmutable
    assert.strictEqual(copDisplay.usdEquivalent, 50.0); // 1000 * 0.05
    assert.strictEqual(copDisplay.currency, 'COP');
    assert.strictEqual(copDisplay.localAmount, 207500); // 50 * 4150 COP

    const eurDisplay = engine.convertTokensToDisplayCurrency(tokens, 'EUR');
    assert.strictEqual(eurDisplay.tokenAmount, 1000);
    assert.strictEqual(eurDisplay.localAmount, 46.0); // 50 * 0.92 EUR
  });

  it('9. routePaymentTransaction debe bloquear transacciones para mercados restringidos o en revisión', () => {
    const blockedTx = engine.routePaymentTransaction({
      buyerCountry: 'DE', // Mercado Alemania en estado RESTRINGIDO
      currency: 'EUR',
      amount: 49.99,
      idempotencyKey: 'idem_de_01'
    });
    assert.strictEqual(blockedTx.isAllowedByMarket, false);
    assert.strictEqual(blockedTx.selectedGateway, 'LOCAL_SANDBOX');
    assert.ok(blockedTx.reason.includes('bloqueadas'));
  });

  it('10. routePaymentTransaction debe enrutar tarjetas europeas a Segpay y americanas a CCBill', () => {
    const txEurope = engine.routePaymentTransaction({
      buyerCountry: 'ES',
      currency: 'EUR',
      amount: 29.99,
      idempotencyKey: 'idem_es_01'
    });
    assert.strictEqual(txEurope.isAllowedByMarket, true);
    assert.strictEqual(txEurope.selectedGateway, 'SEGPAY');

    const txAmericas = engine.routePaymentTransaction({
      buyerCountry: 'US',
      currency: 'USD',
      amount: 49.99,
      idempotencyKey: 'idem_us_01'
    });
    assert.strictEqual(txAmericas.isAllowedByMarket, true);
    assert.strictEqual(txAmericas.selectedGateway, 'CCBILL');
  });

  it('11. requestInternationalPayout debe rechazar la solicitud si está activo el bloqueo de 72h (Módulo 9 & Fase 26)', () => {
    assert.throws(() => {
      engine.requestInternationalPayout({
        entityType: 'MODEL',
        entityId: 'usr_model_es',
        beneficiaryName: 'Lucía Fernández',
        destinationCountry: 'ES',
        tokenAmount: 2000,
        bankName: 'Santander',
        bankAccountMasked: '****8492',
        is72hCooldownCompliant: false // Bloqueo activo tras cambio bancario
      });
    }, /Retiro bloqueado: Período de enfriamiento preventivo de 72 horas activo/);
  });

  it('12. requestInternationalPayout debe calcular monto bruto, retención fiscal y monto neto en moneda local', () => {
    const payout = engine.requestInternationalPayout({
      entityType: 'MODEL',
      entityId: 'usr_valeria_model_kyc',
      beneficiaryName: 'Valeria Gómez',
      destinationCountry: 'CO',
      tokenAmount: 2000, // 2000 tokens * $0.05 = $100 USD
      bankName: 'Bancolombia',
      bankAccountMasked: '****4928',
      is72hCooldownCompliant: true
    });

    assert.strictEqual(payout.status, 'APPROVED');
    assert.strictEqual(payout.grossAmountUsd, 100);
    assert.strictEqual(payout.destinationCurrency, 'COP');
    assert.ok(payout.payoutAmountLocal > 400000);
    assert.ok(payout.taxWithheldLocal > 0);
    assert.ok(payout.netPayoutLocal < payout.payoutAmountLocal);
  });

  it('13. calculateTaxes debe calcular los impuestos exactos por país (IVA Colombia 19%, IVA España 21%)', () => {
    const taxCo = engine.calculateTaxes('CO', 100);
    assert.strictEqual(taxCo.taxRatePercent, 19.0);
    assert.strictEqual(taxCo.taxAmount, 19.0);
    assert.strictEqual(taxCo.totalAmount, 119.0);

    const taxEs = engine.calculateTaxes('ES', 100);
    assert.strictEqual(taxEs.taxRatePercent, 21.0);
    assert.strictEqual(taxEs.taxAmount, 21.0);
    assert.strictEqual(taxEs.totalAmount, 121.0);
  });

  it('14. registerNewPolicyVersion debe rechazar modificaciones de políticas por agentes de IA sin revisión humana', () => {
    assert.throws(() => {
      engine.registerNewPolicyVersion({
        isoCode: 'US',
        version: '3.0.0',
        title: 'Política autogenerada',
        summary: 'Resumen IA',
        officialSource: 'AI Prompt',
        effectiveDate: '2026-11-21',
        reviewedBy: 'ai_advisor_agent' // Rechazado por política de seguridad
      });
    }, /Las políticas legales activas no pueden ser creadas ni modificadas automáticamente por agentes de IA/);
  });

  it('15. routeStreamingInfrastructure y generateAiOperationsRecommendations deben asignar nodos con baja latencia y requerir visto bueno humano', () => {
    const streamCo = engine.routeStreamingInfrastructure('CO');
    assert.strictEqual(streamCo.sfuEdgeNode, 'sfu-bogota-01.liveluxury.co');
    assert.ok(streamCo.estimatedLatencyMs < 45);

    const streamEu = engine.routeStreamingInfrastructure('ES');
    assert.strictEqual(streamEu.sfuEdgeNode, 'sfu-frankfurt-01.liveluxury.co');
    assert.ok(streamEu.estimatedLatencyMs > 50);

    const aiRecs = engine.generateAiOperationsRecommendations();
    assert.ok(aiRecs.recommendations.length >= 3);
    for (const r of aiRecs.recommendations) {
      assert.strictEqual(r.requiresHumanSignoff, true);
    }
  });
});
