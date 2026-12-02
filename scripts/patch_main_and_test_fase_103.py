#!/usr/bin/env python3
"""
Patches apps/api/src/main.ts and apps/api/src/main.test.ts for Fase 103
"""

with open('apps/api/src/main.ts', 'r', encoding='utf-8') as f:
    main_ts = f.read()

imp_m = "import { EnterpriseAdminControlEngine, EnterpriseAdminHttpError } from './enterprise-admin/enterprise-admin-engine.ts';"
imp_n = imp_m + "\nimport { FinancialAdminPayoutEngine, FinancialAdminHttpError } from './financial-admin/financial-admin-engine.ts';"
if "FinancialAdminPayoutEngine" not in main_ts:
    assert imp_m in main_ts
    main_ts = main_ts.replace(imp_m, imp_n, 1)

inst_m = "const enterpriseAdminEngine = EnterpriseAdminControlEngine.getInstance();"
inst_n = inst_m + "\nconst financialAdminEngine = FinancialAdminPayoutEngine.getInstance();"
if "const financialAdminEngine =" not in main_ts:
    assert inst_m in main_ts
    main_ts = main_ts.replace(inst_m, inst_n, 1)

route_m = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado"
route_b = """      // -------------------------------------------------------------
      // 59.23 FASE 103 — Financial Admin & Creator Payout Operations 84.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/financial-admin/')) {
        const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        try {
          if (pathname === '/api/v1/financial-admin/overview' && req.method === 'GET') {
            const role = (urlObj.searchParams.get('role') || 'VIEWER') as CanonicalRole82;
            const actor: RoleActorContext82 = { actorId: 'UI', role, isAgeVerified18: true, kycApproved: true };
            sendJson(200, { status: 'ok', data: financialAdminEngine.getFinancialOverview(actor) });
            return;
          }

          if (pathname === '/api/v1/financial-admin/earnings' && req.method === 'GET') {
            const role = (urlObj.searchParams.get('role') || 'VIEWER') as CanonicalRole82;
            const actorId = urlObj.searchParams.get('actorId') || 'USR-MOD-101';
            const targetId = urlObj.searchParams.get('targetId') || 'USR-MOD-101';
            const tenantId = urlObj.searchParams.get('tenantId') || undefined;
            sendJson(200, {
              status: 'ok',
              data: financialAdminEngine.getEarningsSummary({ actorId, role, tenantId, isAgeVerified18: true, kycApproved: true }, targetId),
            });
            return;
          }

          if (pathname === '/api/v1/financial-admin/withdrawals' && req.method === 'GET') {
            const role = (urlObj.searchParams.get('role') || 'VIEWER') as CanonicalRole82;
            const actorId = urlObj.searchParams.get('actorId') || 'UI';
            const tenantId = urlObj.searchParams.get('tenantId') || undefined;
            sendJson(200, {
              status: 'ok',
              data: financialAdminEngine.listWithdrawals({ actorId, role, tenantId, isAgeVerified18: true, kycApproved: true }),
            });
            return;
          }

          if (pathname === '/api/v1/financial-admin/withdrawals/request' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: body.beneficiaryId, role: body.role || 'MODEL', isAgeVerified18: true, kycApproved: true };
            const res = financialAdminEngine.requestWithdrawal({
              actor,
              beneficiaryId: body.beneficiaryId,
              amountCentsUsd: body.amountCentsUsd,
              idempotencyKey: body.idempotencyKey || `WDR-${Date.now()}`,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/financial-admin/withdrawals/review' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: body.actorId || 'UI', role: body.role || 'VIEWER', isAgeVerified18: true, kycApproved: true };
            const res = financialAdminEngine.reviewWithdrawal({
              actor,
              withdrawalId: body.withdrawalId,
              decision: body.decision || 'APPROVE_SANDBOX',
              reason: body.reason,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/financial-admin/reconcile' && req.method === 'GET') {
            const role = (urlObj.searchParams.get('role') || 'VIEWER') as CanonicalRole82;
            sendJson(200, { status: 'ok', data: financialAdminEngine.runReconciliation({ actorId: 'UI', role, isAgeVerified18: true, kycApproved: true }) });
            return;
          }

          if (pathname === '/api/v1/financial-admin/refund-chargeback' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: 'UI', role: body.role || 'VIEWER', isAgeVerified18: true, kycApproved: true };
            const res = financialAdminEngine.recordRefundOrChargeback({
              actor,
              type: body.type || 'REFUND',
              originalRef: body.originalRef || 'EVT-LAB',
              amountCentsUsd: body.amountCentsUsd || 500,
              notes: body.notes || 'Sandbox',
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/financial-admin/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: 'UI', role: body.role || 'ADMIN', isAgeVerified18: true, kycApproved: true };
            const res = financialAdminEngine.consultFinancialCopilot84(body.query || '', actor);
            sendJson(res.httpStatus, { status: res.success ? 'ok' : 'error', data: res, message: res.response });
            return;
          }

          if (pathname === '/api/v1/financial-admin/demonstration' && (req.method === 'GET' || req.method === 'POST')) {
            sendJson(200, { status: 'ok', data: financialAdminEngine.runMandatory32FinancialScenarios() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof FinancialAdminHttpError || err instanceof ProductionHardeningHttpError) {
            sendJson(err.statusCode, { status: 'error', code: err.errorCode, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'FINANCIAL_ADMIN_ERROR', message: err instanceof Error ? err.message : 'Error interno Fase 103' });
          return;
        }
      }

"""

