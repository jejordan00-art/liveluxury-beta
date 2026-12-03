from pathlib import Path

main_path = Path('apps/api/src/main.ts')
main_text = main_path.read_text(encoding='utf-8')

import_anchor = "import { CreatorDiscoveryCenter116Engine, DiscoveryCenter116Error, type DiscoveryActor116 } from './discovery/creator-discovery-center-116.ts';"
import_insert = import_anchor + "\nimport { EnterpriseSupportHelpdeskEngine, SupportHelpdesk117Error, type SupportActor117 } from './support-helpdesk/enterprise-support-engine.ts';"
assert import_anchor in main_text, "import_anchor not found"
main_text = main_text.replace(import_anchor, import_insert, 1)

inst_anchor = "const creatorDiscoveryCenter116 = CreatorDiscoveryCenter116Engine.getInstance();"
inst_insert = inst_anchor + "\nconst enterpriseSupportEngine117 = EnterpriseSupportHelpdeskEngine.getInstance();"
assert inst_anchor in main_text, "inst_anchor not found"
main_text = main_text.replace(inst_anchor, inst_insert, 1)

route_anchor = """      // -------------------------------------------------------------
      // 60. 404 No Encontrado"""
route_block = """      // =============================================================
      // 98.0 FASE 117: AI ENTERPRISE SUPPORT & HELPDESK CENTER 98.0
      // =============================================================
      if (pathname.startsWith('/api/v1/support-center/')) {
        const actor117 = (bodyActor?: any): SupportActor117 => ({
          actorId: String(bodyActor?.actorId || url.searchParams.get('userId') || req.headers['x-user-id'] || 'viewer-1'),
          role: String(bodyActor?.role || url.searchParams.get('role') || req.headers['x-user-role'] || 'VIEWER').toUpperCase() as any,
          studioId: bodyActor?.studioId || url.searchParams.get('studioId') || undefined,
          permissions: Array.isArray(bodyActor?.permissions)
            ? bodyActor.permissions
            : (url.searchParams.get('permissions') ? url.searchParams.get('permissions')!.split(',') : undefined),
        });
        try {
          if (pathname === '/api/v1/support-center/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.getOverview(actor117()) });
            return;
          }
          if (pathname === '/api/v1/support-center/tickets' && req.method === 'GET') {
            const status = (url.searchParams.get('status') as any) || undefined;
            const category = (url.searchParams.get('category') as any) || undefined;
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.listTickets(actor117(), { status, category }) });
            return;
          }
          if (pathname === '/api/v1/support-center/tickets' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(201, { status: 'ok', data: enterpriseSupportEngine117.createTicket(actor117(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/support-center/tickets/get' && req.method === 'GET') {
            const ticketId = url.searchParams.get('ticketId') || '';
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.getTicket(actor117(), ticketId) });
            return;
          }
          if (pathname === '/api/v1/support-center/tickets/reply' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.replyTicket(actor117(body.actor || body), body.ticketId, body.body) });
            return;
          }
          if (pathname === '/api/v1/support-center/tickets/status' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.updateTicketStatus(actor117(body.actor || body), body.ticketId, body.status, body.reason) });
            return;
          }
          if (pathname === '/api/v1/support-center/tickets/assign' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.assignTicket(actor117(body.actor || body), body.ticketId, body) });
            return;
          }
          if (pathname === '/api/v1/support-center/tickets/escalate' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.escalateTicket(actor117(body.actor || body), body.ticketId, body.targetAgentId || 'agent-tech-1', body.reason || 'Escalation') });
            return;
          }
          if (pathname === '/api/v1/support-center/tickets/attachments' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(201, { status: 'ok', data: enterpriseSupportEngine117.uploadAttachment(actor117(body.actor || body), body.ticketId, body) });
            return;
          }
          if (pathname === '/api/v1/support-center/kb' && req.method === 'GET') {
            const q = url.searchParams.get('query') || '';
            const category = (url.searchParams.get('category') as any) || undefined;
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.searchKnowledgeBase(q, category) });
            return;
          }
          if (pathname === '/api/v1/support-center/kb' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.upsertKnowledgeArticle(actor117(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/support-center/live-chat' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.getLiveChatStatus() });
            return;
          }
          if (pathname === '/api/v1/support-center/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.askSupportCopilot(actor117(body.actor || body), body.prompt || '') });
            return;
          }
          if (pathname === '/api/v1/support-center/flags/toggle' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.toggleFeatureFlag(actor117(body.actor || body), body.flagKey, Boolean(body.enabled)) });
            return;
          }
          if (pathname === '/api/v1/support-center/broadcast/toggle' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.setGlobalBroadcastWithGovernance(actor117(body.actor || body), Boolean(body.enable)) });
            return;
          }
          if (pathname === '/api/v1/support-center/broadcast/security-lock' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.setSuperAdminSecurityLock(actor117(body.actor || body), Boolean(body.locked)) });
            return;
          }
          if (pathname === '/api/v1/support-center/notifications' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.getNotifications(actor117()) });
            return;
          }
          if (pathname === '/api/v1/support-center/analytics' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.getAnalytics(actor117()) });
            return;
          }
          if (pathname === '/api/v1/support-center/audit' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.getAuditTrail(actor117()) });
            return;
          }
          if (pathname === '/api/v1/support-center/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: enterpriseSupportEngine117.runPracticalDemonstration117() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof SupportHelpdesk117Error) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'SUPPORT_CENTER_ERROR', message: err instanceof Error ? err.message : 'Error' });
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
test_block = """  await t.test('Fase 117: Enterprise Support, Helpdesk & Incident Resolution 98.0 (20/20)', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/support-center/overview?role=VIEWER&userId=viewer-1`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.maxResolution, '1920x1080');
    assert.equal(ovJson.data.broadcastPolicy.broadcastEnabled, false);

    // Create ticket as viewer
    const tktRes = await fetch(`${baseUrl}/api/v1/support-center/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        actor: { actorId: 'viewer-1', role: 'VIEWER' },
        category: 'SUSCRIPCIONES',
        subject: 'Consulta HTTP de suscripción',
        description: 'Prueba de creación persistente desde HTTP.',
      }),
    });
    assert.equal(tktRes.status, 201);
    const tktJson: any = await tktRes.json();
    assert.ok(tktJson.data.ticketId.startsWith('TKT-117-'));

    // Cross-user ticket access denied (403)
    const crossRes = await fetch(`${baseUrl}/api/v1/support-center/tickets/get?ticketId=${encodeURIComponent(tktJson.data.ticketId)}&role=VIEWER&userId=viewer-other`);
    assert.equal(crossRes.status, 403);

    // Demonstration lab passes 20/20
    const demoRes = await fetch(`${baseUrl}/api/v1/support-center/demonstration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(demoRes.status, 200);
    const demoJson: any = await demoRes.json();
    assert.equal(demoJson.data.all20ScenariosPassed, true);
    assert.equal(demoJson.data.passedCount, 20);
    assert.equal(demoJson.data.broadcastEnabledAtEnd, false);
  });

""" + test_anchor

assert test_anchor in test_text, "test_anchor not found"
test_text = test_text.replace(test_anchor, test_block, 1)
test_path.write_text(test_text, encoding='utf-8')
print("PATCHED_MAIN_AND_TEST_117_OK")
