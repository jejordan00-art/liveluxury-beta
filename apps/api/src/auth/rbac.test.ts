/**
 * apps/api/src/auth/rbac.test.ts
 * Pruebas unitarias para RbacEnforcer - Fase 2
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RbacEnforcer, type AuthContext } from './rbac.ts';

describe('Fase 2 - Motor de Control de Acceso Basado en Roles (RBAC)', () => {
  it('bloquea a usuarios sin verificación de edad (menores) de acceder a cualquier recurso protegido', () => {
    const minorViewer: AuthContext = {
      userId: 'usr_minor',
      role: 'VIEWER',
      isAgeVerified: false
    };

    assert.equal(RbacEnforcer.can(minorViewer, 'STREAM_PUBLIC_VIEW', 'READ'), false);
    assert.equal(RbacEnforcer.can(minorViewer, 'FINANCIAL_RECHARGE', 'CREATE'), false);
  });

  it('permite a espectadores adultos ver streams y recargar tokens pero no emitir', () => {
    const adultViewer: AuthContext = {
      userId: 'usr_adult',
      role: 'VIEWER',
      isAgeVerified: true
    };

    assert.equal(RbacEnforcer.can(adultViewer, 'STREAM_PUBLIC_VIEW', 'READ'), true);
    assert.equal(RbacEnforcer.can(adultViewer, 'FINANCIAL_RECHARGE', 'CREATE'), true);
    assert.equal(RbacEnforcer.can(adultViewer, 'STREAM_BROADCAST', 'CREATE'), false);
  });

  it('exige KYC aprobado a modelos para transmitir en vivo o solicitar retiros', () => {
    const unverifiedModel: AuthContext = {
      userId: 'usr_model_new',
      role: 'MODEL',
      isAgeVerified: true,
      kycStatus: 'PENDING'
    };

    assert.equal(RbacEnforcer.can(unverifiedModel, 'STREAM_BROADCAST', 'CREATE'), false);
    assert.equal(RbacEnforcer.can(unverifiedModel, 'FINANCIAL_WITHDRAWAL', 'CREATE'), false);

    const verifiedModel: AuthContext = {
      ...unverifiedModel,
      kycStatus: 'APPROVED'
    };

    assert.equal(RbacEnforcer.can(verifiedModel, 'STREAM_BROADCAST', 'CREATE'), true);
    assert.equal(RbacEnforcer.can(verifiedModel, 'FINANCIAL_WITHDRAWAL', 'CREATE'), true);
    assert.equal(RbacEnforcer.can(verifiedModel, 'ROOM_MODERATION', 'UPDATE', 'usr_model_new'), true);
    // No puede moderar sala de otra modelo
    assert.equal(RbacEnforcer.can(verifiedModel, 'ROOM_MODERATION', 'UPDATE', 'usr_other_model'), false);
  });

  it('un estudio puede gestionar su equipo pero tiene prohibido aprobar KYC o tocar retiros no autorizados', () => {
    const studioOwner: AuthContext = {
      userId: 'usr_studio_owner',
      role: 'STUDIO',
      isAgeVerified: true
    };

    assert.equal(RbacEnforcer.can(studioOwner, 'STUDIO_MANAGEMENT', 'READ'), true);
    assert.equal(RbacEnforcer.can(studioOwner, 'KYC_KYB_APPROVAL', 'EXECUTE'), false);
    assert.equal(RbacEnforcer.can(studioOwner, 'STREAM_BROADCAST', 'CREATE'), false);
  });

  it('un monitor solo puede supervisar modelos que tiene expresamente asignadas', () => {
    const monitor: AuthContext = {
      userId: 'usr_mon_01',
      role: 'MONITOR',
      isAgeVerified: true,
      assignedModelIds: ['usr_model_camila', 'usr_model_valentina']
    };

    // Modelo asignada
    assert.equal(RbacEnforcer.can(monitor, 'MONITOR_SUPERVISION', 'READ', 'usr_model_camila'), true);
    // Modelo no asignada
    assert.equal(RbacEnforcer.can(monitor, 'MONITOR_SUPERVISION', 'READ', 'usr_model_unknown'), false);
    // Prohibido alterar dinero o contraseñas
    assert.equal(RbacEnforcer.can(monitor, 'FINANCIAL_WITHDRAWAL', 'UPDATE'), false);
  });

  it('el rol ADMIN tiene acceso completo para auditoría legal y resoluciones disciplinarias', () => {
    const admin: AuthContext = {
      userId: 'usr_admin',
      role: 'ADMIN',
      isAgeVerified: true
    };

    assert.equal(RbacEnforcer.can(admin, 'KYC_KYB_APPROVAL', 'EXECUTE'), true);
    assert.equal(RbacEnforcer.can(admin, 'DISCIPLINARY_ACTIONS', 'EXECUTE'), true);
    assert.equal(RbacEnforcer.can(admin, 'DISBURSEMENT_PAYOUT', 'EXECUTE'), true);
  });
});
