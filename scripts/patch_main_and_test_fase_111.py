from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

main_path = ROOT / "apps/api/src/main.ts"
main = main_path.read_text(encoding="utf-8")

imp_anchor = "import { CreatorStreamingWorkspaceEngine, CreatorWorkspaceHttpError, type WorkspaceActor110 } from './creator-streaming-workspace/creator-streaming-workspace-engine.ts';"
if "CreatorSocialSubscriptionEngine" not in main:
    assert imp_anchor in main, "Import anchor missing"
    main = main.replace(
        imp_anchor,
        imp_anchor
        + "\nimport { CreatorSocialSubscriptionEngine, CreatorSocialHttpError, type CreatorSocialActor111 } from './creator-social/creator-social-engine.ts';",
    )

inst_anchor = "const creatorWorkspaceEngine = CreatorStreamingWorkspaceEngine.getInstance();"
if "const creatorSocialEngine" not in main:
    assert inst_anchor in main, "Instance anchor missing"
    main = main.replace(
        inst_anchor,
        inst_anchor + "\nconst creatorSocialEngine = CreatorSocialSubscriptionEngine.getInstance();",
    )

route_anchor = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado"
route_block = """      // -------------------------------------------------------------
      // 59.31 FASE 111 — Creator Subscription, Social Feed & Exclusive Content 92.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/creator-social/')) {
        const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        const actorFromReq = (bodyActor?: Partial<CreatorSocialActor111>): CreatorSocialActor111 => ({
          userId: bodyActor?.userId || bodyActor?.actorId || (urlObj.searchParams.get('userId') || 'UI-ACTOR'),
          role: (bodyActor?.role || (urlObj.searchParams.get('role') as any) || 'VIEWER'),
          studioId: bodyActor?.studioId || bodyActor?.tenantId || urlObj.searchParams.get('studioId') || undefined,
          delegatedModels: bodyActor?.delegatedModels,
          isAgeVerified18: bodyActor?.isAgeVerified18 ?? true,
          kycApproved: bodyActor?.kycApproved ?? true,
        });
        try {
          if (pathname === '/api/v1/creator-social/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: creatorSocialEngine.getOverview(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/creator-social/profile' && req.method === 'GET') {
            const creatorId = urlObj.searchParams.get('creatorId') || 'model-valeria';
            sendJson(200, { status: 'ok', data: creatorSocialEngine.getCreatorProfile(creatorId) });
            return;
          }
          if (pathname === '/api/v1/creator-social/feed' && req.method === 'GET') {
            const creatorId = urlObj.searchParams.get('creatorId') || 'model-valeria';
            const limit = Number(urlObj.searchParams.get('limit') || '20');
            const offset = Number(urlObj.searchParams.get('offset') || '0');
            sendJson(200, { status: 'ok', data: creatorSocialEngine.getCreatorFeed(actorFromReq(), creatorId, { limit, offset }) });
            return;
          }
          if (pathname === '/api/v1/creator-social/follow' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorSocialEngine.followCreator(actorFromReq(body.actor || body), body.creatorId || 'model-valeria', body.follow !== false) });
            return;
          }
          if (pathname === '/api/v1/creator-social/plans' && req.method === 'GET') {
            const creatorId = urlObj.searchParams.get('creatorId') || 'model-valeria';
            sendJson(200, { status: 'ok', data: creatorSocialEngine.listPlans(creatorId) });
            return;
          }
          if (pathname === '/api/v1/creator-social/plans' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorSocialEngine.upsertPlan(actorFromReq(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/creator-social/wallet/sandbox-credit' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorSocialEngine.creditSandboxWallet(body.viewerId || 'UI-VIEWER', Number(body.tokens || 500)) });
            return;
          }
          if (pathname === '/api/v1/creator-social/subscribe' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorSocialEngine.subscribeSandbox(actorFromReq(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/creator-social/subscribe/cancel' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorSocialEngine.cancelSubscription(actorFromReq(body.actor || body), body.creatorId || 'model-valeria') });
            return;
          }
          if (pathname === '/api/v1/creator-social/ppv/unlock' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorSocialEngine.unlockPpvPost(actorFromReq(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/creator-social/posts' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorSocialEngine.createPost(actorFromReq(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/creator-social/comments' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorSocialEngine.addComment(actorFromReq(body.actor || body), body.postId, body.text || '') });
            return;
          }
          if (pathname === '/api/v1/creator-social/earnings' && req.method === 'GET') {
            const creatorId = urlObj.searchParams.get('creatorId') || 'model-valeria';
            sendJson(200, { status: 'ok', data: creatorSocialEngine.getCreatorEarnings(actorFromReq(), creatorId) });
            return;
          }
          if (pathname === '/api/v1/creator-social/flags' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorSocialEngine.setFeatureFlag(actorFromReq(body.actor || body), body.flag, Boolean(body.enabled)) });
            return;
          }
          if (pathname === '/api/v1/creator-social/assistant' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorSocialEngine.runAiAssistant(actorFromReq(body.actor || body), body.command || '') });
            return;
          }
          if (pathname === '/api/v1/creator-social/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: creatorSocialEngine.runDemonstrationLab() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof CreatorSocialHttpError) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'CREATOR_SOCIAL_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

"""

if "/api/v1/creator-social/" not in main:
    assert route_anchor in main, "Route anchor missing in main.ts"
    main = main.replace(route_anchor, route_block + route_anchor)
    main_path.write_text(main, encoding="utf-8")

test_path = ROOT / "apps/api/src/main.test.ts"
test_src = test_path.read_text(encoding="utf-8")
test_anchor = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
test_block = """  await t.test('Fase 111: Creator Social, Suscripciones, PPV y Seguridad Backend (12/12)', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/creator-social/overview?role=SUPER_ADMIN&userId=sa-111`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.phase, 111);
    assert.equal(ovJson.data.broadcastGovernance.broadcastEnabled, false);

    // Non-subscriber does NOT receive signedMediaUrl for SUBSCRIBERS post
    const feedRes = await fetch(`${baseUrl}/api/v1/creator-social/feed?creatorId=model-valeria&userId=anon-sub-test&role=VIEWER`);
    assert.equal(feedRes.status, 200);
    const feedJson: any = await feedRes.json();
    const subPost = feedJson.data.items.find((i: any) => i.postId === 'post-111-sub');
    assert.equal(subPost.unlocked, false);
    assert.equal(subPost.mediaPreviews[0].signedMediaUrl, null);

    // Demonstration lab passes 12/12
    const demoRes = await fetch(`${baseUrl}/api/v1/creator-social/demonstration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(demoRes.status, 200);
    const demoJson: any = await demoRes.json();
    assert.equal(demoJson.data.all12ScenariosPassed, true);
    assert.equal(demoJson.data.passedCount, 12);
  });

"""
if "Fase 111: Creator Social" not in test_src:
    assert test_anchor in test_src, "Test anchor missing in main.test.ts"
    test_src = test_src.replace(test_anchor, test_block + test_anchor)
    test_path.write_text(test_src, encoding="utf-8")

print("PATCH_MAIN_AND_TEST_111_OK")
