from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

main_path = ROOT / "apps/api/src/main.ts"
main = main_path.read_text(encoding="utf-8")

imp_anchor = "import { CreatorSocialSubscriptionEngine, CreatorSocialHttpError, type CreatorSocialActor111 } from './creator-social/creator-social-engine.ts';"
if "PremiumMediaVaultEngine" not in main:
    assert imp_anchor in main, "Import anchor missing"
    main = main.replace(
        imp_anchor,
        imp_anchor
        + "\nimport { PremiumMediaVaultEngine, MediaVaultHttpError } from './media-vault-ppv/media-vault-engine.ts';",
    )

inst_anchor = "const creatorSocialEngine = CreatorSocialSubscriptionEngine.getInstance();"
if "const mediaVaultEngine" not in main:
    assert inst_anchor in main, "Instance anchor missing"
    main = main.replace(
        inst_anchor,
        inst_anchor + "\nconst mediaVaultEngine = PremiumMediaVaultEngine.getInstance();",
    )

route_anchor = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado"
route_block = """      // -------------------------------------------------------------
      // 59.32 FASE 112 — Premium Media Vault, PPV & Secure Delivery 93.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/media-vault/')) {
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
          if (pathname === '/api/v1/media-vault/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: mediaVaultEngine.getOverview(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/media-vault/upload' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: mediaVaultEngine.uploadMediaAsset(actorFromReq(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/media-vault/process-complete' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: mediaVaultEngine.completeVideoProcessing(actorFromReq(body.actor || body), body.assetId, body.publish !== false) });
            return;
          }
          if (pathname === '/api/v1/media-vault/albums' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: mediaVaultEngine.createAlbum(actorFromReq(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/media-vault/album' && req.method === 'GET') {
            const albumId = urlObj.searchParams.get('albumId') || 'alb-112-ppv';
            sendJson(200, { status: 'ok', data: mediaVaultEngine.getAlbumView(actorFromReq(), albumId) });
            return;
          }
          if (pathname === '/api/v1/media-vault/wallet/sandbox-credit' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: mediaVaultEngine.creditSandboxTokens(body.buyerId || 'UI-VIEWER', Number(body.tokens || 500)) });
            return;
          }
          if (pathname === '/api/v1/media-vault/ppv/purchase' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: mediaVaultEngine.purchasePpvAlbum(actorFromReq(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/media-vault/ppv/refund' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: mediaVaultEngine.refundPpvPurchase(actorFromReq(body.actor || body), body.purchaseId) });
            return;
          }
          if (pathname === '/api/v1/media-vault/purchased-library' && req.method === 'GET') {
            const buyerId = urlObj.searchParams.get('buyerId') || 'UI-VIEWER';
            sendJson(200, { status: 'ok', data: mediaVaultEngine.getPurchasedLibrary(actorFromReq(), buyerId) });
            return;
          }
          if (pathname === '/api/v1/media-vault/moderate/restrict' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: mediaVaultEngine.restrictAssetByModeration(actorFromReq(body.actor || body), body.assetId, body.reason || 'Moderación') });
            return;
          }
          if (pathname === '/api/v1/media-vault/flags' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: mediaVaultEngine.setFeatureFlag(actorFromReq(body.actor || body), body.flag, Boolean(body.enabled)) });
            return;
          }
          if (pathname === '/api/v1/media-vault/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: mediaVaultEngine.runCopilot(actorFromReq(body.actor || body), body.command || '') });
            return;
          }
          if (pathname === '/api/v1/media-vault/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: mediaVaultEngine.runDemonstrationLab() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof MediaVaultHttpError) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'MEDIA_VAULT_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

"""

if "/api/v1/media-vault/" not in main:
    assert route_anchor in main, "Route anchor missing in main.ts"
    main = main.replace(route_anchor, route_block + route_anchor)
    main_path.write_text(main, encoding="utf-8")

test_path = ROOT / "apps/api/src/main.test.ts"
test_src = test_path.read_text(encoding="utf-8")
test_anchor = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
test_block = """  await t.test('Fase 112: Premium Media Vault, PPV, Anti-IDOR y Seguridad (12/12)', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/media-vault/overview?role=SUPER_ADMIN&userId=sa-112`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.phase, 112);
    assert.equal(ovJson.data.broadcastGovernance.broadcastEnabled, false);

    // Locked PPV album never exposes signedDeliveryUrl
    const lockedRes = await fetch(`${baseUrl}/api/v1/media-vault/album?albumId=alb-112-ppv&userId=viewer-locked-112&role=VIEWER`);
    assert.equal(lockedRes.status, 200);
    const lockedJson: any = await lockedRes.json();
    assert.equal(lockedJson.data.unlocked, false);
    assert.equal(lockedJson.data.items[0].signedDeliveryUrl, null);

    // Demonstration lab passes 12/12
    const demoRes = await fetch(`${baseUrl}/api/v1/media-vault/demonstration`, {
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
if "Fase 112: Premium Media Vault" not in test_src:
    assert test_anchor in test_src, "Test anchor missing in main.test.ts"
    test_src = test_src.replace(test_anchor, test_block + test_anchor)
    test_path.write_text(test_src, encoding="utf-8")

print("PATCH_MAIN_AND_TEST_112_OK")
