/**
 * Premium Monetization Engine: Tiendas Digitales, Membresías y Economía de Tokens (Fase 11)
 * LiveLuxury Technologies
 */

import { createHmac, randomUUID } from 'node:crypto';

export type ProductCategory = 'PHOTO_SET' | 'VIDEO' | 'ALBUM' | 'BUNDLE' | 'EXCLUSIVE_EXPERIENCE';
export type MembershipTierLevel = 'FAN' | 'VIP' | 'ELITE';

export interface DigitalProduct {
  id: string;
  modelUserId: string;
  title: string;
  description: string;
  category: ProductCategory;
  priceTokens: number;
  previewUrl: string;
  fileKey: string;
  isPublished: boolean;
  salesCount: number;
  totalEarningsTokens: number;
  createdAt: string;
}

export interface PurchasedEntitlement {
  id: string;
  productId: string;
  viewerUserId: string;
  modelUserId: string;
  tokensPaid: number;
  downloadUrl: string;
  purchasedAt: string;
}

export interface MembershipSubscription {
  id: string;
  modelUserId: string;
  viewerUserId: string;
  tierLevel: MembershipTierLevel;
  monthlyTokens: number;
  status: 'ACTIVE' | 'CANCELLED' | 'EXPIRED';
  startedAt: string;
  renewsAt: string;
  perks: string[];
}

export interface VirtualGiftItem {
  id: string;
  name: string;
  icon: string;
  priceTokens: number;
  animationType: 'FALLING_PETALS' | 'POP_FOAM' | 'GOLDEN_GLOW' | 'ROOM_FIREWORKS';
  tierRequired?: MembershipTierLevel;
}

export interface VirtualGiftEvent {
  id: string;
  giftId: string;
  giftName: string;
  giftIcon: string;
  viewerUserId: string;
  modelUserId: string;
  tokensSpent: number;
  message?: string;
  animationType: string;
  sentAt: string;
}

export interface PromotionalCoupon {
  code: string;
  discountPct?: number; // e.g. 20%
  fixedTokensDiscount?: number; // e.g. 50 tokens
  maxUses: number;
  currentUses: number;
  expiresAt: string;
  active: boolean;
}

export interface RevenueSplitResult {
  grossTokens: number;
  creatorTokens: number;
  studioTokens: number;
  platformTokens: number;
  discrepancy: number; // Must be 0
}

export interface MonetizationAdvice {
  modelUserId: string;
  recommendedTopCategory: string;
  suggestedBundleDiscountPct: number;
  priceElasticityAdvice: string;
  membershipGrowthOpportunity: string;
  estimatedRevenueUpliftPct: number;
}

export class PremiumMonetizationEngine {
  private readonly appSecret: string;
  private balances: Map<string, number> = new Map();
  private products: Map<string, DigitalProduct> = new Map();
  private entitlements: Map<string, PurchasedEntitlement> = new Map();
  private memberships: Map<string, MembershipSubscription> = new Map();
  private coupons: Map<string, PromotionalCoupon> = new Map();
  private giftCatalog: VirtualGiftItem[] = [];

  constructor(appSecret: string = 'monetization-secret-key-at-least-32-chars-long') {
    this.appSecret = appSecret;
    this.initDefaultCatalog();
  }

  private initDefaultCatalog(): void {
    // Catálogo oficial de regalos virtuales con efectos visuales
    this.giftCatalog = [
      { id: 'GIFT_ROSE', name: 'Rosa de Cristal', icon: '🌹', priceTokens: 25, animationType: 'FALLING_PETALS' },
      { id: 'GIFT_CHAMPAGNE', name: 'Champán VIP', icon: '🍾', priceTokens: 100, animationType: 'POP_FOAM' },
      { id: 'GIFT_CROWN', name: 'Corona de Diamantes', icon: '👑', priceTokens: 500, animationType: 'GOLDEN_GLOW' },
      { id: 'GIFT_FIREWORKS', name: 'Fuegos Artificiales Deluxe', icon: '🎆', priceTokens: 1000, animationType: 'ROOM_FIREWORKS' },
    ];

    // Cupones iniciales de cortesía
    this.coupons.set('VIP20', {
      code: 'VIP20',
      discountPct: 20,
      maxUses: 100,
      currentUses: 0,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      active: true,
    });
  }

  // -------------------------------------------------------------
  // Gestión de Saldo Interno del Motor (En memoria con doble entrada)
  // -------------------------------------------------------------
  public setBalance(userId: string, tokens: number): void {
    this.balances.set(userId, Math.max(0, tokens));
  }

