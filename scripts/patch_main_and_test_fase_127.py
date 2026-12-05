from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")

IMP_ANCHOR = "import { InfrastructureStreamingOptimizationEngine, InfraStreaming124Error, type InfraActor124 } from './infra-streaming/infra-streaming-engine.ts';"
IMP_NEW = IMP_ANCHOR + "\nimport { FanEngagementMonetization127Engine, FanEngagement127Error } from './fan-engagement-127/fan-engagement-127-engine.ts';"
if "FanEngagementMonetization127Engine" not in main_src:
    assert IMP_ANCHOR in main_src, "IMP_ANCHOR not found"
    main_src = main_src.replace(IMP_ANCHOR, IMP_NEW, 1)

INST_ANCHOR = "const creatorBroadcast125Engine = CreatorBroadcastExperience125Engine.getInstance();"
INST_NEW = INST_ANCHOR + "\nconst fanEngagement127Engine = FanEngagementMonetization127Engine.getInstance();"
if "fanEngagement127Engine" not in main_src:
    assert INST_ANCHOR in main_src, "INST_ANCHOR not found"
    main_src = main_src.replace(INST_ANCHOR, INST_NEW, 1)

ROUTE_ANCHOR = """      // -------------------------------------------------------------
      // 60. 404 No Encontrado"""

ROUTE_BLOCK = """      // -------------------------------------------------------------
      // 59E. FASE 127 - SMART FAN ENGAGEMENT & MONETIZATION 108.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/fan-engagement-127')) {
        const parseActor127 = (raw?: Record<string, unknown>): BroadcastActor125 => {
          const role = ((raw?.role as string) || (req.headers['x-role'] as string) || 'VIEWER').toUpperCase() as BroadcastRole125;
          const userId = (raw?.userId as string) || (req.headers['x-user-id'] as string) || (role === 'MODEL' ? 'model-camila-125' : `user-${role.toLowerCase()}-127`);
          const modelId = (raw?.modelId as string) || 'model-camila-125';
          const assignedModelIds = Array.isArray(raw?.assignedModelIds)
            ? (raw?.assignedModelIds as string[])
            : role === 'STUDIO'
              ? ['model-camila-125']
              : undefined;
          return { userId, role, modelId, assignedModelIds };
        };

        try {
          if (pathname === '/api/v1/fan-engagement-127/overview' && req.method === 'GET') {
            const qModel = url.searchParams.get('modelId') || 'model-camila-125';
            const qRole = url.searchParams.get('role') || 'VIEWER';
            const qUser = url.searchParams.get('userId') || undefined;
            sendJson(200, { status: 'ok', data: fanEngagement127Engine.getOverview(parseActor127({ role: qRole, userId: qUser, modelId: qModel }), qModel) });
            return;
          }
          if (pathname === '/api/v1/fan-engagement-127/goals/create' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(201, { status: 'ok', data: fanEngagement127Engine.createTokenGoal(parseActor127(body.actor || body), body.modelId || 'model-camila-125', body) });
            return;
          }
          if (pathname === '/api/v1/fan-engagement-127/goals/state' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: fanEngagement127Engine.updateTokenGoalState(parseActor127(body.actor || body), body.modelId || 'model-camila-125', body.goalId || '', body) });
            return;
          }
          if (pathname === '/api/v1/fan-engagement-127/tips/sandbox' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: fanEngagement127Engine.recordConfirmedSandboxTip(parseActor127(body.actor || body), body.modelId || 'model-camila-125', body) });
            return;
          }
          if (pathname === '/api/v1/fan-engagement-127/benefits' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(201, { status: 'ok', data: fanEngagement127Engine.configureBenefit(parseActor127(body.actor || body), body.modelId || 'model-camila-125', body) });
            return;
          }
          if (pathname === '/api/v1/fan-engagement-127/viewer/follow-favorite' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: fanEngagement127Engine.viewerToggleFollowFavorite(parseActor127(body.actor || body), body.modelId || 'model-camila-125', body) });
            return;
          }
          if (pathname === '/api/v1/fan-engagement-127/viewer/ppv' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: fanEngagement127Engine.accessPpvItem(parseActor127(body.actor || body), body.itemId || '', body.grantPurchaseSandbox) });
            return;
          }
          if (pathname === '/api/v1/fan-engagement-127/viewer/activity' && req.method === 'GET') {
            const qUser = url.searchParams.get('userId') || 'viewer-127';
            sendJson(200, { status: 'ok', data: fanEngagement127Engine.getViewerActivityCenter(parseActor127({ role: 'VIEWER', userId: qUser })) });
            return;
          }
          if (pathname === '/api/v1/fan-engagement-127/viewer/notifications' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: fanEngagement127Engine.updateNotificationPreferences(parseActor127(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/fan-engagement-127/analytics' && req.method === 'GET') {
            const qModel = url.searchParams.get('modelId') || 'model-camila-125';
            const qRole = url.searchParams.get('role') || 'MODEL';
            const qUser = url.searchParams.get('userId') || undefined;
            sendJson(200, { status: 'ok', data: fanEngagement127Engine.getCreatorAnalytics(parseActor127({ role: qRole, userId: qUser, modelId: qModel }), qModel) });
            return;
          }
          if (pathname === '/api/v1/fan-engagement-127/campaigns/create' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(201, { status: 'ok', data: fanEngagement127Engine.createCampaign(parseActor127(body.actor || body), body.modelId || 'model-camila-125', body) });
            return;
          }
          if (pathname === '/api/v1/fan-engagement-127/campaigns/admin' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: fanEngagement127Engine.adminManageCampaign(parseActor127(body.actor || body), body.campaignId || '', body) });
            return;
          }
          if (pathname === '/api/v1/fan-engagement-127/moderation' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: fanEngagement127Engine.reportAndModerate(parseActor127(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/fan-engagement-127/feature-flags' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: fanEngagement127Engine.setFeatureFlags(parseActor127(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/fan-engagement-127/audit' && req.method === 'GET') {
            const qRole = url.searchParams.get('role') || 'ADMIN';
            sendJson(200, { status: 'ok', data: fanEngagement127Engine.getAuditAndAntiFraud(parseActor127({ role: qRole })) });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof FanEngagement127Error) {
            sendJson(err.statusCode, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'FAN_ENGAGEMENT_127_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

""" + ROUTE_ANCHOR

