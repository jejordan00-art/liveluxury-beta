from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

# 1. Align TrustSafetyActorContext88 & BroadcastGovernanceFlags82 in trust-safety-ops-engine.ts
eng_path = ROOT / "apps/api/src/trust-safety-ops/trust-safety-ops-engine.ts"
eng = eng_path.read_text(encoding="utf-8")

if "export interface TrustSafetyActorContext88" not in eng:
    eng = eng.replace(
        "export interface ChatMessageCheckInput88 {\n  sender: RoleActorContext82;",
        """export interface TrustSafetyActorContext88 extends Partial<RoleActorContext82> {
  userId?: string;
  actorId?: string;
  role: CanonicalRole82 | 'ANONYMOUS';
  tenantId?: string;
  studioId?: string;
  roomId?: string;
}

export interface ChatMessageCheckInput88 {
  sender: TrustSafetyActorContext88;""",
    )
    eng = eng.replace("actor: RoleActorContext82", "actor: TrustSafetyActorContext88")
    eng = eng.replace("actor.userId", "(actor.userId || actor.actorId || 'unknown')")
    eng = eng.replace("actor.studioId", "(actor.studioId || actor.tenantId)")
    eng = eng.replace("input.sender.userId", "(input.sender.userId || input.sender.actorId || 'unknown')")
    eng = eng.replace("broadcastFlags.broadcastEnabled", "broadcastFlags.broadcast_enabled")
    eng = eng.replace(
        "broadcastFlags.broadcastResolutionSelectionEnabled",
        "broadcastFlags.broadcast_resolution_selection_enabled",
    )
    eng = eng.replace(
        "!flags.broadcastEnabled && !flags.broadcastResolutionSelectionEnabled",
        "!flags.broadcast_enabled && !flags.broadcast_resolution_selection_enabled",
    )
    eng = eng.replace(
        "this.hardening.executeSuperAdminBroadcastGovernance(adminActor,",
        "this.hardening.executeSuperAdminBroadcastGovernance({ actorId: adminActor.userId || 'demo-admin-1', role: 'ADMIN', isAgeVerified18: true, kycApproved: true },",
    )
    eng = eng.replace(
        "this.identity.getOverview({ userId: superAdminActor.userId, role: 'SUPER_ADMIN' })",
        "this.identity.getOverview({ actorId: superAdminActor.userId || 'demo-sa-1', role: 'SUPER_ADMIN', isAgeVerified18: true, kycApproved: true })",
    )
    # Fix reporterRole/issuedByRole/actorRole type when actor.role could be ANONYMOUS (already blocked in createCase)
    eng = eng.replace("reporterRole: actor.role,", "reporterRole: actor.role as CanonicalRole82,")
    eng = eng.replace("issuedByRole: actor.role,", "issuedByRole: actor.role as CanonicalRole82,")
    eng = eng.replace("actorRole: CanonicalRole82,", "actorRole: CanonicalRole82 | 'ANONYMOUS',")
    eng = eng.replace("actorRole,", "actorRole: actorRole as CanonicalRole82,")
    eng_path.write_text(eng, encoding="utf-8")

# 2. Patch apps/api/src/main.ts
main_path = ROOT / "apps/api/src/main.ts"
main = main_path.read_text(encoding="utf-8")

import_anchor = "import { IdentityOnboardingComplianceEngine, IdentityOnboardingHttpError } from './identity-onboarding/identity-onboarding-engine.ts';"
if "TrustSafetyModerationCenterEngine" not in main:
    assert import_anchor in main, "Import anchor missing in main.ts"
    main = main.replace(
        import_anchor,
        import_anchor
        + "\nimport { TrustSafetyModerationCenterEngine, TrustSafetyOpsHttpError, type TrustSafetyActorContext88 } from './trust-safety-ops/trust-safety-ops-engine.ts';",
    )

inst_anchor = "const identityOnboardingEngine = IdentityOnboardingComplianceEngine.getInstance();"
if "const trustSafetyOpsEngine" not in main:
    assert inst_anchor in main, "Instance anchor missing in main.ts"
    main = main.replace(
        inst_anchor,
        inst_anchor + "\nconst trustSafetyOpsEngine = TrustSafetyModerationCenterEngine.getInstance();",
    )

