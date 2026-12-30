import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AiServiceClient } from './ai-service-client.ts';

describe('Fase 18.A - Cliente resiliente NestJS para servicio de IA', () => {
  it('inicializa con configuración segura y circuito cerrado', () => {
    const client = new AiServiceClient();
    const config = client.getConfig();

    assert.equal(config.timeoutMs, 500);
    assert.equal(config.circuitBreakerThreshold, 3);
    assert.equal(client.getCircuitBreakerStatus().isOpen, false);
    assert.equal(client.getCircuitBreakerStatus().failureCount, 0);
  });

  it('ejecuta peticiones exitosas a través del adaptador y resetea fallos', async () => {
    const mockTransport = async (url: string) => {
      if (url.endsWith('/health')) {
        return {
          status: 200,
          data: {
            status: 'healthy',
            version: '1.0.0',
            circuitBreakerOpen: false,
            uptimeSeconds: 120,
          },
        };
      }
      return { status: 404, data: {} };
    };

    const client = new AiServiceClient({}, mockTransport);
    const health = await client.checkHealth();

    assert.equal(health.status, 'healthy');
    assert.equal(health.version, '1.0.0');
    assert.equal(health.circuitBreakerOpen, false);
  });

  it('inspecciona texto con éxito cuando el microservicio responde correctamente', async () => {
    const mockTransport = async (url: string, opts: { body?: string }) => {
      if (url.endsWith('/api/v1/inspect/text')) {
        const parsed = JSON.parse(opts.body || '{}');
        return {
          status: 200,
          data: {
            flagged: parsed.text.includes('contacto directo'),
            categories: parsed.text.includes('contacto directo') ? ['contact_exchange'] : [],
            confidence: 0.95,
            suggestedAction: parsed.text.includes('contacto directo') ? 'FLAG' : 'ALLOW',
            reason: 'Evaluación heurística asistida.',
            processingTimeMs: 15,
          },
        };
      }
      return { status: 500, data: {} };
    };

    const client = new AiServiceClient({}, mockTransport);
    const res = await client.inspectText({ text: 'Hola a todos en la sala', context: 'chat' });

    assert.equal(res.success, true);
    assert.equal(res.fallbackUsed, false);
    assert.equal(res.data?.flagged, false);
    assert.equal(res.data?.suggestedAction, 'ALLOW');
  });

  it('aplica fallback elegante ante error del microservicio y abre el circuit breaker tras 3 fallos consecutivos', async () => {
    const failingTransport = async () => {
      throw new Error('Servicio de IA inalcanzable');
    };

    const client = new AiServiceClient({ circuitBreakerThreshold: 3 }, failingTransport);

    // Fallo 1
    const r1 = await client.inspectText({ text: 'test 1' }, 'ALLOW');
    assert.equal(r1.success, true);
    assert.equal(r1.fallbackUsed, true);
    assert.equal(client.getCircuitBreakerStatus().failureCount, 1);
    assert.equal(client.getCircuitBreakerStatus().isOpen, false);

    // Fallo 2
    const r2 = await client.inspectText({ text: 'test 2' }, 'BLOCK');
    assert.equal(r2.success, true);
    assert.equal(r2.fallbackUsed, true);
    assert.equal(r2.data?.suggestedAction, 'BLOCK');
    assert.equal(client.getCircuitBreakerStatus().failureCount, 2);

    // Fallo 3 -> Se abre el circuit breaker
    const r3 = await client.inspectText({ text: 'test 3' }, 'FLAG');
    assert.equal(r3.success, true);
    assert.equal(r3.fallbackUsed, true);
    assert.equal(client.getCircuitBreakerStatus().isOpen, true);

    // Siguiente llamada: no intenta red, degrada de inmediato
    const r4 = await client.inspectText({ text: 'test 4' });
    assert.equal(r4.fallbackUsed, true);
    assert.ok(r4.data?.reason?.includes('Circuit Breaker'));
  });

  it('tripCircuitBreaker y resetCircuitBreaker permiten control manual administrativo', () => {
    const client = new AiServiceClient();
    assert.equal(client.getCircuitBreakerStatus().isOpen, false);

    client.tripCircuitBreaker();
    assert.equal(client.getCircuitBreakerStatus().isOpen, true);

    client.resetCircuitBreaker();
    assert.equal(client.getCircuitBreakerStatus().isOpen, false);
    assert.equal(client.getCircuitBreakerStatus().failureCount, 0);
  });

  it('rechaza clave de respaldo en NODE_ENV=production cuando falta INTERNAL_AI_API_KEY', () => {
    const prevEnv = process.env.NODE_ENV;
    const prevKey = process.env.INTERNAL_AI_API_KEY;
    process.env.NODE_ENV = 'production';
    delete process.env.INTERNAL_AI_API_KEY;
    try {
      assert.throws(() => new AiServiceClient(), /INTERNAL_AI_API_KEY_REQUIRED_IN_PRODUCTION/);
    } finally {
      if (prevEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = prevEnv;
      if (prevKey !== undefined) process.env.INTERNAL_AI_API_KEY = prevKey;
    }
  });
});
