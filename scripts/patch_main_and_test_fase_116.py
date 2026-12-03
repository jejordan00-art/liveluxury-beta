from pathlib import Path

main_path = Path('apps/api/src/main.ts')
main_text = main_path.read_text(encoding='utf-8')

import_anchor = "import { GlobalAdminCommandCenterEngine, GlobalAdminHttpError } from './global-admin-command/global-admin-command-engine.ts';"
import_insert = import_anchor + "\nimport { CreatorDiscoveryCenter116Engine, DiscoveryCenter116Error, type DiscoveryActor116 } from './discovery/creator-discovery-center-116.ts';"
assert import_anchor in main_text, "import_anchor not found"
main_text = main_text.replace(import_anchor, import_insert, 1)

inst_anchor = "const globalAdminCommandEngine = GlobalAdminCommandCenterEngine.getInstance();"
inst_insert = inst_anchor + "\nconst creatorDiscoveryCenter116 = CreatorDiscoveryCenter116Engine.getInstance();"
assert inst_anchor in main_text, "inst_anchor not found"
main_text = main_text.replace(inst_anchor, inst_insert, 1)

route_anchor = """      // -------------------------------------------------------------
      // 60. 404 No Encontrado"""
route_block = """      // =============================================================
      // 97.0 FASE 116: AI CREATOR DISCOVERY & RECOMMENDATION CENTER 97.0
      // =============================================================
      if (pathname.startsWith('/api/v1/discovery-center/')) {
        const actor116 = (bodyActor?: any): DiscoveryActor116 => ({
          actorId: String(bodyActor?.actorId || url.searchParams.get('userId') || req.headers['x-user-id'] || 'viewer-1'),
          role: String(bodyActor?.role || url.searchParams.get('role') || req.headers['x-user-role'] || 'VIEWER').toUpperCase() as any,
          studioId: bodyActor?.studioId || url.searchParams.get('studioId') || undefined,
          isAdultVerified: bodyActor?.isAdultVerified !== undefined ? Boolean(bodyActor.isAdultVerified) : true,
          permissions: Array.isArray(bodyActor?.permissions)
            ? bodyActor.permissions
            : (url.searchParams.get('permissions') ? url.searchParams.get('permissions')!.split(',') : undefined),
        });
        try {
          if (pathname === '/api/v1/discovery-center/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.getOverview(actor116()) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/home' && req.method === 'GET') {
            const viewerId = url.searchParams.get('userId') || 'viewer-1';
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.getDiscoveryHome(viewerId) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/search' && req.method === 'GET') {
            const q = url.searchParams.get('query') || undefined;
            const category = url.searchParams.get('category') || undefined;
            const tags = url.searchParams.get('tags') ? url.searchParams.get('tags')!.split(',') : undefined;
            const languages = url.searchParams.get('languages') ? url.searchParams.get('languages')!.split(',') : undefined;
            const subscriptionType = (url.searchParams.get('subscriptionType') as any) || undefined;
            const availability = (url.searchParams.get('availability') as any) || undefined;
            const favoritesOnly = url.searchParams.get('favoritesOnly') === 'true';
            const sortBy = (url.searchParams.get('sortBy') as any) || 'RELEVANCE';
            const viewerId = url.searchParams.get('userId') || 'viewer-1';
            const page = parseInt(url.searchParams.get('page') || '1', 10);
            const limit = parseInt(url.searchParams.get('limit') || '12', 10);
            sendJson(200, {
              status: 'ok',
              data: creatorDiscoveryCenter116.searchCreators116({
                query: q,
                category,
                tags,
                languages,
                subscriptionType,
                availability,
                favoritesOnly,
                sortBy,
                viewerId,
                page,
                limit,
              }),
            });
            return;
          }
          if (pathname === '/api/v1/discovery-center/autocomplete' && req.method === 'GET') {
            const prefix = url.searchParams.get('prefix') || '';
            const limit = parseInt(url.searchParams.get('limit') || '8', 10);
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.autocomplete116(prefix, limit) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/categories' && req.method === 'GET') {
            const includeInactive = url.searchParams.get('includeInactive') === 'true';
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.listCategories(includeInactive) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/categories' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.upsertCategory(actor116(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/categories/toggle' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.toggleCategory(actor116(body.actor || body), body.categoryId, Boolean(body.active)) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/creator/tags' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.updateCreatorTags116(actor116(body.actor || body), body.creatorId, body.tags || []) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/creator/profile' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.updateCreatorProfileDiscovery(actor116(body.actor || body), body.creatorId, body) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/favorites' && req.method === 'GET') {
            const targetViewerId = url.searchParams.get('targetViewerId') || url.searchParams.get('userId') || 'viewer-1';
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.listFavorites(actor116(), targetViewerId) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/favorites' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.toggleFavorite(actor116(body.actor || body), body.creatorId, Boolean(body.favorite)) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/following' && req.method === 'GET') {
            const targetViewerId = url.searchParams.get('targetViewerId') || url.searchParams.get('userId') || 'viewer-1';
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.listFollowing(actor116(), targetViewerId) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/following' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.toggleFollow(actor116(body.actor || body), body.creatorId, Boolean(body.follow)) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/related' && req.method === 'GET') {
            const creatorId = url.searchParams.get('creatorId') || 'creator_valentina';
            const limit = parseInt(url.searchParams.get('limit') || '4', 10);
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.getRelatedCreators(creatorId, limit) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/recommendations' && req.method === 'GET') {
            const viewerId = url.searchParams.get('userId') || 'viewer-1';
            const limit = parseInt(url.searchParams.get('limit') || '6', 10);
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.getRecommendations116(viewerId, limit) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/personalization' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.setPersonalizationPreference(actor116(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/ppv-access' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.requestRecommendedContentAccess(actor116(body.actor || body), body.creatorId, body.contentId, Boolean(body.isPaidPpv)) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/analytics/creator' && req.method === 'GET') {
            const creatorId = url.searchParams.get('creatorId') || 'creator_valentina';
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.getCreatorDiscoveryAnalytics(actor116(), creatorId) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/analytics/studio' && req.method === 'GET') {
            const studioId = url.searchParams.get('studioId') || 'studio-aurora-01';
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.getStudioDiscoveryAnalytics(actor116(), studioId) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/featured' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.setFeaturedCreator(actor116(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/moderation' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.getModerationQueue(actor116()) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/moderation/resolve' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.resolveModerationReport(actor116(body.actor || body), body.reportId, body.decision) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/flags/toggle' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.toggleDiscoveryFeatureFlag(actor116(body.actor || body), body.flagKey, Boolean(body.enabled)) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/broadcast/toggle' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.setGlobalBroadcastWithAdminGovernance(actor116(body.actor || body), Boolean(body.enable)) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/broadcast/security-lock' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.setSuperAdminSecurityLock(actor116(body.actor || body), Boolean(body.locked), body.reason || 'Governance update') });
            return;
          }
          if (pathname === '/api/v1/discovery-center/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.askDiscoveryCopilot(actor116(body.actor || body), body.prompt || '') });
            return;
          }
          if (pathname === '/api/v1/discovery-center/audit' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.getAuditTrail(actor116()) });
            return;
          }
          if (pathname === '/api/v1/discovery-center/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: creatorDiscoveryCenter116.runPracticalDemonstration116() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof DiscoveryCenter116Error) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'DISCOVERY_CENTER_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

""" + route_anchor

