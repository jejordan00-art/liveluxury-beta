/**
 * apps/api/src/auth/auth-controller.test.ts
 * Pruebas unitarias para AuthService y AuthController: login, cookies seguras, me y logout.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { AuthService } from './auth-service.ts';
import { AuthController } from './auth-controller.ts';

test('Fase 9.B - Servicio y controlador de autenticación NestJS con cookies seguras', async (t) => {
  const service = new AuthService('test-secret-for-controller-9b!!');
  const controller = new AuthController(service);

  await t.test('debe rechazar login con email vacío con 400 INVALID_INPUT', () => {
    const res = controller.handleLogin({});
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal((res.body as any).error.code, 'INVALID_INPUT');
  });

  await t.test('debe rechazar login de usuario no registrado o clave incorrecta con 401 (sin revelar cuál) AUTH_FAILED', () => {
    const res = controller.handleLogin({ email: 'inexistente@correo.com', password: 'cualquier-clave-123' });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
    assert.match((res.body as any).error.message, /Credenciales inválidas/);
  });

  await t.test('debe permitir login válido de VIEWER y emitir cookie HttpOnly', () => {
    const res = controller.handleLogin({ email: 'viewer@demo.com', password: 'demo-pass-2026' });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal((res.body as any).data.user.role, 'VIEWER');
    assert.ok(res.setCookieHeader);
    assert.match(res.setCookieHeader, /platform_session=/);
    assert.match(res.setCookieHeader, /HttpOnly/);
    assert.match(res.setCookieHeader, /SameSite=lax/);
  });

  await t.test('debe responder el perfil actual en handleMe con token válido', () => {
    const loginRes = controller.handleLogin({ email: 'model@demo.com', password: 'demo-pass-2026' });
    const token = (loginRes.body as any).data.token;

    const meRes = controller.handleMe(token);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.success, true);
    assert.equal((meRes.body as any).data.email, 'model@demo.com');
    assert.equal((meRes.body as any).data.role, 'MODEL');
    assert.equal((meRes.body as any).data.kycStatus, 'APPROVED');
  });

  await t.test('debe rechazar handleMe sin token o con token alterado', () => {
    const noTokenRes = controller.handleMe(undefined);
    assert.equal(noTokenRes.status, 401);
    assert.equal((noTokenRes.body as any).error.code, 'UNAUTHORIZED');

    const invalidRes = controller.handleMe('token.invalido.falso');
    assert.equal(invalidRes.status, 401);
    assert.equal((invalidRes.body as any).error.code, 'SESSION_EXPIRED');
  });

  await t.test('debe ejecutar logout y emitir cabecera para expirar cookie', () => {
    const logoutRes = controller.handleLogout();
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutRes.body.success, true);
    assert.match(logoutRes.clearCookieHeader, /platform_session=;/);
    assert.match(logoutRes.clearCookieHeader, /Max-Age=0/);
  });

  await t.test('debe bloquear temporalmente tras 5 intentos fallidos y registrar auditoría sin secretos', () => {
    const bruteService = new AuthService('test-secret-for-brute-force-9b!');
    const targetEmail = 'viewer@demo.com';
    for (let i = 0; i < 5; i++) {
      const failRes = bruteService.login(targetEmail, 'clave-incorrecta');
      assert.equal(failRes.success, false);
    }
    const lockedRes = bruteService.login(targetEmail, 'demo-pass-2026');
    assert.equal(lockedRes.success, false);
    assert.match(lockedRes.error || '', /bloqueada temporalmente/i);

    const auditLogs = bruteService.getLoginAuditLog();
    assert.ok(auditLogs.length >= 6);
    const serialized = JSON.stringify(auditLogs);
    assert.doesNotMatch(serialized, /clave-incorrecta/);
    assert.doesNotMatch(serialized, /demo-pass-2026/);
    assert.match(serialized, /vi\*\*\*@demo\.com/);
  });

  await t.test('debe invalidar token revocado mediante revokeToken', () => {
    const revService = new AuthService('test-secret-for-revoke-token!!');
    const loginRes = revService.login('model@demo.com', 'demo-pass-2026');
    assert.equal(loginRes.success, true);
    const token = loginRes.data?.token || '';
    assert.ok(token);
    assert.equal(revService.verifySessionToken(token).valid, true);
    revService.revokeToken(token);
    assert.equal(revService.verifySessionToken(token).valid, false);
    const meAfterRevoke = revService.getMe(token);
    assert.equal(meAfterRevoke.success, false);
  });

  await t.test('debe invalidar sesión previa al cambiar rol o suspender cuenta', () => {
    const iamService = new AuthService('test-secret-for-role-change-iam!');
    const loginRes = iamService.login('model@demo.com', 'demo-pass-2026');
    assert.equal(loginRes.success, true);
    const token = loginRes.data?.token || '';
    assert.equal(iamService.verifySessionToken(token).valid, true);

    assert.equal(iamService.updateUserRole('model@demo.com', 'VIEWER', 'superadmin-1'), true);
    const afterRoleChange = iamService.verifySessionToken(token);
    assert.equal(afterRoleChange.valid, false);

    assert.equal(iamService.suspendUser('viewer@demo.com', 'admin-1'), true);
    const suspendedLogin = iamService.login('viewer@demo.com', 'demo-pass-2026');
    assert.equal(suspendedLogin.success, false);
    assert.match(suspendedLogin.error || '', /suspendida/i);
  });
});
