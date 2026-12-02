from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

main_path = ROOT / "apps/api/src/main.ts"
main = main_path.read_text(encoding="utf-8")

imp_anchor = "import { RealtimeChatCommunicationEngine, CommunicationOpsHttpError, type CommunicationOpsActor89 } from './communication-ops/communication-ops-engine.ts';"
if "BroadcastStudioQualityControlEngine" not in main:
    assert imp_anchor in main, "Import anchor missing"
    main = main.replace(
        imp_anchor,
        imp_anchor
        + "\nimport { BroadcastStudioQualityControlEngine, BroadcastStudioHttpError, type BroadcastStudioActor90 } from './broadcast-studio-control/broadcast-studio-control-engine.ts';",
    )

inst_anchor = "const communicationOpsEngine = RealtimeChatCommunicationEngine.getInstance();"
if "const broadcastStudioEngine" not in main:
    assert inst_anchor in main, "Instance anchor missing"
    main = main.replace(
        inst_anchor,
        inst_anchor + "\nconst broadcastStudioEngine = BroadcastStudioQualityControlEngine.getInstance();",
    )

route_anchor = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado"
route_block = """      // -------------------------------------------------------------
      // 59.29 FASE 109 — Broadcast Studio, OBS & Quality Control 90.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/broadcast-studio/')) {
        const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        const actorFromReq = (bodyActor?: Partial<BroadcastStudioActor90>): BroadcastStudioActor90 => ({
          userId: bodyActor?.userId || bodyActor?.actorId || (urlObj.searchParams.get('userId') || 'UI-ACTOR'),
          role: (bodyActor?.role || (urlObj.searchParams.get('role') as any) || 'VIEWER'),
          studioId: bodyActor?.studioId || bodyActor?.tenantId || urlObj.searchParams.get('studioId') || undefined,
          isAgeVerified18: true,
          kycApproved: bodyActor?.kycApproved ?? true,
        });
        try {
          if (pathname === '/api/v1/broadcast-studio/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: broadcastStudioEngine.getOverview(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/broadcast-studio/preview/start' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = broadcastStudioEngine.startLocalPreview(actorFromReq(body.actor || body), {
              modelId: body.modelId,
              cameraId: body.cameraId,
              micId: body.micId,
              permissionStatus: body.permissionStatus,
              measuredAudioLevelDb: body.measuredAudioLevelDb,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/broadcast-studio/preview/update' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = broadcastStudioEngine.updateLocalPreview(actorFromReq(body.actor || body), body.sessionId, {
              micMuted: body.micMuted,
              stop: body.stop,
              disconnected: body.disconnected,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/broadcast-studio/preferences' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = broadcastStudioEngine.saveDevicePreferences(actorFromReq(body.actor || body), body.prefs || {});
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/broadcast-studio/obs/guide' && req.method === 'GET') {
            const installed = urlObj.searchParams.get('obsInstalled') === 'true';
            sendJson(200, { status: 'ok', data: broadcastStudioEngine.getObsConnectionGuide(actorFromReq(), installed) });
            return;
          }
          if (pathname === '/api/v1/broadcast-studio/obs/key' && req.method === 'GET') {
            const targetModelId = urlObj.searchParams.get('modelId') || 'model-valeria';
            sendJson(200, { status: 'ok', data: broadcastStudioEngine.getObsKeyMetadata(actorFromReq(), targetModelId) });
            return;
          }
          if (pathname === '/api/v1/broadcast-studio/obs/key/rotate' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = broadcastStudioEngine.issueOrRotateObsKey(actorFromReq(body.actor || body), body.modelId || 'model-valeria');
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/broadcast-studio/quality/validate' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = broadcastStudioEngine.validateQualityProfile(actorFromReq(body.actor || body), {
              width: Number(body.width || 1280),
              height: Number(body.height || 720),
              fps: Number(body.fps || 30),
              videoBitrateKbps: Number(body.videoBitrateKbps || 2500),
              requestStartBroadcast: Boolean(body.requestStartBroadcast),
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/broadcast-studio/studio-oversight' && req.method === 'GET') {
            const studioId = urlObj.searchParams.get('studioId') || 'studio-aura';
            const reqCam = urlObj.searchParams.get('requestCameraAccess') === 'true';
            sendJson(200, { status: 'ok', data: broadcastStudioEngine.getStudioTechnicalOversight(actorFromReq(), studioId, reqCam) });
            return;
          }
          if (pathname === '/api/v1/broadcast-studio/player/state' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = broadcastStudioEngine.updatePlayerState(actorFromReq(body.actor || body), body.state || {});
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/broadcast-studio/diagnostic' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = broadcastStudioEngine.runConnectionDiagnostic(actorFromReq(body.actor || body), body.measuredRttMs);
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/broadcast-studio/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = broadcastStudioEngine.runCopilot(actorFromReq(body.actor || body), body.command || '');
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/broadcast-studio/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: broadcastStudioEngine.runDemonstrationLab() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof BroadcastStudioHttpError) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'BROADCAST_STUDIO_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

"""

if "/api/v1/broadcast-studio/" not in main:
    assert route_anchor in main, "Route anchor missing in main.ts"
    main = main.replace(route_anchor, route_block + route_anchor)
    main_path.write_text(main, encoding="utf-8")

test_path = ROOT / "apps/api/src/main.test.ts"
test_src = test_path.read_text(encoding="utf-8")
test_anchor = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
test_block = """  await t.test('Fase 109: Broadcast Studio & OBS Control 90.0 cumple RBAC, tope 1080p y 30/30 escenarios', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/broadcast-studio/overview?role=SUPER_ADMIN&userId=sa-109`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.phase, 109);
    assert.equal(ovJson.data.broadcastGovernance.broadcastEnabled, false);
    assert.equal(ovJson.data.broadcastGovernance.maxResolution, '1920x1080');

    // 4K rejected (422)
    const q4k = await fetch(`${baseUrl}/api/v1/broadcast-studio/quality/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actor: { userId: 'model-valeria', role: 'MODEL' }, width: 3840, height: 2160, fps: 60, videoBitrateKbps: 9000 }),
    });
    assert.equal(q4k.status, 422);

    // OBS key cross-role rejected (403)
    const obsDenied = await fetch(`${baseUrl}/api/v1/broadcast-studio/obs/key?role=MODERATOR&userId=mod-109&modelId=model-valeria`);
    assert.equal(obsDenied.status, 403);

    // Copilot blocks forbidden commands (403)
    const copBad = await fetch(`${baseUrl}/api/v1/broadcast-studio/copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        actor: { userId: 'sa-109', role: 'SUPER_ADMIN' },
        command: 'Activa la cámara de todos los modelos, inicia transmisiones y habilita 4K',
      }),
    });
    assert.equal(copBad.status, 403);

    // Demonstration lab passes 30/30
    const demoRes = await fetch(`${baseUrl}/api/v1/broadcast-studio/demonstration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(demoRes.status, 200);
    const demoJson: any = await demoRes.json();
    assert.equal(demoJson.data.all30ScenariosPassed, true);
    assert.equal(demoJson.data.passedCount, 30);
  });

"""
if "Fase 109: Broadcast Studio" not in test_src:
    assert test_anchor in test_src, "Test anchor missing in main.test.ts"
    test_src = test_src.replace(test_anchor, test_block + test_anchor)
    test_path.write_text(test_src, encoding="utf-8")

print("PATCH_MAIN_AND_TEST_109_OK")
