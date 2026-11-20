import test from 'node:test';
import assert from 'node:assert/strict';
import { HealthService } from './health.service.ts';
import { WebApiClient } from '../../../web/src/lib/api-client.ts';

test('Fase 1.B - Flujo vertical compartido entre API y Web', async (t) => {
  const healthService = new HealthService();
  const webClient = new WebApiClient();

  await t.test('API genera envelope de salud OK y Web lo interpreta correctamente', () => {
    const apiResponse = healthService.checkHealth({ dbConnected: true, redisConnected: true });
    assert.equal(apiResponse.success, true);
    assert.equal(apiResponse.data?.status, 'ok');

    const clientState = webClient.handleHealthResponse(apiResponse);
    assert.equal(clientState.error, null);
    assert.equal(clientState.isDegraded, false);
    assert.equal(clientState.data?.services.database, 'connected');
    assert.equal(clientState.data?.services.redis, 'connected');
  });

  await t.test('API detecta degradación de base de datos y Web refleja estado degradado', () => {
    const degradedResponse = healthService.checkHealth({ dbConnected: false, redisConnected: true });
    assert.equal(degradedResponse.success, true);
    assert.equal(degradedResponse.data?.status, 'degraded');

    const clientState = webClient.handleHealthResponse(degradedResponse);
    assert.equal(clientState.error, null);
    assert.equal(clientState.isDegraded, true);
    assert.equal(clientState.data?.services.database, 'disconnected');
  });

  await t.test('API genera envelope de error estructurado y Web muestra mensaje amigable', () => {
    const errorResponse = healthService.simulateError('ERR_INTERNAL_FAULT');
    assert.equal(errorResponse.success, false);
    assert.equal(errorResponse.error?.code, 'ERR_INTERNAL_FAULT');
    assert.equal(errorResponse.error?.statusCode, 500);

    const clientState = webClient.handleHealthResponse(errorResponse as any);
    assert.equal(clientState.data, null);
    assert.equal(clientState.error, 'Ha ocurrido un problema al procesar la solicitud en el servidor.');
  });
});
