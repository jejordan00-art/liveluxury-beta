/**
 * Pruebas unitarias para AI Enterprise Command Center & Multiagente
 * Fase 16 - LiveLuxury Colombia
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AiEnterpriseCommandCenterEngine } from './ai-enterprise-engine.ts';

describe('Fase 16 - AI Enterprise Command Center & Sistema Multiagente', () => {
  it('1. Inicializa el roster completo con los 10 agentes especializados y reglas de automatización', () => {
    const engine = new AiEnterpriseCommandCenterEngine();
    const agents = engine.listAgents();
    assert.equal(agents.length, 10, 'Deben existir exactamente 10 agentes especializados');

    const roles = agents.map(a => a.role);
    assert.ok(roles.includes('AI_SYSTEM_ARCHITECT'));
    assert.ok(roles.includes('AI_STREAMING_SUPERVISOR'));
    assert.ok(roles.includes('AI_SECURITY_ANALYST'));
    assert.ok(roles.includes('AI_FINANCIAL_AUDITOR'));
    assert.ok(roles.includes('AI_DATABASE_OPTIMIZER'));
    assert.ok(roles.includes('AI_QUALITY_ENGINEER'));
    assert.ok(roles.includes('AI_GROWTH_ANALYST'));
    assert.ok(roles.includes('AI_STUDIO_OPERATIONS'));
    assert.ok(roles.includes('AI_SUPPORT_COORDINATOR'));
    assert.ok(roles.includes('AI_INFRASTRUCTURE_MANAGER'));
  });

  it('2. Obtiene KPIs empresariales consolidados con salud del sistema y recuento de alertas', () => {
    const engine = new AiEnterpriseCommandCenterEngine();
    const kpis = engine.getEnterpriseKPIs();

    assert.ok(kpis.systemHealthScore >= 90);
    assert.equal(kpis.activeStreamingRooms, 12);
    assert.equal(kpis.concurrentViewers, 1420);
    assert.ok(kpis.dailyTokenTurnover > 0);
    assert.equal(typeof kpis.finOpsDailySpendUsd, 'number');
  });

  it('3. Permite al administrador suspender o reactivar agentes cambiando su estado', () => {
    const engine = new AiEnterpriseCommandCenterEngine();
    const updated = engine.toggleAgentStatus('AI_STREAMING_SUPERVISOR', 'SUSPENDED', 'Mantenimiento preventivo');
    assert.equal(updated.status, 'SUSPENDED');

    const agent = engine.getAgent('AI_STREAMING_SUPERVISOR');
    assert.equal(agent?.status, 'SUSPENDED');

    engine.toggleAgentStatus('AI_STREAMING_SUPERVISOR', 'ACTIVE');
    assert.equal(engine.getAgent('AI_STREAMING_SUPERVISOR')?.status, 'ACTIVE');
  });

  it('4. Acciones Nivel 1 (Observación) y Nivel 2 (Automatización segura) se ejecutan automáticamente', () => {
    const engine = new AiEnterpriseCommandCenterEngine();

    const n1 = engine.proposeAction({
      agentRole: 'AI_SYSTEM_ARCHITECT',
      level: 'LEVEL_1_OBSERVATION',
      title: 'Auditar dependencias desactualizadas',
      description: 'Lectura de package.json sin modificaciones en disco',
      targetResource: 'package.json',
      reversible: true
    });
    assert.equal(n1.status, 'AUTO_EXECUTED');
    assert.ok(n1.executionResult?.success);

    const n2 = engine.proposeAction({
      agentRole: 'AI_STREAMING_SUPERVISOR',
      level: 'LEVEL_2_SAFE_AUTOMATION',
      title: 'Purgar caché de sala offline',
      description: 'Limpia segmentos HLS caducados en CDN de sala inactiva',
      targetResource: 'cdn://rooms/offline_99',
      reversible: true
    });
    assert.equal(n2.status, 'AUTO_EXECUTED');
  });

  it('5. Acciones Nivel 3 (Críticas) exigen aprobación humana y quedan en PENDING_APPROVAL', () => {
    const engine = new AiEnterpriseCommandCenterEngine();

    const n3 = engine.proposeAction({
      agentRole: 'AI_FINANCIAL_AUDITOR',
      level: 'LEVEL_3_CRITICAL_HITL',
      title: 'Ajuste manual de saldo en Ledger',
      description: 'Ajustar discrepancia por contracargo reportado',
      targetResource: 'ledger://wallet_44',
      reversible: false,
      requiresDualApproval: true
    });

    assert.equal(n3.status, 'PENDING_APPROVAL');
    assert.equal(n3.executionResult, undefined);

    const pending = engine.listPendingActions();
    assert.ok(pending.some(a => a.id === n3.id));
  });

  it('6. Agentes suspendidos no pueden proponer ni ejecutar acciones', () => {
    const engine = new AiEnterpriseCommandCenterEngine();
    engine.toggleAgentStatus('AI_SECURITY_ANALYST', 'SUSPENDED');

    assert.throws(() => {
      engine.proposeAction({
        agentRole: 'AI_SECURITY_ANALYST',
        level: 'LEVEL_1_OBSERVATION',
        title: 'Escanear puertos',
        description: 'Prueba denegada',
        targetResource: 'waf://policy',
        reversible: true
      });
    }, /suspendido/);
  });

  it('7. El administrador aprueba o rechaza acciones críticas con registro de revisor y auditoría', () => {
    const engine = new AiEnterpriseCommandCenterEngine();

    const action = engine.proposeAction({
      agentRole: 'AI_FINANCIAL_AUDITOR',
      level: 'LEVEL_3_CRITICAL_HITL',
      title: 'Liberar liquidación quincenal retenida',
      description: 'Liberar 450 tokens retenidos tras verificación manual',
      targetResource: 'ledger://payout_88',
      reversible: false
    });

    const reviewed = engine.reviewAction(action.id, 'admin_santiago', 'APPROVE', 'Verificación KYC y recibo bancario cotejados');
    assert.equal(reviewed.status, 'EXECUTED');
    assert.equal(reviewed.reviewedBy, 'admin_santiago');
    assert.ok(reviewed.executionResult?.outputMessage.includes('admin_santiago'));
  });

  it('8. FinOps calcula con precisión el gasto de tokens por agente y detecta límites excedidos', () => {
    const engine = new AiEnterpriseCommandCenterEngine();
    const finops = engine.getFinOpsSummary();

    assert.equal(finops.length, 10);
    finops.forEach(f => {
      assert.ok(f.tokensUsed >= 0);
      assert.ok(f.estimatedCostUsd >= 0);
      assert.equal(typeof f.isOverBudget, 'boolean');
    });
  });

  it('9. AI Root Cause Analyzer correlaciona síntomas, genera hipótesis explicativas y no las presenta como certezas', () => {
    const engine = new AiEnterpriseCommandCenterEngine();
    const rca = engine.analyzeRootCause('inc-101', 'Pérdida de paquetes y alta latencia WebRTC en transmisión');

    assert.equal(rca.incidentId, 'inc-101');
    assert.ok(rca.correlatedMetrics.length > 0);
    assert.ok(rca.confidenceScore > 0 && rca.confidenceScore <= 1);
    assert.equal(rca.isHypothesisOnly, true, 'El análisis debe presentarse estrictamente como hipótesis');
    assert.ok(rca.recommendedRemediation.length > 10);
  });

  it('10. Asistente administrativo en lenguaje natural responde consultas fundamentadas con fuentes de datos', () => {
    const engine = new AiEnterpriseCommandCenterEngine();
    const res = engine.askEnterpriseAssistant('¿Cuáles son los costos de IA de hoy?');

    assert.ok(res.reply.includes('tokens'));
    assert.ok(res.sources.includes('FinOpsEngine'));
    assert.ok(res.confidence.length > 0);
  });
});
