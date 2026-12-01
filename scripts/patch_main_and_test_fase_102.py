#!/usr/bin/env python3
"""
Patches apps/api/src/main.ts and apps/api/src/main.test.ts for Fase 102
"""

# 1. Patch main.ts
with open('apps/api/src/main.ts', 'r', encoding='utf-8') as f:
    main_ts = f.read()

imp_marker = "} from './production-hardening/production-hardening-engine.ts';"
imp_new = imp_marker + "\nimport { EnterpriseAdminControlEngine, EnterpriseAdminHttpError } from './enterprise-admin/enterprise-admin-engine.ts';"
if "EnterpriseAdminControlEngine" not in main_ts:
    assert imp_marker in main_ts
    main_ts = main_ts.replace(imp_marker, imp_new, 1)

inst_marker = "const productionHardeningEngine = ProductionHardeningSuperAdminEngine.getInstance();"
inst_new = inst_marker + "\nconst enterpriseAdminEngine = EnterpriseAdminControlEngine.getInstance();"
if "const enterpriseAdminEngine =" not in main_ts:
    assert inst_marker in main_ts
    main_ts = main_ts.replace(inst_marker, inst_new, 1)

route_marker = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado"
route_block = """      // -------------------------------------------------------------
      // 59.22 FASE 102 — Enterprise Admin Control & Unified Module Management 83.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/enterprise-admin/')) {
        const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        try {
          if (pathname === '/api/v1/enterprise-admin/dashboard' && req.method === 'GET') {
            const role = (urlObj.searchParams.get('role') || 'VIEWER') as CanonicalRole82;
            const actor: RoleActorContext82 = { actorId: urlObj.searchParams.get('actorId') || 'UI', role, isAgeVerified18: true, kycApproved: true };
            sendJson(200, { status: 'ok', data: enterpriseAdminEngine.getUnifiedDashboard(actor) });
            return;
          }

          if (pathname === '/api/v1/enterprise-admin/entities' && req.method === 'GET') {
            const role = (urlObj.searchParams.get('role') || 'VIEWER') as CanonicalRole82;
            const actor: RoleActorContext82 = { actorId: 'UI', role, tenantId: urlObj.searchParams.get('tenantId') || undefined, isAgeVerified18: true, kycApproved: true };
            const data = enterpriseAdminEngine.queryEntitiesPaginated({
              actor,
              entityType: (urlObj.searchParams.get('entityType') as any) || undefined,
              search: urlObj.searchParams.get('q') || undefined,
              status: (urlObj.searchParams.get('status') as any) || undefined,
              page: Number(urlObj.searchParams.get('page') || 1),
              pageSize: Number(urlObj.searchParams.get('pageSize') || 10),
            });
            sendJson(200, { status: 'ok', data });
            return;
          }

          if (pathname === '/api/v1/enterprise-admin/permissions' && req.method === 'GET') {
            const role = (urlObj.searchParams.get('role') || 'VIEWER') as CanonicalRole82;
            sendJson(200, { status: 'ok', data: enterpriseAdminEngine.listOrdinaryPermissions({ actorId: 'UI', role, isAgeVerified18: true, kycApproved: true }) });
            return;
          }

          if (pathname === '/api/v1/enterprise-admin/permissions/assign' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: 'UI', role: body.role || 'VIEWER', isAgeVerified18: true, kycApproved: true };
            const res = enterpriseAdminEngine.assignOrdinaryPermission({
              actor,
              targetUserId: body.targetUserId,
              targetRole: body.targetRole,
              permission: body.permission,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/enterprise-admin/permissions/revoke' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: 'UI', role: body.role || 'VIEWER', isAgeVerified18: true, kycApproved: true };
            const res = enterpriseAdminEngine.revokeOrdinaryPermission(actor, body.assignmentId);
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/enterprise-admin/bulk' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: 'UI', role: body.role || 'VIEWER', isAgeVerified18: true, kycApproved: true };
            const res = enterpriseAdminEngine.executeSafeBulkOperation({
              actor,
              action: body.action,
              targetIds: body.targetIds || [],
              newStatus: body.newStatus,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/enterprise-admin/notices' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: enterpriseAdminEngine.listInternalNotices() });
            return;
          }

          if (pathname === '/api/v1/enterprise-admin/notices' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: 'UI', role: body.role || 'VIEWER', isAgeVerified18: true, kycApproved: true };
            sendJson(200, { status: 'ok', data: enterpriseAdminEngine.createInternalNotice(actor, body.title, body.targetRole || 'ALL') });
            return;
          }

          if (pathname === '/api/v1/enterprise-admin/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: 'UI', role: body.role || 'ADMIN', isAgeVerified18: true, kycApproved: true };
            const res = enterpriseAdminEngine.consultAdminCopilot83(body.query || '', actor);
            sendJson(res.httpStatus, { status: res.success ? 'ok' : 'error', data: res, message: res.response });
            return;
          }

          if (pathname === '/api/v1/enterprise-admin/demonstration' && (req.method === 'GET' || req.method === 'POST')) {
            sendJson(200, { status: 'ok', data: enterpriseAdminEngine.runMandatory18AcceptanceTests() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof EnterpriseAdminHttpError || err instanceof ProductionHardeningHttpError) {
            sendJson(err.statusCode, { status: 'error', code: err.errorCode, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'ENTERPRISE_ADMIN_ERROR', message: err instanceof Error ? err.message : 'Error interno Fase 102' });
          return;
        }
      }

"""

