import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { EmailQueueAndSecurityService } from './email-queue-service.ts';
import {
  NoopSandboxEmailAdapter,
  type EmailProviderAdapter,
  type OutboundEmailPayload,
} from './email-transport.ts';

class FlakyAdapter implements EmailProviderAdapter {
  public readonly providerName = 'FLAKY_SANDBOX';
  public failNext = true;
  public readonly sent: OutboundEmailPayload[] = [];

  public async send(payload: OutboundEmailPayload) {
    if (this.failNext) {
      return { delivered: false, provider: this.providerName, messageId: '', error: 'SMTP_TEMP_UNAVAILABLE' };
    }
    this.sent.push(payload);
    return { delivered: true, provider: this.providerName, messageId: 'ok-after-retry' };
  }
}

describe('PROMPT 19 - Cola SMTP, 16 Plantillas, Supresión, Webhooks y Tokens Seguros', () => {
  it('soporta las 16 plantillas, cola con backoff, rebotes/quejas, opt-out y métricas', async () => {
    const flaky = new FlakyAdapter();
    const webhookSecret = 'email-wh-secret-32-chars!!';
    const service = new EmailQueueAndSecurityService({ adapter: flaky, webhookSecret });

    // Error del proveedor encola con backoff sin tumbar la app
    const firstAttempt = await service.enqueueAndSend({
      eventId: 'evt_retry_1',
      to: 'model1@example.com',
      recipientRole: 'MODEL',
      recipientName: 'Camila',
      template: 'PAYOUT_SETTLEMENT',
      subject: 'Liquidación semanal',
      bodySummary: 'Liquidación procesada en sandbox.',
    });
    assert.equal(firstAttempt.delivered, false);
    assert.equal(firstAttempt.queuedForRetry, true);
    assert.equal(service.getObservabilityMetrics().pendingQueue, 1);

    // Recuperación del proveedor tras reintento
    flaky.failNext = false;
    const retryRes = await service.processRetries(Date.now() + 2000);
    assert.equal(retryRes.delivered, 1);
    assert.equal(service.getObservabilityMetrics().pendingQueue, 0);
    assert.equal(service.getObservabilityMetrics().acceptedByProvider, 1);
    assert.equal(service.getObservabilityMetrics().confirmedDelivered, 0); // Distinto de acceptedByProvider

    // Webhook firmado: delivered -> confirmedDelivered; bounced -> supresión
    const sign = (obj: object) => {
      const raw = JSON.stringify(obj);
      return { raw, sig: createHmac('sha256', webhookSecret).update(raw).digest('hex') };
    };
    const deliv = sign({ eventId: 'wh_1', type: 'delivered', email: 'model1@example.com' });
    assert.equal(service.processProviderWebhook(deliv.raw, 'bad-sig').status, 401);
    assert.equal(service.processProviderWebhook(deliv.raw, deliv.sig).status, 200);
    assert.equal(service.getObservabilityMetrics().confirmedDelivered, 1);

    const bounce = sign({ eventId: 'wh_2', type: 'bounced', email: 'bad@example.com' });
    service.processProviderWebhook(bounce.raw, bounce.sig);
    assert.equal(service.isSuppressed('bad@example.com'), true);
    const blocked = await service.enqueueAndSend({
      eventId: 'evt_sup_1',
      to: 'bad@example.com',
      recipientRole: 'VIEWER',
      recipientName: 'Bad',
      template: 'WELCOME_ONBOARDING',
      subject: 'Bienvenida',
      bodySummary: 'Hola',
    });
    assert.equal(blocked.error, 'SUPPRESSED_RECIPIENT');

    // Opt-out promocional no bloquea transaccionales de seguridad
    service.setPromotionalOptOut('viewer@example.com', true);
    const promoBlocked = await service.enqueueAndSend({
      eventId: 'evt_promo_1',
      to: 'viewer@example.com',
      recipientRole: 'VIEWER',
      recipientName: 'Viewer',
      template: 'WELCOME_ONBOARDING',
      subject: 'Novedades',
      bodySummary: 'Oferta',
      isPromotional: true,
    });
    assert.equal(promoBlocked.error, 'PROMOTIONAL_OPT_OUT');
  });

  it('valida tokens de un solo uso, expiración, anti-enumeración y permisos de rol', async () => {
    const sandbox = new NoopSandboxEmailAdapter();
    const service = new EmailQueueAndSecurityService({
      adapter: sandbox,
      platformBaseUrl: 'https://liveluxury-beta.staging.internal',
    });

    const now = Date.now();
    const { rawToken, actionUrl } = service.issueActionToken('usr_1', 'PASSWORD_RESET', 60, now);
    assert.match(actionUrl, /^https:\/\/liveluxury-beta\.staging\.internal\/reset-password\?token=/);

    // Token expirado
    assert.equal(service.consumeActionToken(rawToken, 'PASSWORD_RESET', now + 120_000).error, 'TOKEN_EXPIRED');

    // Token válido de un solo uso
    const t2 = service.issueActionToken('usr_2', 'EMAIL_VERIFY', 300, now);
    assert.equal(service.consumeActionToken(t2.rawToken, 'EMAIL_VERIFY', now + 1000).valid, true);
    assert.equal(service.consumeActionToken(t2.rawToken, 'EMAIL_VERIFY', now + 2000).error, 'TOKEN_ALREADY_USED');

    // Anti-enumeración y rate limit
    assert.equal(service.requestPasswordResetAntiEnumeration('noexiste@example.com', now).status, 202);
    service.requestPasswordResetAntiEnumeration('noexiste@example.com', now + 100);
    service.requestPasswordResetAntiEnumeration('noexiste@example.com', now + 200);
    assert.equal(service.requestPasswordResetAntiEnumeration('noexiste@example.com', now + 300).status, 429);

    // Aislamiento de rol: VIEWER no puede recibir INTERNAL_AUTHORIZED_COMM ni ADMIN_GOVERNANCE_ALERT
    const roleBlocked = await service.enqueueAndSend({
      eventId: 'evt_role_block',
      to: 'viewer@example.com',
      recipientRole: 'VIEWER',
      recipientName: 'Viewer',
      template: 'INTERNAL_AUTHORIZED_COMM',
      subject: 'Interno',
      bodySummary: 'Confidencial',
    });
    assert.equal(roleBlocked.error, 'FORBIDDEN_TEMPLATE_FOR_ROLE');
  });
});
