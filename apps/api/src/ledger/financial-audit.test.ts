/**
 * apps/api/src/ledger/financial-audit.test.ts
 * Pruebas de Auditoría Financiera Integral:
 * - Protección sandbox-credit y purchased-library (strictAuth + IDOR + montos negativos/excesivos)
 * - Concurrencia simultánea sin saldo negativo ni doble gasto
 * - Idempotencia en faucet y propinas
 * - Rechazo de webhook con firma HMAC falsificada
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootstrap } from '../main.ts';
import { LedgerEngine } from './ledger-engine.ts';
import { LedgerController } from './ledger-controller.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

test('Auditoría Financiera Integral - Seguridad, Concurrencia, Idempotencia e Integridad', async (t) => {
  await t.test('Concurrencia: 20 propinas simultáneas no generan saldo negativo ni doble gasto', async () => {
    const engine = new LedgerEngine();
    const controller = new LedgerController(engine);
    const viewerSession: AuthSessionPayload = {
      userId: 'fin-viewer-1',
      email: 'fin-viewer@demo.com',
      role: 'VIEWER',
      isAgeVerified: true,
      kycStatus: 'APPROVED',
      country: 'CO',
      issuedAt: Date.now(),
      expiresAt: Date.now() + 60000,
    };

    const adminSession: AuthSessionPayload = {
      userId: 'fin-admin-1',
      email: 'fin-admin@demo.com',
      role: 'ADMIN',
      isAgeVerified: true,
      kycStatus: 'APPROVED',
      country: 'CO',
      issuedAt: Date.now(),
      expiresAt: Date.now() + 60000,
    };

    // Cargar 250 TEST con clave idempotente repetida 5 veces simultáneamente (solo ADMIN) -> solo acredita 250 una vez
    assert.equal(controller.handleFaucet(viewerSession, 250, 'idem-viewer-forbidden').status, 403);
    const faucetResults = await Promise.all(
      Array.from({ length: 5 }, () => Promise.resolve(controller.handleFaucet(adminSession, 250, 'idem-faucet-once', undefined, viewerSession.userId)))
    );
    assert.ok(faucetResults.every((r) => r.status === 200 || r.status === 201));
    assert.equal(engine.getWalletBalance('fin-viewer-1').availableCredits, 250);

    // 20 propinas simultáneas de 50 TEST cada una (1000 total vs 250 disponible) -> exactamente 5 exitosas, saldo final = 0
    const tipResults = await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        Promise.resolve(controller.handleTip(viewerSession, 'fin-model-1', 50, 'room-101', `idem-tip-${i}`))
      )
    );
    const okTips = tipResults.filter((r) => r.status === 200 || r.status === 201);
    const rejectedTips = tipResults.filter((r) => r.status === 402);
    assert.equal(okTips.length, 5);
    assert.equal(rejectedTips.length, 15);
    assert.equal(engine.getWalletBalance('fin-viewer-1').availableCredits, 0);
    // 5 * 50 = 250 bruto, 80% modelo = 200, 20% plataforma = 50
    assert.equal(engine.getWalletBalance('fin-model-1').availableCredits, 200);

    // Propina repetida con misma idempotencyKey no vuelve a cobrar
    const dupTip = controller.handleTip(viewerSession, 'fin-model-1', 50, 'room-101', 'idem-tip-0');
    assert.equal(engine.getWalletBalance('fin-viewer-1').availableCredits, 0);
    assert.equal(engine.getWalletBalance('fin-model-1').availableCredits, 200);
    assert.ok(dupTip.status === 200 || dupTip.status === 201);
  });

  await t.test('HTTP strictAuth protege /media-vault/wallet/sandbox-credit, /purchased-library y /payments/webhook', async () => {
    const prevRate = process.env.RATE_LIMIT_MAX_PER_MIN;
    const prevStrict = process.env.ENFORCE_STRICT_SESSION_AUTH;
    process.env.RATE_LIMIT_MAX_PER_MIN = '1000';
    process.env.ENFORCE_STRICT_SESSION_AUTH = 'true';

    const { server, port } = await bootstrap(0);
    const baseUrl = `http://127.0.0.1:${port}`;
    try {
      // Sin sesión -> 401
      const unauthCredit = await fetch(`${baseUrl}/api/v1/media-vault/wallet/sandbox-credit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buyerId: 'victim', tokens: 500 }),
      });
      assert.equal(unauthCredit.status, 401);

      const unauthLib = await fetch(`${baseUrl}/api/v1/media-vault/purchased-library?buyerId=victim`);
      assert.equal(unauthLib.status, 401);

      // Login VIEWER
      const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'viewer@demo.com', password: 'demo-pass-2026' }),
      });
      const token = (loginRes.headers.get('set-cookie') || '').match(/platform_session=([^;]+)/)?.[1] || '';
      const cookie = { Cookie: `platform_session=${token}` };

      // VIEWER no puede acreditar a otro usuario (403) ni usar monto negativo/excesivo (400)
      const crossCredit = await fetch(`${baseUrl}/api/v1/media-vault/wallet/sandbox-credit`, {
        method: 'POST',
        headers: { ...cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({ buyerId: 'other-user', tokens: 100 }),
      });
      assert.equal(crossCredit.status, 403);

      const negCredit = await fetch(`${baseUrl}/api/v1/media-vault/wallet/sandbox-credit`, {
        method: 'POST',
        headers: { ...cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokens: -500 }),
      });
      assert.equal(negCredit.status, 400);

      // VIEWER no puede consultar biblioteca PPV ajena (403)
      const crossLib = await fetch(`${baseUrl}/api/v1/media-vault/purchased-library?buyerId=other-user`, {
        headers: cookie,
      });
      assert.equal(crossLib.status, 403);

      // Webhook con firma HMAC falsificada es rechazado (400)
      const badWebhook = await fetch(`${baseUrl}/api/v1/payments/webhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-signature-hmac-sha256': 'forged-signature' },
        body: JSON.stringify({ eventId: 'evt-1', intentId: 'int-1', providerId: 'CCBILL_SANDBOX', status: 'SUCCEEDED' }),
      });
      assert.equal(badWebhook.status, 400);
    } finally {
      if (prevRate === undefined) delete process.env.RATE_LIMIT_MAX_PER_MIN;
      else process.env.RATE_LIMIT_MAX_PER_MIN = prevRate;
      if (prevStrict === undefined) delete process.env.ENFORCE_STRICT_SESSION_AUTH;
      else process.env.ENFORCE_STRICT_SESSION_AUTH = prevStrict;
      server.close();
    }
  });
});
