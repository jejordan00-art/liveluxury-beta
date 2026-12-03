from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")

IMPORT_ANCHOR = "import { InfrastructureStreamingOptimizationEngine, InfraStreaming124Error, type InfraActor124 } from './infra-streaming/infra-streaming-engine.ts';"
IMPORT_NEW = """import { InfrastructureStreamingOptimizationEngine, InfraStreaming124Error, type InfraActor124 } from './infra-streaming/infra-streaming-engine.ts';
import {
  CreatorBroadcastExperience125Engine,
  CreatorBroadcast125Error,
  type BroadcastActor125,
  type BroadcastRole125,
} from './creator-broadcast-125/creator-broadcast-125-engine.ts';"""

if "CreatorBroadcastExperience125Engine" not in main_src:
    assert IMPORT_ANCHOR in main_src, "IMPORT_ANCHOR not found"
    main_src = main_src.replace(IMPORT_ANCHOR, IMPORT_NEW, 1)

INST_ANCHOR = "const infraStreamingEngine124 = InfrastructureStreamingOptimizationEngine.getInstance();"
INST_NEW = """const infraStreamingEngine124 = InfrastructureStreamingOptimizationEngine.getInstance();
const creatorBroadcast125Engine = CreatorBroadcastExperience125Engine.getInstance();"""

if "creatorBroadcast125Engine" not in main_src:
    assert INST_ANCHOR in main_src, "INST_ANCHOR not found"
    main_src = main_src.replace(INST_ANCHOR, INST_NEW, 1)

ROUTE_ANCHOR = """      // -------------------------------------------------------------
      // 60. 404 No Encontrado"""

ROUTE_BLOCK = """      // -------------------------------------------------------------
      // 59D. FASE 125 - CREATOR STUDIO & BROADCASTING EXPERIENCE 106.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/creator-broadcast-125')) {
        const parseActor125 = (raw?: Record<string, unknown>): BroadcastActor125 => {
          const hdrRole = (req.headers['x-role'] as string | undefined)?.toUpperCase();
          const hdrUser = req.headers['x-user-id'] as string | undefined;
          const hdrPerms = (req.headers['x-permissions'] as string | undefined)
            ?.split(',')
            .map((s) => s.trim())
            .filter(Boolean);
          const role = ((raw?.role as string) || hdrRole || 'MODEL').toUpperCase() as BroadcastRole125;
          const userId = (raw?.userId as string) || hdrUser || 'model-camila-125';
          const modelId = (raw?.modelId as string) || (role === 'MODEL' ? userId : 'model-camila-125');
          const assignedModelIds = Array.isArray(raw?.assignedModelIds)
            ? (raw?.assignedModelIds as string[])
            : role === 'STUDIO'
              ? ['model-camila-125']
              : undefined;
          const explicitPermissions = Array.isArray(raw?.explicitPermissions)
            ? (raw?.explicitPermissions as string[])
            : hdrPerms;
          return {
            userId,
            role,
            modelId,
            assignedModelIds,
            explicitPermissions,
            modelAuthorized: raw?.modelAuthorized === true,
          };
        };

        try {
          if (pathname === '/api/v1/creator-broadcast-125/overview' && req.method === 'GET') {
            const qModel = reqUrl.searchParams.get('modelId') || 'model-camila-125';
            const qRole = reqUrl.searchParams.get('role') || undefined;
            const qUser = reqUrl.searchParams.get('userId') || undefined;
            const actor = parseActor125({
              ...(qRole ? { role: qRole } : {}),
              ...(qUser ? { userId: qUser } : {}),
              modelId: qModel,
            });
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.getOverview(actor, qModel) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/devices/select' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.selectDevices(actor, modelId, body) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/devices/release' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.releaseDevices(actor, modelId) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/preview/start' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.startLocalPreview(actor, modelId) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/preview/stop' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.stopLocalPreview(actor, modelId) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/audio' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.updateAudioControls(actor, modelId, body) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/framing' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.updateVideoFraming(actor, modelId, body) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/obs/scene' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.switchObsScene(actor, modelId, body.sceneId || '') });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/obs/token-alert' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.triggerTokenAlertWidget(actor, modelId, body) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/reconnect' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.evaluateReconnect(actor, modelId, body) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/diagnostics' && req.method === 'GET') {
            const qModel = reqUrl.searchParams.get('modelId') || 'model-camila-125';
            const qRole = reqUrl.searchParams.get('role') || undefined;
            const actor = parseActor125({ ...(qRole ? { role: qRole } : {}), modelId: qModel });
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.runDeviceDiagnostics(actor, qModel) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/moderation/pause' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, {
              status: 'ok',
              data: creatorBroadcast125Engine.moderateStreamSafety(actor, modelId, Boolean(body.pause), body.reason || 'Moderation review'),
            });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/policy' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.setGlobalBroadcastPolicy(actor, body) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            const modelId = body.modelId || 'model-camila-125';
            sendJson(200, {
              status: 'ok',
              data: creatorBroadcast125Engine.runAiCopilot106(actor, modelId, body.action || 'RECOMMEND_SETUP'),
            });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/audit' && req.method === 'GET') {
            const qRole = reqUrl.searchParams.get('role') || undefined;
            const actor = parseActor125({ ...(qRole ? { role: qRole } : {}) });
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.getAuditLog(actor, 30) });
            return;
          }

          if (pathname === '/api/v1/creator-broadcast-125/lab-18' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor = parseActor125(body.actor || body);
            sendJson(200, { status: 'ok', data: creatorBroadcast125Engine.runAudiovisualLab18(actor) });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof CreatorBroadcast125Error) {
            sendJson(err.statusCode, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, {
            status: 'error',
            code: 'CREATOR_BROADCAST_125_ERROR',
            message: err instanceof Error ? err.message : 'Error',
          });
          return;
        }
      }

      // -------------------------------------------------------------
      // 60. 404 No Encontrado"""

