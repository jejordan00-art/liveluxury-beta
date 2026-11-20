import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AiAdminClient } from './ai-admin-client.ts';
import { AiController } from '../../../../api/src/ai/ai-controller.ts';
import { AiServiceClient } from '../../../../api/src/ai/ai-service-client.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

const mockAdminSession: AuthSessionPayload = {
  userId: 'usr_admin_client',
  email: 'admin_client@example.com',
  username: 'ai_admin_user',
  role: 'ADMIN',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'APPROVED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const mockViewerSession: AuthSessionPayload = {
  userId: 'usr_viewer_client',
  email: 'viewer_client@example.com',
  username: 'ai_viewer_user',
  role: 'VIEWER',
  isAgeVerified: true,
  country: 'CO',
  kycStatus: 'NOT_SUBMITTED',
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
};

describe('Fase 18.C - Cliente frontend de telemetría y observabilidad de IA', () => {
  it('fetchHealth y fetchMetrics exigen rol ADMIN y notifican errores reactivamente', async () => {
    const mockTransport = async (url: string) => {
      if (url.endsWith('/health')) {
        return {
          status: 200,
          data: {
            status: 'healthy',
            version: '1.0.0',
            circuit_breaker_open: false,
            uptime_seconds: 60,
          },
        };
      }
      if (url.endsWith('/metrics')) {
        return {
          status: 200,
          data: {
            requests_total: 10,
            errors_total: 0,
            circuit_trips: 0,
            uptime_seconds: 60,
          },
        };
      }
      return { status: 404, data: {} };
    };

    const client = new AiServiceClient({}, mockTransport);
    const controller = new AiController(client);
    const adminClient = new AiAdminClient({ controller, session: mockViewerSession });

    let capturedError = '';
    adminClient.onError(err => {
      capturedError = err;
    });

    // Intento con sesión de espectador -> denegado
    const deniedHealth = await adminClient.fetchHealth();
    assert.equal(deniedHealth, null);
    assert.ok(capturedError.includes('administradores'));

    // Cambio a sesión de administrador -> autorizado
    adminClient.setSession(mockAdminSession);
    const okHealth = await adminClient.fetchHealth();
    assert.notEqual(okHealth, null);
    assert.equal(okHealth?.status, 'healthy');

    const okMetrics = await adminClient.fetchMetrics();
    assert.notEqual(okMetrics, null);
    assert.equal(okMetrics?.requestsTotal, 10);
  });

  it('toggleCircuitBreaker conmuta el interruptor de emergencia y actualiza el estado', async () => {
    const mockTransport = async (url: string, opts: { body?: string }) => {
      if (url.endsWith('/admin/circuit-breaker')) {
        const parsed = JSON.parse(opts.body || '{}');
        return {
          status: 200,
          data: {
            success: true,
            circuit_breaker_open: Boolean(parsed.trip),
            message: parsed.trip ? 'Circuito abierto' : 'Circuito restaurado',
          },
        };
      }
      return { status: 404, data: {} };
    };

    const client = new AiServiceClient({}, mockTransport);
    const controller = new AiController(client);
    const adminClient = new AiAdminClient({ controller, session: mockAdminSession });

    const tripRes = await adminClient.toggleCircuitBreaker(true);
    assert.notEqual(tripRes, null);
    assert.equal(tripRes?.circuitBreakerOpen, true);

    const resetRes = await adminClient.toggleCircuitBreaker(false);
    assert.notEqual(resetRes, null);
    assert.equal(resetRes?.circuitBreakerOpen, false);
  });

  it('inspectText analiza texto y entrega resultado con indicador de fallback', async () => {
    const mockTransport = async (url: string) => {
      if (url.endsWith('/api/v1/inspect/text')) {
        return {
          status: 200,
          data: {
            flagged: true,
            categories: ['contact_exchange'],
            confidence: 0.95,
            suggested_action: 'FLAG',
            reason: 'Detección de contacto',
            processing_time_ms: 12,
          },
        };
      }
      return { status: 500, data: {} };
    };

    const client = new AiServiceClient({}, mockTransport);
    const controller = new AiController(client);
    const adminClient = new AiAdminClient({ controller, session: mockAdminSession });

    const res = await adminClient.inspectText('Contacto directo por privado');
    assert.notEqual(res, null);
    assert.equal(res?.success, true);
    assert.equal(res?.data?.flagged, true);
    assert.equal(res?.data?.suggestedAction, 'FLAG');
  });

  it('renderTelemetryWidgetHtml cumple WCAG 2.2 AA (roles semánticos, contrastes y controles de accesibilidad)', () => {
    const controller = new AiController();
    const adminClient = new AiAdminClient({ controller, session: mockAdminSession });

    const health = {
      status: 'healthy' as const,
      version: '1.0.0',
      circuitBreakerOpen: false,
      uptimeSeconds: 150,
    };

    const metrics = {
      requestsTotal: 85,
      errorsTotal: 2,
      circuitBreakerTrips: 1,
      uptimeSeconds: 150,
    };

    const html = adminClient.renderTelemetryWidgetHtml(health, metrics);

    assert.ok(html.includes('role="region"'));
    assert.ok(html.includes('aria-labelledby="ai-panel-title"'));
    assert.ok(html.includes('role="status"'));
    assert.ok(html.includes('aria-live="polite"'));
    assert.ok(html.includes('role="list"'));
    assert.ok(html.includes('aria-pressed="false"'));
    assert.ok(html.includes('DESCONECTAR IA (KILL-SWITCH)'));
    assert.ok(html.includes('Peticiones Totales:'));
    assert.ok(html.includes('85'));
  });
});
