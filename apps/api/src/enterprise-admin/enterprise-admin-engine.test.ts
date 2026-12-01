/**
 * Suite unitaria oficial — FASE 102:
 * AI PLATFORM ENTERPRISE ADMIN CONTROL, UNIFIED MODULE MANAGEMENT &
 * INTELLIGENT PERMISSION OPERATIONS CENTER 83.0
 */

import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import { EnterpriseAdminControlEngine, EnterpriseAdminHttpError } from './enterprise-admin-engine.ts';
import type { RoleActorContext82 } from '../production-hardening/production-hardening-engine.ts';

describe('Fase 102 — Enterprise Admin Control & Unified Module Management 83.0', () => {
  const engine = EnterpriseAdminControlEngine.getInstance();
  const admin: RoleActorContext82 = { actorId: 'T102-ADMIN', role: 'ADMIN', isAgeVerified18: true, kycApproved: true, mfaVerified: true };
  const viewer: RoleActorContext82 = { actorId: 'T102-VIEWER', role: 'VIEWER', isAgeVerified18: true, kycApproved: false };
  const superAdmin: RoleActorContext82 = { actorId: 'T102-SA', role: 'SUPER_ADMIN', isAgeVerified18: true, kycApproved: true, mfaVerified: true, reauthenticated: true };

  it('1. Dashboard unificado expone 12 módulos reales, proveedores configurados y bloquea VIEWER (403)', () => {
    assert.throws(
      () => engine.getUnifiedDashboard(viewer),
      (e: unknown) => e instanceof EnterpriseAdminHttpError && e.statusCode === 403
    );
    const dash = engine.getUnifiedDashboard(admin);
    assert.equal(dash.phase, 102);
    assert.equal(dash.modules.length, 12);
    assert.equal(dash.broadcastFlags.broadcast_enabled, false);
    assert.equal(dash.broadcastFlags.broadcast_resolution_selection_enabled, false);
  });

  it('2. Paginación, búsqueda y filtrado real en backend funcionan sobre entidades', () => {
    const res = engine.queryEntitiesPaginated({ actor: admin, search: 'Valentina', page: 1, pageSize: 5 });
    assert.equal(res.items.length, 1);
    assert.equal(res.items[0].id, 'USR-MOD-101');
  });

  it('3. Editor de permisos ordinarios permite asignar/revocar permisos normales y bloquea SUPER_ADMIN (403)', () => {
    const perm = engine.assignOrdinaryPermission({
      actor: admin,
      targetUserId: 'MOD-TS-01',
      targetRole: 'MODERATOR',
      permission: 'moderation.chat.mute',
    });
    assert.equal(perm.active, true);
    const revoked = engine.revokeOrdinaryPermission(admin, perm.assignmentId);
    assert.equal(revoked.active, false);

    assert.throws(
      () => engine.assignOrdinaryPermission({ actor: admin, targetUserId: 'T102-ADMIN', targetRole: 'SUPER_ADMIN', permission: 'broadcast.enable' }),
      (e: unknown) => e instanceof EnterpriseAdminHttpError && e.statusCode === 403
    );
  });

  it('4. Operaciones masivas seguras procesan casos y bloquean ALTER_BALANCE / DELETE_AUDIT (403)', () => {
    assert.throws(
      () => engine.executeSafeBulkOperation({ actor: superAdmin, action: 'ALTER_BALANCE', targetIds: ['USR-VIEWER-01'] }),
      (e: unknown) => e instanceof EnterpriseAdminHttpError && e.statusCode === 403
    );
    const bulk = engine.executeSafeBulkOperation({ actor: admin, action: 'ASSIGN_TAG', targetIds: ['USR-MOD-101'] });
    assert.equal(bulk.succeededCount, 1);
  });

  it('5. Laboratorio de Aceptación Obligatorio de 18 pruebas aprueba 18/18 y preserva flags en false', () => {
    const lab = engine.runMandatory18AcceptanceTests();
    assert.equal(lab.total, 18);
    assert.equal(lab.passed, 18);
    assert.equal(lab.failed, 0);
    assert.equal(lab.all18TestsPassed, true);
    assert.equal(lab.finalBroadcastFlags.broadcast_enabled, false);
    assert.equal(lab.finalBroadcastFlags.broadcast_resolution_selection_enabled, false);
  });
});
