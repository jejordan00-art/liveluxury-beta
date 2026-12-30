/**
 * apps/api/src/notifications/email-queue-service.ts
 * Cola de correo con backoff exponencial, lista de supresión (rebotes/quejas),
 * webhooks firmados, tokens de un solo uso y métricas observables sin PII.
 */

import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import {
  TransactionalEmailService,
  type EmailProviderAdapter,
  type EmailRecipientRole,
  type EmailSendResult,
  type EmailTemplateKind,
} from './email-transport.ts';

export interface EmailObservabilityMetrics {
  requested: number;
  processed: number;
  acceptedByProvider: number;
  confirmedDelivered: number;
  bounced: number;
  complaints: number;
  errors: number;
  retries: number;
  pendingQueue: number;
  avgProcessingMs: number;
}

interface ActionTokenRecord {
  tokenHash: string;
  userId: string;
  purpose: 'EMAIL_VERIFY' | 'PASSWORD_RESET';
  expiresAtMs: number;
  used: boolean;
}

interface QueuedEmailJob {
  params: Parameters<TransactionalEmailService['sendTransactionalEmail']>[0];
  attempts: number;
  nextRetryAtMs: number;
}

export class EmailQueueAndSecurityService {
  private readonly emailService: TransactionalEmailService;
  private readonly webhookSecret: string;
  private readonly platformBaseUrl: string;
  private readonly suppressionList = new Set<string>();
  private readonly promotionalOptOut = new Set<string>();
  private readonly actionTokens = new Map<string, ActionTokenRecord>();
  private readonly resetRateLimit = new Map<string, { count: number; resetAtMs: number }>();
  private readonly queue: QueuedEmailJob[] = [];
  private readonly processedWebhookIds = new Set<string>();

  private metrics: EmailObservabilityMetrics = {
    requested: 0,
    processed: 0,
    acceptedByProvider: 0,
    confirmedDelivered: 0,
    bounced: 0,
    complaints: 0,
    errors: 0,
    retries: 0,
    pendingQueue: 0,
    avgProcessingMs: 0,
  };
  private totalLatencyMs = 0;

  constructor(options?: {
    adapter?: EmailProviderAdapter;
    webhookSecret?: string;
    platformBaseUrl?: string;
  }) {
    this.emailService = new TransactionalEmailService(options?.adapter);
    this.webhookSecret =
      options?.webhookSecret ?? process.env.EMAIL_WEBHOOK_SECRET ?? 'dev-email-webhook-secret-32!!';
    this.platformBaseUrl =
      options?.platformBaseUrl ?? process.env.PLATFORM_BASE_URL ?? 'https://liveluxury-beta.staging.internal';
  }

  public isSuppressed(email: string): boolean {
    return this.suppressionList.has(email.trim().toLowerCase());
  }

  public setPromotionalOptOut(email: string, optedOut: boolean): void {
    const normalized = email.trim().toLowerCase();
    if (optedOut) this.promotionalOptOut.add(normalized);
    else this.promotionalOptOut.delete(normalized);
  }

  public async enqueueAndSend(
    params: Parameters<TransactionalEmailService['sendTransactionalEmail']>[0] & {
      isPromotional?: boolean;
    },
  ): Promise<EmailSendResult & { queuedForRetry?: boolean }> {
    const start = Date.now();
    this.metrics.requested += 1;
    const normalizedEmail = (params.to || '').trim().toLowerCase();

    if (this.suppressionList.has(normalizedEmail)) {
      this.metrics.errors += 1;
      return { delivered: false, provider: 'SUPPRESSION_GUARD', messageId: '', error: 'SUPPRESSED_RECIPIENT' };
    }
    if (params.isPromotional && this.promotionalOptOut.has(normalizedEmail)) {
      return { delivered: false, provider: 'OPT_OUT_GUARD', messageId: '', error: 'PROMOTIONAL_OPT_OUT' };
    }

    const res = await this.emailService.sendTransactionalEmail(params);
    this.metrics.processed += 1;
    this.totalLatencyMs += Math.max(1, Date.now() - start);
    this.metrics.avgProcessingMs = Math.round((this.totalLatencyMs / this.metrics.processed) * 100) / 100;

    if (res.delivered) {
      if (!res.deduplicated) this.metrics.acceptedByProvider += 1;
      return res;
    }

    this.metrics.errors += 1;
    if (res.error !== 'INVALID_EMAIL_INPUT' && res.error !== 'FORBIDDEN_TEMPLATE_FOR_ROLE') {
      this.queue.push({
        params,
        attempts: 1,
        nextRetryAtMs: Date.now() + 1000, // Backoff base 1s
      });
      this.metrics.pendingQueue = this.queue.length;
      return { ...res, queuedForRetry: true };
    }

    return res;
  }

