/**
 * @file apps/api/src/product-intelligence/product-intelligence-engine.test.ts
 * @description Suite de pruebas unitarias para AI Product Intelligence & Continuous Improvement 23.0 (Fase 42)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ProductIntelligenceEngine } from './product-intelligence-engine.ts';

describe('Fase 42: AI Product Intelligence & Continuous Improvement 23.0', () => {
  const engine = new ProductIntelligenceEngine();

  it('1. Debe inicializar el inventario con los módulos reales de las fases anteriores', () => {
    const modules = engine.getModuleInventory();
    assert.strictEqual(modules.length >= 10, true, 'Debe registrar al menos 10 módulos principales');
    const streamMod = engine.getModuleById('mod-stream-core');
    assert.ok(streamMod, 'Debe existir mod-stream-core');
    assert.strictEqual(streamMod?.status, 'VERIFIED_OPERATIONAL');
    assert.strictEqual(streamMod?.riskLevel, 'HIGH');
  });

  it('2. getModuleInventory debe permitir filtrado por nivel de riesgo y estado', () => {
    const criticalModules = engine.getModuleInventory({ riskLevel: 'CRITICAL' });
    assert.strictEqual(criticalModules.length >= 2, true);
    criticalModules.forEach(m => assert.strictEqual(m.riskLevel, 'CRITICAL'));
  });

  it('3. Catálogo de datos: debe incluir eventos con clasificaciones y propósitos éticos', () => {
    const catalog = engine.getDataCatalog();
    assert.strictEqual(catalog.length >= 5, true);
    const kycEvent = catalog.find(c => c.eventName === 'kyc_submitted');
    assert.ok(kycEvent);
    assert.strictEqual(kycEvent?.classification, 'SECURITY_KYC');
    assert.strictEqual(kycEvent?.allowedRoles.includes('ADMIN_LEGAL_ONLY'), true);
  });

  it('4. trackProductEvent debe registrar eventos conformes con clasificación adecuada', () => {
    const res = engine.trackProductEvent({
      eventName: 'tip_transacted',
      userId: 'usr-viewer-1',
      payload: { txId: 'tx-100', amountTokens: 50, senderWallet: 'w1', recipientWallet: 'w2' }
    });
    assert.strictEqual(res.success, true);
    assert.strictEqual(res.classification, 'FINANCIAL');
  });

  it('5. trackProductEvent debe RECHAZAR tajantemente eventos con campos íntimos o contraseñas en claro', () => {
    assert.throws(() => {
      engine.trackProductEvent({
        eventName: 'bad_event',
        payload: { raw_password: 'supersecretpassword123' }
      });
    }, /PRIVACY_VIOLATION/);

    assert.throws(() => {
      engine.trackProductEvent({
        eventName: 'bad_stream_leak',
        payload: { video_stream_content: 'raw_h264_buffer' }
      });
    }, /PRIVACY_VIOLATION/);
  });

  it('6. getProductHealthScorecard debe desglosar los 11 pilares sin promedios que oculten fallos', () => {
    const card = engine.getProductHealthScorecard();
    assert.strictEqual(card.pillars.length, 11, 'Debe evaluar exactamente 11 pilares');
    assert.strictEqual(card.criticalInvariantsStatus, 'ALL_PASSED');
    const finPillar = card.pillars.find(p => p.id === 'financial-integrity');
    assert.strictEqual(finPillar?.criticalInvariant, true);
    assert.strictEqual(finPillar?.score, 100);
  });

  it('7. submitUserFeedback debe recibir VoC y clasificar automáticamente el módulo afectado', () => {
    const fb = engine.submitUserFeedback({
      userId: 'usr-999',
      userRole: 'MODEL',
      category: 'STREAMING',
      comment: 'El bitrate en OBS se mantiene estable pero quiero soporte para 60 FPS en salas públicas.'
    });
    assert.ok(fb.id.startsWith('voc-'));
    assert.strictEqual(fb.linkedModuleId, 'mod-stream-core');
    assert.strictEqual(fb.status, 'OPEN');
  });

  it('8. submitUserFeedback debe elevar severidad a CRITICAL ante palabras de seguridad o pánico', () => {
    const fb = engine.submitUserFeedback({
      userId: 'usr-model-emergency',
      userRole: 'MODEL',
      category: 'KYC_SUPPORT',
      comment: 'Tuve un intento de acoso en sala y el botón de pánico debe registrarse inmediatamente.'
    });
    assert.strictEqual(fb.severity, 'CRITICAL');
  });

  it('9. createBacklogTask debe calcular RICE score para tareas no críticas', () => {
    const task = engine.createBacklogTask({
      title: 'Añadir filtros avanzados de búsqueda en Marketplace',
      description: 'Permitir ordenar proveedores por calificación y velocidad de entrega.',
      moduleId: 'mod-universal-ux',
      type: 'FEATURE_OPTIMIZATION',
      reach: 400,
      impact: 1.5,
      confidence: 0.8,
      effort: 2,
      evidence: ['Reportes de búsqueda en el marketplace'],
      acceptanceCriteria: ['Filtros operativos'],
      requiredTests: ['universal-ux-engine.test.ts']
    });
    // RICE = (400 * 1.5 * 0.8) / 2 = 240
    assert.strictEqual(task.riceScore, 240);
    assert.strictEqual(task.criticalOverride, false);
    assert.strictEqual(task.priority, 'P2_MEDIUM');
  });

  it('10. createBacklogTask debe aplicar CRITICAL_OVERRIDE para seguridad, KYC o Ledger', () => {
    const task = engine.createBacklogTask({
      title: 'Auditoría de concilación del Ledger contable quincenal',
      description: 'Verificar doble entrada sin excepciones.',
      moduleId: 'mod-ledger-finance',
      type: 'SECURITY',
      reach: 50,
      impact: 3,
      confidence: 1.0,
      effort: 5,
      evidence: ['Inspección contable'],
      acceptanceCriteria: ['Discrepancia = 0'],
      requiredTests: ['ledger-engine.test.ts']
    });
    assert.strictEqual(task.criticalOverride, true);
    assert.strictEqual(task.priority, 'P0_CRITICAL');
    assert.strictEqual(task.state, 'APPROVED');
  });

  it('11. listBacklogTasks debe ordenar tareas críticas P0 primero sobre tareas de alto RICE comercial', () => {
    const list = engine.listBacklogTasks();
    const firstTask = list[0];
    assert.strictEqual(firstTask.criticalOverride, true, 'La primera tarea debe ser una con override crítico');
  });

  it('12. analyzeRootCause debe retornar un reporte estructurado con causas y suite requerida', () => {
    const rca = engine.analyzeRootCause('task-pi-001');
    assert.strictEqual(rca.issueId, 'task-pi-001');
    assert.strictEqual(rca.confidenceScore >= 0.85, true);
    assert.strictEqual(rca.probableCauses.length >= 2, true);
    assert.ok(rca.recommendedFix);
  });

  it('13. generateIssuePullRequest debe crear rama aislada y ejecutar revisión con AI Code Review Guardian', () => {
    const pr = engine.generateIssuePullRequest('task-pi-002', 'Streaming Dev Agent');
    assert.ok(pr.id.startsWith('pr-'));
    assert.strictEqual(pr.branch, 'perf/pi-002-webrtc-mobile-abr');
    assert.strictEqual(pr.reviewStatus, 'REVIEWED_APPROVED');
    assert.strictEqual(pr.reviewFindings.length >= 3, true);
  });

  it('14. Gobernanza multiagente: getAgentPermissions debe restringir a los agentes a Nivel 4', () => {
    const perms = engine.getAgentPermissions('AI_DEVELOPER_AGENT');
    assert.strictEqual(perms.maxAutonomousLevel, 4);
    assert.strictEqual(perms.canReleaseToProduction, false);
    assert.strictEqual(perms.canSelfApproveLevel5, false);
  });

  it('15. decideApproval debe BLOQUEAR decisiones Nivel 5 ejecutadas por agentes sin autorización humana', () => {
    const approval = engine.submitApprovalRequest({
      taskId: 'task-pi-001',
      level: 5,
      title: 'Despliegue a Producción de Parche de Seguridad',
      description: 'Parche de validación HMAC de sesión',
      requestedByAgent: 'DevOps Autonomous Agent'
    });

    // Intentar auto-aprobar como agente autónomo debe fallar
    assert.throws(() => {
      engine.decideApproval(approval.id, 'APPROVED', 'AI_DEVOPS_AGENT');
    }, /SECURITY_VIOLATION/);

    // Con rol humano debe aprobar satisfactoriamente
    const approved = engine.decideApproval(approval.id, 'APPROVED', 'HUMAN_ADMIN', 'Aprobado por el director técnico.');
    assert.strictEqual(approved.decision, 'APPROVED');
    assert.strictEqual(approved.decidedBy, 'HUMAN_ADMIN');
  });
});
