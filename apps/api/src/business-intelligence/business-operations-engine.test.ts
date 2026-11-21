import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BusinessOperationsEngine } from './business-operations-engine.ts';

describe('BusinessOperationsEngine - Fase 19 Suite', () => {
  it('1. Debe obtener los KPIs consolidados de operaciones comerciales con estado de salud coherente', () => {
    const engine = new BusinessOperationsEngine();
    const kpis = engine.getOperationsKPIs();

    assert.ok(kpis.activeModelsOnline > 0, 'Debe haber modelos activas');
    assert.ok(kpis.concurrentViewers > 0, 'Debe haber espectadores concurrentes');
    assert.ok(kpis.tokenTurnover24h > 0, 'Debe haber rotación de tokens');
    assert.ok(kpis.netRevenue24hUsd > 0, 'Debe haber ingresos netos en 24h');
    assert.equal(typeof kpis.gatewaySuccessRatePercentage, 'number');
    assert.ok(['OPTIMAL', 'ATTENTION_REQUIRED', 'CRITICAL'].includes(kpis.overallHealthStatus));
  });

  it('2. Debe generar reporte de cohortes aplicando la regla SIN DATOS para intervalos no concluidos', () => {
    const engine = new BusinessOperationsEngine();
    const report = engine.getCohortRetention();

    assert.ok(report.activeCohorts.length >= 3, 'Debe reportar al menos 3 cohortes');
    const ongoingCohort = report.activeCohorts.find((c) => c.status === 'EN_CURSO');
    assert.ok(ongoingCohort, 'Debe existir una cohorte en curso');
    assert.equal(ongoingCohort.d30RetentionPercentage, null, 'D30 debe ser null para cohorte en curso');
    assert.ok(report.dataIntegrityRule.includes('INVARIANTE DE INTEGRIDAD'));
    assert.ok(report.overallAverageD1 > 0);
    assert.ok(report.overallAverageD7 > 0);
  });

  it('3. Debe inicializar el Model Success Center con exactamente 14 pasos de onboarding', () => {
    const engine = new BusinessOperationsEngine();
    const checklist = engine.getModelSuccessChecklist('model_sofia_test');

    assert.equal(checklist.totalSteps, 14, 'El checklist debe contener exactamente 14 pasos');
    assert.equal(checklist.steps.length, 14);
    assert.ok(checklist.readinessPercentage >= 0 && checklist.readinessPercentage <= 100);
    assert.ok(checklist.nextRecommendedStep.length > 0);
    assert.ok(['ONBOARDING', 'READY_TO_STREAM', 'FIRST_STREAM_COMPLETED', 'ESTABLISHED_BROADCASTER'].includes(checklist.stage));
  });

  it('4. Debe actualizar pasos del checklist y recalcular porcentaje de preparación de la modelo', () => {
    const engine = new BusinessOperationsEngine();
    const modelId = 'model_camila_new';
    const initial = engine.getModelSuccessChecklist(modelId);
    const initialCompleted = initial.completedStepsCount;

    // Completar el paso 7 (OBS) y paso 8 (Tip Menu)
    engine.updateModelSuccessStep(modelId, 7, true);
    const updated = engine.updateModelSuccessStep(modelId, 8, true);

    assert.equal(updated.completedStepsCount, initialCompleted + 2);
    assert.ok(updated.readinessPercentage > initial.readinessPercentage);
    const step8 = updated.steps.find((s) => s.stepNumber === 8);
    assert.ok(step8?.completed);
    assert.ok(step8?.completedAt);
  });

  it('5. Debe transicionar el stage de la modelo a ESTABLISHED_BROADCASTER cuando se completan los 14 pasos', () => {
    const engine = new BusinessOperationsEngine();
    const modelId = 'model_valeria_master';
    
    // Completar los 14 pasos
    for (let step = 1; step <= 14; step++) {
      engine.updateModelSuccessStep(modelId, step, true);
    }

    const completedReport = engine.getModelSuccessChecklist(modelId);
    assert.equal(completedReport.completedStepsCount, 14);
    assert.equal(completedReport.readinessPercentage, 100);
    assert.equal(completedReport.stage, 'ESTABLISHED_BROADCASTER');
    assert.equal(completedReport.estimatedTimeToFirstStreamMinutes, 0);
  });

  it('6. Debe proveer el embudo de Customer Journey de 6 etapas garantizando no rastrear chats ni video íntimo', () => {
    const engine = new BusinessOperationsEngine();
    const funnel = engine.getCustomerJourneyFunnel();

    assert.equal(funnel.funnelStages.length, 6, 'Debe tener 6 etapas de embudo');
    assert.equal(funnel.funnelStages[0].stageKey, 'VISITOR');
    assert.equal(funnel.funnelStages[5].stageKey, 'VIP_SUBSCRIBER');
    assert.ok(funnel.privacyGuarantee.includes('GARANTÍA ESTRICTA'));
    assert.ok(funnel.highestFrictionStage.length > 0);

    // Verificar que los conteos sean decrecientes a lo largo del embudo
    for (let i = 1; i < funnel.funnelStages.length; i++) {
      assert.ok(funnel.funnelStages[i].userCount <= funnel.funnelStages[i - 1].userCount);
    }
  });

  it('7. Debe calcular Unit Economics auditables con ratio LTV/CAC saludable y costos explícitos de streaming', () => {
    const engine = new BusinessOperationsEngine();
    const economics = engine.getUnitEconomics();

    assert.ok(economics.arpuMonthly > 0);
    assert.ok(economics.arppuMonthly > economics.arpuMonthly);
    assert.ok(economics.ltvToCacRatio >= 3.0, 'El ratio LTV/CAC debe ser superior a 3.0');
    assert.ok(economics.streamingCostPerMinuteUsd > 0 && economics.streamingCostPerMinuteUsd < 0.01);
    assert.equal(economics.platformGrossSplitPercentage + economics.modelGrossSplitPercentage, 100);
    assert.ok(economics.netPlatformContributionMargin > 0, 'El margen neto plataforma debe ser positivo');
    assert.ok(economics.auditExplanation.includes('Unit economics calculados'));
  });

  it('8. Debe priorizar el roadmap mediante fórmula RICE y ordenar de mayor a menor score', () => {
    const engine = new BusinessOperationsEngine();
    const roadmap = engine.getRoadmap();

    assert.ok(roadmap.features.length >= 4);
    for (let i = 1; i < roadmap.features.length; i++) {
      assert.ok(
        roadmap.features[i - 1].riceScore >= roadmap.features[i].riceScore,
        'Las funcionalidades deben estar ordenadas por RICE descendente'
      );
    }
    assert.ok(roadmap.topCommunityRequested.length > 0);
    assert.ok(roadmap.methodology.includes('RICE'));
  });

  it('9. Debe procesar votos comunitarios con ponderación por rol y prevenir votos duplicados', () => {
    const engine = new BusinessOperationsEngine();
    const targetFeatureId = 'FEAT-01';

    // Voto de modelo (peso 1.5x)
    const vote1 = engine.voteRoadmapFeature(targetFeatureId, 'user_model_123', 'MODEL');
    assert.equal(vote1.success, true);
    assert.ok(vote1.message.includes('1.5x'));

    // Intento de doble voto por el mismo usuario
    const voteDuplicate = engine.voteRoadmapFeature(targetFeatureId, 'user_model_123', 'MODEL');
    assert.equal(voteDuplicate.success, false);
    assert.ok(voteDuplicate.message.includes('Ya has registrado tu voto'));
  });

  it('10. Debe permitir enviar feedback comunitario y clasificar la nueva iniciativa en BACKLOG', () => {
    const engine = new BusinessOperationsEngine();
    const newFeature = engine.submitCommunityFeedback(
      'Integración de efectos visuales de realidad aumentada en sala pública',
      'VIEWER_ENGAGEMENT',
      'VIEWER',
      6,
      4
    );

    assert.ok(newFeature.id.startsWith('FEAT-'));
    assert.equal(newFeature.quarter, 'BACKLOG');
    assert.equal(newFeature.status, 'COMMUNITY_REVIEW');
    assert.ok(newFeature.riceScore > 0);

    const roadmap = engine.getRoadmap();
    const found = roadmap.features.find((f) => f.id === newFeature.id);
    assert.ok(found, 'La nueva funcionalidad debe aparecer en el roadmap general');
  });

  it('11. Debe listar y resolver alertas comerciales con notas de auditoría', () => {
    const engine = new BusinessOperationsEngine();
    const initialAlerts = engine.getActiveAlerts();
    assert.ok(initialAlerts.length > 0, 'Debe haber alertas activas preconfiguradas');

    const alertToResolve = initialAlerts[0];
    const resolved = engine.resolveAlert(alertToResolve.id, 'Mitigado ajustando el tamaño del botón en Safari iOS.');
    assert.equal(resolved, true);

    const activeAfter = engine.getActiveAlerts();
    assert.equal(activeAfter.length, initialAlerts.length - 1);
  });

  it('12. Debe responder consultas del Asesor de Negocios AI citando fuentes verificables y declarando hipótesis', () => {
    const engine = new BusinessOperationsEngine();

    // Consulta de retención
    const retentionAdvice = engine.queryAdvisor({ question: '¿Cómo podemos mejorar la retención D30 de los usuarios?' });
    assert.ok(retentionAdvice.answer.length > 50);
    assert.ok(retentionAdvice.dataSourcesCited.length >= 2);
    assert.ok(retentionAdvice.confidenceScore >= 0.8);
    assert.equal(retentionAdvice.isHypothesis, true);
    assert.ok(retentionAdvice.hypothesisDisclaimer?.includes('HIPÓTESIS DE NEGOCIO'));
    assert.ok(retentionAdvice.recommendedActions.length >= 2);

    // Consulta de modelo
    const modelAdvice = engine.queryAdvisor({ question: '¿Qué impacto tiene el onboarding en los ingresos de la modelo?' });
    assert.ok(modelAdvice.answer.includes('340%'));
    assert.ok(modelAdvice.dataSourcesCited.includes('ModelSuccessCenter'));
    assert.equal(modelAdvice.isHypothesis, false);
  });
});
