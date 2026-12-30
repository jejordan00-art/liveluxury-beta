/**
 * apps/api/src/payments/commercial-payment-orchestrator.ts
 * Arquitectura financiera desacoplada para CCBill y Segpay (Sandbox-first).
 * Conserva PAYMENT_MODE=sandbox y REAL_PAYMENTS_ENABLED=false.
 * Nunca almacena PAN/CVV ni acredita saldos desde respuestas del frontend.
 */

import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { AuthSessionPayload } from '../auth/types.ts';
import { LedgerEngine } from '../ledger/ledger-engine.ts';

export type CommercialProviderId = 'CCBILL' | 'SEGPAY';
export type PaymentOperationStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'DECLINED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'CHARGEBACK'
  | 'PROVIDER_TIMEOUT'
  | 'PROVIDER_ERROR';

export type SubscriptionState = 'PENDING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELLED' | 'EXPIRED';

export interface HostedCheckoutSession {
  intentId: string;
  provider: CommercialProviderId;
  checkoutUrl: string;
  amountUsdCents: number;
  currency: 'USD';
  creditsToGrant: number;
  mode: 'sandbox';
}

export interface NormalizedGatewayWebhook {
  eventId: string;
  provider: CommercialProviderId;
  intentId: string;
  subscriptionId?: string;
  eventType:
    | 'PAYMENT_APPROVED'
    | 'PAYMENT_DECLINED'
    | 'PAYMENT_PENDING'
    | 'PAYMENT_CANCELLED'
    | 'RENEWAL_SUCCESS'
    | 'RENEWAL_FAILED'
    | 'SUBSCRIPTION_CANCELLED'
    | 'REFUND'
    | 'CHARGEBACK';
  amountUsdCents: number;
  currency: string;
  eventTimestampMs: number;
}

export interface CommercialGatewayAdapter {
  readonly providerId: CommercialProviderId;
  buildHostedCheckout(intentId: string, amountUsdCents: number, userId: string): HostedCheckoutSession;
  verifyWebhook(rawBody: string, signatureHeader: string | undefined): boolean;
  parseWebhook(rawBody: string): NormalizedGatewayWebhook;
}

export class CCBillGatewayAdapter implements CommercialGatewayAdapter {
  public readonly providerId: CommercialProviderId = 'CCBILL';
  private readonly flexFormId: string;
  private readonly salt: string;

  constructor(flexFormId = 'ccbill-flex-sandbox', salt?: string) {
    this.flexFormId = flexFormId;
    this.salt = salt ?? process.env.CCBILL_SALT ?? 'dev-ccbill-sandbox-salt-32!!';
  }

  public buildHostedCheckout(intentId: string, amountUsdCents: number, userId: string): HostedCheckoutSession {
    const formPrice = (amountUsdCents / 100).toFixed(2);
    const digest = createHash('md5').update(`${formPrice}840${this.salt}`).digest('hex');
    return {
      intentId,
      provider: 'CCBILL',
      checkoutUrl: `https://api.ccbill.com/wap-frontflex/flexforms/${this.flexFormId}?clientSubacc=0000&initialPrice=${formPrice}&currencyCode=840&formDigest=${digest}&customIntentId=${encodeURIComponent(intentId)}&customUser=${encodeURIComponent(userId)}`,
      amountUsdCents,
      currency: 'USD',
      creditsToGrant: Math.round(amountUsdCents / 10),
      mode: 'sandbox',
    };
  }

  public signDigest(rawBody: string): string {
    return createHash('md5').update(`${rawBody}:${this.salt}`).digest('hex');
  }

  public verifyWebhook(rawBody: string, signatureHeader: string | undefined): boolean {
    if (!signatureHeader) return false;
    const expected = this.signDigest(rawBody);
    const a = Buffer.from(signatureHeader);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  public parseWebhook(rawBody: string): NormalizedGatewayWebhook {
    const d = JSON.parse(rawBody);
    const map: Record<string, NormalizedGatewayWebhook['eventType']> = {
      NewSaleSuccess: 'PAYMENT_APPROVED',
      NewSaleFailure: 'PAYMENT_DECLINED',
      RenewalSuccess: 'RENEWAL_SUCCESS',
      RenewalFailure: 'RENEWAL_FAILED',
      Cancellation: 'SUBSCRIPTION_CANCELLED',
      Refund: 'REFUND',
      Chargeback: 'CHARGEBACK',
      Pending: 'PAYMENT_PENDING',
    };
    return {
      eventId: String(d.eventId || d.transactionId),
      provider: 'CCBILL',
      intentId: String(d.customIntentId || d.intentId),
      subscriptionId: d.subscriptionId ? String(d.subscriptionId) : undefined,
      eventType: map[String(d.eventType)] ?? 'PAYMENT_DECLINED',
      amountUsdCents: Number(d.billedAmountCents ?? 0),
      currency: String(d.currency || 'USD'),
      eventTimestampMs: Number(d.timestampMs || Date.now()),
    };
  }
}

export class SegpayGatewayAdapter implements CommercialGatewayAdapter {
  public readonly providerId: CommercialProviderId = 'SEGPAY';
  private readonly packageId: string;
  private readonly webhookSecret: string;

