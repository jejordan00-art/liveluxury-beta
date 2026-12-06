from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")
ANCHOR = """          if (pathname === '/api/v1/external-beta-128/six-role-check' && req.method === 'POST') {"""
NEW_ROUTES = """          if (pathname === '/api/v1/external-beta-128/ux-audit' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'VIEWER';
            sendJson(200, { status: 'ok', data: externalBeta128Engine.getUxAccessibilityAudit136(parseActor128({ role: qRole })) });
            return;
          }
""" + ANCHOR

if "/api/v1/external-beta-128/ux-audit" not in main_src:
    assert ANCHOR in main_src, "ANCHOR not found in main.ts"
    main_src = main_src.replace(ANCHOR, NEW_ROUTES, 1)
    MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 135: Smart Onboarding, 6-Role Tutorials & Progress Persistence 116.0 HTTP', async () => {"
TEST_BLOCK = """  await t.test('Fase 136: Design System 117.0, Accessibility & Cross-Device HTTP', async () => {
    const uxRes = await fetch(`${baseUrl}/api/v1/external-beta-128/ux-audit?role=VIEWER`);
    assert.equal(uxRes.status, 200);
    const uxJson = await uxRes.json();
    assert.equal(uxJson.data.designSystemVersion, '117.0');
    assert.equal(uxJson.data.accessibility.minTouchTargetPx, 44);
    assert.equal(uxJson.data.policyInvariants.broadcastEnabled, false);
  });

""" + TEST_ANCHOR

if "Fase 136: Design System 117.0" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for Fase 136.")
