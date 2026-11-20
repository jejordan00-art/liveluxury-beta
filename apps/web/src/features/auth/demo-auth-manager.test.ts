import test from 'node:test';
import assert from 'node:assert/strict';
import { DemoAuthManager, PRESET_DEMO_USERS } from './demo-auth-manager.ts';

test('Fase 4.C - Pruebas de integración de autenticación DEMO y selector de perfiles', async (t) => {
  const auth = new DemoAuthManager();

  await t.test('loginWithPreset asigna perfil VIEWER con 500 créditos TEST y mayoría de edad', () => {
    const session = auth.loginWithPreset('VIEWER');
    assert.equal(session.role, 'VIEWER');
    assert.equal(session.tokenBalance, 500);
    assert.equal(session.isAdult, true);
    assert.equal(session.isDemoAccount, true);
    assert.equal(auth.getSession()?.userId, PRESET_DEMO_USERS.VIEWER.userId);
  });

  await t.test('loginWithPreset permite cambiar instantáneamente a perfil MODEL con KYC aprobado', () => {
    const session = auth.loginWithPreset('MODEL');
    assert.equal(session.role, 'MODEL');
    assert.equal(session.kycApproved, true);
    assert.equal(session.displayName, 'Valeria R. (Modelo Verificada)');
    assert.equal(auth.getSession()?.role, 'MODEL');
  });

  await t.test('loginWithPreset permite asumir perfil ADMIN con permisos de supervisión', () => {
    const session = auth.loginWithPreset('ADMIN');
    assert.equal(session.role, 'ADMIN');
    assert.equal(session.email, 'admin.seguridad@plataforma.co');
  });

  await t.test('loginWithCredentials rechaza correo inválido con mensaje de error limpio', () => {
    const res = auth.loginWithCredentials({
      email: 'correo-sin-arroba',
      password: 'password123',
    });

    assert.equal(res.success, false);
    assert.match(res.error || '', /correo electrónico válido/);
  });

  await t.test('logout limpia por completo la sesión activa', () => {
    auth.loginWithPreset('VIEWER');
    assert.notEqual(auth.getSession(), null);

    auth.logout();
    assert.equal(auth.getSession(), null);
  });
});
