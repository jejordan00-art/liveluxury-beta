from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")
ANCHOR = """          if (pathname === '/api/v1/external-beta-128/quality-gate-119' && req.method === 'GET') {"""
NEW_ROUTES = """          if (pathname === '/api/v1/external-beta-128/certification-120' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: externalBeta128Engine.runFinalBetaCertification139(parseActor128({ role: qRole })) });
            return;
          }
""" + ANCHOR

if "/api/v1/external-beta-128/certification-120" not in main_src:
    assert ANCHOR in main_src, "ANCHOR not found in main.ts"
    main_src = main_src.replace(ANCHOR, NEW_ROUTES, 1)
    MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 138: Complete Feature Integration & Quality Gate 119.0 HTTP', async () => {"
TEST_BLOCK = """  await t.test('Fase 139: Final External Beta Certification & Transition Assessment 120.0 HTTP', async () => {
    const denyRes = await fetch(`${baseUrl}/api/v1/external-beta-128/certification-120?role=VIEWER`);
    assert.equal(denyRes.status, 403);

    const res = await fetch(`${baseUrl}/api/v1/external-beta-128/certification-120?role=ADMIN`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.data.center, 'FINAL_EXTERNAL_BETA_CERTIFICATION_120_0');
    assert.equal(json.data.criticalIssuesOpen, 0);
    assert.equal(json.data.highIssuesOpen, 0);
    assert.equal(json.data.integrationGate.passedScenarios, 10);
    assert.equal(json.data.sixRoleCertification.passed, 6);
    assert.equal(json.data.finalDecision.externalBeta, 'PARTIALLY READY');
    assert.equal(json.data.finalDecision.commercialProduction, 'BLOCKED');
    assert.equal(json.data.pendingTasksCount, 5);
    assert.equal(json.data.policyInvariants.broadcastEnabled, false);
    assert.equal(json.data.policyInvariants.realMoneyEnabled, false);
  });

""" + TEST_ANCHOR

if "Fase 139: Final External Beta Certification" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for Fase 139.")
