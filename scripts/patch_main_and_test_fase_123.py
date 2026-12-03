from pathlib import Path

main_path = Path('apps/api/src/main.ts')
main_text = main_path.read_text(encoding='utf-8')

import_anchor = "import { ContinuousQualitySelfHealingEngine, ContinuousQuality122Error, type QualityActor122 } from './continuous-quality/continuous-quality-engine.ts';"
import_insert = import_anchor + "\nimport { EnterpriseOperationsObservabilityEngine, OpsObservability123Error, type OpsActor123 } from './ops-observability/ops-observability-engine.ts';"
assert import_anchor in main_text, "import_anchor not found"
main_text = main_text.replace(import_anchor, import_insert, 1)

inst_anchor = "const continuousQualityEngine122 = ContinuousQualitySelfHealingEngine.getInstance();"
inst_insert = inst_anchor + "\nconst opsObservabilityEngine123 = EnterpriseOperationsObservabilityEngine.getInstance();"
assert inst_anchor in main_text, "inst_anchor not found"
main_text = main_text.replace(inst_anchor, inst_insert, 1)

route_anchor = """      // -------------------------------------------------------------
      // 60. 404 No Encontrado"""
route_block = """      // =============================================================
      // 104.0 FASE 123: ENTERPRISE OPERATIONS & OBSERVABILITY CENTER 104.0
      // =============================================================
      if (pathname.startsWith('/api/v1/ops-observability/')) {
        const actor123 = (bodyActor?: any): OpsActor123 => ({
          actorId: String(bodyActor?.actorId || url.searchParams.get('userId') || req.headers['x-user-id'] || 'superadmin-1'),
          role: String(bodyActor?.role || url.searchParams.get('role') || req.headers['x-user-role'] || 'SUPER_ADMIN').toUpperCase() as any,
          studioId: bodyActor?.studioId || url.searchParams.get('studioId') || undefined,
          permissions: Array.isArray(bodyActor?.permissions)
            ? bodyActor.permissions
            : (url.searchParams.get('permissions') ? url.searchParams.get('permissions')!.split(',') : undefined),
        });
        try {
          if (pathname === '/api/v1/ops-observability/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: opsObservabilityEngine123.getOverview(actor123()) });
            return;
          }
          if (pathname === '/api/v1/ops-observability/services' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: opsObservabilityEngine123.getServiceRegistry() });
            return;
          }
          if (pathname === '/api/v1/ops-observability/logs' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: opsObservabilityEngine123.getGlobalLogs(actor123()) });
            return;
          }
          if (pathname === '/api/v1/ops-observability/alerts' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(201, { status: 'ok', data: opsObservabilityEngine123.emitTelemetryAlert(body) });
            return;
          }
          if (pathname === '/api/v1/ops-observability/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: opsObservabilityEngine123.askOpsCopilot(actor123(body.actor || body), body.prompt || '') });
            return;
          }
          if (pathname === '/api/v1/ops-observability/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: opsObservabilityEngine123.runSyntheticIncidentLab18() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof OpsObservability123Error) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'OPS_OBSERVABILITY_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

""" + route_anchor

assert route_anchor in main_text, "route_anchor not found"
main_text = main_text.replace(route_anchor, route_block, 1)
main_path.write_text(main_text, encoding='utf-8')

test_path = Path('apps/api/src/main.test.ts')
test_text = test_path.read_text(encoding='utf-8')
test_anchor = "  await t.test('Fase 122: Continuous Quality & Controlled Self-Healing Center 103.0 (8/8)', async () => {"
test_block = """  await t.test('Fase 123: Enterprise Operations & Real-Time Observability Center 104.0 (10/10)', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/ops-observability/overview?role=SUPER_ADMIN&userId=sa-123`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.phase, 123);
    assert.equal(ovJson.data.maxResolution, '1920x1080');
    assert.equal(ovJson.data.broadcastPolicy.broadcastEnabled, false);
    assert.equal(ovJson.data.realMoneyEnabled, false);

    // Viewer denied global logs (403)
    const logsDenied = await fetch(`${baseUrl}/api/v1/ops-observability/logs?role=VIEWER&userId=viewer-1`);
    assert.equal(logsDenied.status, 403);

    // Lab passes 10/10
    const demoRes = await fetch(`${baseUrl}/api/v1/ops-observability/demonstration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(demoRes.status, 200);
    const demoJson: any = await demoRes.json();
    assert.equal(demoJson.data.all10ScenariosPassed, true, JSON.stringify(demoJson.data.scenarios));
    assert.equal(demoJson.data.passedCount, 10);
    assert.equal(demoJson.data.broadcastEnabledAtEnd, false);
  });

""" + test_anchor

assert test_anchor in test_text, "test_anchor not found"
test_text = test_text.replace(test_anchor, test_block, 1)
test_path.write_text(test_text, encoding='utf-8')
print("PATCHED_MAIN_AND_TEST_123_OK")
