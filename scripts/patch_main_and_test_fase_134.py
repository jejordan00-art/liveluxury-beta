from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")
ANCHOR = """          if (pathname === '/api/v1/realtime-ops-133/simulate-10' && req.method === 'POST') {"""
NEW_ROUTES = """          if (pathname === '/api/v1/realtime-ops-133/deployment' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: realtimeOps133Engine.getDeploymentStatus134(parseActor133({ role: qRole })) });
            return;
          }
          if (pathname === '/api/v1/realtime-ops-133/deployment/validate-url' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: realtimeOps133Engine.validateExternalUrlConfig134(parseActor133(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/realtime-ops-133/deployment/hosting-matrix' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: realtimeOps133Engine.getFreeHostingMatrix134(parseActor133({ role: qRole })) });
            return;
          }
""" + ANCHOR

if "/api/v1/realtime-ops-133/deployment/hosting-matrix" not in main_src:
    assert ANCHOR in main_src, "ANCHOR not found in main.ts"
    main_src = main_src.replace(ANCHOR, NEW_ROUTES, 1)
    MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 133: Real-Time Monitoring, Safe Recovery & 10-Incident Lab 114.0 HTTP', async () => {"
TEST_BLOCK = """  await t.test('Fase 134: External Deployment Center, HTTPS Guard & Hosting Matrix 115.0 HTTP', async () => {
    const denyDep = await fetch(`${baseUrl}/api/v1/realtime-ops-133/deployment?role=VIEWER`);
    assert.equal(denyDep.status, 403);

    const depRes = await fetch(`${baseUrl}/api/v1/realtime-ops-133/deployment?role=ADMIN`);
    assert.equal(depRes.status, 200);
    const depJson = await depRes.json();
    assert.equal(depJson.data.configuredUrl, null);
    assert.equal(depJson.data.services.streaming, 'BLOCKED');
    assert.equal(depJson.data.broadcastPolicy.broadcastEnabled, false);

    const badUrlRes = await fetch(`${baseUrl}/api/v1/realtime-ops-133/deployment/validate-url`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN', publicUrl: 'http://127.0.0.1:8081' }),
    });
    assert.equal(badUrlRes.status, 422);

    const matRes = await fetch(`${baseUrl}/api/v1/realtime-ops-133/deployment/hosting-matrix?role=ADMIN`);
    assert.equal(matRes.status, 200);
    const matJson = await matRes.json();
    assert.equal(matJson.data.noUnlimitedFreeHosting, true);
  });

""" + TEST_ANCHOR

if "Fase 134: External Deployment Center" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for Fase 134.")