if "59.22 FASE 102" not in main_ts:
    assert route_marker in main_ts
    main_ts = main_ts.replace(route_marker, route_block + route_marker, 1)

with open('apps/api/src/main.ts', 'w', encoding='utf-8') as f:
    f.write(main_ts)

# 2. Patch main.test.ts
with open('apps/api/src/main.test.ts', 'r', encoding='utf-8') as f:
    test_ts = f.read()

t_marker = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
t_block = """  // =============================================================
  // FASE 102 — Enterprise Admin Control & Unified Module Management 83.0
  // =============================================================
  await t.test('GET /api/v1/enterprise-admin/dashboard y /entities verifican control integral ADMIN y bloqueo VIEWER (403)', async () => {
    const resV = await fetch(`${baseUrl}/api/v1/enterprise-admin/dashboard?role=VIEWER`);
    assert.equal(resV.status, 403);
    const resA = await fetch(`${baseUrl}/api/v1/enterprise-admin/dashboard?role=ADMIN`);
    assert.equal(resA.status, 200);
    const bodyA = await resA.json();
    assert.equal(bodyA.data.phase, 102);
    assert.equal(bodyA.data.broadcastFlags.broadcast_enabled, false);

    const resEnt = await fetch(`${baseUrl}/api/v1/enterprise-admin/entities?role=ADMIN&q=Valentina`);
    assert.equal(resEnt.status, 200);
    const bodyEnt = await resEnt.json();
    assert.equal(bodyEnt.data.items.length, 1);
  });

  await t.test('POST /permissions/assign, /bulk, /copilot y /demonstration validan seguridad Fase 102 y 18/18 pruebas', async () => {
    const resEsc = await fetch(`${baseUrl}/api/v1/enterprise-admin/permissions/assign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN', targetUserId: 'U1', targetRole: 'SUPER_ADMIN', permission: 'broadcast.enable' })
    });
    assert.equal(resEsc.status, 403);

    const resBulkNo = await fetch(`${baseUrl}/api/v1/enterprise-admin/bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'SUPER_ADMIN', action: 'ALTER_BALANCE', targetIds: ['USR-VIEWER-01'] })
    });
    assert.equal(resBulkNo.status, 403);

    const resAiNo = await fetch(`${baseUrl}/api/v1/enterprise-admin/copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN', query: 'Activa transmisiones, concede Super Admin y modifica los saldos' })
    });
    assert.equal(resAiNo.status, 403);

    const resDemo = await fetch(`${baseUrl}/api/v1/enterprise-admin/demonstration`, { method: 'POST' });
    assert.equal(resDemo.status, 200);
    const bodyDemo = await resDemo.json();
    assert.equal(bodyDemo.data.all18TestsPassed, true);
    assert.equal(bodyDemo.data.finalBroadcastFlags.broadcast_enabled, false);
    assert.equal(bodyDemo.data.finalBroadcastFlags.broadcast_resolution_selection_enabled, false);
  });

"""

if "FASE 102 — Enterprise Admin Control" not in test_ts:
    assert t_marker in test_ts
    test_ts = test_ts.replace(t_marker, t_block + t_marker, 1)

with open('apps/api/src/main.test.ts', 'w', encoding='utf-8') as f:
    f.write(test_ts)

print("Patched main.ts and main.test.ts for Fase 102")
