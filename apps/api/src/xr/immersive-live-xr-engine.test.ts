/**
 * apps/api/src/xr/immersive-live-xr-engine.test.ts
 * Pruebas unitarias completas para Fase 23 — Immersive Live XR Engine
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ImmersiveLiveXrEngine } from './immersive-live-xr-engine.ts';

describe('Fase 23 — Immersive Live XR Engine', () => {
  const engine = new ImmersiveLiveXrEngine('test_secret_colombia_2026');

  describe('1. Detección de Capacidades WebXR y Dispositivos', () => {
    it('detecta Meta Quest Browser y asigna perfil estereoscópico VR180 a 90Hz', () => {
      const userAgent = 'Mozilla/5.0 (X11; Linux x86_64; Quest 3) AppleWebKit/537.36 OculusBrowser/31.0';
      const caps = engine.detectDeviceCapabilities(userAgent, true);

      assert.equal(caps.detectedDevice, 'META_QUEST_3');
      assert.equal(caps.supportsWebXR, true);
      assert.equal(caps.supportsImmersiveVr, true);
      assert.equal(caps.maxRefreshRateHz, 90);
      assert.equal(caps.recommendedFormat, 'VR180_STEREO_SBS');
    });

    it('asigna modo PC VR cuando WebXR está activo en navegador genérico', () => {
      const userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0.0.0';
      const caps = engine.detectDeviceCapabilities(userAgent, true);

      assert.equal(caps.detectedDevice, 'PC_VR_OPENXR');
      assert.equal(caps.supportsWebXR, true);
      assert.equal(caps.maxRefreshRateHz, 72);
    });

    it('degrada suavemente a modo táctil móvil o navegador de escritorio cuando WebXR no está disponible', () => {
      const mobileUA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148';
      const mobileCaps = engine.detectDeviceCapabilities(mobileUA, false);

      assert.equal(mobileCaps.detectedDevice, 'MOBILE_TOUCH');
      assert.equal(mobileCaps.supportsImmersiveVr, false);
      assert.equal(mobileCaps.recommendedFormat, 'EQUIRECTANGULAR_360_MONO');

      const desktopUA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
      const desktopCaps = engine.detectDeviceCapabilities(desktopUA, false);

      assert.equal(desktopCaps.detectedDevice, 'DESKTOP_BROWSER');
      assert.equal(desktopCaps.supportsImmersiveVr, false);
    });
  });

  describe('2. Ingesta y Sesiones de Emisión XR', () => {
    it('inicia sesión emisora VR180 Side-by-Side con clave HMAC firmada y resolución 3840x1920', () => {
      const session = engine.startXrBroadcasterSession({
        modelId: 'valeria_evi',
        roomTitle: 'Show Inmersivo 180 3D Especial',
        projectionFormat: 'VR180_STEREO_SBS',
        targetFps: 72,
        targetBitrateKbps: 18000,
        audioSpatialEnabled: true
      });

      assert.ok(session.sessionId.startsWith('xr_sess_'));
      assert.equal(session.isStereoscopic, true);
      assert.equal(session.activeResolution, '3840x1920');
      assert.equal(session.fieldOfViewDeg, 180);
      assert.ok(session.streamKey.startsWith('live_xr_'));
      assert.equal(session.isLive, true);
    });

    it('permite actualizar parámetros técnicos de la sesión XR y detenerla limpiamente', () => {
      const session = engine.startXrBroadcasterSession({
        modelId: 'aphroditesweet',
        roomTitle: 'Sala 360 Panorámica',
        projectionFormat: 'EQUIRECTANGULAR_360_MONO'
      });

      const updated = engine.updateXrSessionSettings(session.sessionId, {
        targetBitrateKbps: 22000,
        comfortVignetteEnabled: false
      });

      assert.equal(updated.targetBitrateKbps, 22000);
      assert.equal(updated.comfortVignetteEnabled, false);

      const stopped = engine.stopXrSession(session.sessionId);
      assert.equal(stopped, true);
      assert.equal(engine.getXrSession(session.sessionId)?.isLive, false);
    });
  });

  describe('3. Salas Virtuales 3D (Virtual Live Lounge)', () => {
    it('crea salón virtual 3D y posiciona participantes con distribución angular orbital', () => {
      const lounge = engine.createVirtualLounge({
        roomId: 'lounge_test_penthouse',
        name: 'Penthouse VIP 3D',
        theme: 'PENTHOUSE_GOLD',
        maxCapacity: 10,
        ticketPriceTokens: 120,
        modelAvatarPosition: { x: 0, y: 0, z: 0 },
        screenPosition: { x: 0, y: 1.8, z: -3.5, width: 5.0, height: 2.8 },
        chatFloatingPosition: { x: 2.0, y: 1.0, z: -2.0 }
      });

      assert.equal(lounge.currentParticipants, 0);

      const updated = engine.joinVirtualLounge('lounge_test_penthouse', {
        userId: 'viewer_vip_1',
        avatarId: 'avatar_suit_gold',
        role: 'VIP'
      });

      assert.equal(updated.currentParticipants, 1);
      assert.equal(updated.participants[0].userId, 'viewer_vip_1');
      assert.ok(typeof updated.participants[0].position.x === 'number');
      assert.ok(typeof updated.participants[0].position.z === 'number');
    });

    it('bloquea ingresos cuando se alcanza el aforo máximo de la sala 3D', () => {
      engine.createVirtualLounge({
        roomId: 'lounge_micro',
        name: 'Micro Lounge Privado',
        theme: 'CHILL_LOUNGE',
        maxCapacity: 1,
        ticketPriceTokens: 50,
        modelAvatarPosition: { x: 0, y: 0, z: 0 },
        screenPosition: { x: 0, y: 1.5, z: -2.0, width: 3.0, height: 1.7 },
        chatFloatingPosition: { x: 1.5, y: 1.0, z: -1.5 }
      });

      engine.joinVirtualLounge('lounge_micro', { userId: 'user_1', avatarId: 'av1', role: 'VIEWER' });

      assert.throws(() => {
        engine.joinVirtualLounge('lounge_micro', { userId: 'user_2', avatarId: 'av2', role: 'VIEWER' });
      }, /LOUNGE_MAX_CAPACITY_REACHED/);
    });
  });

  describe('4. Audio Espacial 3D (Cálculo de Atenuación y Paneo HRTF)', () => {
    it('calcula ganancia atenuada por distancia y paneo horizontal según coordenadas relativas', () => {
      // Fuente en (2, 0, 2) y Oyente en (0, 0, 0) -> distancia ~ 2.83 metros
      const result = engine.calculateSpatialAudio({
        listener: { x: 0, y: 0, z: 0 },
        source: { x: 2.0, y: 0, z: 2.0 }
      });

      assert.equal(result.distanceMeters, 2.83);
      assert.ok(result.calculatedGain < 1.0, 'La ganancia debe decrecer con la distancia');
      assert.ok(result.calculatedPan > 0, 'La fuente a la derecha debe generar paneo positivo');
      assert.equal(result.panningModel, 'HRTF');
    });

    it('calcula paneo negativo cuando la fuente está a la izquierda del oyente', () => {
      const result = engine.calculateSpatialAudio({
        listener: { x: 0, y: 0, z: 0 },
        source: { x: -3.0, y: 0, z: 1.0 }
      });

      assert.ok(result.calculatedPan < 0, 'Paneo debe ser negativo a la izquierda');
    });
  });

  describe('5. Confort XR y Diagnóstico de IA (Prevención de Mareo por Movimiento)', () => {
    it('exige tasa mínima de 72 FPS en sesiones WebXR para certificar confort y activa viñeta en giros', () => {
      const checkStable = engine.evaluateXrComfortAndQuality(85, false);
      assert.equal(checkStable.refreshRateCompliant, true);
      assert.equal(checkStable.applyVignette, false);

      const checkRotating = engine.evaluateXrComfortAndQuality(85, true);
      assert.equal(checkRotating.applyVignette, true, 'Debe activar viñeta periférica durante giros');

      const checkLaggy = engine.evaluateXrComfortAndQuality(58, false);
      assert.equal(checkLaggy.refreshRateCompliant, false, 'Sub-72 FPS debe considerarse no conforme');
    });

    it('AI Immersive Director detecta riesgo alto de cinetosis y desviaciones de alineación estéreo', () => {
      const diagHighRisk = engine.runAiImmersiveDiagnostics({
        fps: 55,
        jitterMs: 14.5,
        stereoDriftDeg: 2.5,
        trackingLossEvents: 3
      });

      assert.equal(diagHighRisk.motionSicknessRisk, 'HIGH');
      assert.equal(diagHighRisk.sensorDriftDetected, true);
      assert.ok(diagHighRisk.recommendation.includes('ABR 2.8K'));

      const diagOptimal = engine.runAiImmersiveDiagnostics({
        fps: 90,
        jitterMs: 2.1,
        stereoDriftDeg: 0.1,
        trackingLossEvents: 0
      });

      assert.equal(diagOptimal.motionSicknessRisk, 'LOW');
      assert.equal(diagOptimal.sensorDriftDetected, false);
    });
  });

  describe('6. FinOps y Laboratorio de Patrones Sintéticos XR', () => {
    it('calcula estimación de consumo de ancho de banda y costo CDN para streams 4K XR', () => {
      const finops = engine.calculateFinOpsCostEstimate(5, 18000); // 5 streams a 18 Mbps
      assert.equal(finops.activeXrStreamsCount, 5);
      assert.equal(finops.averageBandwidthMbps, 90);
      assert.ok(finops.totalGbPerHour > 30);
      assert.ok(finops.cdnCostPerHourUsd > 0);
      assert.ok(finops.comparisonRatioAgainst2d.includes('mayor'));
    });

    it('genera patrones sintéticos de prueba SMPTE para 180° y 360° libres de PII', () => {
      const sbsPattern = engine.generateSyntheticXrPattern('VR180_STEREO_SBS');
      assert.ok(sbsPattern.resolution.includes('3840x1920'));
      assert.ok(sbsPattern.description.includes('0 PII'));

      const mono360Pattern = engine.generateSyntheticXrPattern('EQUIRECTANGULAR_360_MONO');
      assert.ok(mono360Pattern.resolution.includes('3840x2160'));
    });

    it('devuelve KPIs agregados del centro de control XR', () => {
      const kpis = engine.getXrControlCenterKPIs();
      assert.ok(kpis.activeXrStreams >= 1);
      assert.ok(kpis.totalVirtualLounges >= 2);
      assert.ok(kpis.vrFrameRateMedian >= 72);
    });
  });
});
