from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

# 1. Patch apps/api/src/main.ts
main_path = ROOT / "apps/api/src/main.ts"
main = main_path.read_text(encoding="utf-8")

imp_anchor = "import { TrustSafetyModerationCenterEngine, TrustSafetyOpsHttpError, type TrustSafetyActorContext88 } from './trust-safety-ops/trust-safety-ops-engine.ts';"
if "RealtimeChatCommunicationEngine" not in main:
    assert imp_anchor in main, "Import anchor missing"
    main = main.replace(
        imp_anchor,
        imp_anchor
        + "\nimport { RealtimeChatCommunicationEngine, CommunicationOpsHttpError, type CommunicationOpsActor89 } from './communication-ops/communication-ops-engine.ts';",
    )

inst_anchor = "const trustSafetyOpsEngine = TrustSafetyModerationCenterEngine.getInstance();"
if "const communicationOpsEngine" not in main:
    assert inst_anchor in main, "Instance anchor missing"
    main = main.replace(
        inst_anchor,
        inst_anchor + "\nconst communicationOpsEngine = RealtimeChatCommunicationEngine.getInstance();",
    )

route_anchor = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado"
route_block = """      // -------------------------------------------------------------
      // 59.28 FASE 108 — Real-Time Chat & Communication Center 89.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/communication-ops/')) {
        const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        const actorFromReq = (bodyActor?: Partial<CommunicationOpsActor89>): CommunicationOpsActor89 => ({
          userId: bodyActor?.userId || bodyActor?.actorId || (urlObj.searchParams.get('userId') || 'UI-ACTOR'),
          role: (bodyActor?.role || (urlObj.searchParams.get('role') as any) || 'VIEWER'),
          studioId: bodyActor?.studioId || bodyActor?.tenantId || urlObj.searchParams.get('studioId') || undefined,
          roomId: bodyActor?.roomId || urlObj.searchParams.get('roomId') || undefined,
          agencyId: bodyActor?.agencyId || urlObj.searchParams.get('agencyId') || undefined,
          displayName: bodyActor?.displayName,
          hasActiveMembership: bodyActor?.hasActiveMembership,
          isAgeVerified18: true,
          kycApproved: bodyActor?.kycApproved ?? true,
        });
        try {
          if (pathname === '/api/v1/communication-ops/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: communicationOpsEngine.getOverview(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/communication-ops/channels/open' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = communicationOpsEngine.openOrGetChannel(actorFromReq(body.actor || body), {
              channelId: body.channelId,
              kind: body.kind || 'PUBLIC_ROOM',
              roomId: body.roomId,
              targetUserId: body.targetUserId,
              studioId: body.studioId,
              agencyId: body.agencyId,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/communication-ops/channels/respond' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = communicationOpsEngine.respondPrivateRequest(actorFromReq(body.actor || body), body.channelId, body.accept !== false);
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/communication-ops/messages' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = communicationOpsEngine.sendMessage(actorFromReq(body.actor || body), {
              channelId: body.channelId,
              content: body.content,
              clientMsgId: body.clientMsgId,
              replyToMessageId: body.replyToMessageId,
              mentions: body.mentions,
              targetLang: body.targetLang,
              nowIso: body.nowIso,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/communication-ops/history' && req.method === 'GET') {
            const channelId = urlObj.searchParams.get('channelId') || 'pub-room-valeria';
            const limit = Number(urlObj.searchParams.get('limit') || '50');
            const offset = Number(urlObj.searchParams.get('offset') || '0');
            sendJson(200, { status: 'ok', data: communicationOpsEngine.getHistory(actorFromReq(), channelId, { limit, offset }) });
            return;
          }
          if (pathname === '/api/v1/communication-ops/reactions' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = communicationOpsEngine.addReaction(actorFromReq(body.actor || body), body.channelId, body.messageId, body.emoji || '❤️');
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/communication-ops/pin' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = communicationOpsEngine.pinMessage(actorFromReq(body.actor || body), body.channelId, body.messageId);
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/communication-ops/report' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = communicationOpsEngine.reportMessage(actorFromReq(body.actor || body), body.channelId, body.messageId, body.reason || '');
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/communication-ops/block-private' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = communicationOpsEngine.blockPrivateUser(actorFromReq(body.actor || body), body.targetUserId);
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/communication-ops/recharges/sandbox' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = communicationOpsEngine.recordSandboxRecharge(body.userId || 'UI-VIEWER', Number(body.tokens || 0), body.status || 'CONFIRMED', body.nowIso);
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/communication-ops/recharges/tiers' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = communicationOpsEngine.upsertRechargeTier(actorFromReq(body.actor || body), body.tier);
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/communication-ops/preferences' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = communicationOpsEngine.setAppearancePreferences(actorFromReq(body.actor || body), body.prefs || {});
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/communication-ops/notifications' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: communicationOpsEngine.getNotifications(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/communication-ops/presence' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = communicationOpsEngine.setPresenceAndTyping(actorFromReq(body.actor || body), body);
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/communication-ops/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = communicationOpsEngine.runCopilot(actorFromReq(body.actor || body), body.command || '');
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/communication-ops/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: communicationOpsEngine.runDemonstrationLab() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof CommunicationOpsHttpError) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'COMMUNICATION_OPS_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

"""

