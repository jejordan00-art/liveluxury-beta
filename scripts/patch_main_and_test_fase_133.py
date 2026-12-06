from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")

IMP_ANCHOR = "import { ExternalBetaCenter128Engine, ExternalBeta128Error } from './external-beta-128/external-beta-128-engine.ts';"
IMP_NEW = IMP_ANCHOR + "\nimport { RealtimeOpsRecovery133Engine, RealtimeOps133Error } from './realtime-ops-133/realtime-ops-133-engine.ts';"
if "RealtimeOpsRecovery133Engine" not in main_src:
    assert IMP_ANCHOR in main_src, "IMP_ANCHOR not found"
    main_src = main_src.replace(IMP_ANCHOR, IMP_NEW, 1)

INST_ANCHOR = "const externalBeta128Engine = ExternalBetaCenter128Engine.getInstance();"
INST_NEW = INST_ANCHOR + "\nconst realtimeOps133Engine = RealtimeOpsRecovery133Engine.getInstance();"
if "realtimeOps133Engine" not in main_src:
    assert INST_ANCHOR in main_src, "INST_ANCHOR not found"
    main_src = main_src.replace(INST_ANCHOR, INST_NEW, 1)

ROUTE_ANCHOR = """      // -------------------------------------------------------------
      // 60. 404 No Encontrado"""

ROUTE_BLOCK = """      // -------------------------------------------------------------
      // 59G. FASE 133 - REAL-TIME MONITORING & SAFE RECOVERY 114.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/realtime-ops-133')) {
        const parseActor133 = (raw?: Record<string, unknown>): BroadcastActor125 => {
          const role = ((raw?.role as string) || (req.headers['x-role'] as string) || 'VIEWER').toUpperCase() as BroadcastRole125;
          const userId = (raw?.userId as string) || (req.headers['x-user-id'] as string) || `user-${role.toLowerCase()}-133`;
          return { userId, role };
        };

        try {
          if (pathname === '/api/v1/realtime-ops-133/health' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: realtimeOps133Engine.getPlatformHealth(parseActor133({ role: qRole })) });
            return;
          }
          if (pathname === '/api/v1/realtime-ops-133/errors' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(201, { status: 'ok', data: realtimeOps133Engine.recordErrorEvent(parseActor133(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/realtime-ops-133/recover' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: realtimeOps133Engine.executeSafeRecovery(parseActor133(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/realtime-ops-133/super-admin-security' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'VIEWER';
            sendJson(200, { status: 'ok', data: realtimeOps133Engine.getSuperAdminSecurityView(parseActor133({ role: qRole })) });
            return;
          }
          if (pathname === '/api/v1/realtime-ops-133/simulate-10' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: realtimeOps133Engine.runIncidentSimulationLab10(parseActor133(body.actor || body)) });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof RealtimeOps133Error) {
            sendJson(err.statusCode, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'REALTIME_OPS_133_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

""" + ROUTE_ANCHOR

if "/api/v1/realtime-ops-133" not in main_src:
    assert ROUTE_ANCHOR in main_src, "ROUTE_ANCHOR not found"
    main_src = main_src.replace(ROUTE_ANCHOR, ROUTE_BLOCK, 1)

MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 132: Regression, Concurrency Perf & Risk Hardening 113.0 HTTP', async () => {"
TEST_BLOCK = """  await t.test('Fase 133: Real-Time Monitoring, Safe Recovery & 10-Incident Lab 114.0 HTTP', async () => {
    const hRes = await fetch(`${baseUrl}/api/v1/realtime-ops-133/health?role=ADMIN`);
    assert.equal(hRes.status, 200);
    const hJson = await hRes.json();
    assert.equal(hJson.data.liveness, 'ALIVE');
    assert.equal(hJson.data.obsStatus.connected, false);

    const denySuper = await fetch(`${baseUrl}/api/v1/realtime-ops-133/super-admin-security?role=ADMIN`);
    assert.equal(denySuper.status, 403);

    const badRec = await fetch(`${baseUrl}/api/v1/realtime-ops-133/recover`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN', action: 'DUPLICATE_TIP_TX' }),
    });
    assert.equal(badRec.status, 403);

    const simRes = await fetch(`${baseUrl}/api/v1/realtime-ops-133/simulate-10`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN' }),
    });
    assert.equal(simRes.status, 200);
    const simJson = await simRes.json();
    assert.equal(simJson.data.passed, 10);
    assert.equal(simJson.data.productionTouched, false);
  });

""" + TEST_ANCHOR

if "Fase 133: Real-Time Monitoring" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for Fase 133.")