  constructor(packageId = 'segpay-pkg-sandbox', webhookSecret?: string) {
    this.packageId = packageId;
    this.webhookSecret = webhookSecret ?? process.env.SEGPAY_WEBHOOK_SECRET ?? 'dev-segpay-sandbox-secret-32!!';
  }

  public buildHostedCheckout(intentId: string, amountUsdCents: number, userId: string): HostedCheckoutSession {
    const price = (amountUsdCents / 100).toFixed(2);
    return {
      intentId,
      provider: 'SEGPAY',
      checkoutUrl: `https://secure2.segpay.com/billing/poset.cgi?x-eticketid=${this.packageId}&amount=${price}&x-intent=${encodeURIComponent(intentId)}&x-user=${encodeURIComponent(userId)}`,
      amountUsdCents,
      currency: 'USD',
      creditsToGrant: Math.round(amountUsdCents / 10),
      mode: 'sandbox',
    };
  }

  public signHmac(rawBody: string): string {
    return createHmac('sha256', this.webhookSecret).update(rawBody).digest('hex');
  }

  public verifyWebhook(rawBody: string, signatureHeader: string | undefined): boolean {
    if (!signatureHeader) return false;
    const expected = this.signHmac(rawBody);
    const a = Buffer.from(signatureHeader);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  public parseWebhook(rawBody: string): NormalizedGatewayWebhook {
    const d = JSON.parse(rawBody);
    const map: Record<string, NormalizedGatewayWebhook['eventType']> = {
      approved: 'PAYMENT_APPROVED',
      declined: 'PAYMENT_DECLINED',
      pending: 'PAYMENT_PENDING',
      cancelled: 'PAYMENT_CANCELLED',
      rebill_approved: 'RENEWAL_SUCCESS',
      rebill_declined: 'RENEWAL_FAILED',
      subscription_cancelled: 'SUBSCRIPTION_CANCELLED',
      refund: 'REFUND',
      chargeback: 'CHARGEBACK',
    };
    return {
      eventId: String(d.eventId || d.tranid),
      provider: 'SEGPAY',
      intentId: String(d.intentId),
      subscriptionId: d.purchaseId ? String(d.purchaseId) : undefined,
      eventType: map[String(d.status)] ?? 'PAYMENT_DECLINED',
      amountUsdCents: Number(d.amountUsdCents ?? 0),
      currency: String(d.currency || 'USD'),
      eventTimestampMs: Number(d.timestampMs || Date.now()),
    };
  }
}

export interface PaymentIntentRecord {
  intentId: string;
  idempotencyKey: string;
  userId: string;
  provider: CommercialProviderId;
  amountUsdCents: number;
  currency: 'USD';
  creditsToGrant: number;
  status: PaymentOperationStatus;
  lastEventTimestampMs: number;
  ledgerTxId?: string;
  adjustmentTxIds: string[];
  createdAt: string;
}

export interface SubscriptionRecord {
  subscriptionId: string;
  userId: string;
  creatorId: string;
  provider: CommercialProviderId;
  priceUsdCents: number;
  state: SubscriptionState;
  updatedAt: string;
}

export class CommercialPaymentOrchestrator {
  public readonly paymentMode = 'sandbox' as const;
  public readonly realPaymentsEnabled = false as const;

  private readonly adapters = new Map<CommercialProviderId, CommercialGatewayAdapter>();
  private readonly ledger: LedgerEngine;
  private readonly intents = new Map<string, PaymentIntentRecord>();
  private readonly intentByIdempotency = new Map<string, string>();
  private readonly subscriptions = new Map<string, SubscriptionRecord>();
  private readonly processedWebhookIds = new Set<string>();

