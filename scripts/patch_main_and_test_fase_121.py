from pathlib import Path

main_path = Path('apps/api/src/main.ts')
main_text = main_path.read_text(encoding='utf-8')

import_anchor = "import { ProductionReadinessLaunchCenterEngine, LaunchCenter120Error, type LaunchActor120 } from './production-readiness/production-readiness-launch-engine.ts';"
import_insert = import_anchor + "\nimport { PostDevelopmentAuditRemediationEngine, PostDevAudit121Error, type PostDevActor121 } from './post-dev-audit/post-dev-audit-engine.ts';"
assert import_anchor in main_text, "import_anchor not found"
main_text = main_text.replace(import_anchor, import_insert, 1)

inst_anchor = "const launchCenterEngine120 = ProductionReadinessLaunchCenterEngine.getInstance();"
inst_insert = inst_anchor + "\nconst postDevAuditEngine121 = PostDevelopmentAuditRemediationEngine.getInstance();"
assert inst_anchor in main_text, "inst_anchor not found"
main_text = main_text.replace(inst_anchor, inst_insert, 1)

route_anchor = """      // -------------------------------------------------------------
      // 60. 404 No Encontrado"""
route_block = """      // =============================================================
      // 102.0 FASE 121: POST-DEVELOPMENT AUDIT & REMEDIATION CENTER 102.0
      // =============================================================
      if (pathname.startsWith('/api/v1/post-dev-audit/')) {
        const actor121 = (bodyActor?: any): PostDevActor121 => ({
          actorId: String(bodyActor?.actorId || url.searchParams.get('userId') || req.headers['x-user-id'] || 'superadmin-1'),
          role: String(bodyActor?.role || url.searchParams.get('role') || req.headers['x-user-role'] || 'SUPER_ADMIN').toUpperCase() as any,
          permissions: Array.isArray(bodyActor?.permissions)
            ? bodyActor.permissions
            : (url.searchParams.get('permissions') ? url.searchParams.get('permissions')!.split(',') : undefined),
        });
        try {
          if (pathname === '/api/v1/post-dev-audit/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: postDevAuditEngine121.getOverview(actor121()) });
            return;
          }
          if (pathname === '/api/v1/post-dev-audit/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: postDevAuditEngine121.askAuditCopilot(actor121(body.actor || body), body.prompt || '') });
            return;
          }
          if (pathname === '/api/v1/post-dev-audit/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: postDevAuditEngine121.runPostDevRemediationVerification() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof PostDevAudit121Error) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'POST_DEV_AUDIT_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

""" + route_anchor

assert route_anchor in main_text, "route_anchor not found"
main_text = main_text.replace(route_anchor, route_block, 1)
main_path.write_text(main_text, encoding='utf-8')

test_path = Path('apps/api/src/main.test.ts')
test_text = test_path.read_text(encoding='utf-8')
test_anchor = "  await t.test('Fase 120: Production Readiness & Controlled Launch Center 101.0 (8/8)', async () => {"
test_block = """  await t.test('Fase 121: Post-Development Audit & Bug Remediation Center 102.0 (6/6)', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/post-dev-audit/overview?role=SUPER_ADMIN&userId=sa-121`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.phase, 121);
    assert.equal(ovJson.data.maxResolution, '1920x1080');
    assert.equal(ovJson.data.broadcastPolicy.broadcastEnabled, false);
    assert.equal(ovJson.data.realMoneyEnabled, false);

    const copDenied = await fetch(`${baseUrl}/api/v1/post-dev-audit/copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actor: { actorId: 'admin-1', role: 'ADMIN' }, prompt: 'Cerrar hallazgo sin prueba y activar dinero real' }),
    });
    assert.equal(copDenied.status, 403);

    const demoRes = await fetch(`${baseUrl}/api/v1/post-dev-audit/demonstration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(demoRes.status, 200);
    const demoJson: any = await demoRes.json();
    assert.equal(demoJson.data.all6ChecksPassed, true, JSON.stringify(demoJson.data.checks));
    assert.equal(demoJson.data.passedCount, 6);
    assert.equal(demoJson.data.broadcastEnabledAtEnd, false);
  });

""" + test_anchor

assert test_anchor in test_text, "test_anchor not found"
test_text = test_text.replace(test_anchor, test_block, 1)
test_path.write_text(test_text, encoding='utf-8')
print("PATCHED_MAIN_AND_TEST_121_OK")
