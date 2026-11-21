/**
 * apps/api/src/production/studio-pro-production-engine.test.ts
 * Pruebas unitarias para StudioProProductionEngine (Fase 8)
 */

import { test, describe } from 'node:test';
import assert from 'node:assert';
import { StudioProProductionEngine } from './studio-pro-production-engine.ts';

describe('Fase 8 - Estudio Virtual Profesional, Producción Multicámara y Mezclador A/V', () => {
  test('1. Obtiene perfil Studio Pro con cámaras duales, canales de audio y escenas estándar', () => {
    const engine = new StudioProProductionEngine();
    const profile = engine.getOrCreateProfile('usr_model_valentina');

    assert.strictEqual(profile.modelUserId, 'usr_model_valentina');
    assert.strictEqual(profile.cameras.length, 2);
    assert.strictEqual(profile.audioChannels.length, 3);
    assert.strictEqual(profile.scenes.length, 5);

    assert.strictEqual(profile.activeProgramSceneId, 'SCENE_MAIN_SOLO');
    assert.strictEqual(profile.previewSceneId, 'SCENE_MULTICAM_SPLIT');
  });

  test('2. Configura composición multicámara Split-Screen (50/50) y Picture-in-Picture (PiP)', () => {
    const engine = new StudioProProductionEngine();

    const updatedScene = engine.setCompositionMode('usr_model_valentina', {
      sceneId: 'SCENE_MAIN_SOLO',
      mode: 'PICTURE_IN_PICTURE',
      primaryCameraId: 'cam_logitech_brio',
      secondaryCameraId: 'cam_sony_a6400',
      pipPosition: 'BOTTOM_RIGHT',
      pipScalePct: 33,
    });

    assert.strictEqual(updatedScene.composition.mode, 'PICTURE_IN_PICTURE');
    assert.strictEqual(updatedScene.composition.primaryCameraId, 'cam_logitech_brio');
    assert.strictEqual(updatedScene.composition.secondaryCameraId, 'cam_sony_a6400');
    assert.strictEqual(updatedScene.composition.pipPosition, 'BOTTOM_RIGHT');
    assert.strictEqual(updatedScene.composition.pipScalePct, 33);
  });

  test('3. Rechaza composición multicámara si la cámara secundaria no existe', () => {
    const engine = new StudioProProductionEngine();

    assert.throws(() => {
      engine.setCompositionMode('usr_model_valentina', {
        sceneId: 'SCENE_MAIN_SOLO',
        mode: 'SPLIT_SCREEN',
        primaryCameraId: 'cam_logitech_brio',
        secondaryCameraId: 'cam_non_existent',
      });
    }, /Cámara secundaria cam_non_existent no registrada/);
  });

  test('4. Ejecuta transición A/B entre Previo y Programa con FADE de 300 ms', () => {
    const engine = new StudioProProductionEngine();
    // Estado inicial: Program = SCENE_MAIN_SOLO, Preview = SCENE_MULTICAM_SPLIT
    const res = engine.executeTransition('usr_model_valentina', {
      transitionType: 'FADE',
      durationMs: 300,
    });

    assert.strictEqual(res.previousProgramSceneId, 'SCENE_MAIN_SOLO');
    assert.strictEqual(res.activeProgramSceneId, 'SCENE_MULTICAM_SPLIT');
    assert.strictEqual(res.transitionType, 'FADE');
    assert.strictEqual(res.durationMs, 300);

    // Tras la transición, el previo se convirtió en el antiguo programa
    const profile = engine.getOrCreateProfile('usr_model_valentina');
    assert.strictEqual(profile.previewSceneId, 'SCENE_MAIN_SOLO');
    assert.strictEqual(profile.activeProgramSceneId, 'SCENE_MULTICAM_SPLIT');
  });

  test('5. Rechaza transición si la escena en Previo es idéntica a la de Programa', () => {
    const engine = new StudioProProductionEngine();
    // Poner ambas escenas iguales
    engine.setPreviewScene('usr_model_valentina', 'SCENE_MAIN_SOLO');

    assert.throws(() => {
      engine.executeTransition('usr_model_valentina', {});
    }, /La escena en Previo .* es idéntica a la escena en Programa/);
  });

  test('6. Permite preparar la escena de Previo antes de conmutar al aire', () => {
    const engine = new StudioProProductionEngine();
    const newPreview = engine.setPreviewScene('usr_model_valentina', 'SCENE_PRIVATE_VIP');
    assert.strictEqual(newPreview, 'SCENE_PRIVATE_VIP');

    const profile = engine.getOrCreateProfile('usr_model_valentina');
    assert.strictEqual(profile.previewSceneId, 'SCENE_PRIVATE_VIP');
  });

  test('7. Modifica niveles del mezclador de audio (ganancia, volumen, limitador) con rangos seguros', () => {
    const engine = new StudioProProductionEngine();

    const channel = engine.updateAudioChannel('usr_model_valentina', {
      channelId: 'MIC_VOCAL',
      volume: 0.90,
      gainDb: 3.5,
      isMuted: false,
      noiseGateEnabled: true,
      compressorEnabled: true,
      simulatedPeakDbFs: -4.5,
    });

    assert.strictEqual(channel.volume, 0.90);
    assert.strictEqual(channel.gainDb, 3.5);
    assert.strictEqual(channel.isMuted, false);
    assert.strictEqual(channel.compressorEnabled, true);
    assert.strictEqual(channel.isClipping, false);
  });

  test('8. Detecta saturación de audio (Clipping Alert) cuando el pico excede -0.5 dBFS', () => {
    const engine = new StudioProProductionEngine();

    const clippedChannel = engine.updateAudioChannel('usr_model_valentina', {
      channelId: 'MIC_VOCAL',
      simulatedPeakDbFs: -0.2, // Distorsión / Saturación
    });

    assert.strictEqual(clippedChannel.isClipping, true);
    assert.strictEqual(clippedChannel.peakDbFs, -0.2);
  });

  test('9. AI Stream Director diagnostica iluminación baja, sobreexposición y contraluz crítico', () => {
    const engine = new StudioProProductionEngine();

    // Caso 1: Iluminación baja (subexpuesto)
    const lowLight = engine.analyzeVideoFrameTelemetry({
      luminance: 45,
      contrastRatio: 2.1,
    });
    assert.strictEqual(lowLight.lightingState, 'UNDEREXPOSED');
    assert.ok(lowLight.recommendation.includes('Iluminación baja'));

    // Caso 2: Sobreexpuesto
    const highLight = engine.analyzeVideoFrameTelemetry({
      luminance: 240,
      contrastRatio: 4.0,
    });
    assert.strictEqual(highLight.lightingState, 'OVEREXPOSED');
    assert.ok(highLight.recommendation.includes('sobreexpuestas'));

    // Caso 3: Contraluz pronunciado
    const backlit = engine.analyzeVideoFrameTelemetry({
      luminance: 120,
      contrastRatio: 8.5,
    });
    assert.strictEqual(backlit.lightingState, 'BACKLIT_WARNING');
    assert.ok(backlit.recommendation.includes('Contraluz'));
  });
});
