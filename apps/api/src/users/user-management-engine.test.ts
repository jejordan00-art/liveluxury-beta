/**
 * apps/api/src/users/user-management-engine.test.ts
 * Pruebas automatizadas del Paso 3: Sistema de Usuarios, Modelos, Paneles y Verificaciones
 */

import { describe, it } from 'node:test';
import { strictEqual, ok, deepStrictEqual } from 'node:assert';
import { UserManagementEngine } from './user-management-engine.ts';

describe('Paso 3 - Sistema de Usuarios, Modelos, Verificaciones y Paneles Independientes', () => {
  const engine = new UserManagementEngine('test_users_secret_2026');

  it('rechaza el registro a menores de 18 años y con contraseñas débiles', () => {
    // 1. Menor de edad
    const minorResult = engine.registerAccount({
      email: 'menor@test.com',
      password: 'StrongPassword123!',
      displayName: 'Menor de Edad',
      role: 'VIEWER',
      age: 17,
      country: 'CO',
    });
    strictEqual(minorResult.success, false);
    ok(minorResult.error?.includes('mayoría de edad legal'));

    // 2. Contraseña débil
    const weakPassResult = engine.registerAccount({
      email: 'adulto@test.com',
      password: '123',
      displayName: 'Adulto',
      role: 'VIEWER',
      age: 22,
      country: 'CO',
    });
    strictEqual(weakPassResult.success, false);
    ok(weakPassResult.error?.includes('mínimo 10 caracteres'));
  });

  it('permite el registro válido de un espectador adulto con contraseña de alta entropía', () => {
    const regResult = engine.registerAccount({
      email: 'carlos_viewer@test.com',
      password: 'SecurePassword2026!',
      displayName: 'Carlos Gómez',
      role: 'VIEWER',
      age: 26,
      country: 'CO',
      city: 'Cali',
    });

    strictEqual(regResult.success, true);
    ok(regResult.user);
    strictEqual(regResult.user?.role, 'VIEWER');
    strictEqual(regResult.user?.isAgeVerified, true);
    strictEqual(regResult.user?.country, 'CO');
  });

  it('autentica credenciales correctas, genera token firmado y gestiona sesiones activas', () => {
    const authResult = engine.authenticateUser(
      'carlos_viewer@test.com',
      'SecurePassword2026!',
      '190.25.10.5',
      'Mozilla/5.0 TestBrowser'
    );

    strictEqual(authResult.success, true);
    ok(authResult.sessionToken);
    strictEqual(authResult.user?.activeSessions.length, 1);
    strictEqual(authResult.user?.activeSessions[0].ipAddress, '190.25.10.5');

    // Validación del token de sesión
    const tokenValidation = engine.validateSessionToken(authResult.sessionToken!);
    strictEqual(tokenValidation.valid, true);
    strictEqual(tokenValidation.user?.id, authResult.user?.id);
  });

  it('exige y valida prueba de vida biométrica (Liveness >= 0.85) para modelos', () => {
    const modelReg = engine.registerAccount({
      email: 'nueva_modelo@test.com',
      password: 'SecureModelPass2026!',
      displayName: 'Sofía Castro',
      role: 'MODEL',
      age: 23,
      country: 'CO',
      city: 'Medellín',
      stageName: 'sofia_medellin_vip',
    });

    strictEqual(modelReg.success, true);
    const modelUserId = modelReg.user!.id;
    strictEqual(modelReg.user?.kycStatus, 'NOT_SUBMITTED');

    // 1. Score insuficiente (< 0.85) -> Rechazado
    const failKyc = engine.submitModelKyc(modelUserId, 'CC-1092837465', 0.72);
    strictEqual(failKyc.success, false);
    ok(failKyc.error?.includes('Prueba biométrica de vida no superada'));

    // 2. Score suficiente (>= 0.85) -> Aprobado
    const passKyc = engine.submitModelKyc(modelUserId, 'CC-1092837465', 0.96);
    strictEqual(passKyc.success, true);
    strictEqual(passKyc.user?.kycStatus, 'APPROVED');
    strictEqual(passKyc.user?.kycScore, 0.96);
  });

  it('entrega vistas de panel independientes y adaptadas para cada uno de los roles', () => {
    // 1. Panel de Modelo (Creator Studio)
    const valen = engine.getUserByEmail('valentina@demo.com');
    ok(valen);
    const modelDashboard = engine.getRoleDashboardData(valen!.id);
    strictEqual(modelDashboard.role, 'MODEL');
    strictEqual(modelDashboard.dashboardType, 'CREATOR_STUDIO');
    ok(modelDashboard.allowedNavigation.includes('/studio/broadcast'));

    // 2. Panel de Estudio (Studio Agency Portal)
    const studio = engine.getUserByEmail('studio@demo.com');
    ok(studio);
    const studioDashboard = engine.getRoleDashboardData(studio!.id);
    strictEqual(studioDashboard.role, 'STUDIO');
    strictEqual(studioDashboard.dashboardType, 'STUDIO_AGENCY_PORTAL');
    ok(studioDashboard.allowedNavigation.includes('/agency/models'));

    // 3. Panel de Administrador (Admin Governance Console)
    const admin = engine.getUserByEmail('admin@demo.com');
    ok(admin);
    const adminDashboard = engine.getRoleDashboardData(admin!.id);
    strictEqual(adminDashboard.role, 'ADMIN');
    strictEqual(adminDashboard.dashboardType, 'ADMIN_GOVERNANCE_CONSOLE');
    ok(adminDashboard.allowedNavigation.includes('/admin/kyc'));

    // 4. Panel de Espectador (Viewer Portal)
    const viewer = engine.getUserByEmail('carlos_viewer@test.com');
    ok(viewer);
    const viewerDashboard = engine.getRoleDashboardData(viewer!.id);
    strictEqual(viewerDashboard.role, 'VIEWER');
    strictEqual(viewerDashboard.dashboardType, 'VIEWER_PORTAL');
    ok(viewerDashboard.allowedNavigation.includes('/wallet'));
  });
});