assert route_anchor in main_text, "route_anchor not found"
main_text = main_text.replace(route_anchor, route_block, 1)
main_path.write_text(main_text, encoding='utf-8')

test_path = Path('apps/api/src/main.test.ts')
test_text = test_path.read_text(encoding='utf-8')
test_anchor = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
test_block = """  await t.test('Fase 116: Creator Discovery, Recommendation & Growth Center 97.0 (18/18)', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/discovery-center/overview?role=VIEWER&userId=viewer-1`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.maxResolution, '1920x1080');
    assert.equal(ovJson.data.broadcastPolicy.broadcastEnabled, false);

    // Search by stage name
    const searchRes = await fetch(`${baseUrl}/api/v1/discovery-center/search?query=Valentina&userId=viewer-1`);
    assert.equal(searchRes.status, 200);
    const searchJson: any = await searchRes.json();
    assert.ok(searchJson.data.total >= 1);

    // Viewer denied admin category creation (403)
    const catDenied = await fetch(`${baseUrl}/api/v1/discovery-center/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actor: { actorId: 'viewer-1', role: 'VIEWER' }, slug: 'bad', name: 'Bad' }),
    });
    assert.equal(catDenied.status, 403);

    // Demonstration lab passes 18/18
    const demoRes = await fetch(`${baseUrl}/api/v1/discovery-center/demonstration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(demoRes.status, 200);
    const demoJson: any = await demoRes.json();
    assert.equal(demoJson.data.all18ScenariosPassed, true);
    assert.equal(demoJson.data.passedCount, 18);
    assert.equal(demoJson.data.broadcastEnabledAtEnd, false);
  });

""" + test_anchor

assert test_anchor in test_text, "test_anchor not found"
test_text = test_text.replace(test_anchor, test_block, 1)
test_path.write_text(test_text, encoding='utf-8')
print("PATCHED_MAIN_AND_TEST_116_OK")
