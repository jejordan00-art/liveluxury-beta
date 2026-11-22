/**
 * @file apps/api/src/mobile/mobile-experience-engine.test.ts
 * @description Pruebas unitarias de Creator Mobile App & Progressive Web Experience 27.0 (Fase 46)
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MobileExperienceEngine } from './mobile-experience-engine.ts';

describe('Fase 46: Creator Mobile App & Progressive Web Experience 27.0', () => {
  let engine: MobileExperienceEngine;

  beforeEach(() => {
    engine = new MobileExperienceEngine();
  });

  it('1. Debe clasificar a Apple App Store como BLOQUEADO_POR_POLITICA conforme al Guideline 1.1.4', () => {
    const policies = engine.getPolicyMatrix();
    const apple = policies.find(p => p.platform === 'APPLE_APP_STORE');
    assert.ok(apple);
    assert.equal(apple?.status, 'BLOQUEADO_POR_POLITICA');
    assert.ok(apple?.officialPolicy.includes('1.1.4'));
    assert.ok(apple?.actionableGuidance.includes('PWA'));
  });

  it('2. Debe clasificar a Google Play Store como BLOQUEADO_POR_POLITICA por contenido adulto explícito', () => {
    const policies = engine.getPolicyMatrix();
    const google = policies.find(p => p.platform === 'GOOGLE_PLAY_STORE');
    assert.ok(google);
    assert.equal(google?.status, 'BLOQUEADO_POR_POLITICA');
    assert.ok(google?.officialPolicy.includes('Sexual'));
  });

  it('3. Debe ratificar que Safari WebKit en iOS admite PWA y Web Push formalmente desde iOS 16.4', () => {
    const policies = engine.getPolicyMatrix();
    const safari = policies.find(p => p.platform === 'SAFARI_WEBKIT_IOS');
    assert.ok(safari);
    assert.equal(safari?.status, 'OPERATIVO_Y_VERIFICADO');
    assert.ok(safari?.officialPolicy.includes('iOS 16.4+'));
  });

  it('4. Debe diagnosticar iPhone desde User-Agent y proveer instrucciones paso a paso para añadir a inicio', () => {
    const uaIphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1';
    const diag = engine.diagnoseDevice(uaIphone);

    assert.equal(diag.deviceFamily, 'IOS_IPHONE');
    assert.equal(diag.browserEngine, 'WEBKIT');
    assert.equal(diag.isPwaStandaloneEligible, true);
    assert.equal(diag.supportsWebPush, true);
    assert.ok(diag.installationSteps.some(step => step.includes('Compartir')));
  });

  it('5. Debe diagnosticar Android desde User-Agent y entregar instrucciones de instalación en Chrome', () => {
    const uaAndroid = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Mobile Safari/537.36';
    const diag = engine.diagnoseDevice(uaAndroid);

    assert.equal(diag.deviceFamily, 'ANDROID_MOBILE');
    assert.equal(diag.browserEngine, 'BLINK');
    assert.ok(diag.installationSteps.some(step => step.includes('Instalar aplicación')));
  });

  it('6. Debe iniciar sesión de transmisión móvil en orientación vertical para modelo con KYC verificado', () => {
    const session = engine.startMobileBroadcast({
      modelId: 'usr_model_valentina',
      facingMode: 'user',
      orientation: 'PORTRAIT'
    });

    assert.ok(session.sessionId.startsWith('mbcast_'));
    assert.equal(session.modelId, 'usr_model_valentina');
    assert.equal(session.facingMode, 'user');
    assert.equal(session.orientation, 'PORTRAIT');
    assert.deepEqual(session.resolution, { width: 720, height: 1280 });
    assert.equal(session.status, 'STREAMING_ACTIVE');
    assert.equal(session.tracksReleased, false);
  });

  it('7. Debe bloquear inicio de transmisión móvil si la modelo no cuenta con verificación KYC 18+', () => {
    assert.throws(
      () => {
        engine.startMobileBroadcast({
          modelId: 'usr_model_unverified_99'
        });
      },
      /KYC_REQUIRED/
    );
  });

  it('8. Debe permitir conmutar de cámara frontal a cámara trasera (environment) durante el show', () => {
    const session = engine.startMobileBroadcast({
      modelId: 'usr_model_valentina',
      facingMode: 'user'
    });

    const switched = engine.switchCameraFacingMode(session.sessionId);
    assert.equal(switched.facingMode, 'environment');

    const switchedBack = engine.switchCameraFacingMode(session.sessionId);
    assert.equal(switchedBack.facingMode, 'user');
  });

  it('9. Debe impedir el cambio de cámara si la sesión de transmisión no está activa', () => {
    const session = engine.startMobileBroadcast({ modelId: 'usr_model_valentina' });
    engine.endMobileBroadcast(session.sessionId);

    assert.throws(
      () => {
        engine.switchCameraFacingMode(session.sessionId);
      },
      /SESSION_NOT_ACTIVE/
    );
  });

  it('10. Al finalizar la transmisión móvil debe liberar limpiamente las pistas de medios (tracksReleased: true)', () => {
    const session = engine.startMobileBroadcast({ modelId: 'usr_model_valentina' });
    const ended = engine.endMobileBroadcast(session.sessionId);

    assert.equal(ended.status, 'ENDED_CLEAN');
    assert.equal(ended.tracksReleased, true);
    assert.ok(ended.endedAt && ended.endedAt >= ended.startedAt);
  });

  it('11. Debe registrar una suscripción Web Push con endpoint y claves criptográficas p256dh/auth', () => {
    const sub = engine.registerPushSubscription({
      userId: 'usr_viewer_mobile_01',
      endpoint: 'https://fcm.googleapis.com/fcm/send/sample_push_token_4601',
      keys: {
        p256dh: 'BNcRdreALRF897A_sample_key',
        auth: 'tBH2_auth_token_sample'
      },
      deviceFamily: 'ANDROID_MOBILE',
      discreetModeActive: true
    });

    assert.ok(sub.subscriptionId.startsWith('sub_'));
    assert.equal(sub.discreetModeActive, true);
    assert.equal(sub.deviceFamily, 'ANDROID_MOBILE');
  });

  it('12. Debe rechazar suscripciones Web Push con claves criptográficas incompletas', () => {
    assert.throws(
      () => {
        engine.registerPushSubscription({
          userId: 'usr_viewer_broken',
          endpoint: 'https://fcm.googleapis.com/fcm/send/broken',
          keys: { p256dh: '', auth: '' }
        });
      },
      /INVALID_SUBSCRIPTION/
    );
  });

  it('13. En modo discreto debe censurar títulos y montos para proteger la privacidad en pantalla bloqueada', () => {
    const push = engine.formatDiscreetPush({
      eventType: 'TIP_RECEIVED',
      rawDetails: { amount: 500, senderName: 'FanVIP_Alexander' },
      isDiscreet: true
    });

    assert.equal(push.title, 'LiveLuxury Notificación');
    assert.equal(push.body, 'Tienes 1 nueva actualización en tu panel de creadora.');
    assert.equal(push.isDiscreetCensored, true);
    assert.equal(push.body.includes('500'), false, 'No debe filtrar cantidades monetarias');
    assert.equal(push.body.includes('Alexander'), false, 'No debe filtrar nombres en pantalla bloqueada');
  });

  it('14. Si el modo discreto está desactivado por el usuario debe incluir el detalle de la actividad', () => {
    const push = engine.formatDiscreetPush({
      eventType: 'TIP_RECEIVED',
      rawDetails: { amount: 300, senderName: 'Carlos_VIP' },
      isDiscreet: false
    });

    assert.equal(push.title, 'LiveLuxury Studio Alerta');
    assert.ok(push.body.includes('300 tokens'));
    assert.ok(push.body.includes('Carlos_VIP'));
    assert.equal(push.isDiscreetCensored, false);
  });

  it('15. Debe reportar estado de control remoto OBS y proporcionar recomendaciones térmicas del asistente IA', () => {
    const obs = engine.getObsRemoteStatus();
    assert.equal(obs.connected, true);
    assert.equal(obs.fps, 60);
    assert.ok(obs.availableScenes.length >= 4);

    const ai = engine.consultMobileAiAssistant('¿Cómo evito que se recaliente el celular transmitiendo?');
    assert.ok(ai.hardwareTip.includes('Reduce el brillo'));
    assert.ok(ai.quickActions.length >= 3);
  });
});
