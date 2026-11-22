import sys

with open('apps/api/src/main.ts', 'r', encoding='utf-8') as f:
    code = f.read()

import_target = "import { controlledBetaLaunchEngine } from './controlled-beta/controlled-beta-engine.ts';"
new_import = import_target + "\nimport { productionOperationsEngine } from './production-ops/production-ops-engine.ts';"

if import_target in code and 'productionOperationsEngine' not in code:
    code = code.replace(import_target, new_import, 1)
    print('Added import to main.ts')

route_anchor = "      // -------------------------------------------------------------\n      // 55. 404 No Encontrado"
prod_routes = '''      // -------------------------------------------------------------
      // 55. FASE 49: PRODUCTION OPERATIONS & COMMERCIAL LAUNCH 30.0
      // -------------------------------------------------------------
      if (pathname === '/api/v1/production-ops/overview' && req.method === 'GET') {
        const overview = productionOperationsEngine.getProductionOverview();
        sendJson(200, { status: 'ok', data: overview });
        return;
      }

      if (pathname === '/api/v1/production-ops/infrastructure' && req.method === 'GET') {
        const nodes = productionOperationsEngine.getInfrastructureNodes();
        sendJson(200, { status: 'ok', data: nodes });
        return;
      }

      if (pathname === '/api/v1/production-ops/mvp-features' && req.method === 'GET') {
        const features = productionOperationsEngine.getCommercialMVPFeatures();
        sendJson(200, { status: 'ok', data: features });
        return;
      }

      if (pathname === '/api/v1/production-ops/capacity/check' && req.method === 'POST') {
        const body = JSON.parse(await readBody());
        const admission = productionOperationsEngine.checkCapacityAdmission(
          parseInt(body.viewers || '0', 10),
          parseInt(body.rooms || '0', 10)
        );
        sendJson(200, { status: 'ok', data: admission });
        return;
      }

      if (pathname === '/api/v1/production-ops/releases' && req.method === 'GET') {
        const releases = productionOperationsEngine.getReleases();
        sendJson(200, { status: 'ok', data: releases });
        return;
      }

      if (pathname === '/api/v1/production-ops/releases' && req.method === 'POST') {
        const body = JSON.parse(await readBody());
        const rel = productionOperationsEngine.registerRelease(body);
        sendJson(201, { status: 'ok', data: rel });
        return;
      }

      if (pathname === '/api/v1/production-ops/releases/rollback' && req.method === 'POST') {
        const body = JSON.parse(await readBody());
        const res = productionOperationsEngine.triggerEmergencyRollback(body.version, body.reason);
        sendJson(200, { status: 'ok', data: res });
        return;
      }

      if (pathname === '/api/v1/production-ops/runbooks' && req.method === 'GET') {
        const runbooks = productionOperationsEngine.getRunbooks();
        sendJson(200, { status: 'ok', data: runbooks });
        return;
      }

      if (pathname === '/api/v1/production-ops/costs' && req.method === 'GET') {
        const costs = productionOperationsEngine.getCostCenterSummary();
        sendJson(200, { status: 'ok', data: costs });
        return;
      }

      if (pathname === '/api/v1/production-ops/incidents' && req.method === 'GET') {
        const incidents = productionOperationsEngine.getIncidents();
        sendJson(200, { status: 'ok', data: incidents });
        return;
      }

      if (pathname === '/api/v1/production-ops/incidents' && req.method === 'POST') {
        const body = JSON.parse(await readBody());
        const inc = productionOperationsEngine.createIncident(body);
        sendJson(201, { status: 'ok', data: inc });
        return;
      }

      if (pathname === '/api/v1/production-ops/incidents/resolve' && req.method === 'POST') {
        const body = JSON.parse(await readBody());
        const inc = productionOperationsEngine.resolveIncident(body.id, body.notes);
        sendJson(200, { status: 'ok', data: inc });
        return;
      }

      if (pathname === '/api/v1/production-ops/launch-gate' && req.method === 'GET') {
        const gate = productionOperationsEngine.evaluateLaunchGate();
        sendJson(200, { status: 'ok', data: gate });
        return;
      }

      if (pathname === '/api/v1/production-ops/launch-gate/sign-off' && req.method === 'POST') {
        const body = JSON.parse(await readBody());
        const res = productionOperationsEngine.signOffLaunchGate(body.officerName, body.role);
        sendJson(200, { status: 'ok', data: res });
        return;
      }

'''

if route_anchor in code and '/api/v1/production-ops/overview' not in code:
    code = code.replace(route_anchor, prod_routes + route_anchor, 1)
    print('Added production-ops routes to main.ts')

with open('apps/api/src/main.ts', 'w', encoding='utf-8') as f:
    f.write(code)

print('main.ts updated successfully.')
