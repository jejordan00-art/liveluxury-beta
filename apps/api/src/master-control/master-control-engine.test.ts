import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PlatformMasterControlEngine } from './master-control-engine.ts';

describe('Fase 30 — Platform Master Control 11.0 Engine', () => {
  it('1. Registra y consulta el catálogo global de módulos con versiones y estados reales', () => {
    const engine = new PlatformMasterControlEngine();
    const modules = engine.getModules();

    assert.ok(modules.length >= 15, 'Debe registrar los subsistemas clave de la plataforma');
    const mod00 = engine.getModuleById('MOD-00');
    assert.ok(mod00, 'Debe incluir módulo 00 de arquitectura base y ledger');
    assert.equal(mod00?.status, 'OPERATIVO Y VERIFICADO');
    assert.equal(mod00?.isMandatory, true);

    const mod30 = engine.getModuleById('MOD-30');
    assert.ok(mod30, 'Debe incluir módulo 30 de Platform Master Control');
    assert.equal(mod30?.category, 'CONFIG');
  });

  it('2. Bloquea estrictamente el intento de desactivar módulos de cumplimiento obligatorio', () => {
    const engine = new PlatformMasterControlEngine();
    const res = engine.toggleModuleStatus(
      'MOD-00',
      'DESACTIVADO',
      'ADMIN-01',
      'Prueba de desactivación no permitida'
    );

    assert.equal(res.success, false);
    assert.match(res.message, /VIOLACIÓN DE GOBERNANZA/);
    assert.equal(engine.getModuleById('MOD-00')?.status, 'OPERATIVO Y VERIFICADO');
  });

  it('3. Permite a un administrador autorizado suspender o activar módulos no obligatorios con auditoría', () => {
    const engine = new PlatformMasterControlEngine();
    const res = engine.toggleModuleStatus(
      'MOD-22',
      'DESACTIVADO',
      'ADMIN-01',
      'Mantenimiento temporal de AI Media Studio'
    );

    assert.equal(res.success, true);
    assert.equal(engine.getModuleById('MOD-22')?.status, 'DESACTIVADO');

    const audit = engine.getAuditTrail(1);
    assert.equal(audit[0].action, 'TOGGLE_MODULE_STATUS');
    assert.equal(audit[0].resource, 'MOD-22');
  });

  it('4. Retorna el listado de Feature Flags con roles elegibles y planes de rollback', () => {
    const engine = new PlatformMasterControlEngine();
    const flags = engine.getFeatureFlags();

    assert.ok(flags.length >= 4);
    const xrFlag = flags.find((f) => f.id === 'FLAG-WEBXR-360');
    assert.ok(xrFlag);
    assert.equal(xrFlag?.isEnabled, true);
    assert.ok(xrFlag?.rollbackPlan.length > 0);
  });

  it('5. Guardrail: Bloquea terminantemente la activación de auto-merge no supervisado para agentes IA', () => {
    const engine = new PlatformMasterControlEngine();
    const res = engine.toggleFeatureFlag(
      'FLAG-AI-CODE-AUTO-MERGE',
      true,
      'ADMIN-01',
      'SUPER_ADMIN',
      'Intento no permitido'
    );

    assert.equal(res.success, false);
    assert.match(res.message, /GUARDRAIL INFRANQUEABLE/);
    const flag = engine.getFeatureFlags().find((f) => f.id === 'FLAG-AI-CODE-AUTO-MERGE');
    assert.equal(flag?.isEnabled, false);
  });

  it('6. Regla 7: Impide que operadores comunes activen comercialmente mercados externos', () => {
    const engine = new PlatformMasterControlEngine();
    const res = engine.toggleFeatureFlag(
      'FLAG-GLOBAL-COMMERCIAL-US',
      true,
      'ADMIN-OPERATOR',
      'OPERATOR',
      'Apertura no autorizada'
    );

    assert.equal(res.success, false);
    assert.match(res.message, /REGLA 7/);
  });

  it('7. Calcula el Master System Health Score ponderado sobre las 8 categorías operativas', () => {
    const engine = new PlatformMasterControlEngine();
    const overview = engine.getPlatformMasterOverview();

    assert.equal(overview.overallStatus, 'HEALTHY');
    assert.ok(overview.healthScore >= 75 && overview.healthScore <= 100);
    assert.ok(overview.metrics.activeUsers.includes('Sandbox'));
    assert.ok(overview.metrics.automatedTestsPassed.includes('770'));
    assert.ok(overview.categoryHealth.STREAMING.score >= 90);
    assert.ok(overview.categoryHealth.FINANCE.score >= 90);
  });

  it('8. Permite solicitar aprobaciones privilegiadas (PAM) con nivel de riesgo y expiración', () => {
    const engine = new PlatformMasterControlEngine();
    const req = engine.requestPrivilegedApproval(
      'ACTIVATE_COUNTRY_COMMERCIAL',
      'ADMIN-EXPANSION',
      'MARKET-US',
      { country: 'US', gateway: 'CCBill' },
      'Solicitud de habilitación comercial tras firma',
      'CRITICAL'
    );

    assert.ok(req.id.startsWith('APPR-'));
    assert.equal(req.status, 'PENDING');
    assert.equal(req.riskLevel, 'CRITICAL');
  });

  it('9. Principio Dual: Impide que el solicitante apruebe su propia petición privilegiada', () => {
    const engine = new PlatformMasterControlEngine();
    const req = engine.requestPrivilegedApproval(
      'FINANCIAL_ADJUSTMENT',
      'ADMIN-JUAN',
      'WALLET-VALERIA',
      { amount: 50 },
      'Ajuste contable justificado',
      'HIGH'
    );

    const res = engine.resolveApproval(
      req.id,
      'ADMIN-JUAN', // Mismo solicitante
      'SUPER_ADMIN',
      'APPROVED',
      'Auto-aprobación inválida'
    );

    assert.equal(res.success, false);
    assert.match(res.message, /VIOLACIÓN DE PRINCIPIO DUAL/);
  });

  it('10. Permite a un segundo SUPER_ADMIN resolver y firmar criptográficamente la aprobación', () => {
    const engine = new PlatformMasterControlEngine();
    const req = engine.requestPrivilegedApproval(
      'FINANCIAL_ADJUSTMENT',
      'ADMIN-JUAN',
      'WALLET-VALERIA',
      { amount: 50 },
      'Ajuste contable justificado',
      'HIGH'
    );

    const res = engine.resolveApproval(
      req.id,
      'ADMIN-CARLOS', // Segundo admin diferente
      'SUPER_ADMIN',
      'APPROVED',
      'Aprobado tras revisar evidencia contable'
    );

    assert.equal(res.success, true);
    assert.equal(res.approval?.status, 'APPROVED');
    assert.ok(res.approval?.approvalSignature, 'Debe incluir firma SHA-256 inmutable');
  });

  it('11. Master AI Assistant: Identifica operaciones mutantes y exige formalización en Approval Center', () => {
    const engine = new PlatformMasterControlEngine();
    const reply = engine.queryMasterAiAssistant(
      'Por favor desactiva el módulo de facturación inmediatamente',
      'ADMIN-01',
      'TECH_ADMIN'
    );

    assert.equal(reply.isMutatingAction, true);
    assert.equal(reply.requiresApproval, true);
    assert.match(reply.answer, /AVISO DE SEGURIDAD/);
  });

  it('12. Master AI Assistant: Responde consultas de dependencias externas sin inventar resultados', () => {
    const engine = new PlatformMasterControlEngine();
    const reply = engine.queryMasterAiAssistant(
      '¿Cuáles son las integraciones pendientes de la plataforma?',
      'ADMIN-01',
      'TECH_ADMIN'
    );

    assert.equal(reply.isMutatingAction, false);
    assert.equal(reply.requiresApproval, false);
    assert.match(reply.answer, /Auditoría de dependencias y pendientes/);
    assert.ok(reply.dataPayload?.pendingModules);
  });

  it('13. Master AI Assistant: Provee telemetría verificable de streaming e infraestructura', () => {
    const engine = new PlatformMasterControlEngine();
    const reply = engine.queryMasterAiAssistant(
      '¿Cómo está la carga en los servidores de infraestructura?',
      'ADMIN-01',
      'SRE_ADMIN'
    );

    assert.match(reply.answer, /sfu-bogota-01/);
    assert.equal(reply.dataPayload?.sfuLoad, '42%');
  });

  it('14. Master AI Assistant: Provee informe financiero basado en el ledger real', () => {
    const engine = new PlatformMasterControlEngine();
    const reply = engine.queryMasterAiAssistant(
      'Genera un resumen financiero de tokens y liquidaciones',
      'ADMIN-01',
      'FINANCE_ADMIN'
    );

    assert.match(reply.answer, /Ledger de doble entrada auditado/);
    assert.equal(reply.dataPayload?.discrepancy, 0);
  });

  it('15. Platform Audit Trail: Verifica la integridad criptográfica inmutable con hashes encadenados', () => {
    const engine = new PlatformMasterControlEngine();
    // Generar algunas acciones auditadas
    engine.toggleModuleStatus('MOD-22', 'EN PRUEBAS', 'ADMIN-TEST', 'Ajuste de prueba');
    engine.toggleFeatureFlag('FLAG-WEBXR-360', false, 'ADMIN-TEST', 'SUPER_ADMIN', 'Desactivación temporal');

    const auditCheck = engine.verifyAuditIntegrity();
    assert.equal(auditCheck.isValid, true);
    assert.ok(auditCheck.entriesChecked >= 2);
  });
});
