from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")
ANCHOR = """          if (pathname === '/api/v1/external-beta-128/six-role-check' && req.method === 'POST') {"""
NEW_ROUTES = """          if (pathname === '/api/v1/external-beta-128/pilot/campaign' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(201, { status: 'ok', data: externalBeta128Engine.createPilotCampaign(parseActor128(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/pilot/campaign/status' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: externalBeta128Engine.setPilotCampaignStatus(parseActor128(body.actor || body), body.campaignId || '', body.status) });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/pilot/invite' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(201, { status: 'ok', data: externalBeta128Engine.issuePilotInvite(parseActor128(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/pilot/invite/revoke' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: externalBeta128Engine.revokePilotInvite(parseActor128(body.actor || body), body.inviteId || '') });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/pilot/selective-audit' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: externalBeta128Engine.getSelectiveAuditStatus131(parseActor128({ role: qRole })) });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/pilot/export' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: externalBeta128Engine.exportPilotSummary(parseActor128({ role: qRole })) });
            return;
          }
""" + ANCHOR

if "/api/v1/external-beta-128/pilot/export" not in main_src:
    assert ANCHOR in main_src, "ANCHOR not found in main.ts"
    main_src = main_src.replace(ANCHOR, NEW_ROUTES, 1)
    MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 130: Final Beta Stabilization, Usability Feedback & Go/No-Go 111.0 HTTP', async () => {"
TEST_BLOCK = """  await t.test('Fase 131: External Pilot Control Center 112.0 HTTP', async () => {
    const denyCamp = await fetch(`${baseUrl}/api/v1/external-beta-128/pilot/campaign`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'VIEWER', name: 'NoAuth' }),
    });
    assert.equal(denyCamp.status, 403);

    const campRes = await fetch(`${baseUrl}/api/v1/external-beta-128/pilot/campaign`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN', name: 'Piloto HTTP 112.0' }),
    });
    assert.equal(campRes.status, 201);
    const campJson = await campRes.json();

    const invRes = await fetch(`${baseUrl}/api/v1/external-beta-128/pilot/invite`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN', campaignId: campJson.data.campaignId, roleTarget: 'VIEWER', ttlHours: 12 }),
    });
    assert.equal(invRes.status, 201);

    const expRes = await fetch(`${baseUrl}/api/v1/external-beta-128/pilot/export?role=ADMIN`);
    assert.equal(expRes.status, 200);
    const expJson = await expRes.json();
    assert.equal(expJson.data.piiIncluded, false);
    assert.equal(expJson.data.publicUrlVerified, false);
  });

""" + TEST_ANCHOR

if "Fase 131: External Pilot Control Center 112.0 HTTP" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for Fase 131.")
