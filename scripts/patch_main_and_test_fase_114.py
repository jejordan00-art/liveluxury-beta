from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

main_path = ROOT / "apps/api/src/main.ts"
main = main_path.read_text(encoding="utf-8")

imp_anchor = "import { MonetizedMessagingFanCenterEngine, MonetizedMessagingHttpError } from './monetized-messaging/monetized-messaging-engine.ts';"
if "SubscriptionsVipBillingEngine" not in main:
    assert imp_anchor in main, "Import anchor missing"
    main = main.replace(
        imp_anchor,
        imp_anchor
        + "\nimport { SubscriptionsVipBillingEngine, SubscriptionsBillingHttpError } from './subscriptions-billing/subscriptions-billing-engine.ts';",
    )

inst_anchor = "const monetizedMessagingEngine = MonetizedMessagingFanCenterEngine.getInstance();"
if "const subscriptionsBillingEngine" not in main:
    assert inst_anchor in main, "Instance anchor missing"
    main = main.replace(
        inst_anchor,
        inst_anchor + "\nconst subscriptionsBillingEngine = SubscriptionsVipBillingEngine.getInstance();",
    )

route_anchor = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado"
route_block = """      // -------------------------------------------------------------
      // 59.34 FASE 114 — Subscriptions, VIP Memberships & Recurring Billing 95.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/subscriptions-billing/')) {
        const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        const actorFromReq = (bodyActor?: Partial<CreatorSocialActor111>): CreatorSocialActor111 => ({
          userId: bodyActor?.userId || bodyActor?.actorId || (urlObj.searchParams.get('userId') || 'UI-VIEWER'),
          role: (bodyActor?.role || (urlObj.searchParams.get('role') as any) || 'VIEWER'),
          studioId: bodyActor?.studioId || bodyActor?.tenantId || urlObj.searchParams.get('studioId') || undefined,
          isAgeVerified18: bodyActor?.isAgeVerified18 ?? true,
          kycApproved: bodyActor?.kycApproved ?? true,
        });
        try {
          if (pathname === '/api/v1/subscriptions-billing/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: subscriptionsBillingEngine.getOverview(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/subscriptions-billing/plans' && req.method === 'GET') {
            const creatorId = urlObj.searchParams.get('creatorId') || 'model-valeria';
            sendJson(200, { status: 'ok', data: subscriptionsBillingEngine.listPlans(creatorId) });
            return;
          }
          if (pathname === '/api/v1/subscriptions-billing/plans' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: subscriptionsBillingEngine.upsertPlan(actorFromReq(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/subscriptions-billing/wallet/sandbox-credit' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: subscriptionsBillingEngine.creditSandboxWallet(body.viewerId || 'UI-VIEWER', Number(body.tokens || 1200)) });
            return;
          }
          if (pathname === '/api/v1/subscriptions-billing/checkout' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: subscriptionsBillingEngine.checkoutSubscription(actorFromReq(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/subscriptions-billing/renew' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: subscriptionsBillingEngine.renewSubscription(actorFromReq(body.actor || body), body.creatorId || 'model-valeria', body.idempotencyKey || `ren-${Date.now()}`) });
            return;
          }
          if (pathname === '/api/v1/subscriptions-billing/cancel' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: subscriptionsBillingEngine.cancelSubscription(actorFromReq(body.actor || body), body.creatorId || 'model-valeria') });
            return;
          }
          if (pathname === '/api/v1/subscriptions-billing/refund' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: subscriptionsBillingEngine.refundSubscription(actorFromReq(body.actor || body), body.viewerId, body.creatorId || 'model-valeria') });
            return;
          }
          if (pathname === '/api/v1/subscriptions-billing/revenue' && req.method === 'GET') {
            const creatorId = urlObj.searchParams.get('creatorId') || 'model-valeria';
            sendJson(200, { status: 'ok', data: subscriptionsBillingEngine.getCreatorRevenueSummary(actorFromReq(), creatorId) });
            return;
          }
          if (pathname === '/api/v1/subscriptions-billing/flags' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: subscriptionsBillingEngine.setFeatureFlag(actorFromReq(body.actor || body), body.flag, Boolean(body.enabled)) });
            return;
          }
          if (pathname === '/api/v1/subscriptions-billing/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: subscriptionsBillingEngine.runCopilot(actorFromReq(body.actor || body), body.command || '') });
            return;
          }
          if (pathname === '/api/v1/subscriptions-billing/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: subscriptionsBillingEngine.runDemonstrationLab() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof SubscriptionsBillingHttpError) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'SUBSCRIPTIONS_BILLING_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

"""

if "/api/v1/subscriptions-billing/" not in main:
    assert route_anchor in main, "Route anchor missing in main.ts"
    main = main.replace(route_anchor, route_block + route_anchor)
    main_path.write_text(main, encoding="utf-8")

test_path = ROOT / "apps/api/src/main.test.ts"
test_src = test_path.read_text(encoding="utf-8")
test_anchor = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
test_block = """  await t.test('Fase 114: Subscriptions, VIP Memberships & Recurring Billing 95.0 (10/10)', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/subscriptions-billing/overview?role=SUPER_ADMIN&userId=sa-114`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.phase, 114);
    assert.equal(ovJson.data.broadcastGovernance.broadcastEnabled, false);

    // Expired promo rejected (422)
    const expPromo = await fetch(`${baseUrl}/api/v1/subscriptions-billing/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        actor: { userId: 'v-exp-http', role: 'VIEWER', isAgeVerified18: true },
        creatorId: 'model-valeria',
        planId: 'tier-valeria-vip',
        recurringConsent: true,
        promoCode: 'EXPIRED50',
      }),
    });
    assert.equal(expPromo.status, 422);

    // Demonstration lab passes 10/10
    const demoRes = await fetch(`${baseUrl}/api/v1/subscriptions-billing/demonstration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(demoRes.status, 200);
    const demoJson: any = await demoRes.json();
    assert.equal(demoJson.data.all10ScenariosPassed, true);
    assert.equal(demoJson.data.passedCount, 10);
  });

"""
if "Fase 114: Subscriptions" not in test_src:
    assert test_anchor in test_src, "Test anchor missing in main.test.ts"
    test_src = test_src.replace(test_anchor, test_block + test_anchor)
    test_path.write_text(test_src, encoding="utf-8")

print("PATCH_MAIN_AND_TEST_114_OK")
