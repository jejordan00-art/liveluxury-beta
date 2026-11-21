/**
 * @file viewer-experience-engine.test.ts
 * @description Pruebas unitarias para el Viewer Experience Intelligence (Fase 15).
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ViewerExperienceEngine } from './viewer-experience-engine.ts';

describe('Fase 15 - Viewer Experience Intelligence', () => {
  it('1. Gestiona preferencias de espectador con temas, densidad y calidad por defecto', () => {
    const engine = new ViewerExperienceEngine();
    const prefs = engine.getViewerPreferences('viewer_andres');
    
    assert.equal(prefs.theme, 'midnight-violet');
    assert.equal(prefs.cardDensity, 'COMFORTABLE');

    const updated = engine.updateViewerPreferences('viewer_andres', {
      theme: 'black-gold',
      defaultQuality: '1080P',
      autoTheatreMode: true
    });

    assert.equal(updated.theme, 'black-gold');
    assert.equal(updated.defaultQuality, '1080P');
    assert.equal(updated.autoTheatreMode, true);
  });

  it('2. Multiview 2X (DUAL_SPLIT) conmuta audio principal y respeta límite de 2 salas', () => {
    const engine = new ViewerExperienceEngine();
    
    // Crear multiview 2X
    const session = engine.createOrUpdateMultiview('viewer_1', 'DUAL_SPLIT', ['valentina_cams', 'sofia_medellin'], 'valentina_cams');
    assert.equal(session.activeRoomIds.length, 2);
    assert.equal(session.primaryAudioRoomId, 'valentina_cams');

    // Cambiar audio a la segunda sala
    const updatedAudio = engine.setPrimaryAudioStream('viewer_1', 'sofia_medellin');
    assert.equal(updatedAudio.primaryAudioRoomId, 'sofia_medellin');

    // Intentar agregar una tercera sala en DUAL_SPLIT debe fallar
    assert.throws(() => {
      engine.createOrUpdateMultiview('viewer_1', 'DUAL_SPLIT', ['sala_1', 'sala_2', 'sala_3']);
    }, /El modo DUAL_SPLIT admite un máximo de 2 transmisiones/);
  });

  it('3. Multiview 4X (QUAD_GRID) soporta hasta 4 salas y rechaza excedentes', () => {
    const engine = new ViewerExperienceEngine();
    const quad = engine.createOrUpdateMultiview('viewer_quad', 'QUAD_GRID', ['s1', 's2', 's3', 's4'], 's1', 'Mi Muro 4X');
    
    assert.equal(quad.activeRoomIds.length, 4);
    assert.equal(quad.savedLayoutName, 'Mi Muro 4X');

    assert.throws(() => {
      engine.createOrUpdateMultiview('viewer_quad', 'QUAD_GRID', ['s1', 's2', 's3', 's4', 's5']);
    }, /El modo QUAD_GRID admite un máximo de 4 transmisiones/);
  });

  it('4. Colecciones privadas de favoritos: creación, listado y adición de modelos', () => {
    const engine = new ViewerExperienceEngine();
    const col = engine.createFavoriteCollection('viewer_diego', 'Mis Favoritas de Cali', ['daniela_cali_fit']);
    
    assert.equal(col.name, 'Mis Favoritas de Cali');
    assert.equal(col.modelIds.length, 1);

    const updatedCol = engine.addModelToCollection('viewer_diego', col.id, 'valeria_evi');
    assert.equal(updatedCol.modelIds.length, 2);

    const list = engine.getFavoriteCollections('viewer_diego');
    assert.ok(list.length >= 1);
  });

  it('5. Discovery Engine 3.0: genera recomendaciones explicables con motivos claros', () => {
    const engine = new ViewerExperienceEngine();
    const recs = engine.generateExplainableRecommendations('viewer_carlos');
    
    assert.ok(recs.length >= 3);
    assert.ok(recs.some(r => r.reasonCode === 'MATCH_LANGUAGE'));
    assert.ok(recs.some(r => r.reasonCode === 'FAVORITE_CATEGORY'));
    assert.ok(recs.some(r => r.reasonCode === 'NEW_TALENT_BOOST'));
    assert.ok(recs.every(r => r.reasonExplanation.length > 10));
  });

  it('6. Control de gastos y límites voluntarios: alerta y bloquea al superar límite diario', () => {
    const engine = new ViewerExperienceEngine();
    // Establecer límite voluntario diario de 200 tokens
    engine.setSpendLimits('viewer_responsable', 200, 1000);

    // Gasto 1: 150 tokens (permitido)
    const tx1 = engine.recordTokenExpenditure('viewer_responsable', 150);
    assert.equal(tx1.allowed, true);
    assert.equal(tx1.settings.spentToday, 150);

    // Gasto 2: 100 tokens adicionales (excedería los 200 TK -> rechazado con alerta)
    const tx2 = engine.recordTokenExpenditure('viewer_responsable', 100);
    assert.equal(tx2.allowed, false);
    assert.ok(tx2.reason?.includes('Límite voluntario diario'));
    assert.equal(tx2.settings.alertTriggered, true);
  });

  it('7. AI Viewer Assistant: resuelve dudas técnicas de video y sugiere categorías sin auto-compra', () => {
    const engine = new ViewerExperienceEngine();
    const advice = engine.queryAiViewerAssistant('viewer_carlos', 'no escucho el audio de la transmisión');
    
    assert.ok(advice.troubleshootingTips.length >= 1);
    assert.ok(advice.troubleshootingTips.some(t => t.includes('silenciado') || t.includes('pantalla')));
    assert.ok(advice.recommendedRooms.length >= 1);
  });

  it('8. Modo incógnito y privacidad: oculta rango VIP y previene exposición pública', () => {
    const engine = new ViewerExperienceEngine();
    const prefs = engine.updateViewerPreferences('viewer_vip_secret', {
      incognitoMode: true,
      hideVipBadgeInPublicRooms: true
    });

    assert.equal(prefs.incognitoMode, true);
    assert.equal(prefs.hideVipBadgeInPublicRooms, true);
  });

  it('9. Blindaje de seguridad y aislamiento: espectadores no pueden ver finanzas de otros', () => {
    const engine = new ViewerExperienceEngine();
    
    // Espectador intenta acceder a límites de otro espectador (denegado)
    const canAccessOther = engine.verifyViewerAccessSecurity('viewer_andres', 'viewer_carlos', 'VIEWER');
    assert.equal(canAccessOther, false);

    // Espectador accede a sus propios datos (permitido)
    const canAccessSelf = engine.verifyViewerAccessSecurity('viewer_carlos', 'viewer_carlos', 'VIEWER');
    assert.equal(canAccessSelf, true);

    // Administrador puede auditar (permitido)
    const canAdminAccess = engine.verifyViewerAccessSecurity('admin_governance', 'viewer_carlos', 'ADMIN');
    assert.equal(canAdminAccess, true);
  });
});
