from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")
ANCHOR = """          if (pathname === '/api/v1/external-beta-128/certification-120' && req.method === 'GET') {"""
NEW_ROUTES = """          if (pathname === '/api/v1/external-beta-128/release-candidate-121' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: externalBeta128Engine.runReleaseCandidate140(parseActor128({ role: qRole })) });
            return;
          }
""" + ANCHOR

if "/api/v1/external-beta-128/release-candidate-121" not in main_src:
    assert ANCHOR in main_src, "ANCHOR not found in main.ts"
    main_src = main_src.replace(ANCHOR, NEW_ROUTES, 1)
    MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 139: Final External Beta Certification & Transition Assessment 120.0 HTTP', async () => {"
TEST_BLOCK = """  await t.test('Fase 140: Release Candidate 121.0 & Fases 141-145 Closure HTTP', async () => {
    const denyRes = await fetch(`${baseUrl}/api/v1/external-beta-128/release-candidate-121?role=VIEWER`);
    assert.equal(denyRes.status, 403);

    const res = await fetch(`${baseUrl}/api/v1/external-beta-128/release-candidate-121?role=ADMIN`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.data.center, 'RELEASE_CANDIDATE_121_0');
    assert.equal(json.data.releaseCandidate, 'RC-140-STAGING');
    assert.equal(json.data.rcStatus, 'PARTIAL');
    assert.equal(json.data.reproducibleDeployConfig.ready, true);
    assert.equal(json.data.pendingMandatoryTasksCount, 5);
    assert.equal(json.data.closurePlan141To145.length, 5);
    assert.equal(json.data.policyInvariants.broadcastEnabled, false);
    assert.equal(json.data.policyInvariants.realMoneyEnabled, false);
  });

""" + TEST_ANCHOR

if "Fase 140: Release Candidate 121.0" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for Fase 140.")
