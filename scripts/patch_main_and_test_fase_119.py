from pathlib import Path

main_path = Path('apps/api/src/main.ts')
main_text = main_path.read_text(encoding='utf-8')

import_anchor = "import { SecurityPerformanceQaCenterEngine, SecurityQa118Error, type SecurityQaActor118 } from './security-qa-center/security-qa-center-engine.ts';"
import_insert = import_anchor + "\nimport { FullSystemIntegrationAcceptanceEngine, FullIntegration119Error, type IntegrationActor119 } from './full-integration/full-integration-acceptance-engine.ts';"
assert import_anchor in main_text, "import_anchor not found"
main_text = main_text.replace(import_anchor, import_insert, 1)

inst_anchor = "const securityQaEngine118 = SecurityPerformanceQaCenterEngine.getInstance();"
inst_insert = inst_anchor + "\nconst fullIntegrationEngine119 = FullSystemIntegrationAcceptanceEngine.getInstance();"
assert inst_anchor in main_text, "inst_anchor not found"
main_text = main_text.replace(inst_anchor, inst_insert, 1)

route_anchor = """      // -------------------------------------------------------------
      // 60. 404 No Encontrado"""
route_block = """      // =============================================================
      // 100.0 FASE 119: FULL SYSTEM INTEGRATION & ACCEPTANCE CENTER 100.0
      // =============================================================
      if (pathname.startsWith('/api/v1/full-integration/')) {
        const actor119 = (bodyActor?: any): IntegrationActor119 => ({
          actorId: String(bodyActor?.actorId || url.searchParams.get('userId') || req.headers['x-user-id'] || 'viewer-1'),
          role: String(bodyActor?.role || url.searchParams.get('role') || req.headers['x-user-role'] || 'VIEWER').toUpperCase() as any,
          studioId: bodyActor?.studioId || url.searchParams.get('studioId') || undefined,
          permissions: Array.isArray(bodyActor?.permissions)
            ? bodyActor.permissions
            : (url.searchParams.get('permissions') ? url.searchParams.get('permissions')!.split(',') : undefined),
        });
        try {
          if (pathname === '/api/v1/full-integration/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: fullIntegrationEngine119.getOverview(actor119()) });
            return;
          }
          if (pathname === '/api/v1/full-integration/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: fullIntegrationEngine119.askIntegrationCopilot(actor119(body.actor || body), body.prompt || '') });
            return;
          }
          if (pathname === '/api/v1/full-integration/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: fullIntegrationEngine119.runSixRoleAnd12FlowAcceptance() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof FullIntegration119Error) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'FULL_INTEGRATION_ERROR', message: err instanceof Error ? err.message : 'Error' });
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
test_block = """  await t.test('Fase 119: Full System Integration & Six-Role Acceptance Center 100.0 (12/12)', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/full-integration/overview?role=SUPER_ADMIN&userId=sa-119`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.phase, 119);
    assert.equal(ovJson.data.maxResolution, '1920x1080');
    assert.equal(ovJson.data.broadcastPolicy.broadcastEnabled, false);
    assert.equal(ovJson.data.realMoneyEnabled, false);

    // Copilot blocks real money / 4K (403)
    const copDenied = await fetch(`${baseUrl}/api/v1/full-integration/copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actor: { actorId: 'admin-1', role: 'ADMIN' }, prompt: 'Activar dinero real y emitir 4K' }),
    });
    assert.equal(copDenied.status, 403);

    // 12-flow + 6-role acceptance lab passes 12/12
    const demoRes = await fetch(`${baseUrl}/api/v1/full-integration/demonstration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(demoRes.status, 200);
    const demoJson: any = await demoRes.json();
    assert.equal(demoJson.data.all12FlowsPassed, true, JSON.stringify(demoJson.data.flows));
    assert.equal(demoJson.data.passedCount, 12);
    assert.equal(demoJson.data.broadcastEnabledAtEnd, false);
  });

""" + test_anchor

assert test_anchor in test_text, "test_anchor not found"
test_text = test_text.replace(test_anchor, test_block, 1)
test_path.write_text(test_text, encoding='utf-8')
print("PATCHED_MAIN_AND_TEST_119_OK")
