/**
 * apps/api/src/payments/payments-controller.test.ts
 * Pruebas unitarias para el controlador HTTP de pagos condicionales - Fase 22.B
 */

import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import type { AuthSessionPayload } from '../auth/types.ts';
import { LedgerEngine } from '../ledger/ledger-engine.ts';
import { ConditionalPaymentsEngine } from './conditional-payments-engine.ts';
import { PaymentsController } from './payments-controller.ts';
import type { WebhookEventPayload } from './types.ts';

describe('Fase 22.B - Controlador HTTP de Pagos Condicionales y Webhooks Criptográficos', () => {
  let engine: ConditionalPaymentsEngine;
  let ledgerEngine: LedgerEngine;
  let controller: PaymentsController;

  const mockAdultViewer: AuthSessionPayload = {
    userId: 'usr_viewer_colombia',
    email: 'viewer@platform.test',
    role: 'VIEWER',
    isAgeVerified: true,
    country: 'CO',
  };

  const mockForeignViewer: AuthSessionPayload = {
    userId: 'usr_viewer_foreign',
    email: 'foreign@platform.test',
    role: 'VIEWER',
    isAgeVerified: true,
    country: 'ES',
  };

  const mockUnverifiedViewer: AuthSessionPayload = {
    userId: 'usr_viewer_unverified',
    email: 'unverified@platform.test',
    role: 'VIEWER',
    isAgeVerified: false,
    country: 'CO',
  };

  const mockAdmin: AuthSessionPayload = {
    userId: 'usr_admin',
    email: 'admin@platform.test',
    role: 'ADMIN',
    isAgeVerified: true,
    country: 'CO',
  };

  beforeEach(() => {
    engine = new ConditionalPaymentsEngine();
    ledgerEngine = new LedgerEngine();
    controller = new PaymentsController(engine, ledgerEngine);
  });

  it('handleCreateIntent valida sesión, edad, inputs, país y aprobación del proveedor', () => {
    // 1. Sin sesión (401)
    const resNoAuth = controller.handleCreateIntent(undefined, {
      providerId: 'MOCK_SANDBOX',
      amountFiat: 10000,
      currency: 'COP',
      idempotencyKey: 'idem_1',
    });
    assert.equal(resNoAuth.status, 401);

    // 2. Sin verificación de edad (403)
    const resNoAge = controller.handleCreateIntent(mockUnverifiedViewer, {
      providerId: 'MOCK_SANDBOX',
      amountFiat: 10000,
      currency: 'COP',
      idempotencyKey: 'idem_2',
    });
    assert.equal(resNoAge.status, 403);
    assert.equal((resNoAge.body as any).error.code, 'AGE_VERIFICATION_REQUIRED');

    // 3. Inputs inválidos (400)
    const resBadInput = controller.handleCreateIntent(mockAdultViewer, {
      amountFiat: -500,
    });
    assert.equal(resBadInput.status, 400);

    // 4. Mercado no aprobado (403 MARKET_NOT_APPROVED)
    const resForeign = controller.handleCreateIntent(mockForeignViewer, {
      providerId: 'MOCK_SANDBOX',
      amountFiat: 10000,
      currency: 'COP',
      idempotencyKey: 'idem_es',
    });
    assert.equal(resForeign.status, 403);
    assert.equal((resForeign.body as any).error.code, 'MARKET_NOT_APPROVED');

    // 5. Proveedor pendiente o rechazado (403 PROVIDER_NOT_APPROVED)
    const resUnapprovedProvider = controller.handleCreateIntent(mockAdultViewer, {
      providerId: 'WOMPI_SANDBOX',
      amountFiat: 10000,
      currency: 'COP',
      idempotencyKey: 'idem_wompi',
    });
    assert.equal(resUnapprovedProvider.status, 403);
    assert.equal((resUnapprovedProvider.body as any).error.code, 'PROVIDER_NOT_APPROVED');

    // 6. Intención válida en Colombia con MOCK_SANDBOX (201 CREATED)
    const resValid = controller.handleCreateIntent(mockAdultViewer, {
      providerId: 'MOCK_SANDBOX',
      amountFiat: 10000, // 100 créditos
      currency: 'COP',
      idempotencyKey: 'idem_valid_colombia',
    });
    assert.equal(resValid.status, 201);
    assert.equal((resValid.body as any).success, true);
    assert.equal((resValid.body as any).data.creditsToMint, 100);
    assert.equal((resValid.body as any).data.status, 'PENDING');
  });

  it('handleGetIntent protege la privacidad de las órdenes de pago', () => {
    // Crear orden para viewer
    const created = controller.handleCreateIntent(mockAdultViewer, {
      providerId: 'MOCK_SANDBOX',
      amountFiat: 10000,
      currency: 'COP',
      idempotencyKey: 'idem_get_test',
    });
    const intentId = (created.body as any).data.id;

    // 1. Otro usuario espectador no puede verla (403)
    const mockOtherUser: AuthSessionPayload = {
      userId: 'usr_other_intruder',
      email: 'intruder@test.com',
      role: 'VIEWER',
      isAgeVerified: true,
      country: 'CO',
    };
    const resCross = controller.handleGetIntent(mockOtherUser, intentId);
    assert.equal(resCross.status, 403);
    assert.equal((resCross.body as any).error.code, 'ACCESS_DENIED');

    // 2. El titular puede consultarla (200)
    const resOwner = controller.handleGetIntent(mockAdultViewer, intentId);
    assert.equal(resOwner.status, 200);
    assert.equal((resOwner.body as any).data.id, intentId);

    // 3. Un administrador puede consultarla (200)
    const resAdmin = controller.handleGetIntent(mockAdmin, intentId);
    assert.equal(resAdmin.status, 200);
    assert.equal((resAdmin.body as any).data.id, intentId);
  });

  it('handleProcessWebhook verifica firma criptográfica y acredita créditos en LedgerEngine', () => {
    // 1. Crear intención
    const created = controller.handleCreateIntent(mockAdultViewer, {
      providerId: 'MOCK_SANDBOX',
      amountFiat: 20000, // 200 créditos
      currency: 'COP',
      idempotencyKey: 'idem_webhook_ledger',
    });
    const intentId = (created.body as any).data.id;
    const provider = engine.getProvider('MOCK_SANDBOX')!;

    // Verificar balance inicial en cero
    const initialBal = ledgerEngine.getWalletBalance(mockAdultViewer.userId);
    assert.equal(initialBal.availableCredits, 0);

    // 2. Webhook con firma inválida (400)
    const badWebhook: WebhookEventPayload = {
      eventId: 'evt_bad_sig',
      providerId: 'MOCK_SANDBOX',
      intentId,
      providerTransactionId: 'tx_fail',
      status: 'APPROVED',
      amountFiat: 20000,
      currency: 'COP',
      timestamp: Math.floor(Date.now() / 1000),
      signature: 'invalid_hex_signature',
    };
    const resBad = controller.handleProcessWebhook(badWebhook);
    assert.equal(resBad.status, 400);

    // 3. Webhook legítimo con firma HMAC-SHA256 válida (200)
    const nowSec = Math.floor(Date.now() / 1000);
    const validData: Omit<WebhookEventPayload, 'signature'> = {
      eventId: 'evt_legit_001',
      providerId: 'MOCK_SANDBOX',
      intentId,
      providerTransactionId: 'tx_bank_ok_123',
      status: 'APPROVED',
      amountFiat: 20000,
      currency: 'COP',
      timestamp: nowSec,
    };
    const validSig = engine.generateWebhookSignature(validData, provider.webhookSecret);
    const legitWebhook: WebhookEventPayload = {
      ...validData,
      signature: validSig,
    };

    const resLegit = controller.handleProcessWebhook(legitWebhook);
    assert.equal(resLegit.status, 200);
    assert.equal((resLegit.body as any).success, true);
    assert.equal((resLegit.body as any).data.status, 'SUCCEEDED');
    assert.equal((resLegit.body as any).data.creditsMinted, 200);

    // 4. Verificar que el LedgerEngine acreditó exactamente 200 créditos al usuario
    const finalBal = ledgerEngine.getWalletBalance(mockAdultViewer.userId);
    assert.equal(finalBal.availableCredits, 200);
  });

  it('handleToggleKillSwitch es exclusivo para ADMIN y pausa el procesamiento', () => {
    // 1. Espectador rechazado (403)
    const resViewer = controller.handleToggleKillSwitch(mockAdultViewer, { active: true });
    assert.equal(resViewer.status, 403);
    assert.equal((resViewer.body as any).error.code, 'ADMIN_ROLE_REQUIRED');

    // 2. Administrador activa el interruptor de corte (200)
    const resAdmin = controller.handleToggleKillSwitch(mockAdmin, { active: true });
    assert.equal(resAdmin.status, 200);
    assert.equal((resAdmin.body as any).data.killSwitchActive, true);

    // 3. Intento de compra posterior falla con 503 CIRCUIT_BREAKER_ACTIVE
    const resBlocked = controller.handleCreateIntent(mockAdultViewer, {
      providerId: 'MOCK_SANDBOX',
      amountFiat: 10000,
      currency: 'COP',
      idempotencyKey: 'idem_blocked_circuit',
    });
    assert.equal(resBlocked.status, 503);
    assert.equal((resBlocked.body as any).error.code, 'CIRCUIT_BREAKER_ACTIVE');
  });

  it('handleListProviders entrega la disponibilidad condicional según el mercado del usuario', () => {
    const res = controller.handleListProviders(mockAdultViewer);
    assert.equal(res.status, 200);
    const providers = (res.body as any).data;
    assert.ok(providers.length >= 3);

    const mockSandbox = providers.find((p: any) => p.id === 'MOCK_SANDBOX');
    assert.ok(mockSandbox);
    assert.equal(mockSandbox.isAvailableForUser, true);

    const wompi = providers.find((p: any) => p.id === 'WOMPI_SANDBOX');
    assert.ok(wompi);
    assert.equal(wompi.isAvailableForUser, false); // Pendiente de aprobación
  });
});