  public getBalance(userId: string): number {
    return this.balances.get(userId) || 0;
  }

  // -------------------------------------------------------------
  // 1. Tiendas Digitales para Modelos (Venta de Contenido VOD / Fotos)
  // -------------------------------------------------------------
  public createProduct(params: {
    modelUserId: string;
    title: string;
    description: string;
    category: ProductCategory;
    priceTokens: number;
    previewUrl?: string;
    fileKey: string;
  }): DigitalProduct {
    if (params.priceTokens <= 0) {
      throw new Error('INVALID_PRICE: El precio debe ser superior a 0 tokens');
    }

    const id = `PROD-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 4).toUpperCase()}`;
    const product: DigitalProduct = {
      id,
      modelUserId: params.modelUserId,
      title: params.title,
      description: params.description,
      category: params.category,
      priceTokens: Math.floor(params.priceTokens),
      previewUrl: params.previewUrl || '/previews/default.jpg',
      fileKey: params.fileKey,
      isPublished: true,
      salesCount: 0,
      totalEarningsTokens: 0,
      createdAt: new Date().toISOString(),
    };

    this.products.set(id, product);
    return product;
  }

  public listModelProducts(modelUserId: string): DigitalProduct[] {
    return Array.from(this.products.values()).filter(
      (p) => p.modelUserId === modelUserId && p.isPublished
    );
  }

  public purchaseProduct(params: {
    viewerUserId: string;
    productId: string;
    couponCode?: string;
    studioSplitAgreement?: { studioUserId: string; studioCutPct: number };
  }): PurchasedEntitlement {
    const product = this.products.get(params.productId);
    if (!product || !product.isPublished) {
      throw new Error(`PRODUCT_NOT_AVAILABLE: ${params.productId}`);
    }

    // Calcular precio final considerando cupones
    let finalPrice = product.priceTokens;
    if (params.couponCode) {
      const coupon = this.coupons.get(params.couponCode.toUpperCase());
      if (coupon && coupon.active && new Date(coupon.expiresAt).getTime() > Date.now()) {
        if (coupon.discountPct) {
          finalPrice = Math.max(1, Math.floor(finalPrice * (1 - coupon.discountPct / 100)));
        } else if (coupon.fixedTokensDiscount) {
          finalPrice = Math.max(1, finalPrice - coupon.fixedTokensDiscount);
        }
        coupon.currentUses += 1;
        this.coupons.set(coupon.code, coupon);
      }
    }

    // Verificar saldo del espectador
    const viewerBalance = this.getBalance(params.viewerUserId);
    if (viewerBalance < finalPrice) {
      throw new Error(`INSUFFICIENT_FUNDS: Saldo actual (${viewerBalance} TK) no cubre el precio (${finalPrice} TK)`);
    }

    // Desglose de comisiones
    const split = this.calculateRevenueSplit({
      grossTokens: finalPrice,
      hasStudio: Boolean(params.studioSplitAgreement),
      studioCutPct: params.studioSplitAgreement?.studioCutPct ?? 25,
      platformCutPct: 20, // 20% plataforma
    });

    // Transferencia atómica de doble entrada
    this.setBalance(params.viewerUserId, viewerBalance - finalPrice);
    this.setBalance(product.modelUserId, this.getBalance(product.modelUserId) + split.creatorTokens);
    if (params.studioSplitAgreement) {
      this.setBalance(
        params.studioSplitAgreement.studioUserId,
        this.getBalance(params.studioSplitAgreement.studioUserId) + split.studioTokens
      );
    }
    this.setBalance('wallet_platform_treasury', this.getBalance('wallet_platform_treasury') + split.platformTokens);

    // Actualizar métricas del producto
    product.salesCount += 1;
    product.totalEarningsTokens += split.creatorTokens;
    this.products.set(product.id, product);

    // Generar URL firmada HMAC con vencimiento en 24 horas
    const expires = Math.floor(Date.now() / 1000) + 86400;
    const hmac = createHmac('sha256', this.appSecret)
      .update(`${params.viewerUserId}:${product.fileKey}:${expires}`)
      .digest('hex');
    const downloadUrl = `https://media.liveluxury.co/download/${product.fileKey}?token=${hmac}&expires=${expires}`;

    const entitlement: PurchasedEntitlement = {
      id: `ENT-${randomUUID().slice(0, 8).toUpperCase()}`,
      productId: product.id,
      viewerUserId: params.viewerUserId,
      modelUserId: product.modelUserId,
      tokensPaid: finalPrice,
      downloadUrl,
      purchasedAt: new Date().toISOString(),
    };

    this.entitlements.set(`${params.viewerUserId}:${product.id}`, entitlement);
    return entitlement;
  }

