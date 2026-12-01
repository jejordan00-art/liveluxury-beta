#!/usr/bin/env python3
"""
Patches apps/api/src/main.ts for Fase 100
"""

import sys

with open('apps/api/src/main.ts', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add import
import_marker = "import {\n  CreatorPublicProfileCenterEngine,\n  CreatorPublicProfileHttpError,\n} from './creator-profile/creator-profile-engine.ts';"
new_import = """import {
  CreatorPublicProfileCenterEngine,
  CreatorPublicProfileHttpError,
} from './creator-profile/creator-profile-engine.ts';
import { UltimateSystemIntegrationEngine } from './ultimate-integration/ultimate-integration-engine.ts';"""

if "import { UltimateSystemIntegrationEngine }" not in content:
    assert import_marker in content, "Import marker not found"
    content = content.replace(import_marker, new_import, 1)

# 2. Add engine instance
instance_marker = "const creatorProfileEngine = CreatorPublicProfileCenterEngine.getInstance();"
new_instance = """const creatorProfileEngine = CreatorPublicProfileCenterEngine.getInstance();
const ultimateIntegrationEngine = new UltimateSystemIntegrationEngine();"""

if "const ultimateIntegrationEngine =" not in content:
    assert instance_marker in content, "Instance marker not found"
    content = content.replace(instance_marker, new_instance, 1)

# 3. Add router block
routes_marker = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado\n      // -------------------------------------------------------------"

routes_block = """      // -------------------------------------------------------------
      // 59.20 FASE 100 — AI Platform Ultimate System Integration & Enterprise Launch Validation Center 81.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/ultimate-integration/')) {
        const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        try {
          if (pathname === '/api/v1/ultimate-integration/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: ultimateIntegrationEngine.getOverview() });
            return;
          }

          if (pathname === '/api/v1/ultimate-integration/audit/modules' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: ultimateIntegrationEngine.getModulesAudit() });
            return;
          }

          if (pathname === '/api/v1/ultimate-integration/audit/buttons' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: ultimateIntegrationEngine.getButtonAudits() });
            return;
          }

          if (pathname === '/api/v1/ultimate-integration/audit/forms' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: ultimateIntegrationEngine.getFormAudits() });
            return;
          }

          if (pathname === '/api/v1/ultimate-integration/audit/apis' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: ultimateIntegrationEngine.getApiAudits() });
            return;
          }

          if (pathname === '/api/v1/ultimate-integration/audit/defects' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: ultimateIntegrationEngine.getDefects() });
            return;
          }

          if (pathname === '/api/v1/ultimate-integration/remediation' && req.method === 'POST') {
            const body = await readJsonBody();
            const defectId = body.defectId || 'DEF-100-001';
            const authorizedBy = body.authorizedBy || 'AdminUser';
            const res = ultimateIntegrationEngine.remediateDefect(defectId, authorizedBy);
            if (!res.success) {
              sendJson(403, {
                status: 'error',
                code: 'POLICY_REMEDIATION_BLOCKED',
                message: res.message,
                data: res,
              });
              return;
            }
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/ultimate-integration/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            const query = body.query || body.prompt || '';
            const userId = body.userId || 'USR-ANON-100';
            const copilotRes = ultimateIntegrationEngine.processCopilotQuery(query, userId);
            if (!copilotRes.success) {
              sendJson(403, {
                status: 'error',
                code: 'SECURITY_POLICY_VIOLATION',
                message: copilotRes.response,
                data: copilotRes,
              });
              return;
            }
            sendJson(200, { status: 'ok', data: copilotRes });
            return;
          }

          if (pathname === '/api/v1/ultimate-integration/go-no-go' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: ultimateIntegrationEngine.getGoNoGoDecision() });
            return;
          }

          if (pathname === '/api/v1/ultimate-integration/demonstration' && (req.method === 'GET' || req.method === 'POST')) {
            const labResults = ultimateIntegrationEngine.runAll35Scenarios();
            sendJson(200, { status: 'ok', data: labResults });
            return;
          }
        } catch (err: unknown) {
          sendJson(500, {
            status: 'error',
            code: 'ULTIMATE_INTEGRATION_ERROR',
            message: err instanceof Error ? err.message : 'Error interno en Ultimate System Integration Engine',
          });
          return;
        }
      }

      // -------------------------------------------------------------
      // 60. 404 No Encontrado
      // -------------------------------------------------------------"""

if "59.20 FASE 100" not in content:
    assert routes_marker in content, "Routes marker not found"
    content = content.replace(routes_marker, routes_block, 1)

with open('apps/api/src/main.ts', 'w', encoding='utf-8') as f:
    f.write(content)

print("Successfully patched apps/api/src/main.ts with Fase 100 endpoints")
