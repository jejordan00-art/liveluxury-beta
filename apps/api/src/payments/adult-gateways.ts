/**
 * apps/api/src/payments/adult-gateways.ts
 * Adaptadores de Pasarelas de Alto Riesgo (Segpay Primario & CCBill Alternativo)
 * y Motor Automático de Descuentos Quincenales (Días 15 y 30 de cada mes)
 */

import { createHmac } from 'node:crypto';

export type AdultPaymentProvider = 'SEGPAY' | 'CCBILL';

export interface TokenPackageQuote {
  packageId: string;
  baseTokens: number;
  bonusPromoTokens: number;
  totalTokensCredited: number;
  basePriceUsdCents: number;
  discountedPriceUsdCents: number;
  discountPercentApplied: number;
  isQuincenaCampaignActive: boolean;
  provider: AdultPaymentProvider;
}

export interface PostbackWebhookEvent {
  transactionId: string;
  provider: AdultPaymentProvider;
  userId: string;
  packageId: string;
  chargedUsdCents: number;
  signature: string;
  isoDate?: string;
}

export class AdultPaymentGatewaysEngine {
  private readonly secretKey: string;
  private processedPostbacks = new Set<string>();

  private readonly packages: Record<string, { baseTokens: number; priceUsdCents: number }> = {
    pkg_100: { baseTokens: 100, priceUsdCents: 1099 },
    pkg_250: { baseTokens: 250, priceUsdCents: 2499 },
    pkg_500: { baseTokens: 500, priceUsdCents: 4799 },
    pkg_1000: { baseTokens: 1000, priceUsdCents: 8999 }
  };

  constructor(secretKey = 'segpay_ccbill_hmac_secret_colombia') {
    this.secretKey = secretKey;
  }

  public isQuincenaDiscountDay(isoDateString?: string): boolean {
    const date = isoDateString ? new Date(isoDateString) : new Date();
    const day = date.getUTCDate();
    return day === 15 || day === 30;
  }

  public quoteTokenPackage(input: {
    packageId: string;
    provider?: AdultPaymentProvider;
    isoDate?: string;
  }): TokenPackageQuote {
    const pkg = this.packages[input.packageId];
    if (!pkg) {
      throw new Error('TOKEN_PACKAGE_NOT_FOUND');
    }

    const provider = input.provider ?? 'SEGPAY';
    const isQuincena = this.isQuincenaDiscountDay(input.isoDate);
    const discountPercentApplied = isQuincena ? 20 : 0; // 20% off los días 15 y 30
    const bonusPromoTokens = isQuincena ? Math.round(pkg.baseTokens * 0.15) : 0;
    const discountedPriceUsdCents = Math.round(pkg.priceUsdCents * (1 - discountPercentApplied / 100));

    return {
      packageId: input.packageId,
      baseTokens: pkg.baseTokens,
      bonusPromoTokens,
      totalTokensCredited: pkg.baseTokens + bonusPromoTokens,
      basePriceUsdCents: pkg.priceUsdCents,
      discountedPriceUsdCents,
      discountPercentApplied,
      isQuincenaCampaignActive: isQuincena,
      provider
    };
  }

  public signPostback(transactionId: string, userId: string, packageId: string, chargedUsdCents: number): string {
    const raw = `${transactionId}:${userId}:${packageId}:${chargedUsdCents}`;
    return createHmac('sha256', this.secretKey).update(raw).digest('hex');
  }

  public processGatewayPostback(event: PostbackWebhookEvent): {
    status: 'CREDITED';
    transactionId: string;
    purchasedTokensAdded: number;
    promoTokensAdded: number;
    provider: AdultPaymentProvider;
  } {
    if (this.processedPostbacks.has(event.transactionId)) {
      throw new Error('DUPLICATE_POSTBACK_TRANSACTION');
    }

    const expectedSig = this.signPostback(
      event.transactionId,
      event.userId,
      event.packageId,
      event.chargedUsdCents
    );

    if (event.signature !== expectedSig) {
      throw new Error('INVALID_GATEWAY_POSTBACK_SIGNATURE');
    }

    const quote = this.quoteTokenPackage({
      packageId: event.packageId,
      provider: event.provider,
      isoDate: event.isoDate
    });

    this.processedPostbacks.add(event.transactionId);

    return {
      status: 'CREDITED',
      transactionId: event.transactionId,
      purchasedTokensAdded: quote.baseTokens,
      promoTokensAdded: quote.bonusPromoTokens,
      provider: event.provider
    };
  }
}
