import test from 'node:test';
import * as assert from 'node:assert';
import { CreatorDiscoveryEngine } from './creator-discovery-engine.ts';

test('Fase 54 - CreatorDiscoveryEngine Unit Tests', async (t) => {
  const engine = CreatorDiscoveryEngine.getInstance();

  await t.test('1. Inicializa el motor con creadores elegibles y taxonomía gobernada', () => {
    const analytics = engine.getAnalytics();
    assert.ok(analytics.totalIndexedCreators >= 5, 'Debe tener al menos 5 creadores semilla indexados');
    assert.ok(analytics.activeTagsCount >= 8, 'Debe tener taxonomía de etiquetas inicializada');

    const tax = engine.getTaxonomy();
    assert.ok(tax.some(item => item.name === '1080p'), 'Debe incluir tag 1080p');
    assert.ok(tax.some(item => item.name === 'lovense'), 'Debe incluir tag lovense');
  });

  await t.test('2. Gatekeeper de elegibilidad: bloquea creadores sin 18+ o sin KYC verificado', () => {
    const valid = engine.isCreatorEligible({
      isAgeVerified: true,
      identityStatus: 'VERIFIED',
      accountStatus: 'ACTIVE',
      moderationStatus: 'CLEAR'
    } as any);
    assert.strictEqual(valid, true, 'Perfil 18+ verificado y activo debe ser elegible');

    const minor = engine.isCreatorEligible({
      isAgeVerified: false,
      identityStatus: 'VERIFIED',
      accountStatus: 'ACTIVE',
      moderationStatus: 'CLEAR'
    } as any);
    assert.strictEqual(minor, false, 'Perfil sin mayoría de edad 18+ no puede ser elegible');

    const unverified = engine.isCreatorEligible({
      isAgeVerified: true,
      identityStatus: 'PENDING',
      accountStatus: 'ACTIVE',
      moderationStatus: 'CLEAR'
    } as any);
    assert.strictEqual(unverified, false, 'Perfil con KYC pendiente no puede ser elegible');

    const suspended = engine.isCreatorEligible({
      isAgeVerified: true,
      identityStatus: 'VERIFIED',
      accountStatus: 'SUSPENDED',
      moderationStatus: 'CLEAR'
    } as any);
    assert.strictEqual(suspended, false, 'Perfil suspendido no puede ser elegible');
  });

  await t.test('3. Búsqueda textual exacta y por nombre artístico', () => {
    const res = engine.search({ query: 'Valentina' });
    assert.ok(res.results.length >= 1, 'Debe encontrar a Valentina');
    assert.strictEqual(res.results[0].creator.stageName, 'Valentina Restrepo');
    assert.strictEqual(res.results[0].explainability.matchType, 'EXACT_STAGE_NAME');
    assert.ok(res.results[0].relevanceScore > 80, 'Score de coincidencia exacta debe ser elevado');
  });

  await t.test('4. Tolerancia a errores tipográficos (Levenshtein) y Did You Mean', () => {
    // "valntina" en lugar de "valentina"
    const typo = engine.suggestTypoCorrection('valntina');
    assert.strictEqual(typo, 'valentina', 'Debe sugerir corrección para valntina');

    // Búsqueda difusa con error tipográfico
    const res = engine.search({ query: 'valntina' });
    assert.ok(res.results.length >= 1, 'Debe encontrar coincidencia difusa');
    assert.strictEqual(res.results[0].creator.stageName, 'Valentina Restrepo');
    assert.strictEqual(res.results[0].explainability.matchType, 'FUZZY_MATCH');
  });

  await t.test('5. Autocompletado rápido por prefijos', () => {
    const suggestions = engine.autocomplete('val');
    assert.ok(suggestions.length >= 1, 'Debe retornar sugerencias para prefijo val');
    assert.ok(suggestions.some(s => s.text === 'Valentina Restrepo'), 'Debe sugerir a Valentina Restrepo');

    const tagSuggs = engine.autocomplete('lov');
    assert.ok(tagSuggs.some(s => s.text === '#lovense'), 'Debe sugerir etiqueta #lovense');
  });

  await t.test('6. Búsqueda multifiltro combinada (Live, Categoría, Idiomas, Hardware)', () => {
    const res = engine.search({
      liveOnly: true,
      category: 'chicas',
      languages: ['en'],
      hardware: { lovense: true }
    });
    assert.ok(res.results.length >= 1, 'Debe retornar al menos una creadora con los filtros requeridos');
    for (const r of res.results) {
      assert.strictEqual(r.creator.liveStatus, 'LIVE');
      assert.strictEqual(r.creator.category, 'chicas');
      assert.ok(r.creator.declaredLanguages.includes('en'));
      assert.strictEqual(r.creator.hardwareFeatures.hasLovense, true);
    }
  });

  await t.test('7. Sincronización del ciclo de vida de streaming (STREAM_STARTED / STREAM_ENDED)', () => {
    // Iniciar stream de Mateo
    const startRes = engine.handleSyncEvent({
      type: 'STREAM_STARTED',
      creatorId: 'creator_mateo_mde',
      payload: { viewerCount: 310 }
    });
    assert.strictEqual(startRes.success, true);
    assert.strictEqual(startRes.action, 'STATUS_SET_LIVE');

    const searchAfterStart = engine.search({ query: 'Mateo', liveOnly: true });
    assert.ok(searchAfterStart.results.length >= 1, 'Mateo debe figurar en resultados en vivo');
    assert.strictEqual(searchAfterStart.results[0].creator.viewerCount, 310);

    // Finalizar stream
    const endRes = engine.handleSyncEvent({
      type: 'STREAM_ENDED',
      creatorId: 'creator_mateo_mde'
    });
    assert.strictEqual(endRes.success, true);
    assert.strictEqual(endRes.action, 'STATUS_SET_OFFLINE');

    const searchAfterEnd = engine.search({ query: 'Mateo', liveOnly: true });
    assert.strictEqual(searchAfterEnd.results.length, 0, 'Mateo ya no debe figurar en liveOnly');
  });

  await t.test('8. Suspensión inmediata y purga reactiva del índice', () => {
    // Crear creador temporal elegible
    const tempId = 'temp_test_creator_suspend';
    engine.handleSyncEvent({
      type: 'PROFILE_CREATED',
      creatorId: tempId,
      payload: {
        stageName: 'Temporaria Suspend',
        category: 'chicas',
        country: 'Global',
        isAgeVerified: true,
        identityStatus: 'VERIFIED',
        accountStatus: 'ACTIVE',
        moderationStatus: 'CLEAR'
      }
    });

    const found = engine.search({ query: 'Temporaria' });
    assert.ok(found.results.length >= 1, 'Debe encontrar el perfil recién creado');

    // Suspender cuenta
    const suspRes = engine.handleSyncEvent({
      type: 'ACCOUNT_SUSPENDED',
      creatorId: tempId
    });
    assert.strictEqual(suspRes.success, true);
    assert.strictEqual(suspRes.action, 'PURGED_FROM_INDEX');

    const searchSusp = engine.search({ query: 'Temporaria' });
    assert.strictEqual(searchSusp.results.length, 0, 'El perfil suspendido debe ser purgado inmediatamente');
  });

  await t.test('9. Gestión de etiquetas de la creadora con validación contra taxonomía', () => {
    const updateRes = engine.updateCreatorTags('creator_valentina', ['1080p', 'baile', 'musica', 'etiqueta_invalida']);
    assert.strictEqual(updateRes.success, true);
    assert.ok(updateRes.approvedTags.includes('1080p'));
    assert.ok(updateRes.approvedTags.includes('baile'));
    assert.ok(updateRes.rejectedTags.includes('etiqueta_invalida'), 'Etiqueta fuera de taxonomía debe ser rechazada');
  });

  await t.test('10. Explicabilidad del ranking y desglose transparente de puntuación', () => {
    const res = engine.search({ query: 'Jessica' });
    assert.ok(res.results.length >= 1);
    const exp = res.results[0].explainability;
    assert.ok(exp.scoreBreakdown.textMatch > 0);
    assert.ok(exp.summary.includes('Posicionado por'));
  });

  await t.test('11. Impulso a Creadoras Nuevas (New Creator Fairness Boost)', () => {
    const res = engine.search({ query: 'Jessica' });
    assert.ok(res.results.length >= 1);
    assert.strictEqual(res.results[0].creator.isNewCreator, true);
    assert.strictEqual(res.results[0].explainability.isNewCreatorBoosted, true);
    assert.strictEqual(res.results[0].explainability.scoreBreakdown.newCreatorFairnessBoost, 20);
  });

  await t.test('12. Recomendaciones éticas con consentimiento: basadas en preferencias declaradas', () => {
    const userId = 'user_consent_test';
    engine.setRecommendationConsent(userId, true, {
      languages: ['en'],
      favoriteTags: ['4k', 'conversacion']
    });

    const recs = engine.getEthicalRecommendations(userId, 4);
    assert.ok(recs.length >= 1, 'Debe retornar recomendaciones personalizadas');
    assert.ok(recs[0].explainability.summary.includes('Recomendado éticamente'));
  });

  await t.test('13. Recomendaciones neutrales sin consentimiento: feed general diverso', () => {
    const userId = 'user_no_consent_test';
    engine.setRecommendationConsent(userId, false);

    const recs = engine.getEthicalRecommendations(userId, 4);
    assert.ok(recs.length >= 1, 'Debe retornar feed neutral');
    assert.ok(recs[0].explainability.summary.includes('Recomendación general neutral sin seguimiento'));
  });

  await t.test('14. Asistente IA de optimización de perfil', () => {
    const report = engine.analyzeCreatorProfile('creator_valentina');
    assert.ok(report.completenessScore >= 60, 'Perfil con biografía y tags debe puntuar alto');
    assert.ok(Array.isArray(report.issues));
    assert.ok(Array.isArray(report.suggestedTags));
    assert.strictEqual(report.scheduleHealth, 'OPTIMAL');
  });

  await t.test('15. Demostración práctica integral de 21 pasos', () => {
    const demo = engine.runPracticalDemonstration();
    assert.strictEqual(demo.success, true);
    assert.ok(demo.stepResults.step1_and_2_modelRegistration);
    assert.strictEqual(demo.stepResults.step3_eligibilityGate.mayaBlocked, true, 'Modelo no verificada debe quedar bloqueada');
    assert.strictEqual(demo.stepResults.step7_verifiedMatch.success, true);
    assert.strictEqual(demo.stepResults.step18_privacyCheck.zeroPiiPreserved, true, 'Cero PII debe ser preservado');
    assert.strictEqual(demo.stepResults.step19_securityCheck.handledSafely, true);
    assert.ok(demo.finalReportSummary.includes('ejecutada exitosamente'));
  });
});
