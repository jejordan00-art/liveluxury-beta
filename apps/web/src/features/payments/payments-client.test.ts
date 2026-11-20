/**
 * apps/web/src/features/payments/payments-client.test.ts
 * Pruebas unitarias para el cliente frontend de pagos condicionales y checkout - Fase 22.C
 */

import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';
import { LedgerEngine } from '../../../../api/src/ledger/ledger-engine.ts';
import { ConditionalPaymentsEngine } from '../../../../api/src/payments/conditional-payments-engine.ts';
import { PaymentsController } from '../../../../api/src/payments/payments-controller.ts';
import { PaymentsClient } from './payments-client.ts';

describe('Fase 22.C - Cliente Frontend de Checkout Condicional y Pagos Seguros', () => {
  let engine: ConditionalPaymentsEngine;
  let ledgerEngine: LedgerEngine;
  let controller: PaymentsController;
  let client: PaymentsClient;

  const mockAdultViewer: AuthSessionPayload = {
    userId: 'usr_viewer_col',
    email: 'viewer@platform.test',
    role: 'VIEWER',
    isAgeVerified: true,
    country: 'CO',
  };

  const mockUnverifiedViewer: AuthSessionPayload = {
    userId: 'usr_viewer_unverified',
    email: 'unverified@platform.test',
    role: 'VIEWER',
    isAgeVerified: false,
    country: 'CO',
  };

  beforeEach(() => {
    engine = new ConditionalPaymentsEngine();
    ledgerEngine = new LedgerEngine();
    controller = new PaymentsController(engine, ledgerEngine);
    client = new PaymentsClient({ controller, session: mockAdultViewer });
  });

  it('fetchAvailableProviders lista proveedores identificando disponibilidad condicional para Colombia', async () => {
    const providers = await client.fetchAvailableProviders();
    assert.ok(providers.length >= 3);

    const mockSandbox = providers.find((p) => p.id === 'MOCK_SANDBOX');
    assert.ok(mockSandbox);
    assert.equal(mockSandbox.isAvailableForUser, true);

    const wompi = providers.find((p) => p.id === 'WOMPI_SANDBOX');
    assert.ok(wompi);
    assert.equal(wompi.isAvailableForUser, false); // Pendiente de aprobación legal
  });

  it('createPaymentIntent notifica errores reactivamente ante usuarios no verificados y crea órdenes válidas', async () => {
    // 1. Usuario sin verificación de edad dispara onError
    let caughtError = '';
    client.setSession(mockUnverifiedViewer);
    client.onError((err) => {
      caughtError = err;
    });

    const failedIntent = await client.createPaymentIntent('MOCK_SANDBOX', 10000, 'COP', 'idem_c1');
    assert.equal(failedIntent, null);
    assert.ok(caughtError.includes('mayoría de edad'));

    // 2. Usuario verificado crea intención de pago exitosamente (PENDING)
    client.setSession(mockAdultViewer);
    const validIntent = await client.createPaymentIntent('MOCK_SANDBOX', 10000, 'COP', 'idem_c2');
    assert.ok(validIntent);
    assert.equal(validIntent.status, 'PENDING');
    assert.equal(validIntent.creditsToMint, 100);
  });

  it('simulateSandboxWebhook transiciona estados y notifica reactivamente a onPaymentSuccess y onPaymentFailed', async () => {
    // 1. Simulación exitosa (APPROVED)
    const intent = (await client.createPaymentIntent('MOCK_SANDBOX', 15000, 'COP', 'idem_sim_ok'))!;
    let successCalled = false;
    client.onPaymentSuccess((successIntent) => {
      successCalled = true;
      assert.equal(successIntent.status, 'SUCCEEDED');
    });

    const simResult = await client.simulateSandboxWebhook(intent.id, 'APPROVED');
    assert.equal(simResult, true);
    assert.equal(successCalled, true);

    // 2. Simulación fallida (DECLINED)
    const intentFail = (await client.createPaymentIntent('MOCK_SANDBOX', 15000, 'COP', 'idem_sim_fail'))!;
    let failedCalled = false;
    client.onPaymentFailed((failedIntent, err) => {
      failedCalled = true;
      assert.equal(failedIntent.status, 'FAILED');
      assert.ok(err.includes('rechazada'));
    });

    const simFailResult = await client.simulateSandboxWebhook(intentFail.id, 'DECLINED');
    assert.equal(simFailResult, true);
    assert.equal(failedCalled, true);
  });

  it('renderCheckoutModalHtml y renderPaymentStatusCardHtml cumplen WCAG 2.2 AA', async () => {
    const providers = await client.fetchAvailableProviders();

    // 1. Renderizado del modal de checkout
    const modalHtml = client.renderCheckoutModalHtml(providers, 'MOCK_SANDBOX', 20000, 'COP');
    assert.ok(modalHtml.includes('role="dialog"'));
    assert.ok(modalHtml.includes('aria-modal="true"'));
    assert.ok(modalHtml.includes('aria-labelledby="checkout-dialog-title"'));
    assert.ok(modalHtml.includes('role="radiogroup"'));
    assert.ok(modalHtml.includes('role="radio"'));
    assert.ok(modalHtml.includes('aria-checked="true"'));
    assert.ok(modalHtml.includes('aria-disabled="true"'));
    assert.ok(modalHtml.includes('role="note"'));
    assert.ok(modalHtml.includes('Aviso de cumplimiento:'));
    assert.ok(modalHtml.includes('aria-label="Confirmar intención de recarga de 200 créditos"'));

    // 2. Renderizado de tarjeta de estado
    const intent = (await client.createPaymentIntent('MOCK_SANDBOX', 20000, 'COP', 'idem_card_test'))!;
    const cardHtml = client.renderPaymentStatusCardHtml(intent);
    assert.ok(cardHtml.includes('role="region"'));
    assert.ok(cardHtml.includes('aria-label="Estado de la orden de pago"'));
    assert.ok(cardHtml.includes('role="status"'));
    assert.ok(cardHtml.includes('aria-live="polite"'));
    assert.ok(cardHtml.includes(intent.id));
  });
});
