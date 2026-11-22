import sys

with open('apps/api/src/main.test.ts', 'r', encoding='utf-8') as f:
    code = f.read()

target = "  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {"
new_tests = '''  await t.test('GET /api/v1/production-ops/overview retorna estado operativo y 5 nodos', async () => {
    const res = await fetch(`${baseUrl}/api/v1/production-ops/overview`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.data.totalNodes, 5);
    assert.equal(body.data.healthyNodes, 5);
    assert.equal(body.data.realMoneyBlocked, true);
    assert.equal(body.data.testsPassing, 1061);
  });

  await t.test('GET /api/v1/production-ops/infrastructure retorna lista de nodos con roles', async () => {
    const res = await fetch(`${baseUrl}/api/v1/production-ops/infrastructure`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.data.length, 5);
    const roles = body.data.map((n: any) => n.role);
    assert.ok(roles.includes('API_GATEWAY'));
    assert.ok(roles.includes('WEBRTC_SFU'));
  });

  await t.test('GET /api/v1/production-ops/mvp-features verifica 16 características con pagos bloqueados', async () => {
    const res = await fetch(`${baseUrl}/api/v1/production-ops/mvp-features`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.data.length, 16);
    const moneyFeat = body.data.find((f: any) => f.id === 'f-pay');
    assert.equal(moneyFeat.status, 'BLOQUEADO');
  });

  await t.test('GET /api/v1/production-ops/launch-gate evalúa criterios de pase a producción', async () => {
    const res = await fetch(`${baseUrl}/api/v1/production-ops/launch-gate`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.data.allChecksPassed, true);
    assert.equal(body.data.status, 'GO_CONDICIONADO_MVP');
  });

  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {'''

if target in code and '/api/v1/production-ops/overview' not in code:
    code = code.replace(target, new_tests, 1)
    with open('apps/api/src/main.test.ts', 'w', encoding='utf-8') as f:
        f.write(code)
    print('main.test.ts updated successfully with Fase 49 tests.')
else:
    print('Target not found or tests already present.')
