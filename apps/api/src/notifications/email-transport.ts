/**
 * apps/api/src/notifications/email-transport.ts
 * Capa desacoplada de correos transaccionales (Fase 7 PROD-Readiness).
 * Soporta adaptadores SMTP/API externos sin exponer contraseñas ni tokens en plantillas,
 * con idempotencia por eventId y control de plantillas por rol.
 */

export type EmailTemplateKind =
  | 'USER_REGISTRATION'
  | 'WELCOME_VERIFICATION'
  | 'WELCOME_ONBOARDING'
  | 'PASSWORD_RESET_LINK'
  | 'PASSWORD_CHANGED_CONFIRMATION'
  | 'SUSPICIOUS_LOGIN_ALERT'
  | 'ACCOUNT_SUSPENDED'
  | 'ACCOUNT_REACTIVATED'
  | 'SECURITY_ALERT'
  | 'STUDIO_INVITE'
  | 'ADMIN_GOVERNANCE_ALERT'
  | 'SUBSCRIPTION_CONFIRMED'
  | 'PAYMENT_NOTIFICATION'
  | 'PAYOUT_SETTLEMENT'
  | 'FINANCIAL_ACTIVITY_ALERT'
  | 'INTERNAL_AUTHORIZED_COMM';

export type EmailRecipientRole = 'VIEWER' | 'MODEL' | 'STUDIO' | 'MODERATOR' | 'ADMIN' | 'SUPER_ADMIN';

export interface OutboundEmailPayload {
  eventId: string;
  to: string;
  recipientRole: EmailRecipientRole;
  template: EmailTemplateKind;
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendResult {
  delivered: boolean;
  provider: string;
  messageId: string;
  deduplicated?: boolean;
  error?: string;
}

export interface EmailProviderAdapter {
  readonly providerName: string;
  send(payload: OutboundEmailPayload): Promise<EmailSendResult>;
}

/**
 * Adaptador seguro de laboratorio/sandbox: registra envíos en memoria sin tráfico SMTP real.
 */
export class NoopSandboxEmailAdapter implements EmailProviderAdapter {
  public readonly providerName = 'SANDBOX_NOOP';
  public readonly sentLog: OutboundEmailPayload[] = [];

  public async send(payload: OutboundEmailPayload): Promise<EmailSendResult> {
    this.sentLog.push(payload);
    return {
      delivered: true,
      provider: this.providerName,
      messageId: `sbx-mail-${this.sentLog.length}`,
    };
  }
}

const ALL_ROLES: EmailRecipientRole[] = ['VIEWER', 'MODEL', 'STUDIO', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN'];

const TEMPLATE_ALLOWED_ROLES: Record<EmailTemplateKind, EmailRecipientRole[]> = {
  USER_REGISTRATION: ALL_ROLES,
  WELCOME_VERIFICATION: ALL_ROLES,
  WELCOME_ONBOARDING: ALL_ROLES,
  PASSWORD_RESET_LINK: ALL_ROLES,
  PASSWORD_CHANGED_CONFIRMATION: ALL_ROLES,
  SUSPICIOUS_LOGIN_ALERT: ALL_ROLES,
  ACCOUNT_SUSPENDED: ALL_ROLES,
  ACCOUNT_REACTIVATED: ALL_ROLES,
  SECURITY_ALERT: ALL_ROLES,
  STUDIO_INVITE: ['MODEL', 'STUDIO'],
  ADMIN_GOVERNANCE_ALERT: ['ADMIN', 'SUPER_ADMIN'],
  SUBSCRIPTION_CONFIRMED: ['VIEWER', 'MODEL', 'ADMIN', 'SUPER_ADMIN'],
  PAYMENT_NOTIFICATION: ['VIEWER', 'MODEL', 'STUDIO', 'ADMIN', 'SUPER_ADMIN'],
  PAYOUT_SETTLEMENT: ['MODEL', 'STUDIO', 'ADMIN', 'SUPER_ADMIN'],
  FINANCIAL_ACTIVITY_ALERT: ['MODEL', 'STUDIO', 'ADMIN', 'SUPER_ADMIN'],
  INTERNAL_AUTHORIZED_COMM: ['MODERATOR', 'ADMIN', 'SUPER_ADMIN'],
};

function escapeHtml(input: string): string {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class TransactionalEmailService {
  private readonly adapter: EmailProviderAdapter;
  private readonly processedEventIds = new Set<string>();
  private readonly deliveryAudit: Array<{ eventId: string; template: EmailTemplateKind; role: EmailRecipientRole; provider: string; at: string }> = [];

  constructor(adapter?: EmailProviderAdapter) {
    this.adapter = adapter ?? new NoopSandboxEmailAdapter();
  }

  public getDeliveryAudit() {
    return [...this.deliveryAudit];
  }

  public async sendTransactionalEmail(params: {
    eventId: string;
    to: string;
    recipientRole: EmailRecipientRole;
    recipientName: string;
    template: EmailTemplateKind;
    subject: string;
    bodySummary: string;
    actionUrl?: string;
    actionLabel?: string;
  }): Promise<EmailSendResult> {
    if (!params.eventId || !params.to || !params.to.includes('@')) {
      return { delivered: false, provider: this.adapter.providerName, messageId: '', error: 'INVALID_EMAIL_INPUT' };
    }
    if (!TEMPLATE_ALLOWED_ROLES[params.template].includes(params.recipientRole)) {
      return { delivered: false, provider: this.adapter.providerName, messageId: '', error: 'FORBIDDEN_TEMPLATE_FOR_ROLE' };
    }
    if (this.processedEventIds.has(params.eventId)) {
      return { delivered: true, provider: this.adapter.providerName, messageId: `dedup-${params.eventId}`, deduplicated: true };
    }

    const safeName = escapeHtml(params.recipientName || 'Usuario');
    const safeSummary = escapeHtml(params.bodySummary);
    const safeSubject = escapeHtml(params.subject);
    const safeAction = params.actionUrl && /^https:\/\//i.test(params.actionUrl) ? params.actionUrl : '';
    const ctaHtml = safeAction
      ? `<p style="margin:20px 0;"><a href="${escapeHtml(safeAction)}" style="background:#4385F5;color:#F4F7FC;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700;">${escapeHtml(params.actionLabel || 'Continuar')}</a></p>`
      : '';

    const html = `<!DOCTYPE html><html lang="es"><body style="margin:0;padding:24px;background:#101827;color:#F4F7FC;font-family:Inter,Arial,sans-serif;"><div style="max-width:560px;margin:0 auto;background:#1B2638;border:1px solid #243149;border-radius:16px;padding:24px;"><h2 style="margin:0 0 12px;color:#F4F7FC;">LiveLuxury • ${safeSubject}</h2><p style="color:#B8C5D8;">Hola ${safeName},</p><p style="color:#F4F7FC;line-height:1.5;">${safeSummary}</p>${ctaHtml}<p style="font-size:11px;color:#B8C5D8;margin-top:24px;">Mensaje automático de seguridad/transaccional • LiveLuxury</p></div></body></html>`;

    const res = await this.adapter.send({
      eventId: params.eventId,
      to: params.to.trim().toLowerCase(),
      recipientRole: params.recipientRole,
      template: params.template,
      subject: params.subject,
      html,
      text: `${params.subject}\n\nHola ${params.recipientName},\n${params.bodySummary}`,
    });

    if (res.delivered) {
      this.processedEventIds.add(params.eventId);
      this.deliveryAudit.push({
        eventId: params.eventId,
        template: params.template,
        role: params.recipientRole,
        provider: res.provider,
        at: new Date().toISOString(),
      });
    }
    return res;
  }
}
