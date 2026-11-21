/**
 * apps/api/src/obs/obs-control-overlays-engine.test.ts
 * Pruebas unitarias para ObsControlAndOverlaysEngine (Fase 7)
 */

import { test, describe } from 'node:test';
import assert from 'node:assert';
import { ObsControlAndOverlaysEngine } from './obs-control-overlays-engine.ts';

describe('Fase 7 - Centro de Control OBS Studio y Sistema de Overlays Profesionales', () => {
  const secretKey = 'test_secret_key_obs_fase7';

  test('1. Registra sesión segura en loopback (127.0.0.1:4455) y rechaza IPs externas', () => {
    const engine = new ObsControlAndOverlaysEngine(secretKey);

    // Conexión loopback permitida
    const session = engine.registerObsSession({
      modelUserId: 'usr_model_valentina',
      roomId: 'room_valentina_live',
      wsHost: '127.0.0.1',
      wsPort: 4455,
    });

    assert.strictEqual(session.modelUserId, 'usr_model_valentina');
    assert.strictEqual(session.isLoopbackSecure, true);
    assert.strictEqual(session.status, 'AUTHENTICATED');
    assert.strictEqual(session.activeSceneId, 'SCENE_CHATTING');

    // Intento de conexión con IP externa no segura debe ser bloqueado inmediatamente
    assert.throws(() => {
      engine.registerObsSession({
        modelUserId: 'usr_model_valentina',
        roomId: 'room_valentina_live',
        wsHost: '192.168.1.100', // Externa / LAN no loopback
        wsPort: 4455,
      });
    }, /SEGURIDAD CRÍTICA/);
  });

  test('2. Conmuta escenas autorizadas de OBS (Charla -> Show Principal -> Privado VIP)', () => {
    const engine = new ObsControlAndOverlaysEngine(secretKey);
    engine.registerObsSession({
      modelUserId: 'usr_model_valentina',
      roomId: 'room_valentina_live',
    });

    const switchRes = engine.switchScene('usr_model_valentina', 'SCENE_MAIN_SHOW');
    assert.strictEqual(switchRes.success, true);
    assert.strictEqual(switchRes.activeScene.id, 'SCENE_MAIN_SHOW');

    const updatedSession = engine.getObsSession('usr_model_valentina');
    assert.strictEqual(updatedSession?.activeSceneId, 'SCENE_MAIN_SHOW');
  });

  test('3. Rechaza conmutación a escenas desconocidas o no autorizadas', () => {
    const engine = new ObsControlAndOverlaysEngine(secretKey);
    engine.registerObsSession({
      modelUserId: 'usr_model_valentina',
      roomId: 'room_valentina_live',
    });

    assert.throws(() => {
      engine.switchScene('usr_model_valentina', 'SCENE_HACKED_UNAUTHORIZED');
    }, /no autorizada o no reconocida/);
  });

  test('4. Genera URLs firmadas para Custom Browser Docks de OBS Studio', () => {
    const engine = new ObsControlAndOverlaysEngine(secretKey);

    const dock = engine.generateCustomBrowserDockUrl({
      modelUserId: 'usr_model_valentina',
      dockType: 'CHAT_DOCK',
    });

    assert.ok(dock.dockUrl.includes('/obs-dock/chat_dock'));
    assert.ok(dock.dockUrl.includes('token='));
    assert.ok(dock.dockTitle.includes('Chat en Vivo'));
  });

  test('5. Crea overlays configurables para OBS Browser Source (Tip Goal & Alert Box)', () => {
    const engine = new ObsControlAndOverlaysEngine(secretKey);

    const goalOverlay = engine.createOverlay({
      modelUserId: 'usr_model_valentina',
      roomId: 'room_valentina_live',
      type: 'TIP_GOAL',
      title: 'Meta: Baile Exclusivo 1,000 Fichas',
      accentColor: '#8B5CF6',
      targetGoalTokens: 1000,
      currentGoalTokens: 250,
    });

    assert.ok(goalOverlay.id.startsWith('ovl_'));
    assert.strictEqual(goalOverlay.type, 'TIP_GOAL');
    assert.strictEqual(goalOverlay.browserSourceWidth, 800);
    assert.strictEqual(goalOverlay.browserSourceHeight, 120);
    assert.strictEqual(goalOverlay.currentGoalTokens, 250);

    const overlays = engine.getOverlaysByModel('usr_model_valentina');
    assert.strictEqual(overlays.length, 1);
  });

  test('6. Genera URL firmada con HMAC para Browser Source y valida el token criptográfico', () => {
    const engine = new ObsControlAndOverlaysEngine(secretKey);

    const overlay = engine.createOverlay({
      modelUserId: 'usr_model_valentina',
      roomId: 'room_valentina_live',
      type: 'ALERT_BOX',
      title: 'Alert Box Notificaciones',
      accentColor: '#EC4899',
    });

    const source = engine.generateBrowserSourceUrl(overlay.id, 'usr_model_valentina');
    assert.ok(source.url.includes(`/overlays/render/${overlay.id}`));
    assert.ok(source.token.length >= 32);

    // Validación exitosa
    const isValid = engine.validateBrowserSourceToken(overlay.id, source.token);
    assert.strictEqual(isValid, true);

    // Validación falla con token adulterado
    const isInvalid = engine.validateBrowserSourceToken(overlay.id, 'bad_hacked_token_123');
    assert.strictEqual(isInvalid, false);
  });

  test('7. Despacha eventos en vivo al overlay y acumula fichas en la meta', () => {
    const engine = new ObsControlAndOverlaysEngine(secretKey);

    const goalOverlay = engine.createOverlay({
      modelUserId: 'usr_model_valentina',
      roomId: 'room_valentina_live',
      type: 'TIP_GOAL',
      title: 'Meta de Sala',
      targetGoalTokens: 500,
      currentGoalTokens: 100,
    });

    const event = engine.dispatchOverlayEvent({
      overlayId: goalOverlay.id,
      eventType: 'TIP_RECEIVED',
      senderUsername: 'DonJuan_Bogota',
      amountTokens: 150,
      message: '¡Excelente show Valentina!',
    });

    assert.strictEqual(event.senderUsername, 'DonJuan_Bogota');
    assert.strictEqual(event.amountTokens, 150);

    // Verificar que el acumulado subió a 250 fichas
    const pending = engine.getPendingEvents(goalOverlay.id);
    assert.strictEqual(pending.length, 1);
    assert.strictEqual(pending[0].amountTokens, 150);

    const updatedOverlays = engine.getOverlaysByModel('usr_model_valentina');
    assert.strictEqual(updatedOverlays[0].currentGoalTokens, 250);
  });

  test('8. Revocación inmediata invalida el token y bloquea renderizado del overlay', () => {
    const engine = new ObsControlAndOverlaysEngine(secretKey);

    const overlay = engine.createOverlay({
      modelUserId: 'usr_model_valentina',
      roomId: 'room_valentina_live',
      type: 'ALERT_BOX',
      title: 'Alertas',
    });

    const source = engine.generateBrowserSourceUrl(overlay.id, 'usr_model_valentina');
    assert.strictEqual(engine.validateBrowserSourceToken(overlay.id, source.token), true);

    // Revocar
    const revoked = engine.revokeOverlay(overlay.id, 'usr_model_valentina');
    assert.strictEqual(revoked, true);

    // Token ahora debe ser rechazado
    assert.strictEqual(engine.validateBrowserSourceToken(overlay.id, source.token), false);
    assert.strictEqual(engine.getOverlaysByModel('usr_model_valentina').length, 0);
  });

  test('9. Diagnóstico de telemetría OBS evalúa salud del stream y emite recomendaciones', () => {
    const engine = new ObsControlAndOverlaysEngine(secretKey);

    // Caso óptimo
    const goodTelemetry = engine.evaluateObsTelemetry({
      fps: 59.94,
      bitrateKbps: 6000,
      droppedFramesPct: 0.1,
      cpuUsagePct: 35.0,
      streamDurationSeconds: 3600,
    });
    assert.strictEqual(goodTelemetry.healthState, 'EXCELLENT');
    assert.ok(goodTelemetry.recommendation.includes('estable'));

    // Caso inestable (cuadros perdidos altos)
    const badTelemetry = engine.evaluateObsTelemetry({
      fps: 24.0,
      bitrateKbps: 1500,
      droppedFramesPct: 8.5,
      cpuUsagePct: 92.0,
      streamDurationSeconds: 300,
    });
    assert.strictEqual(badTelemetry.healthState, 'UNSTABLE');
    assert.ok(badTelemetry.recommendation.includes('ALERTA CRÍTICA'));
  });
});