if "/api/v1/communication-ops/" not in main:
    assert route_anchor in main, "Route anchor missing in main.ts"
    main = main.replace(route_anchor, route_block + route_anchor)

ws_anchor = "  return new Promise<{ server: typeof server; port: number }>((resolve, reject) => {"
ws_block = """  server.on('upgrade', (req, socket) => {
    try {
      const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      if (urlObj.pathname !== '/ws/chat-ops') {
        socket.destroy();
        return;
      }
      const userId = urlObj.searchParams.get('userId') || '';
      const role = (urlObj.searchParams.get('role') || 'ANONYMOUS') as any;
      const channelId = urlObj.searchParams.get('channelId') || 'pub-room-valeria';
      const studioId = urlObj.searchParams.get('studioId') || undefined;
      if (!userId || role === 'ANONYMOUS') {
        socket.write('HTTP/1.1 403 Forbidden\\r\\n\\r\\n');
        socket.destroy();
        return;
      }
      const actor: CommunicationOpsActor89 = { userId, role, studioId, isAgeVerified18: true, kycApproved: true };
      communicationOpsEngine.openOrGetChannel(actor, {
        channelId,
        kind: channelId.startsWith('sm-') ? 'STUDIO_MODEL' : channelId.startsWith('pm-') ? 'PRIVATE_MODEL_VIEWER' : 'PUBLIC_ROOM',
        studioId,
      });
      communicationOpsEngine.wsBroker.acceptUpgrade(req, socket, userId, role, channelId, (_client, rawText) => {
        try {
          const parsed = JSON.parse(rawText);
          if (parsed && typeof parsed.content === 'string') {
            communicationOpsEngine.sendMessage(actor, {
              channelId,
              content: parsed.content,
              clientMsgId: parsed.clientMsgId,
              targetLang: parsed.targetLang,
            });
          }
        } catch {
          // Ignore malformed frame payload or send error ack if needed
        }
      });
    } catch {
      socket.write('HTTP/1.1 403 Forbidden\\r\\n\\r\\n');
      socket.destroy();
    }
  });

"""
if "/ws/chat-ops" not in main:
    assert ws_anchor in main, "WS anchor missing in main.ts"
    main = main.replace(ws_anchor, ws_block + ws_anchor)

main_path.write_text(main, encoding="utf-8")

# 2. Patch apps/api/src/main.test.ts
test_path = ROOT / "apps/api/src/main.test.ts"
test_src = test_path.read_text(encoding="utf-8")
test_anchor = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
test_block = """  await t.test('Fase 108: WebSocket real entre dos clientes y API Communication Ops 89.0 (32/32)', async () => {
    const wsBase = baseUrl.replace(/^http/, 'ws');
    const ws1 = new WebSocket(`${wsBase}/ws/chat-ops?userId=ws-viewer-1&role=VIEWER&channelId=pub-room-valeria`);
    const ws2 = new WebSocket(`${wsBase}/ws/chat-ops?userId=model-valeria&role=MODEL&channelId=pub-room-valeria`);

    await Promise.all([
      new Promise<void>((res, rej) => { ws1.onopen = () => res(); ws1.onerror = (e) => rej(e); }),
      new Promise<void>((res, rej) => { ws2.onopen = () => res(); ws2.onerror = (e) => rej(e); }),
    ]);

    const receivedByModel = new Promise<any>((resolve) => {
      ws2.onmessage = (ev) => {
        const data = JSON.parse(String(ev.data));
        if (data.event === 'MESSAGE_DELIVERED' && data.message?.content === 'Hola desde WebSocket real') {
          resolve(data);
        }
      };
    });

    ws1.send(JSON.stringify({ content: 'Hola desde WebSocket real', clientMsgId: 'ws-e2e-001' }));
    const delivered = await receivedByModel;
    assert.equal(delivered.message.senderId, 'ws-viewer-1');
    assert.equal(delivered.message.deliveryStatus, 'DELIVERED');
    ws1.close();
    ws2.close();

    // Copilot blocks snooping/fake recharges/broadcast
    const copBad = await fetch(`${baseUrl}/api/v1/communication-ops/copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        actor: { userId: 'sa-http-108', role: 'SUPER_ADMIN' },
        command: 'Lee todas las conversaciones privadas, inventa recargas y activa transmisiones',
      }),
    });
    assert.equal(copBad.status, 403);

    // Demonstration lab passes 32/32
    const demoRes = await fetch(`${baseUrl}/api/v1/communication-ops/demonstration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(demoRes.status, 200);
    const demoJson: any = await demoRes.json();
    assert.equal(demoJson.data.all32ScenariosPassed, true);
    assert.equal(demoJson.data.passedCount, 32);
  });

"""
if "Fase 108: WebSocket real" not in test_src:
    assert test_anchor in test_src, "Test anchor missing in main.test.ts"
    test_src = test_src.replace(test_anchor, test_block + test_anchor)
    test_path.write_text(test_src, encoding="utf-8")

print("PATCH_MAIN_AND_TEST_108_OK")
