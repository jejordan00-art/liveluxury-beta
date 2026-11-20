/**
 * apps/api/src/security-audit/security-audit-controller.test.ts
 * Pruebas unitarias para el controlador HTTP de seguridad, sanitización y diagnóstico QA - Fase 23.B
 */

import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import type { AuthSessionPayload } from '../auth/types.ts';
import { SecurityAuditController } from './security-audit-controller.ts';
import { SecurityAuditEngine } from './security-audit-engine.ts';

describe('Fase 23.B - Controlador HTTP de Auditoría de Seguridad y Diagnóstico QA', () => {
  let engine: SecurityAuditEngine;
  let controller: SecurityAuditController;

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

  const mockUnverified: AuthSessionPayload = {
    userId: 'usr_unverified',
    email: 'unverified@platform.test',
    role: 'VIEWER',
    isAgeVerified: false,
    country: 'CO',
  };

  beforeEach(() => {
    engine = new SecurityAuditEngine();
    controller = new SecurityAuditController(engine);
  });

  it('handleSanitizeContent valida autenticación, edad, inputs y neutraliza amenazas', () => {
    // 1. Sin sesión (401)
    const resNoAuth = controller.handleSanitizeContent(undefined, { content: 'test' });
    assert.equal(resNoAuth.status, 401);

    // 2. Sin verificación de edad (403)
    const resNoAge = controller.handleSanitizeContent(mockUnverified, { content: 'test' });
    assert.equal(resNoAge.status, 403);
    assert.equal((resNoAge.body as any).error.code, 'AGE_VERIFICATION_REQUIRED');

    // 3. Input inválido (400)
    const resBadInput = controller.handleSanitizeContent(mockViewer, {});
    assert.equal(resBadInput.status, 400);

    // 4. Sanitización exitosa con neutralización de XSS (200)
    const resValid = controller.handleSanitizeContent(mockViewer, {
      content: '<script>alert("xss")</script>Hola mundo',
    });
    assert.equal(resValid.status, 200);
    assert.equal((resValid.body as any).success, true);
    assert.equal((resValid.body as any).data.hasThreat, true);
    assert.ok(!(resValid.body as any).data.sanitized.includes('<script>'));
  });

  it('handleGetSecurityReport es exclusivo para rol ADMIN', () => {
    // 1. Sin sesión (401)
    const resNoAuth = controller.handleGetSecurityReport(undefined);
    assert.equal(resNoAuth.status, 401);

    // 2. Rol VIEWER denegado (403)
    const resViewer = controller.handleGetSecurityReport(mockViewer);
    assert.equal(resViewer.status, 403);
    assert.equal((resViewer.body as any).error.code, 'ADMIN_ROLE_REQUIRED');

    // 3. Rol ADMIN autorizado (200)
    const resAdmin = controller.handleGetSecurityReport(mockAdmin);
    assert.equal(resAdmin.status, 200);
    assert.equal((resAdmin.body as any).success, true);
    assert.equal((resAdmin.body as any).data.complianceStatus, 'COMPLIANT');
  });

  it('handleAuditHeaders y handleAuditPerformance auditan cabeceras y métricas exclusivamente para ADMIN', () => {
    // 1. handleAuditHeaders para VIEWER (403)
    const resHeadersViewer = controller.handleAuditHeaders(mockViewer, { headers: {} });
    assert.equal(resHeadersViewer.status, 403);

    // 2. handleAuditHeaders para ADMIN con cabeceras incompletas (200 con score bajo)
    const resHeadersAdmin = controller.handleAuditHeaders(mockAdmin, {
      headers: { 'X-Frame-Options': 'DENY' },
    });
    assert.equal(resHeadersAdmin.status, 200);
    assert.equal((resHeadersAdmin.body as any).data.passed, false);
    assert.ok((resHeadersAdmin.body as any).data.missingHeaders.includes('Content-Security-Policy'));

    // 3. handleAuditPerformance para ADMIN (200)
    const resPerfAdmin = controller.handleAuditPerformance(mockAdmin, {
      metrics: {
        ttfbMs: 150,
        lcpMs: 2000,
        clsScore: 0.01,
        webrtcLatencyMs: 300,
      },
    });
    assert.equal(resPerfAdmin.status, 200);
    assert.equal((resPerfAdmin.body as any).data.overallStatus, 'OPTIMAL');
  });

  it('handleCheckRateLimit controla la tasa de peticiones y emite 429 ante excesos', () => {
    const config = { windowMs: 2000, maxRequests: 2 };

    // Petición 1: 200
    const p1 = controller.handleCheckRateLimit({
      clientIp: '10.0.0.1',
      endpoint: '/api/auth/login',
      config,
    });
    assert.equal(p1.status, 200);
    assert.equal((p1.body as any).data.remaining, 1);

    // Petición 2: 200
    const p2 = controller.handleCheckRateLimit({
      clientIp: '10.0.0.1',
      endpoint: '/api/auth/login',
      config,
    });
    assert.equal(p2.status, 200);
    assert.equal((p2.body as any).data.remaining, 0);

    // Petición 3: 429 RATE_LIMIT_EXCEEDED
    const p3 = controller.handleCheckRateLimit({
      clientIp: '10.0.0.1',
      endpoint: '/api/auth/login',
      config,
    });
    assert.equal(p3.status, 429);
    assert.equal((p3.body as any).success, false);
    assert.equal((p3.body as any).error.code, 'RATE_LIMIT_EXCEEDED');
  });
});
