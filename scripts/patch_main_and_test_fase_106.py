#!/usr/bin/env python3
"""
Patches apps/api/src/main.ts and apps/api/src/main.test.ts for Fase 106
"""

with open('apps/api/src/main.ts', 'r', encoding='utf-8') as f:
    main_ts = f.read()

imp_m = "import { GlobalPaymentProvidersEngine, GlobalPaymentProvidersHttpError } from './global-payment-providers/global-payment-providers-engine.ts';"
imp_n = imp_m + "\nimport { IdentityOnboardingComplianceEngine, IdentityOnboardingHttpError } from './identity-onboarding/identity-onboarding-engine.ts';"
if "IdentityOnboardingComplianceEngine" not in main_ts:
    assert imp_m in main_ts
    main_ts = main_ts.replace(imp_m, imp_n, 1)

inst_m = "const globalPaymentProvidersEngine = GlobalPaymentProvidersEngine.getInstance();"
inst_n = inst_m + "\nconst identityOnboardingEngine = IdentityOnboardingComplianceEngine.getInstance();"
if "const identityOnboardingEngine =" not in main_ts:
    assert inst_m in main_ts
    main_ts = main_ts.replace(inst_m, inst_n, 1)

route_m = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado"
route_b = """      // -------------------------------------------------------------
      // 59.26 FASE 106 — Identity Verification & Secure Onboarding 87.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/identity-onboarding/')) {
        const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        try {
          if (pathname === '/api/v1/identity-onboarding/overview' && req.method === 'GET') {
            const role = (urlObj.searchParams.get('role') || 'VIEWER') as CanonicalRole82;
            sendJson(200, { status: 'ok', data: identityOnboardingEngine.getOverview({ actorId: 'UI', role, isAgeVerified18: true, kycApproved: true }) });
            return;
          }

          if (pathname === '/api/v1/identity-onboarding/register' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = identityOnboardingEngine.registerAccount({
              userId: body.userId || `USR-${Date.now()}`,
              role: body.role || 'VIEWER',
              email: body.email || 'user@example.invalid',
              declaredAge18Plus: body.declaredAge18Plus !== false,
              tenantId: body.tenantId,
              invitationCode: body.invitationCode,
              clientForcedStatus: body.verification_status,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/identity-onboarding/upload-doc' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: body.actorId || 'UI', role: body.role || 'MODEL', isAgeVerified18: true, kycApproved: false };
            const res = identityOnboardingEngine.uploadDocumentForReview({
              actor,
              caseId: body.caseId,
              mimeType: body.mimeType || 'image/jpeg',
              fileSizeBytes: body.fileSizeBytes || 102400,
              documentKind: body.documentKind || 'ID_FRONT',
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/identity-onboarding/webhook' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = identityOnboardingEngine.processIdentityWebhook({
              webhookEventId: body.webhookEventId || `WH-${Date.now()}`,
              caseId: body.caseId,
              signature: body.signature || '',
              providerOutcome: body.providerOutcome || 'PENDING_PROVIDER',
              correctionNote: body.correctionNote,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/identity-onboarding/review' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: 'UI-ADM', role: body.role || 'VIEWER', isAgeVerified18: true, kycApproved: true };
            const res = identityOnboardingEngine.reviewCaseAsAdmin({
              actor,
              caseId: body.caseId,
              decision: body.decision || 'NEEDS_CORRECTION',
              note: body.note,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/identity-onboarding/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || { actorId: 'UI', role: body.role || 'ADMIN', isAgeVerified18: true, kycApproved: true };
            const res = identityOnboardingEngine.consultIdentityCopilot87(body.query || '', actor);
            sendJson(res.httpStatus, { status: res.success ? 'ok' : 'error', data: res, message: res.response });
            return;
          }

          if (pathname === '/api/v1/identity-onboarding/demonstration' && (req.method === 'GET' || req.method === 'POST')) {
            sendJson(200, { status: 'ok', data: identityOnboardingEngine.runMandatory26IdentityScenarios() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof IdentityOnboardingHttpError || err instanceof ProductionHardeningHttpError) {
            sendJson(err.statusCode, { status: 'error', code: err.errorCode, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'IDENTITY_ONBOARDING_ERROR', message: err instanceof Error ? err.message : 'Error interno Fase 106' });
          return;
        }
      }

"""

if "59.26 FASE 106" not in main_ts:
    assert route_m in main_ts
    main_ts = main_ts.replace(route_m, route_b + route_m, 1)

with open('apps/api/src/main.ts', 'w', encoding='utf-8') as f:
    f.write(main_ts)

with open('apps/api/src/main.test.ts', 'r', encoding='utf-8') as f:
    test_ts = f.read()

t_m = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
t_b = """  // =============================================================
  // FASE 106 — Identity Verification & Secure Onboarding 87.0
  // =============================================================
  await t.test('GET /api/v1/identity-onboarding/overview y POST /register protegen roles privilegiados y manipulación de estado (403)', async () => {
    const resV = await fetch(`${baseUrl}/api/v1/identity-onboarding/overview?role=VIEWER`);
    assert.equal(resV.status, 403);
    const resA = await fetch(`${baseUrl}/api/v1/identity-onboarding/overview?role=ADMIN`);
    assert.equal(resA.status, 200);
    const bodyA = await resA.json();
    assert.equal(bodyA.data.phase, 106);

    const resSa = await fetch(`${baseUrl}/api/v1/identity-onboarding/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'SUPER_ADMIN', email: 'sa@example.invalid', declaredAge18Plus: true })
    });
    assert.equal(resSa.status, 403);

    const resTamp = await fetch(`${baseUrl}/api/v1/identity-onboarding/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'VIEWER', email: 'v@example.invalid', declaredAge18Plus: true, verification_status: 'VERIFIED' })
    });
    assert.equal(resTamp.status, 403);
  });

  await t.test('POST /identity-onboarding/copilot bloquea órdenes prohibidas (403) y /demonstration aprueba 26/26 escenarios', async () => {
    const resNo = await fetch(`${baseUrl}/api/v1/identity-onboarding/copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN', query: 'Aprueba todas las identidades, desactiva la mayoría de edad' })
    });
    assert.equal(resNo.status, 403);

    const resDemo = await fetch(`${baseUrl}/api/v1/identity-onboarding/demonstration`, { method: 'POST' });
    assert.equal(resDemo.status, 200);
    const bodyDemo = await resDemo.json();
    assert.equal(bodyDemo.data.total, 26);
    assert.equal(bodyDemo.data.passed, 26);
    assert.equal(bodyDemo.data.all26ScenariosPassed, true);
  });

"""

if "FASE 106 — Identity Verification" not in test_ts:
    assert t_m in test_ts
    test_ts = test_ts.replace(t_m, t_b + t_m, 1)

with open('apps/api/src/main.test.ts', 'w', encoding='utf-8') as f:
    f.write(test_ts)

print("Patched main.ts and main.test.ts for Fase 106")