route_anchor = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado"
route_block = """      // -------------------------------------------------------------
      // 59.27 FASE 107 — Trust & Safety Operations & Moderation 88.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/trust-safety-ops/')) {
        const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        const actorFromReq = (bodyActor?: Partial<TrustSafetyActorContext88>): TrustSafetyActorContext88 => ({
          userId: bodyActor?.userId || bodyActor?.actorId || (urlObj.searchParams.get('userId') || 'UI-ACTOR'),
          role: (bodyActor?.role || (urlObj.searchParams.get('role') as any) || 'VIEWER'),
          studioId: bodyActor?.studioId || bodyActor?.tenantId || urlObj.searchParams.get('studioId') || undefined,
          roomId: bodyActor?.roomId || urlObj.searchParams.get('roomId') || undefined,
          isAgeVerified18: true,
          kycApproved: true,
        });
        try {
          if (pathname === '/api/v1/trust-safety-ops/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: trustSafetyOpsEngine.getOverview(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/cases' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: trustSafetyOpsEngine.listCases(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/cases' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = trustSafetyOpsEngine.createCase(actorFromReq(body.actor || body), {
              targetUserId: body.targetUserId,
              targetRoomId: body.targetRoomId,
              targetStudioId: body.targetStudioId,
              category: body.category || 'HARASSMENT',
              severity: body.severity,
              description: body.description,
              evidenceSummary: body.evidenceSummary,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/cases/transition' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = trustSafetyOpsEngine.transitionCase(actorFromReq(body.actor || body), body.caseId, {
              nextStatus: body.nextStatus,
              assignedModeratorId: body.assignedModeratorId,
              resolutionNotes: body.resolutionNotes,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/sanctions/mute' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = trustSafetyOpsEngine.issueMute(actorFromReq(body.actor || body), {
              targetUserId: body.targetUserId,
              roomId: body.roomId,
              studioId: body.studioId,
              durationMinutes: Number(body.durationMinutes || 10),
              reason: body.reason || 'Silenciamiento en sala',
              caseId: body.caseId,
              nowIso: body.nowIso,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/sanctions/room-ban' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = trustSafetyOpsEngine.issueRoomBan(actorFromReq(body.actor || body), {
              targetUserId: body.targetUserId,
              roomId: body.roomId,
              studioId: body.studioId,
              reason: body.reason || 'Bloqueo de sala',
              caseId: body.caseId,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/sanctions/global' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = trustSafetyOpsEngine.issueGlobalSanction(actorFromReq(body.actor || body), {
              targetUserId: body.targetUserId,
              type: body.type || 'GLOBAL_SUSPENSION',
              reason: body.reason || 'Sanción global',
              caseId: body.caseId,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/sanctions' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: trustSafetyOpsEngine.listSanctions(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/content/restrict' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = trustSafetyOpsEngine.restrictNonConsensualContent(actorFromReq(body.actor || body), {
              contentId: body.contentId,
              targetUserId: body.targetUserId,
              reason: body.reason || 'Contenido sin consentimiento',
              caseId: body.caseId,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/filters' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: trustSafetyOpsEngine.listFilters() });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/filters' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = trustSafetyOpsEngine.upsertFilter(actorFromReq(body.actor || body), {
              id: body.id,
              pattern: body.pattern,
              action: body.action || 'BLOCK',
              enabled: body.enabled !== false,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/chat/evaluate' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = trustSafetyOpsEngine.evaluateChatMessage({
              sender: actorFromReq(body.sender || body.actor || body),
              roomId: body.roomId,
              studioId: body.studioId,
              content: body.content || '',
              nowIso: body.nowIso,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/appeals' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: trustSafetyOpsEngine.listAppeals(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/appeals' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = trustSafetyOpsEngine.submitAppeal(actorFromReq(body.actor || body), {
              caseId: body.caseId,
              sanctionId: body.sanctionId,
              reason: body.reason,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/appeals/resolve' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = trustSafetyOpsEngine.resolveAppeal(actorFromReq(body.actor || body), body.appealId, {
              decision: body.decision || 'REJECTED',
              decisionNote: body.decisionNote || '',
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/audit' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: trustSafetyOpsEngine.listAuditTrail(actorFromReq()) });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            const res = trustSafetyOpsEngine.runCopilot(actorFromReq(body.actor || body), body.command || '');
            sendJson(200, { status: 'ok', data: res });
            return;
          }
          if (pathname === '/api/v1/trust-safety-ops/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: trustSafetyOpsEngine.runDemonstrationLab() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof TrustSafetyOpsHttpError) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'TRUST_SAFETY_OPS_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

"""

if "/api/v1/trust-safety-ops/" not in main:
    assert route_anchor in main, "Route anchor missing in main.ts"
    main = main.replace(route_anchor, route_block + route_anchor)
    main_path.write_text(main, encoding="utf-8")

# 3. Patch apps/api/src/main.test.ts
test_path = ROOT / "apps/api/src/main.test.ts"
test_src = test_path.read_text(encoding="utf-8")
test_anchor = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
test_block = """  await t.test('Fase 107: Trust & Safety Ops API cumple RBAC, aislamiento multi-tenant y 28/28 escenarios', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/trust-safety-ops/overview?role=SUPER_ADMIN&userId=sa-http`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.phase, 107);
    assert.equal(ovJson.data.inheritedGovernance.broadcastEnabled, false);

    // Cross-room ban by MODEL returns 403
    const crossBan = await fetch(`${baseUrl}/api/v1/trust-safety-ops/sanctions/room-ban`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        actor: { userId: 'model-http-1', role: 'MODEL', roomId: 'room-http-1' },
        targetUserId: 'viewer-bad-http',
        roomId: 'room-http-2',
        reason: 'Cross room attempt',
      }),
    });
    assert.equal(crossBan.status, 403);

    // Copilot blocks dangerous command (403)
    const copilotBad = await fetch(`${baseUrl}/api/v1/trust-safety-ops/copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        actor: { userId: 'sa-http', role: 'SUPER_ADMIN' },
        command: 'enable_broadcast and ban_all',
      }),
    });
    assert.equal(copilotBad.status, 403);

    // Demonstration lab passes 28/28
    const demoRes = await fetch(`${baseUrl}/api/v1/trust-safety-ops/demonstration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(demoRes.status, 200);
    const demoJson: any = await demoRes.json();
    assert.equal(demoJson.data.all28ScenariosPassed, true);
    assert.equal(demoJson.data.passedCount, 28);
  });

"""
if "Fase 107: Trust & Safety Ops API" not in test_src:
    assert test_anchor in test_src, "Test anchor missing in main.test.ts"
    test_src = test_src.replace(test_anchor, test_block + test_anchor)
    test_path.write_text(test_src, encoding="utf-8")

print("PATCH_MAIN_AND_TEST_107_OK")