if "/api/v1/creator-broadcast-125" not in main_src:
    assert ROUTE_ANCHOR in main_src, "ROUTE_ANCHOR not found"
    main_src = main_src.replace(ROUTE_ANCHOR, ROUTE_BLOCK, 1)

MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Fase 124: Infrastructure Optimization & Streaming Scalability Center 105.0 (8/8)', async () => {"
TEST_BLOCK = """  await t.test('Fase 125: Creator Studio, OBS & Broadcast Experience 106.0 HTTP', async () => {
    const ovRes = await fetch(`${baseUrl}/api/v1/creator-broadcast-125/overview?role=MODEL&userId=model-camila-125&modelId=model-camila-125`);
    assert.equal(ovRes.status, 200);
    const ovJson = await ovRes.json();
    assert.equal(ovJson.data.policies.broadcastEnabled, false);
    assert.equal(ovJson.data.policies.resolutionSelectionEnabled, false);
    assert.equal(ovJson.data.policies.maxResolution, '1920x1080');

    const prevRes = await fetch(`${baseUrl}/api/v1/creator-broadcast-125/preview/start`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'MODEL', userId: 'model-camila-125', modelId: 'model-camila-125' }),
    });
    assert.equal(prevRes.status, 200);
    const prevJson = await prevRes.json();
    assert.equal(prevJson.data.state, 'LOCAL_PREVIEW');
    assert.equal(prevJson.data.isLive, false);
    assert.equal(prevJson.data.generatesTokens, false);

    const fourKRes = await fetch(`${baseUrl}/api/v1/creator-broadcast-125/framing`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'MODEL', userId: 'model-camila-125', modelId: 'model-camila-125', targetResolution: '3840x2160' }),
    });
    assert.equal(fourKRes.status, 422);

    const fakeAlertRes = await fetch(`${baseUrl}/api/v1/creator-broadcast-125/obs/token-alert`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'MODEL', userId: 'model-camila-125', modelId: 'model-camila-125', confirmed: false, amountTokens: 100 }),
    });
    assert.equal(fakeAlertRes.status, 422);

    const viewerMutRes = await fetch(`${baseUrl}/api/v1/creator-broadcast-125/obs/scene`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'VIEWER', userId: 'viewer-1', modelId: 'model-camila-125', sceneId: 'scene-chat-chill' }),
    });
    assert.equal(viewerMutRes.status, 403);

    const aiForbiddenRes = await fetch(`${baseUrl}/api/v1/creator-broadcast-125/copilot`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'MODEL', userId: 'model-camila-125', modelId: 'model-camila-125', action: 'ENABLE_CAMERA' }),
    });
    assert.equal(aiForbiddenRes.status, 403);

    const relRes = await fetch(`${baseUrl}/api/v1/creator-broadcast-125/devices/release`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'MODEL', userId: 'model-camila-125', modelId: 'model-camila-125' }),
    });
    assert.equal(relRes.status, 200);

    const labRes = await fetch(`${baseUrl}/api/v1/creator-broadcast-125/lab-18`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'MODEL', userId: 'model-camila-125', modelId: 'model-camila-125' }),
    });
    assert.equal(labRes.status, 200);
    const labJson = await labRes.json();
    assert.equal(labJson.data.passed, 18);
    assert.equal(labJson.data.failed, 0);
  });

""" + TEST_ANCHOR

if "Fase 125: Creator Studio, OBS & Broadcast Experience 106.0 HTTP" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)

TEST_PATH.write_text(test_src, encoding="utf-8")
print("Patched main.ts and main.test.ts successfully.")