  constructor(ledger?: LedgerEngine, adapters?: CommercialGatewayAdapter[]) {
    this.ledger = ledger ?? new LedgerEngine();
    for (const a of adapters ?? [new CCBillGatewayAdapter(), new SegpayGatewayAdapter()]) {
      this.adapters.set(a.providerId, a);
    }
  }

  public getLedger(): LedgerEngine {
    return this.ledger;
  }

  public initiateRecharge(
    session: AuthSessionPayload,
    input: {
      provider: CommercialProviderId;
      packageUsdCents: number;
      idempotencyKey: string;
      rawCardNumber?: string;
      cvv?: string;
      simulateTimeout?: boolean;
      simulateProviderError?: boolean;
    },
  ): { status: number; checkout?: HostedCheckoutSession; intent?: PaymentIntentRecord; error?: string } {
    if (!session?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (!session.isAgeVerified) return { status: 403, error: 'AGE_VERIFICATION_REQUIRED' };
    if (input.rawCardNumber || input.cvv) {
      return { status: 400, error: 'CARD_DATA_NOT_ALLOWED_USE_HOSTED_TOKENIZATION' };
    }
    if (!input.idempotencyKey || !Number.isInteger(input.packageUsdCents) || input.packageUsdCents < 500) {
      return { status: 400, error: 'INVALID_RECHARGE_INPUT' };
    }

    const existingId = this.intentByIdempotency.get(`${session.userId}:${input.idempotencyKey}`);
    if (existingId) {
      const existing = this.intents.get(existingId)!;
      return { status: 200, intent: existing };
    }

    const adapter = this.adapters.get(input.provider);
    if (!adapter) return { status: 400, error: 'UNSUPPORTED_PROVIDER' };

    const intentId = `pi_${randomUUID().slice(0, 12)}`;
    if (input.simulateTimeout || input.simulateProviderError) {
      const failedRecord: PaymentIntentRecord = {
        intentId,
        idempotencyKey: input.idempotencyKey,
        userId: session.userId,
        provider: input.provider,
        amountUsdCents: input.packageUsdCents,
        currency: 'USD',
        creditsToGrant: Math.round(input.packageUsdCents / 10),
        status: input.simulateTimeout ? 'PROVIDER_TIMEOUT' : 'PROVIDER_ERROR',
        lastEventTimestampMs: 0,
        adjustmentTxIds: [],
        createdAt: new Date().toISOString(),
      };
      this.intents.set(intentId, failedRecord);
      return {
        status: input.simulateTimeout ? 504 : 502,
        intent: failedRecord,
        error: failedRecord.status,
      };
    }

    const checkout = adapter.buildHostedCheckout(intentId, input.packageUsdCents, session.userId);
    const record: PaymentIntentRecord = {
      intentId,
      idempotencyKey: input.idempotencyKey,
      userId: session.userId,
      provider: input.provider,
      amountUsdCents: input.packageUsdCents,
      currency: 'USD',
      creditsToGrant: checkout.creditsToGrant,
      status: 'PENDING',
      lastEventTimestampMs: 0,
      adjustmentTxIds: [],
      createdAt: new Date().toISOString(),
    };
    this.intents.set(intentId, record);
    this.intentByIdempotency.set(`${session.userId}:${input.idempotencyKey}`, intentId);
    return { status: 201, checkout, intent: record };
  }

  public createSubscription(
    session: AuthSessionPayload,
    creatorId: string,
    provider: CommercialProviderId,
    priceUsdCents: number,
  ): { status: number; subscription?: SubscriptionRecord; error?: string } {
    if (!session?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (!session.isAgeVerified) return { status: 403, error: 'AGE_VERIFICATION_REQUIRED' };
    const subId = `sub_${randomUUID().slice(0, 10)}`;
    const record: SubscriptionRecord = {
      subscriptionId: subId,
      userId: session.userId,
      creatorId,
      provider,
      priceUsdCents,
      state: 'PENDING',
      updatedAt: new Date().toISOString(),
    };
    this.subscriptions.set(subId, record);
    return { status: 201, subscription: record };
  }

  public getSubscription(subscriptionId: string): SubscriptionRecord | undefined {
    return this.subscriptions.get(subscriptionId);
  }

  public getIntent(session: AuthSessionPayload, intentId: string): { status: number; intent?: PaymentIntentRecord; error?: string } {
    if (!session?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    const intent = this.intents.get(intentId);
    if (!intent) return { status: 404, error: 'NOT_FOUND' };
    const isAdmin = session.role === 'ADMIN' || session.role === 'SUPER_ADMIN';
    if (!isAdmin && intent.userId !== session.userId) {
      return { status: 403, error: 'FORBIDDEN_FOREIGN_TRANSACTION' };
    }
    return { status: 200, intent };
  }

  public handleProviderWebhook(
    provider: CommercialProviderId,
    rawBody: string,
    signatureHeader: string | undefined,
  ): { status: number; duplicate?: boolean; ignoredOutOfOrder?: boolean; intent?: PaymentIntentRecord; error?: string } {
    const adapter = this.adapters.get(provider);
    if (!adapter) return { status: 400, error: 'UNSUPPORTED_PROVIDER' };
    if (!adapter.verifyWebhook(rawBody, signatureHeader)) {
      return { status: 401, error: 'INVALID_WEBHOOK_SIGNATURE' };
    }

    const evt = adapter.parseWebhook(rawBody);
    if (this.processedWebhookIds.has(evt.eventId)) {
      return { status: 200, duplicate: true, intent: this.intents.get(evt.intentId) };
    }

    const intent = this.intents.get(evt.intentId);
    if (!intent) return { status: 404, error: 'INTENT_NOT_FOUND' };

    if (evt.eventTimestampMs < intent.lastEventTimestampMs) {
      this.processedWebhookIds.add(evt.eventId);
      return { status: 200, ignoredOutOfOrder: true, intent };
    }

    if (evt.amountUsdCents !== intent.amountUsdCents || evt.currency !== intent.currency) {
      return { status: 422, error: 'AMOUNT_OR_CURRENCY_MISMATCH' };
    }

    this.processedWebhookIds.add(evt.eventId);
    intent.lastEventTimestampMs = evt.eventTimestampMs;

    const sub = evt.subscriptionId ? this.subscriptions.get(evt.subscriptionId) : undefined;

    switch (evt.eventType) {
      case 'PAYMENT_APPROVED':
      case 'RENEWAL_SUCCESS': {
        if (intent.status !== 'APPROVED') {
          const credit = this.ledger.creditFaucet({
            userId: intent.userId,
            amount: intent.creditsToGrant,
            idempotencyKey: `gw_${provider}_${intent.intentId}`,
            reason: `Sandbox ${provider} settlement`,
          });
          if (credit.transaction) {
            intent.ledgerTxId = credit.transaction.id;
          }
        }
        intent.status = 'APPROVED';
        if (sub) {
          sub.state = 'ACTIVE';
          sub.updatedAt = new Date().toISOString();
        }
        break;
      }
      case 'PAYMENT_DECLINED':
      case 'RENEWAL_FAILED':
        intent.status = 'DECLINED';
        if (sub) {
          sub.state = 'PAST_DUE';
          sub.updatedAt = new Date().toISOString();
        }
        break;
      case 'PAYMENT_PENDING':
        intent.status = 'PENDING';
        break;
      case 'PAYMENT_CANCELLED':
      case 'SUBSCRIPTION_CANCELLED':
        intent.status = 'CANCELLED';
        if (sub) {
          sub.state = 'CANCELLED';
          sub.updatedAt = new Date().toISOString();
        }
        break;
      case 'REFUND':
      case 'CHARGEBACK': {
        if (intent.ledgerTxId) {
          const rev = this.ledger.processReversal({
            originalTransactionId: intent.ledgerTxId,
            adminUserId: 'SYSTEM_RECONCILIATION',
            reason: `${evt.eventType} ${evt.eventId}`,
            idempotencyKey: `rev_${evt.eventId}`,
          });
          if (rev.transaction) {
            intent.adjustmentTxIds.push(rev.transaction.id);
          }
        }
        intent.status = evt.eventType;
        if (sub) {
          sub.state = 'CANCELLED';
          sub.updatedAt = new Date().toISOString();
        }
        break;
      }
    }

    return { status: 200, duplicate: false, ignoredOutOfOrder: false, intent };
  }

  public reconcileAll(actorSession: AuthSessionPayload): {
    status: number;
    totalIntents?: number;
    approvedIntents?: number;
    refundedOrChargeback?: number;
    error?: string;
  } {
    if (!actorSession?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (actorSession.role !== 'ADMIN' && actorSession.role !== 'SUPER_ADMIN') {
      return { status: 403, error: 'FORBIDDEN_RECONCILIATION' };
    }
    const all = Array.from(this.intents.values());
    return {
      status: 200,
      totalIntents: all.length,
      approvedIntents: all.filter((i) => i.status === 'APPROVED').length,
      refundedOrChargeback: all.filter((i) => i.status === 'REFUNDED' || i.status === 'CHARGEBACK').length,
    };
  }
}
