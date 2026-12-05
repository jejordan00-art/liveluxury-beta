from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")
ANCHOR = """          if (pathname === '/api/v1/creator-broadcast-125/lab-18' && req.method === 'POST') {"""
NEW_ROUTES = """          if (pathname === '/api/v1/creator-broadcast-125/studio-107' && req.method === 'GET') {
            const qModel = url.searchParams.get('modelId') || 'model-camila-125';
            const qRole = url.searchParams.get('role') || undefined;
            const qUser = url.searchParams.get('userId') || undefined;
            const actor = parseActor125({ ...(qRole ? { role: qRole } : {}), ...(qUser ? { userId: qUser } : {}), modelId: qModel });
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.getStudio107Workspace(actor, qModel) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/panels/save' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.savePanelLayout(actor, modelId, body.panels || []) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/panels/restore' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.restoreDefaultLayout(actor, modelId) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/obs/scene/create' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(201, { status: 'ok', data: creatorBroadcast125Engine.createObsScene(actor, modelId, body) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/obs/scene/duplicate' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.duplicateObsScene(actor, modelId, body.sceneId || '') });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/obs/scene/reorder' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.reorderObsScenes(actor, modelId, body.orderedSceneIds || []) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/theme' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.updateStudioTheme(actor, modelId, body) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/preset/save' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(201, { status: 'ok', data: creatorBroadcast125Engine.saveStudioPreset(actor, modelId, body.name || '') });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/widgets/goal' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.updateTokenGoalWidget(actor, modelId, body) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/free-hosting' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            const actor = parseActor125({ role: qRole });
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.getFreeHostingEvaluation(actor) });
            return;
          }

""" + ANCHOR

if "/api/v1/creator-broadcast-125/studio-107" not in main_src:
    assert ANCHOR in main_src, "ANCHOR not found in main.ts"
    main_src = main_src.replace(ANCHOR, NEW_ROUTES, 1)
    MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 125: Creator Studio, OBS & Broadcast Experience 106.0 HTTP', async () => {"
TEST_BLOCK = """  await t.test('Fase 126: Creator Studio Premium 107.0 (Panels, Scenes, Theme, Widgets & Free Hosting HTTP)', async () => {
    const wsRes = await fetch(`${baseUrl}/api/v1/creator-broadcast-125/studio-107?role=MODEL&userId=model-camila-125&modelId=model-camila-125`);
    assert.equal(wsRes.status, 200);
    const wsJson = await wsRes.json();
    assert.equal(wsJson.data.panels.length, 4);
    assert.equal(wsJson.data.theme.primaryColor, '#4385F5');

    const badSceneRes = await fetch(`${baseUrl}/api/v1/creator-broadcast-125/obs/scene/create`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'MODEL', userId: 'model-camila-125', modelId: 'model-camila-125', name: '<script>xss()</script>' }),
    });
    assert.equal(badSceneRes.status, 422);

    const okSceneRes = await fetch(`${baseUrl}/api/v1/creator-broadcast-125/obs/scene/create`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'MODEL', userId: 'model-camila-125', modelId: 'model-camila-125', name: 'Ocean Lounge 107' }),
    });
    assert.equal(okSceneRes.status, 201);

    const viewerThemeRes = await fetch(`${baseUrl}/api/v1/creator-broadcast-125/theme`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'VIEWER', userId: 'viewer-1', modelId: 'model-camila-125', primaryColor: '#4385F5' }),
    });
    assert.equal(viewerThemeRes.status, 403);

    const hostRes = await fetch(`${baseUrl}/api/v1/creator-broadcast-125/free-hosting?role=ADMIN`);
    assert.equal(hostRes.status, 200);
    const hostJson = await hostRes.json();
    assert.equal(hostJson.data.publicUrlInvented, false);
    assert.equal(hostJson.data.requiresZeroRecurringCost, true);
  });

""" + TEST_ANCHOR

if "Fase 126: Creator Studio Premium 107.0" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for Fase 126.")
