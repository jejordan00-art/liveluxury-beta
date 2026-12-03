from pathlib import Path

main_path = Path('apps/api/src/main.ts')
main_text = main_path.read_text(encoding='utf-8')

import_anchor = "import { EnterpriseOperationsObservabilityEngine, OpsObservability123Error, type OpsActor123 } from './ops-observability/ops-observability-engine.ts';"
import_insert = import_anchor + "\nimport { InfrastructureStreamingOptimizationEngine, InfraStreaming124Error, type InfraActor124 } from './infra-streaming/infra-streaming-engine.ts';"
assert import_anchor in main_text, "import_anchor not found"
main_text = main_text.replace(import_anchor, import_insert, 1)

inst_anchor = "const opsObservabilityEngine123 = EnterpriseOperationsObservabilityEngine.getInstance();"
inst_insert = inst_anchor + "\nconst infraStreamingEngine124 = InfrastructureStreamingOptimizationEngine.getInstance();"
assert inst_anchor in main_text, "inst_anchor not found"
main_text = main_text.replace(inst_anchor, inst_insert, 1)

route_anchor = """      // -------------------------------------------------------------
      // 60. 404 No Encontrado"""
route_block = """      // =============================================================
      // 105.0 FASE 124: INFRASTRUCTURE & STREAMING SCALABILITY CENTER 105.0
      // =============================================================
      if (pathname.startsWith('/api/v1/infra-streaming/')) {
        const actor124 = (bodyActor?: any): InfraActor124 => ({
          actorId: String(bodyActor?.actorId || url.searchParams.get('userId') || req.headers['x-user-id'] || 'superadmin-1'),
          role: String(bodyActor?.role || url.searchParams.get('role') || req.headers['x-user-role'] || 'SUPER_ADMIN').toUpperCase() as any,
          studioId: bodyActor?.studioId || url.searchParams.get('studioId') || undefined,
          permissions: Array.isArray(bodyActor?.permissions)
            ? bodyActor.permissions
            : (url.searchParams.get('permissions') ? url.searchParams.get('permissions')!.split(',') : undefined),
        });
        try {
          if (pathname === '/api/v1/infra-streaming/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: infraStreamingEngine124.getOverview(actor124()) });
            return;
          }
          if (pathname === '/api/v1/infra-streaming/server-status' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: infraStreamingEngine124.getServerInfraStatus(actor124()) });
            return;
          }
          if (pathname === '/api/v1/infra-streaming/cache' && req.method === 'GET') {
            const key = url.searchParams.get('key') || 'categories-public';
            sendJson(200, { status: 'ok', data: infraStreamingEngine124.getCachedPublicResource(key) });
            return;
          }
          if (pathname === '/api/v1/infra-streaming/reconnect' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, {
              status: 'ok',
              data: infraStreamingEngine124.evaluateStreamReconnect({
                actor: actor124(body.actor || body),
                intentionallyStoppedByModel: Boolean(body.intentionallyStoppedByModel),
                requestedResolution: body.requestedResolution,
              }),
            });
            return;
          }
          if (pathname === '/api/v1/infra-streaming/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: infraStreamingEngine124.askInfraCopilot(actor124(body.actor || body), body.prompt || '') });
            return;
          }
          if (pathname === '/api/v1/infra-streaming/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: infraStreamingEngine124.runStabilityLab18() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof InfraStreaming124Error) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'INFRA_STREAMING_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

""" + route_anchor

assert route_anchor in main_text, "route_anchor not found"
main_text = main_text.replace(route_anchor, route_block, 1)
main_path.write_text(main_text, encoding='utf-8')

test_path = Path('apps/api/src/main.test.ts')
test_text = test_path.read_text(encoding='utf-8')
test_anchor = "  await t.test('Fase 123: Enterprise Operations & Real-Time Observability Center 104.0 (10/10)', async () => {"
test_block = """  await t.test('Fase 124: Infrastructure Optimization & Streaming Scalability Center 105.0 (8/8)', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/infra-streaming/overview?role=SUPER_ADMIN&userId=sa-124`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.phase, 124);
    assert.equal(ovJson.data.realInfrastructure.maxResolution, '1920x1080');
    assert.equal(ovJson.data.realInfrastructure.broadcastEnabled, false);
    assert.equal(ovJson.data.realInfrastructure.realMoneyEnabled, false);
    assert.equal(ovJson.data.realInfrastructure.externalMediaServerInstalled, false);

    // Cache blocks PPV (403)
    const cacheDenied = await fetch(`${baseUrl}/api/v1/infra-streaming/cache?key=ppv-exclusive-01`);
    assert.equal(cacheDenied.status, 403);

    // Lab passes 8/8
    const demoRes = await fetch(`${baseUrl}/api/v1/infra-streaming/demonstration`, {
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
print("PATCHED_MAIN_AND_TEST_124_OK")
