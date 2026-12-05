from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")
ANCHOR = """          if (pathname === '/api/v1/external-beta-128/six-role-check' && req.method === 'POST') {"""
NEW_ROUTES = """          if (pathname === '/api/v1/external-beta-128/feedback' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(201, { status: 'ok', data: externalBeta128Engine.submitBetaFeedback(parseActor128(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/usability' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: externalBeta128Engine.getBetaUsabilityMetrics(parseActor128({ role: qRole })) });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/issues' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: externalBeta128Engine.listIssues(parseActor128({ role: qRole })) });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/go-no-go' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: externalBeta128Engine.evaluateBetaGoNoGo(parseActor128({ role: qRole })) });
            return;
          }
""" + ANCHOR

if "/api/v1/external-beta-128/go-no-go" not in main_src:
    assert ANCHOR in main_src, "ANCHOR not found in main.ts"
    main_src = main_src.replace(ANCHOR, NEW_ROUTES, 1)
    MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 128: External Beta Testing & Stability Center 109.0 HTTP', async () => {"
TEST_BLOCK = """  await t.test('Fase 130: Final Beta Stabilization, Usability Feedback & Go/No-Go 111.0 HTTP', async () => {
    const uBefore = await fetch(`${baseUrl}/api/v1/external-beta-128/usability?role=ADMIN`);
    assert.equal(uBefore.status, 200);
    const uBeforeJson = await uBefore.json();
    assert.equal(uBeforeJson.data.inventedPercentages, false);

    const fbRes = await fetch(`${baseUrl}/api/v1/external-beta-128/feedback`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'VIEWER', devicePlatform: 'Android', browser: 'Chrome', completedTask: true, easyToFind: true }),
    });
    assert.equal(fbRes.status, 201);

    const goRes = await fetch(`${baseUrl}/api/v1/external-beta-128/go-no-go?role=ADMIN`);
    assert.equal(goRes.status, 200);
    const goJson = await goRes.json();
    assert.equal(goJson.data.betaStatus, 'PARTIALLY READY');
    assert.equal(goJson.data.commercialStatus, 'NOT READY FOR COMMERCIAL PRODUCTION (BLOCKED)');
    assert.equal(goJson.data.broadcastEnabled, false);
    assert.equal(goJson.data.realMoneyEnabled, false);
  });

""" + TEST_ANCHOR

if "Fase 130: Final Beta Stabilization" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for Fase 130.")
