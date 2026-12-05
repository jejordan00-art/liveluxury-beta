from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")

IMP_ANCHOR = "import { FanEngagementMonetization127Engine, FanEngagement127Error } from './fan-engagement-127/fan-engagement-127-engine.ts';"
IMP_NEW = IMP_ANCHOR + "\nimport { ExternalBetaCenter128Engine, ExternalBeta128Error } from './external-beta-128/external-beta-128-engine.ts';"
if "ExternalBetaCenter128Engine" not in main_src:
    assert IMP_ANCHOR in main_src, "IMP_ANCHOR not found"
    main_src = main_src.replace(IMP_ANCHOR, IMP_NEW, 1)

INST_ANCHOR = "const fanEngagement127Engine = FanEngagementMonetization127Engine.getInstance();"
INST_NEW = INST_ANCHOR + "\nconst externalBeta128Engine = ExternalBetaCenter128Engine.getInstance();"
if "externalBeta128Engine" not in main_src:
    assert INST_ANCHOR in main_src, "INST_ANCHOR not found"
    main_src = main_src.replace(INST_ANCHOR, INST_NEW, 1)

ROUTE_ANCHOR = """      // -------------------------------------------------------------
      // 60. 404 No Encontrado"""

ROUTE_BLOCK = """      // -------------------------------------------------------------
      // 59F. FASE 128 - EXTERNAL BETA TESTING & STABILITY CENTER 109.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/external-beta-128')) {
        const parseActor128 = (raw?: Record<string, unknown>): BroadcastActor125 => {
          const role = ((raw?.role as string) || (req.headers['x-role'] as string) || 'VIEWER').toUpperCase() as BroadcastRole125;
          const userId = (raw?.userId as string) || (req.headers['x-user-id'] as string) || `user-${role.toLowerCase()}-128`;
          return { userId, role };
        };

        try {
          if (pathname === '/api/v1/external-beta-128/overview' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: externalBeta128Engine.getOverview(parseActor128({ role: qRole })) });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/participants/register' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(201, { status: 'ok', data: externalBeta128Engine.registerParticipant(parseActor128(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/scenarios/record' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(201, { status: 'ok', data: externalBeta128Engine.recordScenarioRun(parseActor128(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/issues/report' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(201, { status: 'ok', data: externalBeta128Engine.reportIssue(parseActor128(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/issues/resolve' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: externalBeta128Engine.resolveIssue(parseActor128(body.actor || body), body.issueId || '', body) });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/six-role-check' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: externalBeta128Engine.runSixRoleBetaValidation(parseActor128(body.actor || body)) });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof ExternalBeta128Error) {
            sendJson(err.statusCode, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'EXTERNAL_BETA_128_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

""" + ROUTE_ANCHOR

if "/api/v1/external-beta-128" not in main_src:
    assert ROUTE_ANCHOR in main_src, "ROUTE_ANCHOR not found"
    main_src = main_src.replace(ROUTE_ANCHOR, ROUTE_BLOCK, 1)

MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 127: Smart Fan Engagement & Monetization 108.0 HTTP', async () => {"
TEST_BLOCK = """  await t.test('Fase 128: External Beta Testing & Stability Center 109.0 HTTP', async () => {
    const ovRes = await fetch(`${baseUrl}/api/v1/external-beta-128/overview?role=ADMIN`);
    assert.equal(ovRes.status, 200);
    const ovJson = await ovRes.json();
    assert.equal(ovJson.data.publicUrl, null);
    assert.equal(ovJson.data.publicUrlVerified, false);
    assert.equal(ovJson.data.securityChecklist.realMoneyEnabled, false);

    const denyReg = await fetch(`${baseUrl}/api/v1/external-beta-128/participants/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'VIEWER', alias: 'beta1', devicePlatform: 'Android' }),
    });
    assert.equal(denyReg.status, 403);

    const okReg = await fetch(`${baseUrl}/api/v1/external-beta-128/participants/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN', alias: 'BetaTester_CO', devicePlatform: 'iPhone' }),
    });
    assert.equal(okReg.status, 201);

    const sixRes = await fetch(`${baseUrl}/api/v1/external-beta-128/six-role-check`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN' }),
    });
    assert.equal(sixRes.status, 200);
    const sixJson = await sixRes.json();
    assert.equal(sixJson.data.passed, 6);
    assert.equal(sixJson.data.executionEnv, 'LOCALHOST_EMULATED');
  });

""" + TEST_ANCHOR

if "Fase 128: External Beta Testing & Stability Center 109.0 HTTP" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for Fase 128.")
