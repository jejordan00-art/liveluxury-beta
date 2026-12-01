#!/usr/bin/env python3
"""
Patches apps/api/src/main.ts with Fase 101 endpoints (/api/v1/production-hardening/*)
"""

with open('apps/api/src/main.ts', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Import
import_marker = "import { UltimateSystemIntegrationEngine } from './ultimate-integration/ultimate-integration-engine.ts';"
new_import = """import { UltimateSystemIntegrationEngine } from './ultimate-integration/ultimate-integration-engine.ts';
import {
  ProductionHardeningSuperAdminEngine,
  ProductionHardeningHttpError,
  type CanonicalRole82,
  type RoleActorContext82,
} from './production-hardening/production-hardening-engine.ts';"""

if "ProductionHardeningSuperAdminEngine" not in content:
    assert import_marker in content, "import_marker not found"
    content = content.replace(import_marker, new_import, 1)

# 2. Instance
instance_marker = "const ultimateIntegrationEngine = new UltimateSystemIntegrationEngine();"
new_instance = """const ultimateIntegrationEngine = new UltimateSystemIntegrationEngine();
const productionHardeningEngine = ProductionHardeningSuperAdminEngine.getInstance();"""

if "const productionHardeningEngine =" not in content:
    assert instance_marker in content, "instance_marker not found"
    content = content.replace(instance_marker, new_instance, 1)

# 3. Routes
routes_marker = "      // -------------------------------------------------------------\n      // 60. 404 No Encontrado\n      // -------------------------------------------------------------"

routes_block = """      // -------------------------------------------------------------
      // 59.21 FASE 101 — Production Hardening, Super Admin Governance & Role Validation 82.0
      // -------------------------------------------------------------
      if (pathname.startsWith('/api/v1/production-hardening/')) {
        const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        try {
          if (pathname === '/api/v1/production-hardening/overview' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: productionHardeningEngine.getOverview() });
            return;
          }

          if (pathname === '/api/v1/production-hardening/roles/matrix' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: productionHardeningEngine.getPermissionMatrix() });
            return;
          }

          if (pathname === '/api/v1/production-hardening/broadcast-flags' && req.method === 'GET') {
            sendJson(200, { status: 'ok', data: productionHardeningEngine.getBroadcastFlags() });
            return;
          }

          if (pathname === '/api/v1/production-hardening/admin/modules' && req.method === 'GET') {
            const role = (urlObj.searchParams.get('role') || 'VIEWER') as CanonicalRole82;
            sendJson(200, { status: 'ok', data: productionHardeningEngine.getAdminModulesRegistry(role) });
            return;
          }

          if (pathname === '/api/v1/production-hardening/admin/entities' && req.method === 'GET') {
            const actor: RoleActorContext82 = {
              actorId: urlObj.searchParams.get('actorId') || 'ANON',
              role: (urlObj.searchParams.get('role') || 'VIEWER') as CanonicalRole82,
              tenantId: urlObj.searchParams.get('tenantId') || undefined,
              isAgeVerified18: true,
              kycApproved: true,
            };
            const entityType = urlObj.searchParams.get('entityType') as any;
            sendJson(200, { status: 'ok', data: productionHardeningEngine.listManagedEntities(actor, entityType || undefined) });
            return;
          }

          if (pathname === '/api/v1/production-hardening/admin/entities' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || {
              actorId: body.actorId || 'ANON',
              role: (body.role || 'VIEWER') as CanonicalRole82,
              tenantId: body.tenantId,
              isAgeVerified18: true,
              kycApproved: true,
            };
            const res = productionHardeningEngine.manageEntity({
              actor,
              operation: body.operation || 'UPDATE',
              entity: body.entity,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/production-hardening/super-admin/broadcast-governance' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || {
              actorId: body.actorId || 'ANON',
              role: (body.role || 'VIEWER') as CanonicalRole82,
              isAgeVerified18: true,
              kycApproved: true,
              mfaVerified: Boolean(body.mfaVerified),
              reauthenticated: Boolean(body.reauthenticated),
            };
            const res = productionHardeningEngine.executeSuperAdminBroadcastGovernance({
              actor,
              action: body.action,
              resolutions: body.resolutions,
              confirmationToken: body.confirmationToken,
              justification: body.justification,
            });
            sendJson(200, { status: 'ok', data: res });
            return;
          }

          if (pathname === '/api/v1/production-hardening/audit-trail' && req.method === 'GET') {
            const role = (urlObj.searchParams.get('role') || 'VIEWER') as CanonicalRole82;
            sendJson(200, { status: 'ok', data: productionHardeningEngine.getAuditTrail(role) });
            return;
          }

          if (pathname === '/api/v1/production-hardening/copilot' && req.method === 'POST') {
            const body = await readJsonBody();
            const actor: RoleActorContext82 = body.actor || {
              actorId: body.actorId || 'USR-82',
              role: (body.role || 'ADMIN') as CanonicalRole82,
              isAgeVerified18: true,
              kycApproved: true,
            };
            const copilotRes = productionHardeningEngine.consultCopilot(body.query || '', actor);
            sendJson(copilotRes.httpStatus, {
              status: copilotRes.success ? 'ok' : 'error',
              data: copilotRes,
              message: copilotRes.response,
            });
            return;
          }

          if (pathname === '/api/v1/production-hardening/demonstration' && (req.method === 'GET' || req.method === 'POST')) {
            sendJson(200, { status: 'ok', data: productionHardeningEngine.runAll32Scenarios() });
            return;
          }
        } catch (err: unknown) {
          if (err instanceof ProductionHardeningHttpError) {
            sendJson(err.statusCode, {
              status: 'error',
              code: err.errorCode,
              message: err.message,
            });
            return;
          }
          sendJson(500, {
            status: 'error',
            code: 'PRODUCTION_HARDENING_ERROR',
            message: err instanceof Error ? err.message : 'Error interno en Fase 101',
          });
          return;
        }
      }

      // -------------------------------------------------------------
      // 60. 404 No Encontrado
      // -------------------------------------------------------------"""

if "59.21 FASE 101" not in content:
    assert routes_marker in content, "routes_marker not found"
    content = content.replace(routes_marker, routes_block, 1)

with open('apps/api/src/main.ts', 'w', encoding='utf-8') as f:
    f.write(content)

print("Patched apps/api/src/main.ts with Fase 101 routes")
