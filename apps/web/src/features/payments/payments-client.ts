/**
 * apps/web/src/features/payments/payments-client.ts
 * Cliente frontend para checkout seguro, recargas condicionales y seguimiento de pagos - Fase 22.C
 */

import type {
  PaymentsController,
  ProviderSummaryDto,
} from '../../../../api/src/payments/payments-controller.ts';
import type {
  PaymentIntent,
  PaymentProviderId,
  WebhookEventPayload,
} from '../../../../api/src/payments/types.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

export interface PaymentsClientOptions {
  controller: PaymentsController;
  session?: AuthSessionPayload;
}

export type PaymentSuccessListener = (intent: PaymentIntent) => void;
export type PaymentFailedListener = (intent: PaymentIntent, error: string) => void;
export type ErrorListener = (error: string) => void;

export class PaymentsClient {
  private controller: PaymentsController;
  private session?: AuthSessionPayload;
  private successListeners: Set<PaymentSuccessListener> = new Set();
  private failedListeners: Set<PaymentFailedListener> = new Set();
  private errorListeners: Set<ErrorListener> = new Set();
  private activeIntent?: PaymentIntent;

  constructor(options: PaymentsClientOptions) {
    this.controller = options.controller;
    this.session = options.session;
  }

  public setSession(session: AuthSessionPayload | undefined): void {
    this.session = session;
  }

  public onPaymentSuccess(listener: PaymentSuccessListener): () => void {
    this.successListeners.add(listener);
    return () => this.successListeners.delete(listener);
  }

  public onPaymentFailed(listener: PaymentFailedListener): () => void {
    this.failedListeners.add(listener);
    return () => this.failedListeners.delete(listener);
  }

  public onError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  private notifyError(message: string): void {
    for (const listener of this.errorListeners) {
      listener(message);
    }
  }

  private notifySuccess(intent: PaymentIntent): void {
    for (const listener of this.successListeners) {
      listener(intent);
    }
  }

  private notifyFailed(intent: PaymentIntent, error: string): void {
    for (const listener of this.failedListeners) {
      listener(intent, error);
    }
  }

