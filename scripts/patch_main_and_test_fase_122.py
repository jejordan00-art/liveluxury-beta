from pathlib import Path

main_path = Path('apps/api/src/main.ts')
main_text = main_path.read_text(encoding='utf-8')

import_anchor = "import { PostDevelopmentAuditRemediationEngine, PostDevAudit121Error, type PostDevActor121 } from './post-dev-audit/post-dev-audit-engine.ts';"
import_insert = import_anchor + "\nimport { ContinuousQualitySelfHealingEngine, ContinuousQuality122Error, type QualityActor122 } from './continuous-quality/continuous-quality-engine.ts';"
assert import_anchor in main_text, "import_anchor not found"
main_text = main_text.replace(import_anchor, import_insert, 1)

inst_anchor = "const postDevAuditEngine121 = PostDevelopmentAuditRemediationEngine.getInstance();"
inst_insert = inst_anchor + "\nconst continuousQualityEngine122 = ContinuousQualitySelfHealingEngine.getInstance();"
assert inst_anchor in main_text, "inst_anchor not found"
main_text = main_text.replace(inst_anchor, inst_insert, 1)

route_anchor = """      // -------------------------------------------------------------
      // 60. 404 No Encontrado"""
route_block = """      // =============================================================
      // 103.0 FASE 122: CONTINUOUS QUALITY & SELF-HEALING CENTER 103.0
      // =============================================================
      if (pathname.startsWith('/api/v1/continuous-quality/')) {
        const actor122 = (bodyActor?: any): QualityActor122 => ({
          actorId: String(bodyActor?.actorId || url.searchParams.get('userId') || req.headers['x-user-id'] || 'superadmin-1'),
          role: String(bodyActor?.role || url.searchParams.get('role') || req.headers['x-user-role'] || 'SUPER_ADMIN').toUpperCase() as any,
          permissions: Array.isArray(bodyActor?.permissions)
            ? bodyActor.permissions
            : (url.searchParams.get('permissions') ? url.searchParams.get('permissions')!.split(',') : undefined),
        });
        try {
          if (pathname === '/api/v1/continuous-quality/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: continuousQualityEngine122.getOverview(actor122()) });
            return;
          }
          if (pathname === '/api/v1/continuous-quality/smart-select' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: continuousQualityEngine122.selectSmartTests(body.changedPaths || []) });
            return;
          }
          if (pathname === '/api/v1/continuous-quality/proposals' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(201, { status: 'ok', data: continuousQualityEngine122.proposeHealing(actor122(body.actor || body), body) });
            return;
          }
          if (pathname === '/api/v1/continuous-quality/proposals/decision' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: continuousQualityEngine122.applyOrApproveHealing(actor122(body.actor || body), body.proposalId, body.decision) });
            return;
          }
          if (pathname === '/api/v1/continuous-quality/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            sendJson(200, { status: 'ok', data: continuousQualityEngine122.askQualityCopilot(actor122(body.actor || body), body.prompt || '') });
            return;
          }
          if (pathname === '/api/v1/continuous-quality/demonstration' && req.method === 'POST') {
            sendJson(200, { status: 'ok', data: continuousQualityEngine122.runSelfHealingLab15() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof ContinuousQuality122Error) {
            sendJson(err.status, { status: 'error', code: err.code, message: err.message });
            return;
          }
          sendJson(500, { status: 'error', code: 'CONTINUOUS_QUALITY_ERROR', message: err instanceof Error ? err.message : 'Error' });
          return;
        }
      }

""" + route_anchor

assert route_anchor in main_text, "route_anchor not found"
main_text = main_text.replace(route_anchor, route_block, 1)
main_path.write_text(main_text, encoding='utf-8')

test_path = Path('apps/api/src/main.test.ts')
test_text = test_path.read_text(encoding='utf-8')
test_anchor = "  await t.test('Fase 121: Post-Development Audit & Bug Remediation Center 102.0 (6/6)', async () => {"
test_block = """  await t.test('Fase 122: Continuous Quality & Controlled Self-Healing Center 103.0 (8/8)', async () => {
    const ov = await fetch(`${baseUrl}/api/v1/continuous-quality/overview?role=SUPER_ADMIN&userId=sa-122`);
    assert.equal(ov.status, 200);
    const ovJson: any = await ov.json();
    assert.equal(ovJson.data.phase, 122);
    assert.equal(ovJson.data.testFileCount, 213);
    assert.equal(ovJson.data.maxResolution, '1920x1080');
    assert.equal(ovJson.data.broadcastPolicy.broadcastEnabled, false);
    assert.equal(ovJson.data.realMoneyEnabled, false);

    // AI cannot approve critical healing (403)
    const aiDenied = await fetch(`${baseUrl}/api/v1/continuous-quality/proposals/decision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actor: { actorId: 'ai-healer', role: 'AI_AGENT' }, proposalId: 'HEAL-0002', decision: 'APPROVE' }),
    });
    assert.equal(aiDenied.status, 403);

    // Self-healing lab passes 8/8
    const demoRes = await fetch(`${baseUrl}/api/v1/continuous-quality/demonstration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(demoRes.status, 200);
    const demoJson: any = await demoRes.json();
    assert.equal(demoJson.data.all8ChecksPassed, true, JSON.stringify(demoJson.data.cases));
    assert.equal(demoJson.data.passedCount, 8);
    assert.equal(demoJson.data.broadcastEnabledAtEnd, false);
  });

""" + test_anchor

assert test_anchor in test_text, "test_anchor not found"
test_text = test_text.replace(test_anchor, test_block, 1)
test_path.write_text(test_text, encoding='utf-8')
print("PATCHED_MAIN_AND_TEST_122_OK")
