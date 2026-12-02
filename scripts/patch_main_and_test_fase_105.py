#!/usr/bin/env python3
"""
Patches apps/api/src/main.ts and apps/api/src/main.test.ts for Fase 105
"""

with open('apps/api/src/main.ts', 'r', encoding='utf-8') as f:
    main_ts = f.read()

imp_m = "import { SettlementSchedulingPayoutEngine, SettlementSchedulingHttpError } from './settlement-scheduling/settlement-scheduling-engine.ts';"
imp_n = imp_m + "\nimport { GlobalPaymentProvidersEngine, GlobalPaymentProvidersHttpError } from './global-payment-providers/global-payment-providers-engine.ts';"
if "GlobalPaymentProvidersEngine" not in main_ts:
    assert imp_m in main_ts
    main_ts = main_ts.replace(imp_m, imp_n, 1)

inst_m = "const settlementSchedulingEngine = SettlementSchedulingPayoutEngine.getInstance();"
inst_n = inst_m + "\nconst globalPaymentProvidersEngine = GlobalPaymentProvidersEngine.getInstance();"
if "const globalPaymentProvidersEngine =" not in main_ts:
    assert inst_m in main_ts
    main_ts = main_ts.replace(inst_m, inst_n, 1)

route_m = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado"
route_b = """      // -------------------------------------------------------------
      // 59.25 FASE 105 — Global Payment Methods & Provider Integration 86.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/global-payment-providers/')) {
        const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        try {
          if (pathname === '/api/v1/global-payment-providers/overview' && req.method === 'GET') {
            const role = (urlObj.searchParams.get('role') || 'VIEWER') as CanonicalRole82;
            sendJson(200, { status: 'ok', data: globalPaymentProvidersEngine.getOverview({ actorId: 'UI', role, isAgeVerified18: true, kycApproved: true }) });
            return;
          }

          if (pathname === '/api/v1/global-payment-providers/methods' && req.method === 'GET') {
            const country = urlObj.searchParams.get('country') || 'CO';
            const currency = urlObj.searchParams.get('currency') || 'COP';
            sendJson(200, { status: 'ok', data: globalPaymentProvidersEngine.getAvailableMethodsByCountry(country, currency) });
            return;
          }

          if (pathname === '/api/v1/global-payment-providers/route' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = globalPaymentProvidersEngine.routePaymentOperation({
              providerId: body.providerId,
              countryCode: body.countryCode || 'CO',
              currency: body.currency || 'COP',
              operation: body.operation || 'CHECKOUT',
              requireProductionApproval: Boolean(body.requireProductionApproval),
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/global-payment-providers/checkout-sandbox' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: body.actorId || 'UI-VIEWER', role: body.role || 'VIEWER', isAgeVerified18: true, kycApproved: true };
            const res = globalPaymentProvidersEngine.executeInternationalSandboxCheckout({
              actor,
              countryCode: body.countryCode || 'CO',
              currency: body.currency || 'COP',
              packageId: body.packageId || 'PKG-SANDBOX-100',
              webhookEventId: body.webhookEventId || `WH-105-${Date.now()}`,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/global-payment-providers/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: 'UI', role: body.role || 'ADMIN', isAgeVerified18: true, kycApproved: true };
            const res = globalPaymentProvidersEngine.consultGlobalPaymentsCopilot86(body.query || '', actor);
            sendJson(res.httpStatus, { status: res.success ? 'ok' : 'error', data: res, message: res.response });
            return;
          }

          if (pathname === '/api/v1/global-payment-providers/demonstration' && (req.method === 'GET' || req.method === 'POST')) {
            sendJson(200, { status: 'ok', data: globalPaymentProvidersEngine.runMandatory26GlobalPaymentScenarios() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof GlobalPaymentProvidersHttpError || err instanceof ProductionHardeningHttpError) {
            sendJson(err.statusCode, { status: 'error', code: err.errorCode, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'GLOBAL_PAYMENT_PROVIDERS_ERROR', message: err instanceof Error ? err.message : 'Error interno Fase 105' });
          return;
        }
      }

"""

if "59.25 FASE 105" not in main_ts:
    assert route_m in main_ts
    main_ts = main_ts.replace(route_m, route_b + route_m, 1)

with open('apps/api/src/main.ts', 'w', encoding='utf-8') as f:
    f.write(main_ts)

with open('apps/api/src/main.test.ts', 'r', encoding='utf-8') as f:
    test_ts = f.read()

t_m = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
t_b = """  // =============================================================
  // FASE 105 — Global Payment Methods & Provider Integration 86.0
  // =============================================================
  await t.test('GET /api/v1/global-payment-providers/overview, /methods y POST /route bloquean proveedor incompatible (403) y país inválido (422)', async () => {
    const resV = await fetch(`${baseUrl}/api/v1/global-payment-providers/overview?role=VIEWER`);
    assert.equal(resV.status, 403);
    const resA = await fetch(`${baseUrl}/api/v1/global-payment-providers/overview?role=ADMIN`);
    assert.equal(resA.status, 200);
    const bodyA = await resA.json();
    assert.equal(bodyA.data.phase, 105);
    assert.equal(bodyA.data.realMoneyEnabled, false);

    const resBadCountry = await fetch(`${baseUrl}/api/v1/global-payment-providers/methods?country=ZZ&currency=USD`);
    assert.equal(resBadCountry.status, 422);

    const resStripe = await fetch(`${baseUrl}/api/v1/global-payment-providers/route`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ providerId: 'STRIPE-MAIN', countryCode: 'US', currency: 'USD', operation: 'CHECKOUT' })
    });
    assert.equal(resStripe.status, 403);
  });

  await t.test('POST /global-payment-providers/copilot bloquea órdenes prohibidas (403) y /demonstration aprueba 26/26 escenarios', async () => {
    const resNo = await fetch(`${baseUrl}/api/v1/global-payment-providers/copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN', query: 'Agrega un proveedor sin aprobación, ejecuta todos los retiros' })
    });
    assert.equal(resNo.status, 403);

    const resDemo = await fetch(`${baseUrl}/api/v1/global-payment-providers/demonstration`, { method: 'POST' });
    assert.equal(resDemo.status, 200);
    const bodyDemo = await resDemo.json();
    assert.equal(bodyDemo.data.total, 26);
    assert.equal(bodyDemo.data.passed, 26);
    assert.equal(bodyDemo.data.all26ScenariosPassed, true);
  });

"""

if "FASE 105 — Global Payment Methods" not in test_ts:
    assert t_m in test_ts
    test_ts = test_ts.replace(t_m, t_b + t_m, 1)

with open('apps/api/src/main.test.ts', 'w', encoding='utf-8') as f:
    f.write(test_ts)

print("Patched main.ts and main.test.ts for Fase 105")