  /**
   * Obtiene la lista de proveedores disponibles según el mercado territorial y estado de aprobación.
   */
  public async fetchAvailableProviders(): Promise<ProviderSummaryDto[]> {
    const res = this.controller.handleListProviders(this.session);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return [];
    }
    return res.body.data;
  }

  /**
   * Crea una nueva intención de compra condicional.
   */
  public async createPaymentIntent(
    providerId: PaymentProviderId,
    amountFiat: number,
    currency: string,
    idempotencyKey: string
  ): Promise<PaymentIntent | null> {
    const res = this.controller.handleCreateIntent(this.session, {
      providerId,
      amountFiat,
      currency,
      idempotencyKey,
    });

    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }

    this.activeIntent = res.body.data;
    return this.activeIntent;
  }

  /**
   * Consulta el estado actual de una orden de pago.
   */
  public async getIntentStatus(intentId: string): Promise<PaymentIntent | null> {
    const res = this.controller.handleGetIntent(this.session, intentId);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }

    const intent = res.body.data;
    this.activeIntent = intent;

    if (intent.status === 'SUCCEEDED') {
      this.notifySuccess(intent);
    } else if (intent.status === 'FAILED') {
      this.notifyFailed(intent, intent.failureReason || 'Transacción fallida.');
    }

    return intent;
  }

  /**
   * Simula la recepción de un webhook firmado para flujos de prueba en entorno Sandbox.
   */
  public async simulateSandboxWebhook(
    intentId: string,
    status: 'APPROVED' | 'DECLINED' = 'APPROVED'
  ): Promise<boolean> {
    const engine = this.controller.getEngine();
    const intent = engine.getIntent(intentId);
    if (!intent) {
      this.notifyError('Orden de pago no encontrada para simulación.');
      return false;
    }

    const provider = engine.getProvider(intent.providerId);
    if (!provider) {
      this.notifyError('Proveedor no configurado.');
      return false;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const eventPayload: Omit<WebhookEventPayload, 'signature'> = {
      eventId: `evt_sim_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      providerId: intent.providerId,
      intentId: intent.id,
      providerTransactionId: `tx_sim_${Date.now()}`,
      status,
      amountFiat: intent.amountFiat,
      currency: intent.currency,
      timestamp: nowSec,
    };

    const signature = engine.generateWebhookSignature(eventPayload, provider.webhookSecret);
    const fullPayload: WebhookEventPayload = {
      ...eventPayload,
      signature,
    };

    const res = this.controller.handleProcessWebhook(fullPayload);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return false;
    }

    await this.getIntentStatus(intentId);
    return true;
  }

  /**
   * Renderiza el diálogo modal accesible de checkout condicional (WCAG 2.2 AA).
   */
  public renderCheckoutModalHtml(
    providers: ProviderSummaryDto[],
    selectedProviderId?: PaymentProviderId,
    amountFiat = 10000,
    currency = 'COP'
  ): string {
    const creditsEstimate = currency === 'COP' ? Math.floor(amountFiat / 100) : Math.floor(amountFiat * 40);

    const providerRadios = providers
      .map((p) => {
        const isSelected = p.id === (selectedProviderId || 'MOCK_SANDBOX');
        const isDisabled = !p.isAvailableForUser;
        const statusBadge = p.isAvailableForUser
          ? `<span style="background:#065f46;color:#34d399;font-size:0.75rem;padding:2px 8px;border-radius:10px;">Habilitado (Sandbox)</span>`
          : `<span style="background:#451a03;color:#fbbf24;font-size:0.75rem;padding:2px 8px;border-radius:10px;">Pendiente de aprobación legal</span>`;

        return `
        <div 
          role="radio" 
          aria-checked="${isSelected}" 
          aria-disabled="${isDisabled}" 
          tabindex="${isDisabled ? '-1' : '0'}" 
          class="provider-option ${isSelected ? 'selected' : ''}" 
          data-provider-id="${p.id}"
          style="display:flex;justify-content:space-between;align-items:center;background:#1f2937;border:2px solid ${isSelected ? '#3b82f6' : '#374151'};opacity:${isDisabled ? '0.6' : '1'};padding:12px;border-radius:6px;margin-bottom:8px;cursor:${isDisabled ? 'not-allowed' : 'pointer'};">
          <div>
            <div style="font-weight:600;color:#f3f4f6;font-size:0.9rem;">${p.name}</div>
            <div style="font-size:0.8rem;color:#9ca3af;">Monedas: ${p.supportedCurrencies.join(', ')}</div>
          </div>
          <div>${statusBadge}</div>
        </div>
      `;
      })
      .join('');

    return `
      <div role="dialog" aria-modal="true" aria-labelledby="checkout-dialog-title" class="checkout-modal" style="background:#111827;color:#f9fafb;border:1px solid #374151;border-radius:8px;padding:20px;max-width:540px;margin:auto;font-family:sans-serif;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1f2937;padding-bottom:10px;margin-bottom:14px;">
          <h3 id="checkout-dialog-title" style="margin:0;font-size:1.15rem;color:#ffffff;">💳 Recarga de Créditos (Sandbox Condicional)</h3>
          <button type="button" class="close-checkout-btn" aria-label="Cerrar modal de pago" style="background:transparent;border:none;color:#9ca3af;font-size:1.2rem;cursor:pointer;">✕</button>
        </div>

        <div role="note" style="background:#1e3a8a;border-left:4px solid #3b82f6;color:#e0e7ff;padding:10px 12px;border-radius:4px;font-size:0.85rem;margin-bottom:14px;">
          <strong>Aviso de cumplimiento:</strong> Plataforma en fase de pruebas con créditos simulados TEST. Pagos reales restringidos hasta aprobación de pasarelas locales.
        </div>

        <div style="margin-bottom:14px;">
          <label id="provider-group-label" style="display:block;font-size:0.85rem;color:#9ca3af;margin-bottom:6px;">Selecciona el medio de pago:</label>
          <div role="radiogroup" aria-labelledby="provider-group-label">
            ${providerRadios}
          </div>
        </div>

        <div style="background:#1f2937;border:1px solid #374151;border-radius:6px;padding:12px;margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;font-size:0.9rem;margin-bottom:4px;">
            <span style="color:#9ca3af;">Monto a pagar:</span>
            <span style="font-weight:700;color:#ffffff;">$${amountFiat.toLocaleString()} ${currency}</span>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.9rem;">
            <span style="color:#9ca3af;">Créditos TEST a recibir:</span>
            <span style="font-weight:700;color:#fbbf24;">${creditsEstimate} créditos</span>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="cancel-checkout-btn" style="background:transparent;border:1px solid #6b7280;color:#d1d5db;padding:8px 16px;border-radius:6px;font-size:0.85rem;cursor:pointer;">
            Cancelar
          </button>
          <button type="button" class="confirm-checkout-btn" aria-label="Confirmar intención de recarga de ${creditsEstimate} créditos" style="background:#2563eb;border:none;color:#ffffff;font-weight:600;padding:8px 18px;border-radius:6px;font-size:0.85rem;cursor:pointer;">
            Continuar a pasarela
          </button>
        </div>
      </div>
    `;
  }

  /**
   * Renderiza la tarjeta de estado accesible de una orden de pago (WCAG 2.2 AA).
   */
  public renderPaymentStatusCardHtml(intent: PaymentIntent): string {
    const isSuccess = intent.status === 'SUCCEEDED';
    const isFailed = intent.status === 'FAILED';
    const statusBg = isSuccess ? '#065f46' : isFailed ? '#7f1d1d' : '#1e3a8a';
    const statusText = isSuccess ? '#34d399' : isFailed ? '#f87171' : '#93c5fd';

    return `
      <section role="region" aria-label="Estado de la orden de pago" class="payment-status-card" style="background:#111827;border:1px solid #374151;border-radius:8px;padding:16px;color:#f9fafb;max-width:500px;font-family:sans-serif;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;border-bottom:1px solid #1f2937;padding-bottom:8px;">
          <span style="font-size:0.85rem;color:#9ca3af;">Orden: ${intent.id}</span>
          <span role="status" aria-live="polite" style="background:${statusBg};color:${statusText};padding:3px 10px;border-radius:12px;font-size:0.8rem;font-weight:700;">
            ${intent.status}
          </span>
        </div>

        <div style="margin-bottom:10px;font-size:0.9rem;">
          <div style="color:#9ca3af;font-size:0.8rem;">Créditos acreditados:</div>
          <div style="font-size:1.3rem;font-weight:700;color:#fbbf24;">${intent.creditsToMint} créditos TEST</div>
        </div>

        <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:#9ca3af;">
          <span>Importe: $${intent.amountFiat.toLocaleString()} ${intent.currency}</span>
          <span>Proveedor: ${intent.providerId}</span>
        </div>

        ${intent.providerTransactionId ? `<div style="margin-top:6px;font-size:0.75rem;color:#6b7280;">ID Transacción: ${intent.providerTransactionId}</div>` : ''}
        ${intent.failureReason ? `<div role="alert" style="margin-top:8px;background:#7f1d1d;color:#fecaca;padding:6px 10px;border-radius:4px;font-size:0.8rem;">${intent.failureReason}</div>` : ''}
      </section>
    `;
  }
}
