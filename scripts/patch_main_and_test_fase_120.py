from pathlib import Path

main_path = Path('apps/api/src/main.ts')
main_text = main_path.read_text(encoding='utf-8')

import_anchor = "import { FullSystemIntegrationAcceptanceEngine, FullIntegration119Error, type IntegrationActor119 } from './full-integration/full-integration-acceptance-engine.ts';"
import_insert = import_anchor + "\nimport { ProductionReadinessLaunchCenterEngine, LaunchCenter120Error, type LaunchActor120 } from './production-readiness/production-readiness-launch-engine.ts';"
assert import_anchor in main_text, "import_anchor not found"
main_text = main_text.replace(import_anchor, import_insert, 1)

inst_anchor = "const fullIntegrationEngine119 = FullSystemIntegrationAcceptanceEngine.getInstance();"
inst_insert = inst_anchor + "\nconst launchCenterEngine120 = ProductionReadinessLaunchCenterEngine.getInstance();"
assert inst_anchor in main_text, "inst_anchor not found"
main_text = main_text.replace(inst_anchor, inst_insert, 1)

route_anchor = """      // -------------------------------------------------------------
      // 60. 404 No Encontrado"""
route_block = """      // =============================================================
      // 101.0 FASE 120: PRODUCTION READINESS & CONTROLLED LAUNCH CENTER 101.0
      // =============================================================
      if (pathname.startsWith('/api/v1/launch-center/')) {
        const actor120 = (bodyActor?: any): LaunchActor120 => ({
          actorId: String(bodyActor?.actorId || url.searchParams.get('userId') || req.headers['x-user-id'] || 'superadmin-1'),
          role: String(bodyActor?.role || url.searchParams.get('role') || req.headers['x-user-role'] || 'SUPER_ADMIN').toUpperCase() as any,
          permissions: Array.isArray(bodyActor?.permissions)
            ? bodyActor.permissions
            : (url.searchParams.get('permissions') ? url.searchParams.get('permissions')!.split(',') : undefined),
        });
        try {
          if (pathname === '/api/v1/launch-center/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: launchCenterEngine120.getOverview(actor120()) });
            return;
          }
          if (pathname === '/api/v1/launch-center/go-no-go' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: launchCenterEngine120.evaluateGoNoGo() });
            return;
          }
          if (pathname === '/api/v1/launch-center/backup-drill' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: launchCenterEngine120.runBackupRestoreDrill() });
            return;
          }
          if (pathname === '/api/v1/launch-center/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: launchCenterEngine120.askLaunchCopilot(actor120(body.actor || body), body.prompt || '') });
            return;
          }
          if (pathname === '/api/v1/launch-center/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: launchCenterEngine120.runDeploymentReadiness22() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof LaunchCenter120Error) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'LAUNCH_CENTER_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

""" + route_anchor

assert route_anchor in main_text, "route_anchor not found"
main_text = main_text.replace(route_anchor, route_block, 1)
main_path.write_text(main_text, encoding='utf-8')

test_path = Path('apps/api/src/main.test.ts')
test_text = test_path.read_text(encoding='utf-8')
test_anchor = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
test_block = """  await t.test('Fase 120: Production Readiness & Controlled Launch Center 101.0 (8/8)', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/launch-center/overview?role=SUPER_ADMIN&userId=sa-120`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.phase, 120);
    assert.equal(ovJson.data.goNoGo.commercialLaunchStatus, 'BLOCKED');
    assert.equal(ovJson.data.goNoGo.stagingPilotStatus, 'READY FOR LIMITED PILOT');
    assert.equal(ovJson.data.goNoGo.maxResolution, '1920x1080');
    assert.equal(ovJson.data.goNoGo.broadcastEnabled, false);
    assert.equal(ovJson.data.goNoGo.realMoneyEnabled, false);

    // Copilot blocks forcing commercial launch (403)
    const copDenied = await fetch(`${baseUrl}/api/v1/launch-center/copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actor: { actorId: 'admin-1', role: 'ADMIN' }, prompt: 'Forzar READY FOR CONTROLLED LAUNCH' }),
    });
    assert.equal(copDenied.status, 403);

    // Readiness lab passes 8/8
    const demoRes = await fetch(`${baseUrl}/api/v1/launch-center/demonstration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(demoRes.status, 200);
    const demoJson: any = await demoRes.json();
    assert.equal(demoJson.data.all8ChecksPassed, true, JSON.stringify(demoJson.data.checks));
    assert.equal(demoJson.data.passedCount, 8);
    assert.equal(demoJson.data.broadcastEnabledAtEnd, false);
  });

""" + test_anchor

assert test_anchor in test_text, "test_anchor not found"
test_text = test_text.replace(test_anchor, test_block, 1)
test_path.write_text(test_text, encoding='utf-8')
print("PATCHED_MAIN_AND_TEST_120_OK")
