/**
 * apps/api/src/studios-admin/unified-studios-admin-engine.test.ts
 * Pruebas automatizadas del Paso 6: Estudios, Monitores, Liquidaciones y Administración General
 */

import { describe, it } from 'node:test';
import { strictEqual, ok, deepStrictEqual } from 'node:assert';
import { UnifiedStudiosAdminEngine } from './unified-studios-admin-engine.ts';
import { StudiosEngine } from '../studios/studios-engine.ts';
import { AdminEngine } from '../admin/admin-engine.ts';

describe('Paso 6 - Portal de Estudios, Liquidaciones Quincenales y Consola de Administración', () => {
  const studiosEngine = new StudiosEngine();
  const adminEngine = new AdminEngine();
  const engine = new UnifiedStudiosAdminEngine('test_secret_studios_2026', studiosEngine, adminEngine);

  // Semilla de prueba
  studiosEngine.registerStudio({
    id: 'studio_medellin_test',
    name: 'Elite Models Medellín',
    legalName: 'Elite Models Colombia SAS',
    nitRut: '900888777-1',
    ownerUserId: 'usr_owner_studio',
    defaultModelSplitPct: 75,
  });

  // Verificación legal del estudio por el admin
  studiosEngine.verifyStudioLegalDocs('studio_medellin_test', 'admin_master', true);

  // Vinculación formal de modelo con Split Agreement aceptado
  studiosEngine.inviteModelToStudio({
    studioId: 'studio_medellin_test',
    modelUserId: 'model_valen_1',
    stageName: 'Valentina Restrepo',
    proposedModelSplitPct: 75,
  });
  studiosEngine.respondToSplitAgreement('studio_medellin_test', 'model_valen_1', true);

  it('obtiene el resumen consolidado del estudio con métricas financieras y split', () => {
    const overview = engine.getStudioOverview('studio_medellin_test');
    strictEqual(overview.studioId, 'studio_medellin_test');
    strictEqual(overview.name, 'Elite Models Medellín');
    strictEqual(overview.defaultSplitPct, 75);
    ok(overview.totalEarningsTokens >= 0);
  });

  it('registra y asigna monitores de soporte a modelos específicas del estudio', () => {
    const monitorRes = engine.assignStudioMonitor({
      studioId: 'studio_medellin_test',
      monitorUserId: 'usr_monitor_andres',
      monitorName: 'Andrés Soporte Técnico',
      assignedModelUserIds: ['model_valen_1', 'model_sofia_2'],
    });

    strictEqual(monitorRes.success, true);
    ok(monitorRes.monitorId);
  });

  it('procesa liquidación quincenal con cálculo de comisiones e idempotencia contra doble pago', () => {
    // 1. Primer intento de liquidación quincenal
    const settlementRes = engine.processQuincenaSettlement({
      studioId: 'studio_medellin_test',
      modelUserId: 'model_valen_1',
      periodKey: '2026-11-Q1',
      disbursementMethod: 'BANK_COLOMBIA',
      adminUserId: 'admin_master',
    });

    strictEqual(settlementRes.success, true);
    ok(settlementRes.statement);
    strictEqual(settlementRes.statement.status, 'DISBURSED');
    strictEqual(settlementRes.statement.modelUserId, 'model_valen_1');

    // 2. Segundo intento idéntico -> Debe rechazar o prevenir doble pago por idempotencia
    const duplicateRes = engine.processQuincenaSettlement({
      studioId: 'studio_medellin_test',
      modelUserId: 'model_valen_1',
      periodKey: '2026-11-Q1',
      disbursementMethod: 'BANK_COLOMBIA',
      adminUserId: 'admin_master',
    });
    // Debe capturar el error de doble liquidación o rechazar
    strictEqual(duplicateRes.success, false);
    ok(duplicateRes.error?.includes('DUPLICATE') || duplicateRes.error?.includes('SETTLEMENT_ALREADY_DISBURSED'));
  });

  it('entrega telemetría macro del sistema y registra auditoría inmutable firmada', () => {
    const macroOverview = engine.getAdminMacroOverview('admin_master');
    strictEqual(macroOverview.systemIntegrityStatus, 'OPTIMAL');
    ok(macroOverview.totalRegisteredUsers > 0);
    ok(macroOverview.totalTokensCirculating > 0);

    // Auditoría
    const trail = engine.getAuditTrail();
    ok(trail.length > 0);
    strictEqual(trail[0].adminUserId, 'admin_master');
    ok(trail[0].signature.length > 10);
  });

  it('resuelve tickets de soporte o disputas con trazabilidad y cambio de estado', () => {
    // Crear ticket primero
    const ticket = adminEngine.createTicket({
      userId: 'usr_viewer_1',
      userRole: 'VIEWER',
      subject: 'Problema con conexión en show',
      description: 'El video se congeló unos segundos',
      category: 'STREAMING_QUALITY',
    });

    const resolveRes = engine.resolveSupportTicket({
      ticketId: ticket.id,
      adminUserId: 'admin_master',
      resolutionNotes: 'Se verificó la telemetría del servidor y se reembolsaron 15 tokens de cortesía.',
      newStatus: 'RESOLVED',
    });

    strictEqual(resolveRes.success, true);
    strictEqual(resolveRes.ticket?.status, 'RESOLVED');
  });
});
