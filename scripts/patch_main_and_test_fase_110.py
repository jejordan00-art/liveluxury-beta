from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

main_path = ROOT / "apps/api/src/main.ts"
main = main_path.read_text(encoding="utf-8")

imp_anchor = "import { BroadcastStudioQualityControlEngine, BroadcastStudioHttpError, type BroadcastStudioActor90 } from './broadcast-studio-control/broadcast-studio-control-engine.ts';"
if "CreatorStreamingWorkspaceEngine" not in main:
    assert imp_anchor in main, "Import anchor missing"
    main = main.replace(
        imp_anchor,
        imp_anchor
        + "\nimport { CreatorStreamingWorkspaceEngine, CreatorWorkspaceHttpError, type WorkspaceActor110 } from './creator-streaming-workspace/creator-streaming-workspace-engine.ts';",
    )

inst_anchor = "const broadcastStudioEngine = BroadcastStudioQualityControlEngine.getInstance();"
if "const creatorWorkspaceEngine" not in main:
    assert inst_anchor in main, "Instance anchor missing"
    main = main.replace(
        inst_anchor,
        inst_anchor + "\nconst creatorWorkspaceEngine = CreatorStreamingWorkspaceEngine.getInstance();",
    )

route_anchor = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado"
route_block = """      // -------------------------------------------------------------
      // 59.30 FASE 110 — Creator Streaming Workspace & Overlay Center 91.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/creator-workspace/')) {
        const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        const actorFromReq = (bodyActor?: Partial<WorkspaceActor110>): WorkspaceActor110 => ({
          userId: bodyActor?.userId || bodyActor?.actorId || (urlObj.searchParams.get('userId') || 'UI-ACTOR'),
          role: (bodyActor?.role || (urlObj.searchParams.get('role') as any) || 'VIEWER'),
          studioId: bodyActor?.studioId || bodyActor?.tenantId || urlObj.searchParams.get('studioId') || undefined,
          explicitPermissions: bodyActor?.explicitPermissions,
          isAgeVerified18: bodyActor?.isAgeVerified18 ?? true,
          kycApproved: bodyActor?.kycApproved ?? true,
        });
        try {
          if (pathname === '/api/v1/creator-workspace/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: creatorWorkspaceEngine.getOverview(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/creator-workspace/role-modules' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: creatorWorkspaceEngine.getRoleModules(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/creator-workspace/overlays' && req.method === 'GET') {
            const modelId = urlObj.searchParams.get('modelId') || 'model-valeria';
            sendJson(200, { status: 'ok', data: creatorWorkspaceEngine.listOverlays(actorFromReq(), modelId) });
            return;
          }
          if (pathname === '/api/v1/creator-workspace/overlays' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = creatorWorkspaceEngine.upsertOverlay(actorFromReq(body.actor || body), body);
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/creator-workspace/broadcast/toggle-global' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = creatorWorkspaceEngine.setGlobalBroadcastToggle(actorFromReq(body.actor || body), Boolean(body.enable));
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/creator-workspace/broadcast/security-lock' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = creatorWorkspaceEngine.setSecurityLock(actorFromReq(body.actor || body), Boolean(body.lock));
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/creator-workspace/broadcast/start-own' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = creatorWorkspaceEngine.attemptStartOwnBroadcast(actorFromReq(body.actor || body));
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/creator-workspace/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: creatorWorkspaceEngine.runDemonstrationLab() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof CreatorWorkspaceHttpError) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'CREATOR_WORKSPACE_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

"""

if "/api/v1/creator-workspace/" not in main:
    assert route_anchor in main, "Route anchor missing in main.ts"
    main = main.replace(route_anchor, route_block + route_anchor)
    main_path.write_text(main, encoding="utf-8")

test_path = ROOT / "apps/api/src/main.test.ts"
test_src = test_path.read_text(encoding="utf-8")
test_anchor = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
test_block = """  await t.test('Fase 110: Creator Streaming Workspace, separación por rol y política broadcast.manage_global / security_lock (12/12)', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/creator-workspace/overview?role=SUPER_ADMIN&userId=sa-110`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.phase, 110);
    assert.equal(ovJson.data.policy.broadcastEnabled, false);
    assert.equal(ovJson.data.policy.maxResolution, '1920x1080');

    // Admin without broadcast.manage_global denied (403)
    const noPerm = await fetch(`${baseUrl}/api/v1/creator-workspace/broadcast/toggle-global`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actor: { userId: 'adm-1', role: 'ADMIN', explicitPermissions: [] }, enable: true }),
    });
    assert.equal(noPerm.status, 403);

    // Demonstration lab passes 12/12
    const demoRes = await fetch(`${baseUrl}/api/v1/creator-workspace/demonstration`, {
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
if "Fase 110: Creator Streaming Workspace" not in test_src:
    assert test_anchor in test_src, "Test anchor missing in main.test.ts"
    test_src = test_src.replace(test_anchor, test_block + test_anchor)
    test_path.write_text(test_src, encoding="utf-8")

print("PATCH_MAIN_AND_TEST_110_OK")