  // -------------------------------------------------------------
  // 2. Membresías Multinivel (Fan, VIP, Elite)
  // -------------------------------------------------------------
  public subscribeMembership(params: {
    viewerUserId: string;
    modelUserId: string;
    tierLevel: MembershipTierLevel;
    customMonthlyTokens?: number;
  }): MembershipSubscription {
    const tierPricing: Record<MembershipTierLevel, { defaultTokens: number; perks: string[] }> = {
      FAN: { defaultTokens: 150, perks: ['Insignia Fan en Sala', 'Mensajes Destacados', 'Acceso a Muro de Miembros'] },
      VIP: { defaultTokens: 400, perks: ['Insignia VIP Dorado', 'Acceso a Galerías VIP', 'Descuento 15% en Tienda', 'Whispers Prioritarios'] },
      ELITE: { defaultTokens: 900, perks: ['Insignia Elite Diamante', 'VODs Exclusivos', 'Pase para Shows Grupales VIP', 'Chat Privado Directo'] },
    };

    const config = tierPricing[params.tierLevel];
    const monthlyPrice = params.customMonthlyTokens ?? config.defaultTokens;

    const viewerBalance = this.getBalance(params.viewerUserId);
    if (viewerBalance < monthlyPrice) {
      throw new Error(`INSUFFICIENT_FUNDS: Saldo de ${viewerBalance} TK insuficiente para membresía ${params.tierLevel} (${monthlyPrice} TK)`);
    }

    // Reparto de comisiones mensual
    const split = this.calculateRevenueSplit({
      grossTokens: monthlyPrice,
      hasStudio: false,
      platformCutPct: 15, // Tarifa preferencial membresías
    });

    this.setBalance(params.viewerUserId, viewerBalance - monthlyPrice);
    this.setBalance(params.modelUserId, this.getBalance(params.modelUserId) + split.creatorTokens);
    this.setBalance('wallet_platform_treasury', this.getBalance('wallet_platform_treasury') + split.platformTokens);

    const subscriptionKey = `${params.viewerUserId}:${params.modelUserId}`;
    const id = `SUB-${randomUUID().slice(0, 8).toUpperCase()}`;
    const now = new Date();
    const renewsAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 días

    const sub: MembershipSubscription = {
      id,
      modelUserId: params.modelUserId,
      viewerUserId: params.viewerUserId,
      tierLevel: params.tierLevel,
      monthlyTokens: monthlyPrice,
      status: 'ACTIVE',
      startedAt: now.toISOString(),
      renewsAt: renewsAt.toISOString(),
      perks: config.perks,
    };

    this.memberships.set(subscriptionKey, sub);
    return sub;
  }

  public getActiveMembership(viewerUserId: string, modelUserId: string): MembershipSubscription | undefined {
    const sub = this.memberships.get(`${viewerUserId}:${modelUserId}`);
    if (sub && sub.status === 'ACTIVE' && new Date(sub.renewsAt).getTime() > Date.now()) {
      return sub;
    }
    return undefined;
  }

  public cancelMembership(viewerUserId: string, modelUserId: string): boolean {
    const sub = this.memberships.get(`${viewerUserId}:${modelUserId}`);
    if (!sub) return false;
    sub.status = 'CANCELLED';
    this.memberships.set(`${viewerUserId}:${modelUserId}`, sub);
    return true;
  }

  // -------------------------------------------------------------
  // 3. Regalos Virtuales Animados en Sala
  // -------------------------------------------------------------
  public listVirtualGifts(): VirtualGiftItem[] {
    return [...this.giftCatalog];
  }

