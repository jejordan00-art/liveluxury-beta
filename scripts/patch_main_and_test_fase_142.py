from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")
ANCHOR = """          if (pathname === '/api/v1/external-beta-128/six-role-acceptance-122' && req.method === 'GET') {"""
NEW_ROUTES = """          if (pathname === '/api/v1/external-beta-128/security-perf-streaming-123' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: await externalBeta128Engine.runSecurityPerfStreaming142(parseActor128({ role: qRole })) });
            return;
          }
""" + ANCHOR

if "/api/v1/external-beta-128/security-perf-streaming-123" not in main_src:
    assert ANCHOR in main_src, "ANCHOR not found in main.ts"
    main_src = main_src.replace(ANCHOR, NEW_ROUTES, 1)
    MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 141: Six-Role Workflow Acceptance 122.0 HTTP', async () => {"
TEST_BLOCK = """  await t.test('Fase 142: Security Hardening, Perf & Streaming 123.0 HTTP', async () => {
    const denyRes = await fetch(`${baseUrl}/api/v1/external-beta-128/security-perf-streaming-123?role=VIEWER`);
    assert.equal(denyRes.status, 403);

    const res = await fetch(`${baseUrl}/api/v1/external-beta-128/security-perf-streaming-123?role=ADMIN`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.data.center, 'SECURITY_PERF_STREAMING_123_0');
    assert.equal(json.data.riskAudit.criticalOpen, 0);
    assert.equal(json.data.concurrencyBenchmark.totalErrors, 0);
    assert.equal(json.data.streamingSecurity.highRes2k4k8kBlocked, true);
    assert.equal(json.data.streamingSecurity.broadcastEnabled, false);
    assert.equal(json.data.financialSandbox.realMoneyEnabled, false);
  });

""" + TEST_ANCHOR

if "Fase 142: Security Hardening, Perf & Streaming 123.0 HTTP" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for Fase 142.")
