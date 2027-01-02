/**
 * apps/api/src/auth/corrective-audit.test.ts
 * Pruebas integrales de la auditoría correctiva (Fases 1–6):
 * roles canónicos, persistencia tras reinicio, revocación, aislamiento, rutas y accesibilidad.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AuthService } from './auth-service.ts';
import { AuthController } from './auth-controller.ts';
import { AuthEngine } from './auth-engine.ts';
import { RbacEnforcer } from './rbac.ts';
import { AreaRbacGate } from './area-rbac-gate.ts';
import { isAdminRole, normalizeUserRole } from './types.ts';

test('Fase 1: Roles canónicos, aliases y separación estricta MONITOR/MODERATOR/SUPPORT/SUPER_ADMIN', () => {
  assert.equal(normalizeUserRole('USER'), 'VIEWER');
  assert.equal(normalizeUserRole('AGENCY'), 'STUDIO');
  assert.equal(normalizeUserRole('SUPER_ADMIN'), 'SUPER_ADMIN');
  assert.equal(normalizeUserRole('UNKNOWN_ROLE'), 'ANONYMOUS');
  assert.equal(isAdminRole('ADMIN'), true);
  assert.equal(isAdminRole('SUPER_ADMIN'), true);
  assert.equal(isAdminRole('MODERATOR'), false);

  // SUPER_ADMIN autorizado en RbacEnforcer y AuthEngine
  assert.equal(
    RbacEnforcer.can({ userId: 'sa1', role: 'SUPER_ADMIN', isAgeVerified: true }, 'DISBURSEMENT_PAYOUT', 'EXECUTE'),
    true,
  );
  const engine = new AuthEngine('test-secret-key-at-least-32-characters-long!');
  const saToken = engine.createSessionToken({
    id: 'sa1', email: 'sa@test.local', role: 'SUPER_ADMIN', isAgeVerified: true, kycStatus: 'APPROVED', country: 'CO',
  });
  const saVerified = engine.verifySessionToken(saToken.token);
  assert.equal(saVerified.valid, true);
  assert.equal(engine.evaluatePermission(saVerified.payload, 'MANAGE_PLATFORM').allowed, true);
  assert.equal(engine.evaluatePermission(saVerified.payload, 'AUDIT_LEDGER').allowed, true);

  // MONITOR sin modelos asignadas -> denegación por defecto
  assert.equal(
    RbacEnforcer.can({ userId: 'mon1', role: 'MONITOR', isAgeVerified: true }, 'MONITOR_SUPERVISION', 'READ', 'model-99'),
    false,
  );
  // MONITOR con modelo asignada -> permitido solo esa modelo
  assert.equal(
    RbacEnforcer.can({ userId: 'mon1', role: 'MONITOR', isAgeVerified: true, assignedModelIds: ['model-1'] }, 'MONITOR_SUPERVISION', 'READ', 'model-1'),
    true,
  );
  assert.equal(
    RbacEnforcer.can({ userId: 'mon1', role: 'MONITOR', isAgeVerified: true, assignedModelIds: ['model-1'] }, 'MONITOR_SUPERVISION', 'READ', 'model-2'),
    false,
  );
  // MONITOR no puede moderar ni hacer acciones disciplinarias; MODERATOR sí
  assert.equal(
    RbacEnforcer.can({ userId: 'mon1', role: 'MONITOR', isAgeVerified: true }, 'DISCIPLINARY_ACTIONS', 'EXECUTE'),
    false,
  );
  assert.equal(
    RbacEnforcer.can({ userId: 'mod1', role: 'MODERATOR', isAgeVerified: true }, 'DISCIPLINARY_ACTIONS', 'EXECUTE'),
    true,
  );

  // Aislamiento entre estudios / agencias
  assert.equal(
    RbacEnforcer.can({ userId: 'st1', role: 'AGENCY', isAgeVerified: true, studioId: 'studio-A' }, 'STUDIO_MANAGEMENT', 'UPDATE', 'studio-A'),
    true,
  );
  assert.equal(
    RbacEnforcer.can({ userId: 'st1', role: 'AGENCY', isAgeVerified: true, studioId: 'studio-A' }, 'STUDIO_MANAGEMENT', 'UPDATE', 'studio-B'),
    false,
  );

  // SUPPORT solo gestiona tickets, no finanzas ni admin
  assert.equal(
    RbacEnforcer.can({ userId: 'sup1', role: 'SUPPORT', isAgeVerified: true }, 'SUPPORT_TICKET', 'UPDATE'),
    true,
  );
  assert.equal(
    RbacEnforcer.can({ userId: 'sup1', role: 'SUPPORT', isAgeVerified: true }, 'FINANCIAL_WITHDRAWAL', 'EXECUTE'),
    false,
  );

  // ANONYMOUS no puede enviar chat
  const anonToken = engine.createSessionToken({
    id: 'anon', email: 'anon@test.local', role: 'ANONYMOUS', isAgeVerified: true, kycStatus: 'NOT_SUBMITTED', country: 'CO',
  });
  const anonVerified = engine.verifySessionToken(anonToken.token);
  assert.equal(engine.evaluatePermission(anonVerified.payload, 'SEND_CHAT_MESSAGE').allowed, false);

  // AreaRbacGate bloquea /api/v1/internal/*, /api/v1/debug/* y /api/v1/system/*
  const gate = new AreaRbacGate();
  assert.equal(gate.evaluate('GET', '/api/v1/internal/secrets', undefined, true).allowed, false);
  assert.equal(gate.evaluate('GET', '/api/v1/debug/state', undefined, true).allowed, false);
  assert.equal(gate.evaluate('GET', '/api/v1/system/config', undefined, true).allowed, false);
  assert.equal(gate.evaluate('GET', '/api/v1/support-ops/tickets', { ...saVerified.payload!, role: 'SUPPORT' }, true).allowed, true);
  assert.equal(gate.evaluate('GET', '/api/v1/support-ops/tickets', { ...saVerified.payload!, role: 'VIEWER' }, true).allowed, false);
});

test('Fase 2: Persistencia segura de usuarios, revocaciones tras reinicio, eliminación, rol/KYC y reset', () => {
  const dir = mkdtempSync(join(tmpdir(), 'liveluxury-auth-audit-'));
  const stateFile = join(dir, 'auth-state.json');
  const secret = 'persistent-audit-secret-key-32-chars-minimum!';

  try {
    // Instancia 1: registro, login y logout (revocación)
    const s1 = new AuthService(secret, { persistenceFilePath: stateFile });
    const reg = s1.registerUser({
      id: 'u-persist-1',
      email: 'persist@synthetic.local',
      role: 'USER', // alias legado -> normalizado a VIEWER
      isAgeVerified: true,
      kycStatus: 'NOT_SUBMITTED',
      country: 'CO',
    }, 'SecurePass123!');
    assert.equal(reg.success, true);

    const dup = s1.registerUser({
      id: 'u-persist-2',
      email: 'persist@synthetic.local',
      role: 'VIEWER',
      isAgeVerified: true,
      kycStatus: 'NOT_SUBMITTED',
      country: 'CO',
    }, 'SecurePass123!');
    assert.equal(dup.success, false);
    assert.equal(dup.code, 'DUPLICATE_EMAIL');

    const ctrl1 = new AuthController(s1);
    const loginRes = ctrl1.handleLogin({ email: 'persist@synthetic.local', password: 'SecurePass123!' });
    assert.equal(loginRes.status, 200);
    const token1 = (loginRes.body as any).data.token as string;
    assert.equal((loginRes.body as any).data.user.role, 'VIEWER');

    // Logout revoca token1 y lo persiste
    ctrl1.handleLogout(token1);

    // Simular reinicio del servidor con nueva instancia s2 leyendo el mismo stateFile
    const s2 = new AuthService(secret, { persistenceFilePath: stateFile });
    assert.equal(s2.verifySessionToken(token1).valid, false, 'Token revocado debe seguir inválido tras reinicio');

    // Nuevo login sigue funcionando porque la cuenta persistió
    const login2 = s2.login('persist@synthetic.local', 'SecurePass123!');
    assert.equal(login2.success, true);
    const token2 = login2.data!.token;
    assert.equal(s2.verifySessionToken(token2).valid, true);

    // Cambio de rol invalida token2
    assert.equal(s2.updateUserRole('persist@synthetic.local', 'MODEL', 'superadmin'), true);
    assert.equal(s2.verifySessionToken(token2).valid, false);

    // Cambio de KYC invalida sesión previa
    const login3 = s2.login('persist@synthetic.local', 'SecurePass123!');
    const token3 = login3.data!.token;
    assert.equal(s2.updateKycStatus('persist@synthetic.local', 'APPROVED', 'compliance'), true);
    assert.equal(s2.verifySessionToken(token3).valid, false);

    // Reset de contraseña invalida sesiones previas y es de un solo uso
    const login4 = s2.login('persist@synthetic.local', 'SecurePass123!');
    const token4 = login4.data!.token;
    const reqReset = s2.requestPasswordReset('persist@synthetic.local');
    assert.equal(reqReset.success, true);
    assert.ok(reqReset.resetToken);
    assert.equal(s2.confirmPasswordReset(reqReset.resetToken!, 'NewStrongPass99!').success, true);
    assert.equal(s2.confirmPasswordReset(reqReset.resetToken!, 'AnotherPass99!').success, false);
    assert.equal(s2.verifySessionToken(token4).valid, false);

    // Eliminación de usuario invalida sesión activa
    const login5 = s2.login('persist@synthetic.local', 'NewStrongPass99!');
    const token5 = login5.data!.token;
    assert.equal(s2.deleteUser('persist@synthetic.local', 'admin'), true);
    assert.equal(s2.verifySessionToken(token5).valid, false);

    // Verificar en disco que el token en claro NO se almacena
    const persistedRaw = readFileSync(stateFile, 'utf8');
    assert.equal(persistedRaw.includes(token1), false);
    assert.equal(persistedRaw.includes(reqReset.resetToken!), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('Fases 4, 5 y 6: Rutas vacías corregidas, 404, auth gate, registro canónico y accesibilidad', () => {
  const showcase = readFileSync(join(process.cwd(), 'platform_showcase.html'), 'utf8');
  const index = readFileSync(join(process.cwd(), 'index.html'), 'utf8');
  assert.equal(showcase, index, 'index.html y platform_showcase.html deben ser idénticos');

  for (const id of ['view-favorites', 'view-collection', 'view-history', 'view-settings', 'view-help', 'view-not-found']) {
    assert.ok(showcase.includes(`id="${id}"`), `Debe existir #${id}`);
  }
  assert.ok(showcase.includes('PRIVATE_USER_VIEWS'), 'Debe existir gate de sesión para rutas privadas');
  assert.ok(showcase.includes('id="desktop-left-sidebar"') && showcase.includes('inert'), 'Sidebar cerrado debe incluir inert');
  assert.ok(showcase.includes('lastFocusedBeforeSidebar'), 'Sidebar debe restaurar el foco al cerrar');
  assert.ok(showcase.includes('<option value="VIEWER">'), 'Registro debe usar rol canónico VIEWER');
  assert.ok(showcase.includes('role="dialog" aria-modal="true"'), 'Modal de acceso debe tener role="dialog" y aria-modal="true"');
});
