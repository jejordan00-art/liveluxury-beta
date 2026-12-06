from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")
ANCHOR = """          if (pathname === '/api/v1/external-beta-128/six-role-check' && req.method === 'POST') {"""
NEW_ROUTES = """          if (pathname === '/api/v1/external-beta-128/button-audit' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: externalBeta128Engine.runFunctionalControlAudit137(parseActor128({ role: qRole })) });
            return;
          }
""" + ANCHOR

if "/api/v1/external-beta-128/button-audit" not in main_src:
    assert ANCHOR in main_src, "ANCHOR not found in main.ts"
    main_src = main_src.replace(ANCHOR, NEW_ROUTES, 1)
    MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 136: Design System 117.0, Accessibility & Cross-Device HTTP', async () => {"
TEST_BLOCK = """  await t.test('Fase 137: Functional Button, Form & 6-Role Journey Audit 118.0 HTTP', async () => {
    const res = await fetch(`${baseUrl}/api/v1/external-beta-128/button-audit?role=ADMIN`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.data.totalChecked, 4);
    assert.equal(json.data.functionalCount, 4);
    assert.equal(json.data.defectiveCount, 0);
    assert.equal(json.data.policyInvariants.broadcastEnabled, false);
  });

""" + TEST_ANCHOR

if "Fase 137: Functional Button" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for Fase 137.")
