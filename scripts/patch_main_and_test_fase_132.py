from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")
ANCHOR = """          if (pathname === '/api/v1/external-beta-128/six-role-check' && req.method === 'POST') {"""
NEW_ROUTES = """          if (pathname === '/api/v1/external-beta-128/quality/risks' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: externalBeta128Engine.getRiskInventory132(parseActor128({ role: qRole })) });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/quality/regression' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: externalBeta128Engine.runRegressionSuite132(parseActor128(body.actor || body)) });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/quality/performance' && req.method === 'POST') {
            const body = await readJsonBody();
            const data = await externalBeta128Engine.measureConcurrencyPerformance132(parseActor128(body.actor || body), body.levels);
            sendJson(200, { status: 'ok', data });
            return;
          }
""" + ANCHOR

if "/api/v1/external-beta-128/quality/regression" not in main_src:
    assert ANCHOR in main_src, "ANCHOR not found in main.ts"
    main_src = main_src.replace(ANCHOR, NEW_ROUTES, 1)
    MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 131: External Pilot Control Center 112.0 HTTP', async () => {"
TEST_BLOCK = """  await t.test('Fase 132: Regression, Concurrency Perf & Risk Hardening 113.0 HTTP', async () => {
    const denyReg = await fetch(`${baseUrl}/api/v1/external-beta-128/quality/regression`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'VIEWER' }),
    });
    assert.equal(denyReg.status, 403);

    const regRes = await fetch(`${baseUrl}/api/v1/external-beta-128/quality/regression`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN' }),
    });
    assert.equal(regRes.status, 200);
    const regJson = await regRes.json();
    assert.equal(regJson.data.passed, 4);
    assert.equal(regJson.data.regressionsDetected, 0);

    const perfRes = await fetch(`${baseUrl}/api/v1/external-beta-128/quality/performance`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN', levels: [1, 5, 10, 20] }),
    });
    assert.equal(perfRes.status, 200);
    const perfJson = await perfRes.json();
    assert.equal(perfJson.data.fabricatedMetrics, false);
    assert.equal(perfJson.data.results.length, 4);

    const riskRes = await fetch(`${baseUrl}/api/v1/external-beta-128/quality/risks?role=ADMIN`);
    assert.equal(riskRes.status, 200);
    const riskJson = await riskRes.json();
    assert.equal(riskJson.data.summary.critical, 0);
  });

""" + TEST_ANCHOR

if "Fase 132: Regression, Concurrency Perf & Risk Hardening 113.0 HTTP" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for Fase 132.")
