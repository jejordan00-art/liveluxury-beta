/**
 * apps/web/src/features/security-audit/security-audit-client.test.ts
 * Pruebas unitarias para el cliente frontend de auditoría de seguridad y QA - Fase 23.C
 */

import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';
import { SecurityAuditController } from '../../../../api/src/security-audit/security-audit-controller.ts';
import { SecurityAuditEngine } from '../../../../api/src/security-audit/security-audit-engine.ts';
import { SecurityAuditClient } from './security-audit-client.ts';

describe('Fase 23.C - Cliente Frontend de Auditoría de Seguridad, Diagnóstico y QA', () => {
  let engine: SecurityAuditEngine;
  let controller: SecurityAuditController;
  let client: SecurityAuditClient;

  const mockAdmin: AuthSessionPayload = {
    userId: 'usr_admin',
    email: 'admin@platform.test',
    role: 'ADMIN',
    isAgeVerified: true,
    country: 'CO',
  };

  const mockViewer: AuthSessionPayload = {
    userId: 'usr_viewer',
    email: 'viewer@platform.test',
    role: 'VIEWER',
    isAgeVerified: true,
    country: 'CO',
  };

  beforeEach(() => {
    engine = new SecurityAuditEngine();
    controller = new SecurityAuditController(engine);
    client = new SecurityAuditClient({ controller, session: mockAdmin });
  });

  it('sanitizeUserInput neutraliza amenazas y notifica reactivamente a los observadores', async () => {
    const violations: string[] = [];
    const unsubscribe = client.onViolation((v) => {
      violations.push(v);
    });

    const dirtyContent = '<script>alert("xss")</script>Texto de prueba con injection';
    const result = await client.sanitizeUserInput(dirtyContent);

    assert.ok(result);
    assert.equal(result.hasThreat, true);
    assert.ok(result.threatTypes.includes('XSS'));
    assert.ok(!result.sanitized.includes('<script>'));
    assert.ok(violations.length > 0);
    assert.ok(violations.some((v) => v.includes('XSS')));

    unsubscribe();
  });

  it('fetchSecurityReport restringe a ADMIN y emite alertas reactivas ante vulnerabilidades detectadas', async () => {
    // 1. Espectador no autorizado dispara onError
    let errorCaught = '';
    client.setSession(mockViewer);
    client.onError((err) => {
      errorCaught = err;
    });

    const unauthReport = await client.fetchSecurityReport();
    assert.equal(unauthReport, null);
    assert.ok(errorCaught.includes('rol de administrador'));

    // 2. Administrador autorizado consulta reporte con cabeceras incompletas
    client.setSession(mockAdmin);
    const violations: string[] = [];
    client.onViolation((v) => {
      violations.push(v);
    });

    const incompleteHeaders = {
      'X-Frame-Options': 'DENY',
    };
    const degradedMetrics = {
      ttfbMs: 350,
      lcpMs: 3200,
      clsScore: 0.08,
      webrtcLatencyMs: 800,
    };

    const report = await client.fetchSecurityReport(incompleteHeaders, degradedMetrics);
    assert.ok(report);
    assert.equal(report.headerSecurity.passed, false);
    assert.equal(report.performanceBudget.overallStatus, 'DEGRADED');
    assert.ok(violations.length >= 2);
  });

  it('auditClientHeaders y auditClientPerformance evalúan métricas individuales', async () => {
    const headerRes = await client.auditClientHeaders({
      'Content-Security-Policy': "default-src 'self'",
      'Strict-Transport-Security': 'max-age=31536000',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(self), microphone=(self)',
    });
    assert.ok(headerRes);
    assert.equal(headerRes.passed, true);

    const perfRes = await client.auditClientPerformance({
      ttfbMs: 120,
      lcpMs: 1700,
      clsScore: 0.01,
      webrtcLatencyMs: 220,
    });
    assert.ok(perfRes);
    assert.equal(perfRes.overallStatus, 'OPTIMAL');
  });

  it('checkEndpointRateLimit gestiona la cuota de peticiones', async () => {
    const config = { windowMs: 1000, maxRequests: 2 };

    const r1 = await client.checkEndpointRateLimit('/api/test', '127.0.0.1', config);
    assert.ok(r1);
    assert.equal(r1.allowed, true);
    assert.equal(r1.remaining, 1);

    const r2 = await client.checkEndpointRateLimit('/api/test', '127.0.0.1', config);
    assert.ok(r2);
    assert.equal(r2.allowed, true);
    assert.equal(r2.remaining, 0);

    const r3 = await client.checkEndpointRateLimit('/api/test', '127.0.0.1', config);
    assert.ok(r3);
    assert.equal(r3.allowed, false);
  });

  it('renderSecurityDashboardHtml cumple con los estándares WCAG 2.2 AA', async () => {
    const report = (await client.fetchSecurityReport({
      'Content-Security-Policy': "default-src 'self'",
      'Strict-Transport-Security': 'max-age=31536000',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(self), microphone=(self)',
    }))!;

    const html = client.renderSecurityDashboardHtml(report);
    assert.ok(html.includes('role="region"'));
    assert.ok(html.includes('aria-label="Panel de diagnóstico de seguridad y rendimiento QA"'));
    assert.ok(html.includes('role="status"'));
    assert.ok(html.includes('aria-live="polite"'));
    assert.ok(html.includes('Puntuación de Cabeceras'));
    assert.ok(html.includes('Latencia WebRTC'));
  });
});
