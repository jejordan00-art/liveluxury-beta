from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")
ANCHOR = """          if (pathname === '/api/v1/external-beta-128/six-role-check' && req.method === 'POST') {"""
NEW_ROUTES = """          if (pathname === '/api/v1/external-beta-128/onboarding' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'VIEWER';
            const qUser = url.searchParams.get('userId') || undefined;
            sendJson(200, { status: 'ok', data: externalBeta128Engine.getOnboardingAndHelp135(parseActor128({ role: qRole, userId: qUser })) });
            return;
          }
          if (pathname === '/api/v1/external-beta-128/onboarding/action' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: externalBeta128Engine.updateOnboardingProgress135(parseActor128(body.actor || body), body) });
            return;
          }
""" + ANCHOR

if "/api/v1/external-beta-128/onboarding/action" not in main_src:
    assert ANCHOR in main_src, "ANCHOR not found in main.ts"
    main_src = main_src.replace(ANCHOR, NEW_ROUTES, 1)
    MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 134: External Deployment Center, HTTPS Guard & Hosting Matrix 115.0 HTTP', async () => {"
TEST_BLOCK = """  await t.test('Fase 135: Smart Onboarding, 6-Role Tutorials & Progress Persistence 116.0 HTTP', async () => {
    const obRes = await fetch(`${baseUrl}/api/v1/external-beta-128/onboarding?role=MODEL&userId=model-ob-135`);
    assert.equal(obRes.status, 200);
    const obJson = await obRes.json();
    assert.equal(obJson.data.guardrails.grantsExtraPermissions, false);
    assert.equal(obJson.data.guardrails.autoStartsCameraOrMic, false);

    const nextRes = await fetch(`${baseUrl}/api/v1/external-beta-128/onboarding/action`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'MODEL', userId: 'model-ob-135', action: 'NEXT' }),
    });
    assert.equal(nextRes.status, 200);
    const nextJson = await nextRes.json();
    assert.equal(nextJson.data.status, 'IN_PROGRESS');
    assert.equal(nextJson.data.currentStepIndex, 1);

    const denyCross = await fetch(`${baseUrl}/api/v1/external-beta-128/onboarding/action`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'VIEWER', userId: 'v-1', targetUserId: 'v-2', action: 'SKIP' }),
    });
    assert.equal(denyCross.status, 403);
  });

""" + TEST_ANCHOR

if "Fase 135: Smart Onboarding" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for Fase 135.")
