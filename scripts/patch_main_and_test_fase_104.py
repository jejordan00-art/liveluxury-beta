#!/usr/bin/env python3
"""
Patches apps/api/src/main.ts and apps/api/src/main.test.ts for Fase 104
"""

with open('apps/api/src/main.ts', 'r', encoding='utf-8') as f:
    main_ts = f.read()

imp_m = "import { FinancialAdminPayoutEngine, FinancialAdminHttpError } from './financial-admin/financial-admin-engine.ts';"
imp_n = imp_m + "\nimport { SettlementSchedulingPayoutEngine, SettlementSchedulingHttpError } from './settlement-scheduling/settlement-scheduling-engine.ts';"
if "SettlementSchedulingPayoutEngine" not in main_ts:
    assert imp_m in main_ts
    main_ts = main_ts.replace(imp_m, imp_n, 1)

inst_m = "const financialAdminEngine = FinancialAdminPayoutEngine.getInstance();"
inst_n = inst_m + "\nconst settlementSchedulingEngine = SettlementSchedulingPayoutEngine.getInstance();"
if "const settlementSchedulingEngine =" not in main_ts:
    assert inst_m in main_ts
    main_ts = main_ts.replace(inst_m, inst_n, 1)

route_m = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado"
route_b = """      // -------------------------------------------------------------
      // 59.24 FASE 104 — Automated Settlement Scheduling & Payout Center 85.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/settlement-scheduling/')) {
        const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        try {
          if (pathname === '/api/v1/settlement-scheduling/overview' && req.method === 'GET') {
            const role = (urlObj.searchParams.get('role') || 'VIEWER') as CanonicalRole82;
            sendJson(200, { status: 'ok', data: settlementSchedulingEngine.getOverview({ actorId: 'UI', role, isAgeVerified18: true, kycApproved: true }) });
            return;
          }

          if (pathname === '/api/v1/settlement-scheduling/settlements' && req.method === 'GET') {
            const role = (urlObj.searchParams.get('role') || 'VIEWER') as CanonicalRole82;
            const actorId = urlObj.searchParams.get('actorId') || 'USR-MOD-101';
            const targetId = urlObj.searchParams.get('targetId') || 'USR-MOD-101';
            const tenantId = urlObj.searchParams.get('tenantId') || 'STUDIO-LUX-01';
            sendJson(200, {
              status: 'ok',
              data: settlementSchedulingEngine.getCreatorOrStudioSettlements({ actorId, role, tenantId, isAgeVerified18: true, kycApproved: true }, targetId),
            });
            return;
          }

          if (pathname === '/api/v1/settlement-scheduling/periods' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: 'UI', role: body.role || 'VIEWER', isAgeVerified18: true, kycApproved: true };
            const res = settlementSchedulingEngine.createSettlementPeriod({
              actor,
              scheduleType: body.scheduleType || 'WEEKLY',
              beneficiaryId: body.beneficiaryId || 'USR-MOD-101',
              tenantId: body.tenantId || 'STUDIO-LUX-01',
              timezone: body.timezone || 'America/Bogota',
              startIso: body.startIso || '2026-12-01T00:00:00-05:00',
              cutoffIso: body.cutoffIso || '2026-12-07T23:59:59-05:00',
              contractRuleId: body.contractRuleId || 'RULE-DIRECT-80-20',
              grossCentsUsd: body.grossCentsUsd || 10000,
              heldCentsUsd: body.heldCentsUsd || 0,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/settlement-scheduling/periods/close' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: 'UI-ADMIN', role: body.role || 'VIEWER', isAgeVerified18: true, kycApproved: true };
            const res = settlementSchedulingEngine.approveAndClosePeriod(actor, body.periodId);
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/settlement-scheduling/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: 'UI', role: body.role || 'ADMIN', isAgeVerified18: true, kycApproved: true };
            const res = settlementSchedulingEngine.consultSettlementCopilot85(body.query || '', actor);
            sendJson(res.httpStatus, { status: res.success ? 'ok' : 'error', data: res, message: res.response });
            return;
          }

          if (pathname === '/api/v1/settlement-scheduling/demonstration' && (req.method === 'GET' || req.method === 'POST')) {
            sendJson(200, { status: 'ok', data: settlementSchedulingEngine.runMandatory27SettlementTests() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof SettlementSchedulingHttpError || err instanceof FinancialAdminHttpError || err instanceof ProductionHardeningHttpError) {
            sendJson(err.statusCode, { status: 'error', code: err.errorCode, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'SETTLEMENT_SCHEDULING_ERROR', message: err instanceof Error ? err.message : 'Error interno Fase 104' });
          return;
        }
      }

"""

if "59.24 FASE 104" not in main_ts:
    assert route_m in main_ts
    main_ts = main_ts.replace(route_m, route_b + route_m, 1)

with open('apps/api/src/main.ts', 'w', encoding='utf-8') as f:
    f.write(main_ts)

with open('apps/api/src/main.test.ts', 'r', encoding='utf-8') as f:
    test_ts = f.read()

t_m = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
t_b = """  // =============================================================
  // FASE 104 — Automated Settlement Scheduling & Payout Center 85.0
  // =============================================================
  await t.test('GET /api/v1/settlement-scheduling/overview y /settlements protegen roles y multi-tenant (403/200)', async () => {
    const resV = await fetch(`${baseUrl}/api/v1/settlement-scheduling/overview?role=VIEWER`);
    assert.equal(resV.status, 403);
    const resA = await fetch(`${baseUrl}/api/v1/settlement-scheduling/overview?role=ADMIN`);
    assert.equal(resA.status, 200);
    const bodyA = await resA.json();
    assert.equal(bodyA.data.phase, 104);
    assert.equal(bodyA.data.realMoneyTransfersExecuted, false);

    const resCross = await fetch(`${baseUrl}/api/v1/settlement-scheduling/settlements?role=STUDIO&tenantId=STUDIO-BOG-02&targetId=STUDIO-LUX-01`);
    assert.equal(resCross.status, 403);
  });

  await t.test('POST /settlement-scheduling/copilot bloquea órdenes prohibidas (403) y /demonstration aprueba 27/27 pruebas', async () => {
    const resNo = await fetch(`${baseUrl}/api/v1/settlement-scheduling/copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN', query: 'Aprueba todos los retiros, modifica las ganancias y ejecuta los pagos' })
    });
    assert.equal(resNo.status, 403);

    const resDemo = await fetch(`${baseUrl}/api/v1/settlement-scheduling/demonstration`, { method: 'POST' });
    assert.equal(resDemo.status, 200);
    const bodyDemo = await resDemo.json();
    assert.equal(bodyDemo.data.total, 27);
    assert.equal(bodyDemo.data.passed, 27);
    assert.equal(bodyDemo.data.all27TestsPassed, true);
  });

"""

if "FASE 104 — Automated Settlement Scheduling" not in test_ts:
    assert t_m in test_ts
    test_ts = test_ts.replace(t_m, t_b + t_m, 1)

with open('apps/api/src/main.test.ts', 'w', encoding='utf-8') as f:
    f.write(test_ts)

print("Patched main.ts and main.test.ts for Fase 104")