  public async processRetries(nowMs = Date.now()): Promise<{ retried: number; delivered: number }> {
    let retried = 0;
    let delivered = 0;
    const remaining: QueuedEmailJob[] = [];

    for (const job of this.queue) {
      if (job.nextRetryAtMs > nowMs) {
        remaining.push(job);
        continue;
      }
      retried += 1;
      this.metrics.retries += 1;
      const res = await this.emailService.sendTransactionalEmail(job.params);
      if (res.delivered) {
        delivered += 1;
        this.metrics.acceptedByProvider += 1;
      } else if (job.attempts < 4) {
        const backoffMs = 1000 * Math.pow(2, job.attempts);
        remaining.push({
          params: job.params,
          attempts: job.attempts + 1,
          nextRetryAtMs: nowMs + backoffMs,
        });
      }
    }

    this.queue.length = 0;
    this.queue.push(...remaining);
    this.metrics.pendingQueue = this.queue.length;
    return { retried, delivered };
  }

  public processProviderWebhook(
    rawBody: string,
    signatureHeader: string | undefined,
  ): { status: number; duplicate?: boolean; error?: string } {
    if (!signatureHeader) return { status: 401, error: 'MISSING_SIGNATURE' };
    const expected = createHmac('sha256', this.webhookSecret).update(rawBody).digest('hex');
    const a = Buffer.from(signatureHeader);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return { status: 401, error: 'INVALID_WEBHOOK_SIGNATURE' };
    }

    const evt = JSON.parse(rawBody) as {
      eventId: string;
      type: 'delivered' | 'bounced' | 'complained';
      email: string;
    };
    if (!evt.eventId || !evt.email) return { status: 400, error: 'INVALID_EVENT' };
    if (this.processedWebhookIds.has(evt.eventId)) return { status: 200, duplicate: true };
    this.processedWebhookIds.add(evt.eventId);

    const addr = evt.email.trim().toLowerCase();
    if (evt.type === 'delivered') {
      this.metrics.confirmedDelivered += 1;
    } else if (evt.type === 'bounced') {
      this.metrics.bounced += 1;
      this.suppressionList.add(addr);
    } else if (evt.type === 'complained') {
      this.metrics.complaints += 1;
      this.suppressionList.add(addr);
    }
    return { status: 200, duplicate: false };
  }

  public issueActionToken(
    userId: string,
    purpose: 'EMAIL_VERIFY' | 'PASSWORD_RESET',
    ttlSeconds = 900,
    nowMs = Date.now(),
  ): { rawToken: string; actionUrl: string } {
    const rawToken = randomBytes(24).toString('base64url');
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    this.actionTokens.set(tokenHash, {
      tokenHash,
      userId,
      purpose,
      expiresAtMs: nowMs + ttlSeconds * 1000,
      used: false,
    });
    const pathSegment = purpose === 'EMAIL_VERIFY' ? 'verify-email' : 'reset-password';
    return {
      rawToken,
      actionUrl: `${this.platformBaseUrl}/${pathSegment}?token=${encodeURIComponent(rawToken)}`,
    };
  }

  public consumeActionToken(
    rawToken: string,
    purpose: 'EMAIL_VERIFY' | 'PASSWORD_RESET',
    nowMs = Date.now(),
  ): { valid: boolean; userId?: string; error?: string } {
    const tokenHash = createHash('sha256').update(rawToken || '').digest('hex');
    const rec = this.actionTokens.get(tokenHash);
    if (!rec || rec.purpose !== purpose) return { valid: false, error: 'TOKEN_INVALID' };
    if (rec.used) return { valid: false, error: 'TOKEN_ALREADY_USED' };
    if (nowMs > rec.expiresAtMs) return { valid: false, error: 'TOKEN_EXPIRED' };
    rec.used = true;
    return { valid: true, userId: rec.userId };
  }

  /**
   * Anti-enumeración y rate limit en recuperación de contraseña:
   * siempre responde 202 genérico aunque el correo no exista.
   */
  public requestPasswordResetAntiEnumeration(email: string, nowMs = Date.now()): {
    status: number;
    rateLimited: boolean;
    message: string;
  } {
    const key = email.trim().toLowerCase();
    const bucket = this.resetRateLimit.get(key);
    if (bucket && nowMs < bucket.resetAtMs) {
      if (bucket.count >= 3) {
        return { status: 429, rateLimited: true, message: 'Demasiadas solicitudes. Intente más tarde.' };
      }
      bucket.count += 1;
    } else {
      this.resetRateLimit.set(key, { count: 1, resetAtMs: nowMs + 60_000 });
    }
    return {
      status: 202,
      rateLimited: false,
      message: 'Si el correo está registrado, recibirá instrucciones en breve.',
    };
  }

  public getObservabilityMetrics(): EmailObservabilityMetrics {
    return { ...this.metrics };
  }
}
