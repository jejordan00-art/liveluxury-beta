import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AiController } from './ai-controller.ts';
import { AiServiceClient } from './ai-service-client.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

const mockAdminSession: AuthSessionPayload = {
  userId: 'usr_admin_ai',
  email: 'admin_ai@example.com',
  username: 'ai_operator',
  role: 'ADMIN',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockViewerSession: AuthSessionPayload = {
  userId: 'usr_viewer_ai',
  email: 'viewer_ai@example.com',
  username: 'ai_viewer',
  role: 'VIEWER',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'NOT_SUBMITTED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockUnverifiedSession: AuthSessionPayload = {
  ...mockViewerSession,
  userId: 'usr_unverified_ai',
  isAgeVerified: false,
};

describe('Fase 18.B - Controlador HTTP de IA: Autenticación, Métricas y Circuit Breaker', () => {
  it('handleGetHealth exige sesión (401), rol ADMIN (403) y responde 200 a administradores', async () => {
    const mockTransport = async (url: string) => {
      if (url.endsWith('/health')) {
        return {
          status: 200,
          data: {
            status: 'healthy',
            version: '1.0.0',
            circuit_breaker_open: false,
            uptime_seconds: 50,
          },
        };
      }
      return { status: 404, data: {} };
    };

    const client = new AiServiceClient({}, mockTransport);
    const controller = new AiController(client);

    // Sin sesión
    const noAuth = await controller.handleGetHealth(undefined);
    assert.equal(noAuth.status, 401);
    assert.equal(noAuth.body.success, false);

    // Rol espectador
    const forbidden = await controller.handleGetHealth(mockViewerSession);
    assert.equal(forbidden.status, 403);
    assert.equal(forbidden.body.success, false);

    // Administrador
    const ok = await controller.handleGetHealth(mockAdminSession);
    assert.equal(ok.status, 200);
    assert.equal(ok.body.success, true);
    if (ok.body.success) {
      assert.equal(ok.body.data.status, 'healthy');
      assert.equal(ok.body.data.circuitBreakerOpen, false);
    }
  });

  it('handleGetMetrics exige rol ADMIN y retorna estadísticas operativas', async () => {
    const mockTransport = async (url: string) => {
      if (url.endsWith('/metrics')) {
        return {
          status: 200,
          data: {
            requests_total: 42,
            errors_total: 1,
            circuit_trips: 0,
            uptime_seconds: 300,
          },
        };
      }
      return { status: 500, data: {} };
    };

    const client = new AiServiceClient({}, mockTransport);
    const controller = new AiController(client);

    const forbidden = await controller.handleGetMetrics(mockViewerSession);
    assert.equal(forbidden.status, 403);

    const ok = await controller.handleGetMetrics(mockAdminSession);
    assert.equal(ok.status, 200);
    assert.equal(ok.body.success, true);
    if (ok.body.success) {
      assert.equal(ok.body.data.requestsTotal, 42);
      assert.equal(ok.body.data.errorsTotal, 1);
    }
  });

  it('handleToggleCircuitBreaker valida input (400) y conmuta estado de emergencia para ADMIN', async () => {
    const mockTransport = async (url: string, opts: { body?: string }) => {
      if (url.endsWith('/admin/circuit-breaker')) {
        const parsed = JSON.parse(opts.body || '{}');
        return {
          status: 200,
          data: {
            success: true,
            circuit_breaker_open: Boolean(parsed.trip),
            message: parsed.trip ? 'Circuito abierto' : 'Circuito cerrado',
          },
        };
      }
      return { status: 404, data: {} };
    };

    const client = new AiServiceClient({}, mockTransport);
    const controller = new AiController(client);

    // Parámetro inválido
    const invalid = await controller.handleToggleCircuitBreaker(mockAdminSession, undefined);
    assert.equal(invalid.status, 400);

    // Activar circuit breaker
    const tripRes = await controller.handleToggleCircuitBreaker(mockAdminSession, true);
    assert.equal(tripRes.status, 200);
    if (tripRes.body.success) {
      assert.equal(tripRes.body.data.circuitBreakerOpen, true);
    }

    // Resetear circuit breaker
    const resetRes = await controller.handleToggleCircuitBreaker(mockAdminSession, false);
    assert.equal(resetRes.status, 200);
    if (resetRes.body.success) {
      assert.equal(resetRes.body.data.circuitBreakerOpen, false);
    }
  });

  it('handleInspectText valida autenticación, mayoría de edad, inputs y aplica fallback', async () => {
    const mockTransport = async (url: string) => {
      if (url.endsWith('/api/v1/inspect/text')) {
        return {
          status: 200,
          data: {
            flagged: false,
            categories: [],
            confidence: 0.98,
            suggested_action: 'ALLOW',
            reason: 'Texto seguro',
            processing_time_ms: 10,
          },
        };
      }
      return { status: 500, data: {} };
    };

    const client = new AiServiceClient({}, mockTransport);
    const controller = new AiController(client);

    // No autenticado
    const noAuth = await controller.handleInspectText(undefined, { text: 'hola' });
    assert.equal(noAuth.status, 401);

    // Sin mayoría de edad verificada
    const unverified = await controller.handleInspectText(mockUnverifiedSession, { text: 'hola' });
    assert.equal(unverified.status, 403);
    if (!unverified.body.success) {
      assert.equal(unverified.body.error.code, 'AGE_VERIFICATION_REQUIRED');
    }

    // Texto vacío
    const emptyText = await controller.handleInspectText(mockViewerSession, { text: '   ' });
    assert.equal(emptyText.status, 400);

    // Texto válido con respuesta exitosa de IA
    const ok = await controller.handleInspectText(mockViewerSession, { text: 'Excelente transmisión' });
    assert.equal(ok.status, 200);
    if (ok.body.success) {
      assert.equal(ok.body.data.fallbackUsed, false);
      assert.equal(ok.body.data.data?.suggestedAction, 'ALLOW');
    }
  });
});
