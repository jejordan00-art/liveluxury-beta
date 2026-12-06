from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")
ANCHOR = """          if (pathname === '/api/v1/external-beta-128/final-closure-126' && req.method === 'GET') {"""
NEW_ROUTES = """          if (pathname === '/api/v1/external-beta-128/operational-closure' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: await externalBeta128Engine.runOperationalBlockersResolution(parseActor128({ role: qRole })) });
            return;
          }
""" + ANCHOR

if "/api/v1/external-beta-128/operational-closure" not in main_src:
    assert ANCHOR in main_src, "ANCHOR not found in main.ts"
    main_src = main_src.replace(ANCHOR, NEW_ROUTES, 1)
    MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 145: Final Platform Closure & Release Candidate 126.0 HTTP', async () => {"
TEST_BLOCK = """  await t.test('Operational Closure: BETA-01..02 & PROD-01..03 Resolution HTTP', async () => {
    const denyRes = await fetch(`${baseUrl}/api/v1/external-beta-128/operational-closure?role=VIEWER`);
    assert.equal(denyRes.status, 403);

    const res = await fetch(`${baseUrl}/api/v1/external-beta-128/operational-closure?role=ADMIN`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.data.center, 'OPERATIONAL_BLOCKERS_CLOSURE_RC145');
    assert.equal(json.data.baseReleaseCandidate, 'RC-145-FINAL-CLOSURE');
    assert.equal(json.data.betaParticipantLifecycleVerified, true);
    assert.equal(json.data.paymentMode, 'sandbox');
    assert.equal(json.data.productionPaymentsLocked, true);
    assert.equal(json.data.blockers.length, 5);
    assert.equal(json.data.policyInvariants.broadcastEnabled, false);
    assert.equal(json.data.policyInvariants.realMoneyEnabled, false);
  });

""" + TEST_ANCHOR

if "Operational Closure: BETA-01..02 & PROD-01..03" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for Operational Closure.")