if "/api/v1/fan-engagement-127" not in main_src:
    assert ROUTE_ANCHOR in main_src, "ROUTE_ANCHOR not found"
    main_src = main_src.replace(ROUTE_ANCHOR, ROUTE_BLOCK, 1)

MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 126: Creator Studio Premium 107.0 (Panels, Scenes, Theme, Widgets & Free Hosting HTTP)', async () => {"
TEST_BLOCK = """  await t.test('Fase 127: Smart Fan Engagement & Monetization 108.0 HTTP', async () => {
    const ovRes = await fetch(`${baseUrl}/api/v1/fan-engagement-127/overview?role=MODEL&modelId=model-camila-125`);
    assert.equal(ovRes.status, 200);
    const ovJson = await ovRes.json();
    assert.equal(ovJson.data.financialRules.realMoneyEnabled, false);

    const gRes = await fetch(`${baseUrl}/api/v1/fan-engagement-127/goals/create`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'MODEL', userId: 'model-camila-125', modelId: 'model-camila-125', title: 'Meta HTTP 108.0', targetTokens: 300 }),
    });
    assert.equal(gRes.status, 201);
    const gJson = await gRes.json();

    const fakeTipRes = await fetch(`${baseUrl}/api/v1/fan-engagement-127/tips/sandbox`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'VIEWER', userId: 'viewer-http-127', modelId: 'model-camila-125', txId: 'fake', confirmed: false, amountTokens: 50 }),
    });
    assert.equal(fakeTipRes.status, 422);

    const okTipRes = await fetch(`${baseUrl}/api/v1/fan-engagement-127/tips/sandbox`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'VIEWER', userId: 'viewer-http-127', modelId: 'model-camila-125', txId: 'tx-http-127-1', confirmed: true, amountTokens: 150, goalId: gJson.data.goalId }),
    });
    assert.equal(okTipRes.status, 200);
    const okTipJson = await okTipRes.json();
    assert.equal(okTipJson.data.goal.currentTokens, 150);

    const ppvDeny = await fetch(`${baseUrl}/api/v1/fan-engagement-127/viewer/ppv`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'VIEWER', userId: 'viewer-http-127', itemId: 'ppv-http-127' }),
    });
    assert.equal(ppvDeny.status, 403);

    const flagDeny = await fetch(`${baseUrl}/api/v1/fan-engagement-127/feature-flags`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'MODEL', campaignsEnabled: false }),
    });
    assert.equal(flagDeny.status, 403);
  });

""" + TEST_ANCHOR

if "Fase 127: Smart Fan Engagement & Monetization 108.0 HTTP" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for Fase 127.")
