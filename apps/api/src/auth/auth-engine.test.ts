/**
 * apps/api/src/auth/auth-engine.test.ts
 * Pruebas unitarias para AuthEngine: emisión criptográfica, verificación HMAC y evaluación RBAC.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { AuthEngine } from './auth-engine.ts';
import type { AuthenticatedUser } from './types.ts';

test('Fase 9.A - Motor de autenticación backend y evaluador de permisos RBAC', async (t) => {
  const engine = new AuthEngine('test-secret-key-for-auth-engine-9a!!');

  const mockViewer: AuthenticatedUser = {
    id: 'user-v-1',
    email: 'carlos@demo.com',
    role: 'VIEWER',
    isAgeVerified: true,
    kycStatus: 'NOT_SUBMITTED',
    country: 'CO',
  };

  const mockModelApproved: AuthenticatedUser = {
    id: 'user-m-1',
    email: 'valentina@creators.com',
    role: 'MODEL',
    isAgeVerified: true,
    kycStatus: 'APPROVED',
    country: 'CO',
  };

  const mockModelPendingKyc: AuthenticatedUser = {
    id: 'user-m-2',
    email: 'nueva@creators.com',
    role: 'MODEL',
    isAgeVerified: true,
    kycStatus: 'UNDER_REVIEW',
    country: 'CO',
  };

  const mockAdmin: AuthenticatedUser = {
    id: 'user-a-1',
    email: 'admin@platform.com',
    role: 'ADMIN',
    isAgeVerified: true,
    kycStatus: 'APPROVED',
    country: 'CO',
  };

  await t.test('debe generar un token firmado válido y verificar su integridad', () => {
    const tokenResult = engine.createSessionToken(mockViewer);
    assert.ok(tokenResult.token.includes('.'));

    const verification = engine.verifySessionToken(tokenResult.token);
    assert.equal(verification.valid, true);
    assert.equal(verification.payload?.userId, 'user-v-1');
    assert.equal(verification.payload?.email, 'carlos@demo.com');
    assert.equal(verification.payload?.role, 'VIEWER');
  });

  await t.test('debe rechazar tokens con firmas alteradas o expiradas', () => {
    const tokenResult = engine.createSessionToken(mockViewer);
    const tamperedToken = `${tokenResult.token}tampered`;

    const verificationTampered = engine.verifySessionToken(tamperedToken);
    assert.equal(verificationTampered.valid, false);
    assert.match(verificationTampered.error ?? '', /Firma criptográfica inválida/);

    // Token con duración negativa para simular expiración
    const expiredTokenResult = engine.createSessionToken(mockViewer, -1000);
    const verificationExpired = engine.verifySessionToken(expiredTokenResult.token);
    assert.equal(verificationExpired.valid, false);
    assert.match(verificationExpired.error ?? '', /Token expirado/);
  });

  await t.test('debe evaluar permisos de espectador correctamente', () => {
    const session = engine.createSessionToken(mockViewer).user as any;
    session.issuedAt = Date.now();
    session.expiresAt = Date.now() + 10000;

    assert.equal(engine.evaluatePermission(session, 'READ_CATALOG').allowed, true);
    assert.equal(engine.evaluatePermission(session, 'SEND_TIP').allowed, true);
    assert.equal(engine.evaluatePermission(session, 'REQUEST_PRIVATE').allowed, true);

    const streamAttempt = engine.evaluatePermission(session, 'START_STREAM');
    assert.equal(streamAttempt.allowed, false);
    assert.equal(streamAttempt.statusCode, 403);
    assert.match(streamAttempt.error ?? '', /Acceso restringido exclusivamente a creadores/);
  });

  await t.test('debe permitir transmitir solo a creadores con KYC aprobado', () => {
    const sessionApproved = engine.createSessionToken(mockModelApproved).user as any;
    sessionApproved.issuedAt = Date.now();
    sessionApproved.expiresAt = Date.now() + 10000;

    const sessionPending = engine.createSessionToken(mockModelPendingKyc).user as any;
    sessionPending.issuedAt = Date.now();
    sessionPending.expiresAt = Date.now() + 10000;

    assert.equal(engine.evaluatePermission(sessionApproved, 'START_STREAM').allowed, true);
    assert.equal(engine.evaluatePermission(sessionApproved, 'ACCESS_STUDIO').allowed, true);

    const pendingAttempt = engine.evaluatePermission(sessionPending, 'START_STREAM');
    assert.equal(pendingAttempt.allowed, false);
    assert.equal(pendingAttempt.statusCode, 403);
    assert.match(pendingAttempt.error ?? '', /Transmisión bloqueada: KYC en revisión/);
  });

  await t.test('debe autorizar funciones de administración exclusivamente al rol ADMIN', () => {
    const adminSession = engine.createSessionToken(mockAdmin).user as any;
    adminSession.issuedAt = Date.now();
    adminSession.expiresAt = Date.now() + 10000;

    const viewerSession = engine.createSessionToken(mockViewer).user as any;
    viewerSession.issuedAt = Date.now();
    viewerSession.expiresAt = Date.now() + 10000;

    assert.equal(engine.evaluatePermission(adminSession, 'MANAGE_PLATFORM').allowed, true);
    assert.equal(engine.evaluatePermission(adminSession, 'AUDIT_LEDGER').allowed, true);

    const viewerAudit = engine.evaluatePermission(viewerSession, 'AUDIT_LEDGER');
    assert.equal(viewerAudit.allowed, false);
    assert.equal(viewerAudit.statusCode, 403);
  });
});
