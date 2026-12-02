from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

main_path = ROOT / "apps/api/src/main.ts"
main = main_path.read_text(encoding="utf-8")

imp_anchor = "import { PremiumMediaVaultEngine, MediaVaultHttpError } from './media-vault-ppv/media-vault-engine.ts';"
if "MonetizedMessagingFanCenterEngine" not in main:
    assert imp_anchor in main, "Import anchor missing"
    main = main.replace(
        imp_anchor,
        imp_anchor
        + "\nimport { MonetizedMessagingFanCenterEngine, MonetizedMessagingHttpError } from './monetized-messaging/monetized-messaging-engine.ts';",
    )

inst_anchor = "const mediaVaultEngine = PremiumMediaVaultEngine.getInstance();"
if "const monetizedMessagingEngine" not in main:
    assert inst_anchor in main, "Instance anchor missing"
    main = main.replace(
        inst_anchor,
        inst_anchor + "\nconst monetizedMessagingEngine = MonetizedMessagingFanCenterEngine.getInstance();",
    )

route_anchor = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado"
route_block = """      // -------------------------------------------------------------
      // 59.33 FASE 113 — Monetized Private Messaging & Fan Center 94.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/monetized-messaging/')) {
        const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        const actorFromReq = (bodyActor?: Partial<CreatorSocialActor111>): CreatorSocialActor111 => ({
          userId: bodyActor?.userId || bodyActor?.actorId || (urlObj.searchParams.get('userId') || 'UI-VIEWER'),
          role: (bodyActor?.role || (urlObj.searchParams.get('role') as any) || 'VIEWER'),
          studioId: bodyActor?.studioId || bodyActor?.tenantId || urlObj.searchParams.get('studioId') || undefined,
          isAgeVerified18: bodyActor?.isAgeVerified18 ?? true,
          kycApproved: bodyActor?.kycApproved ?? true,
        });
        try {
          if (pathname === '/api/v1/monetized-messaging/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: monetizedMessagingEngine.getOverview(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/monetized-messaging/inbox' && req.method === 'GET') {
            const filter = (urlObj.searchParams.get('filter') || 'ALL') as any;
            sendJson(200, { status: 'ok', data: monetizedMessagingEngine.listInbox(actorFromReq(), filter) });
            return;
          }
          if (pathname === '/api/v1/monetized-messaging/messages' && req.method === 'GET') {
            const cid = urlObj.searchParams.get('conversationId') || 'conv-113-valeria-viewer';
            sendJson(200, { status: 'ok', data: monetizedMessagingEngine.getConversationMessages(actorFromReq(), cid) });
            return;
          }
          if (pathname === '/api/v1/monetized-messaging/messages' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: monetizedMessagingEngine.sendPrivateMessage(actorFromReq(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/monetized-messaging/wallet/sandbox-credit' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: monetizedMessagingEngine.creditSandboxWallet(body.buyerId || 'UI-VIEWER', Number(body.tokens || 500)) });
            return;
          }
          if (pathname === '/api/v1/monetized-messaging/ppv/purchase' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: monetizedMessagingEngine.purchasePpvMessage(actorFromReq(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/monetized-messaging/labels' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: monetizedMessagingEngine.setConversationLabels(actorFromReq(body.actor || body), body.conversationId, body.labels || [], body.favorite) });
            return;
          }
          if (pathname === '/api/v1/monetized-messaging/quick-replies' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: monetizedMessagingEngine.saveQuickReply(actorFromReq(body.actor || body), body.title || 'Respuesta', body.text || '') });
            return;
          }
          if (pathname === '/api/v1/monetized-messaging/promo-broadcast' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: monetizedMessagingEngine.sendPromoBroadcast(actorFromReq(body.actor || body), body.recipientIds || [], body.text || '') });
            return;
          }
          if (pathname === '/api/v1/monetized-messaging/flags' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: monetizedMessagingEngine.setFeatureFlag(actorFromReq(body.actor || body), body.flag, Boolean(body.enabled)) });
            return;
          }
          if (pathname === '/api/v1/monetized-messaging/assistant' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: monetizedMessagingEngine.runAiAssistant(actorFromReq(body.actor || body), body.command || '') });
            return;
          }
          if (pathname === '/api/v1/monetized-messaging/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: monetizedMessagingEngine.runDemonstrationLab() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof MonetizedMessagingHttpError) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'MONETIZED_MESSAGING_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

"""

if "/api/v1/monetized-messaging/" not in main:
    assert route_anchor in main, "Route anchor missing in main.ts"
    main = main.replace(route_anchor, route_block + route_anchor)
    main_path.write_text(main, encoding="utf-8")

test_path = ROOT / "apps/api/src/main.test.ts"
test_src = test_path.read_text(encoding="utf-8")
test_anchor = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
test_block = """  await t.test('Fase 113: Monetized Private Messaging, PPV Chat & Fan Relationship 94.0 (12/12)', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/monetized-messaging/overview?role=SUPER_ADMIN&userId=sa-113`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.phase, 113);
    assert.equal(ovJson.data.broadcastGovernance.broadcastEnabled, false);

    // Locked PPV message never leaks signedMediaUrl
    const msgsRes = await fetch(`${baseUrl}/api/v1/monetized-messaging/messages?conversationId=conv-113-valeria-viewer&userId=UI-VIEWER&role=VIEWER`);
    assert.equal(msgsRes.status, 200);
    const msgsJson: any = await msgsRes.json();
    const ppv = msgsJson.data.find((m: any) => m.messageId === 'pmsg-113-001');
    assert.equal(ppv.unlocked, false);
    assert.equal(ppv.signedMediaUrl, null);

    // Demonstration lab passes 12/12
    const demoRes = await fetch(`${baseUrl}/api/v1/monetized-messaging/demonstration`, {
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
if "Fase 113: Monetized Private Messaging" not in test_src:
    assert test_anchor in test_src, "Test anchor missing in main.test.ts"
    test_src = test_src.replace(test_anchor, test_block + test_anchor)
    test_path.write_text(test_src, encoding="utf-8")

print("PATCH_MAIN_AND_TEST_113_OK")
