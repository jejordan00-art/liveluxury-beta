from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

main_path = ROOT / "apps/api/src/main.ts"
main = main_path.read_text(encoding="utf-8")

imp_anchor = "import { SubscriptionsVipBillingEngine, SubscriptionsBillingHttpError } from './subscriptions-billing/subscriptions-billing-engine.ts';"
if "GlobalAdminCommandCenterEngine" not in main:
    assert imp_anchor in main, "Import anchor missing"
    main = main.replace(
        imp_anchor,
        imp_anchor
        + "\nimport { GlobalAdminCommandCenterEngine, GlobalAdminHttpError } from './global-admin-command/global-admin-command-engine.ts';",
    )

inst_anchor = "const subscriptionsBillingEngine = SubscriptionsVipBillingEngine.getInstance();"
if "const globalAdminCommandEngine" not in main:
    assert inst_anchor in main, "Instance anchor missing"
    main = main.replace(
        inst_anchor,
        inst_anchor + "\nconst globalAdminCommandEngine = GlobalAdminCommandCenterEngine.getInstance();",
    )

route_anchor = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado"
route_block = """      // -------------------------------------------------------------
      // 59.35 FASE 115 — Global Administrative Command Center 96.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/global-admin/')) {
        const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        const actorFromReq = (bodyActor?: Partial<WorkspaceActor110>): WorkspaceActor110 => ({
          userId: bodyActor?.userId || bodyActor?.actorId || (urlObj.searchParams.get('userId') || 'UI-ADMIN'),
          role: (bodyActor?.role || (urlObj.searchParams.get('role') as any) || 'VIEWER'),
          studioId: bodyActor?.studioId || bodyActor?.tenantId || urlObj.searchParams.get('studioId') || undefined,
          explicitPermissions: bodyActor?.explicitPermissions,
          isAgeVerified18: true,
          kycApproved: true,
        });
        try {
          if (pathname === '/api/v1/global-admin/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: globalAdminCommandEngine.getOverview(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/global-admin/modules' && req.method === 'GET') {
            const cat = urlObj.searchParams.get('category') || undefined;
            sendJson(200, { status: 'ok', data: globalAdminCommandEngine.listModules(actorFromReq(), cat) });
            return;
          }
          if (pathname === '/api/v1/global-admin/modules/toggle' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: globalAdminCommandEngine.toggleModule(actorFromReq(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/global-admin/modules/rollback' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: globalAdminCommandEngine.rollbackModule(actorFromReq(body.actor || body), body.moduleId) });
            return;
          }
          if (pathname === '/api/v1/global-admin/audit' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: globalAdminCommandEngine.listAuditTrail(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/global-admin/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: globalAdminCommandEngine.runCopilot(actorFromReq(body.actor || body), body.command || '') });
            return;
          }
          if (pathname === '/api/v1/global-admin/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: globalAdminCommandEngine.runDemonstrationLab() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof GlobalAdminHttpError) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'GLOBAL_ADMIN_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

"""

if "/api/v1/global-admin/" not in main:
    assert route_anchor in main, "Route anchor missing in main.ts"
    main = main.replace(route_anchor, route_block + route_anchor)
    main_path.write_text(main, encoding="utf-8")

test_path = ROOT / "apps/api/src/main.test.ts"
test_src = test_path.read_text(encoding="utf-8")
test_anchor = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
test_block = """  await t.test('Fase 115: Global Admin Command Center, Module Registry & Six-Role Governance 96.0 (12/12)', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/global-admin/overview?role=SUPER_ADMIN&userId=sa-115`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.phase, 115);
    assert.equal(ovJson.data.broadcastGovernance.broadcastEnabled, false);

    // Viewer denied module registry (403)
    const modDenied = await fetch(`${baseUrl}/api/v1/global-admin/modules?role=VIEWER&userId=v-115`);
    assert.equal(modDenied.status, 403);

    // Demonstration lab passes 12/12
    const demoRes = await fetch(`${baseUrl}/api/v1/global-admin/demonstration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(demoRes.status, 200);
    const demoJson: any = await demoRes.json();
    assert.equal(demoJson.data.all12ScenariosPassed, true);
    assert.equal(demoJson.data.passedCount, 12);
  });

"""
if "Fase 115: Global Admin Command Center" not in test_src:
    assert test_anchor in test_src, "Test anchor missing in main.test.ts"
    test_src = test_src.replace(test_anchor, test_block + test_anchor)
    test_path.write_text(test_src, encoding="utf-8")

print("PATCH_MAIN_AND_TEST_115_OK")