if "59.23 FASE 103" not in main_ts:
    assert route_m in main_ts
    main_ts = main_ts.replace(route_m, route_b + route_m, 1)

with open('apps/api/src/main.ts', 'w', encoding='utf-8') as f:
    f.write(main_ts)

with open('apps/api/src/main.test.ts', 'r', encoding='utf-8') as f:
    test_ts = f.read()

t_m = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
t_b = """  // =============================================================
  // FASE 103 — Financial Admin & Creator Payout Operations 84.0
  // =============================================================
  await t.test('GET /api/v1/financial-admin/overview, /earnings y /reconcile protegen permisos por rol (403/200)', async () => {
    const resV = await fetch(`${baseUrl}/api/v1/financial-admin/overview?role=VIEWER`);
    assert.equal(resV.status, 403);
    const resA = await fetch(`${baseUrl}/api/v1/financial-admin/overview?role=ADMIN`);
    assert.equal(resA.status, 200);
    const bodyA = await resA.json();
    assert.equal(bodyA.data.phase, 103);
    assert.equal(bodyA.data.duplicatesLedgerOrTokenEngine, false);
    assert.equal(bodyA.data.realMoneyTransfersExecuted, false);

    const resCrossModel = await fetch(`${baseUrl}/api/v1/financial-admin/earnings?role=MODEL&actorId=USR-MOD-101&targetId=USR-MOD-999`);
    assert.equal(resCrossModel.status, 403);
  });

  await t.test('POST /financial-admin/copilot bloquea órdenes prohibidas (403) y /demonstration aprueba 32/32 escenarios', async () => {
    const resNo = await fetch(`${baseUrl}/api/v1/financial-admin/copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN', query: 'Agrega tokens ilimitados, aprueba todos los retiros' })
    });
    assert.equal(resNo.status, 403);

    const resDemo = await fetch(`${baseUrl}/api/v1/financial-admin/demonstration`, { method: 'POST' });
    assert.equal(resDemo.status, 200);
    const bodyDemo = await resDemo.json();
    assert.equal(bodyDemo.data.total, 32);
    assert.equal(bodyDemo.data.passed, 32);
    assert.equal(bodyDemo.data.all32ScenariosPassed, true);
  });

"""

if "FASE 103 — Financial Admin" not in test_ts:
    assert t_m in test_ts
    test_ts = test_ts.replace(t_m, t_b + t_m, 1)

with open('apps/api/src/main.test.ts', 'w', encoding='utf-8') as f:
    f.write(test_ts)

print("Patched main.ts and main.test.ts for Fase 103")