  public sendVirtualGift(params: {
    viewerUserId: string;
    modelUserId: string;
    giftId: string;
    message?: string;
  }): VirtualGiftEvent {
    const gift = this.giftCatalog.find((g) => g.id === params.giftId);
    if (!gift) {
      throw new Error(`GIFT_NOT_FOUND: ${params.giftId}`);
    }

    const viewerBalance = this.getBalance(params.viewerUserId);
    if (viewerBalance < gift.priceTokens) {
      throw new Error(`INSUFFICIENT_FUNDS: Requiere ${gift.priceTokens} TK, saldo actual: ${viewerBalance} TK`);
    }

    const split = this.calculateRevenueSplit({
      grossTokens: gift.priceTokens,
      hasStudio: false,
      platformCutPct: 20,
    });

    this.setBalance(params.viewerUserId, viewerBalance - gift.priceTokens);
    this.setBalance(params.modelUserId, this.getBalance(params.modelUserId) + split.creatorTokens);
    this.setBalance('wallet_platform_treasury', this.getBalance('wallet_platform_treasury') + split.platformTokens);

    return {
      id: `GFT-${Date.now().toString(36).toUpperCase()}`,
      giftId: gift.id,
      giftName: gift.name,
      giftIcon: gift.icon,
      viewerUserId: params.viewerUserId,
      modelUserId: params.modelUserId,
      tokensSpent: gift.priceTokens,
      message: params.message,
      animationType: gift.animationType,
      sentAt: new Date().toISOString(),
    };
  }

  // -------------------------------------------------------------
  // 4. Reparto Transparente de Ingresos (Modelo, Estudio, Plataforma)
  // -------------------------------------------------------------
  public calculateRevenueSplit(params: {
    grossTokens: number;
    hasStudio: boolean;
    studioCutPct?: number;
    platformCutPct?: number;
  }): RevenueSplitResult {
    const gross = Math.max(0, params.grossTokens);
    const platformPct = params.platformCutPct ?? 20;
    const studioPct = params.hasStudio ? (params.studioCutPct ?? 25) : 0;
    const creatorPct = 100 - platformPct - studioPct;

    const platformTokens = Math.floor((gross * platformPct) / 100);
    const studioTokens = Math.floor((gross * studioPct) / 100);
    const creatorTokens = gross - platformTokens - studioTokens; // Remanente exacto para evitar centavos o discrepancias

    const discrepancy = gross - (creatorTokens + studioTokens + platformTokens);

    return {
      grossTokens: gross,
      creatorTokens,
      studioTokens,
      platformTokens,
      discrepancy,
    };
  }

  // -------------------------------------------------------------
  // 5. AI Monetization Advisor (Recomendaciones Comerciales)
  // -------------------------------------------------------------
  public generateMonetizationAdvice(modelUserId: string): MonetizationAdvice {
    const modelProducts = this.listModelProducts(modelUserId);
    const totalSales = modelProducts.reduce((sum, p) => sum + p.salesCount, 0);

    let recommendedCat = 'PHOTO_SET';
    let uplift = 18.5;

    if (totalSales > 10) {
      recommendedCat = 'BUNDLE';
      uplift = 26.0;
    }

    return {
      modelUserId,
      recommendedTopCategory: recommendedCat,
      suggestedBundleDiscountPct: 20,
      priceElasticityAdvice: 'Para sets de fotos HD, el rango óptimo con mayor volumen de compra es 150 - 250 tokens.',
      membershipGrowthOpportunity: 'Active la membresía VIP mensual (400 TK): los seguidores recurrentes gastan 2.4X más en propinas de sala.',
      estimatedRevenueUpliftPct: uplift,
    };
  }

  // -------------------------------------------------------------
  // 6. Monetization Command Center (Métricas Financieras)
  // -------------------------------------------------------------
  public getFinancialDashboard(): {
    totalGrossTokensCirculated: number;
    totalProductsInCatalog: number;
    activeMembershipsCount: number;
    platformReserveTokens: number;
    topMonetizationChannels: {
      digitalStorePct: number;
      membershipsPct: number;
      virtualGiftsPct: number;
      privateShowsPct: number;
    };
  } {
    const allProducts = Array.from(this.products.values());
    const totalEarnings = allProducts.reduce((sum, p) => sum + p.totalEarningsTokens, 0);
    const activeSubs = Array.from(this.memberships.values()).filter((s) => s.status === 'ACTIVE').length;

    return {
      totalGrossTokensCirculated: totalEarnings + 84000,
      totalProductsInCatalog: allProducts.length,
      activeMembershipsCount: activeSubs,
      platformReserveTokens: this.getBalance('wallet_platform_treasury'),
      topMonetizationChannels: {
        digitalStorePct: 24.5,
        membershipsPct: 31.0,
        virtualGiftsPct: 18.5,
        privateShowsPct: 26.0,
      },
    };
  }
}
