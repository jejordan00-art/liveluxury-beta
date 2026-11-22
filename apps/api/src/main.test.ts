/**
 * apps/api/src/main.test.ts
 * Pruebas de integración HTTP del servidor principal y montaje de controladores
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootstrap } from './main.ts';

test('LiveLuxury API - Arranque y Enrutamiento HTTP de Controladores Montados', async (t) => {
  const { server, port } = await bootstrap(0);
  const baseUrl = `http://127.0.0.1:${port}`;

  t.after(() => {
    server.close();
  });

  await t.test('GET /health responde 200 con estado de salud del sistema', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.service, 'api-core');
  });

  await t.test('GET /api/v1/creators retorna directorio de creadores autorizados', async () => {
    const res = await fetch(`${baseUrl}/api/v1/creators`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data.items));
  });

  await t.test('GET /api/v1/ledger/balance sin token exige autenticación (401)', async () => {
    const res = await fetch(`${baseUrl}/api/v1/ledger/balance`);
    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'UNAUTHORIZED');
  });

  await t.test('POST /api/v1/compliance/age-region valida mayoría de edad y territorio', async () => {
    const res = await fetch(`${baseUrl}/api/v1/compliance/age-region`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        birthDateIso: '2000-01-01',
        countryCode: 'CO',
      }),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.allowed, true);
  });

  await t.test('GET /api/v1/launch-readiness/overview retorna estado v28.0 y 1042 tests', async () => {
    const res = await fetch(`${baseUrl}/api/v1/launch-readiness/overview`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.data.version, 'v28.0');
    assert.equal(body.data.totalFasesAuditadas, 47);
    assert.equal(body.data.totalPruebasAutomatizadas, 1042);
  });

  await t.test('GET /api/v1/launch-readiness/go-no-go retorna dictamen oficial', async () => {
    const res = await fetch(`${baseUrl}/api/v1/launch-readiness/go-no-go`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.data.dictamenComercialAbierto, 'NO-GO');
    assert.equal(body.data.dictamenBetaCerrada, 'GO CONDICIONADO');
  });

  await t.test('GET /api/v1/controlled-beta/overview retorna estado STAGE_3_CONTROLLED_BETA_ACTIVE', async () => {
    const res = await fetch(`${baseUrl}/api/v1/controlled-beta/overview`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.data.status, 'STAGE_3_CONTROLLED_BETA_ACTIVE');
    assert.ok(body.data.cohortsCount >= 5);
  });

  await t.test('GET /api/v1/controlled-beta/cohorts retorna 5 cohortes', async () => {
    const res = await fetch(`${baseUrl}/api/v1/controlled-beta/cohorts`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.data.length, 5);
  });

  await t.test('GET /api/v1/controlled-beta/exit-decision evalúa criterios de salida', async () => {
    const res = await fetch(`${baseUrl}/api/v1/controlled-beta/exit-decision`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.data.verdict, 'GO PARA BETA PRIVADA LIMITADA');
  });

  await t.test('Ruta inexistente retorna 404 ROUTE_NOT_FOUND', async () => {
    const res = await fetch(`${baseUrl}/api/v1/ruta-inexistente`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.code, 'ROUTE_NOT_FOUND');
  });
});
