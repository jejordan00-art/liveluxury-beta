import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SmartStreamingEngineV4 } from './smart-streaming-engine-v4.ts';

describe('SmartStreamingEngineV4 - Fase 21 Suite', () => {
  it('1. Debe obtener los KPIs macro de supervisión del Smart Streaming Control Center', () => {
    const engine = new SmartStreamingEngineV4();
    const kpis = engine.getControlCenterKPIs();

    assert.ok(kpis.activeStreamsCount >= 1);
    assert.ok(kpis.totalViewersConnected > 0);
    assert.ok(kpis.aggregateBandwidthGbps > 0);
    assert.ok(kpis.averageLatencyMs > 0 && kpis.averageLatencyMs < 500);
    assert.equal(kpis.sfuHealthPercentage, 99.8);
    assert.equal(kpis.ingestNodesStatus['webrtc-sfu-bogota-01'], 'ONLINE');
    assert.ok(kpis.estimatedCostPerHourUsd > 0);
  });

  it('2. Debe iniciar una sesión de emisión con clave HMAC y configuración dual inicial', () => {
    const engine = new SmartStreamingEngineV4();
    const session = engine.startBroadcasterSession('model_sofia', 'room_sofia', 'OBS_WHIP', 'HORIZONTAL_16_9');

    assert.ok(session.sessionId.startsWith('V4-STR-'));
    assert.equal(session.ingestProtocol, 'OBS_WHIP');
    assert.equal(session.status, 'ACTIVE');
    assert.equal(session.streamKeyHmac.length, 32);
    assert.equal(session.dualFormat.orientation, 'HORIZONTAL_16_9');
    assert.equal(session.dualFormat.isApprovedByBroadcaster, true);
    assert.equal(session.qoe.connectionHealthScore, 98);
  });

  it('3. Dual Format Live: Debe configurar encuadre y recorte delimitando valores seguros', () => {
    const engine = new SmartStreamingEngineV4();
    const session = engine.startBroadcasterSession('model_camila', 'room_camila', 'MOBILE_WEBRTC', 'VERTICAL_9_16');

    const updated = engine.configureDualFormat(session.sessionId, {
      cropCenterNormalizedX: 0.65,
      cropWidthRatio: 0.5625,
      safeAreaMarginPercent: 12,
      isApprovedByBroadcaster: true,
    });

    assert.equal(updated.cropCenterNormalizedX, 0.65);
    assert.equal(updated.cropWidthRatio, 0.5625);
    assert.equal(updated.safeAreaMarginPercent, 12);
    assert.equal(updated.isApprovedByBroadcaster, true);
  });

  it('4. Distribución Híbrida: Debe enrutar shows privados y Cam2Cam a WebRTC SFU (< 200ms)', () => {
    const engine = new SmartStreamingEngineV4();
    const route = engine.determineDistributionRouting('V4-STR-VALERIA', 1, true);

    assert.equal(route.protocol, 'WEBRTC_SFU');
    assert.ok(route.targetLatencyMs <= 200);
    assert.ok(route.reason.includes('Show Privado / Cam2Cam'));
  });

  it('5. Distribución Híbrida: Debe enrutar audiencias masivas (> 500) a Low-Latency HLS vía CDN', () => {
    const engine = new SmartStreamingEngineV4();
    const route = engine.determineDistributionRouting('V4-STR-VALERIA', 1250, false);

    assert.equal(route.protocol, 'LOW_LATENCY_HLS');
    assert.ok(route.targetLatencyMs > 1000);
    assert.ok(route.reason.includes('Audiencia masiva'));
  });

  it('6. Adaptive Bitrate: Debe conmutar a resolución 360p si el Modo Conexión Lenta está activo', () => {
    const engine = new SmartStreamingEngineV4();
    const abr = engine.evaluateAdaptiveBitrate(
      {
        fps: 60,
        bitrateKbps: 4500,
        packetLossPct: 0.1,
        rttMs: 40,
        frameDrops: 0,
        freezeCount: 0,
        codec: 'H264_HIGH',
        audioLevelDb: -14,
      },
      true // Modo Conexión Lenta
    );

    assert.equal(abr.recommendedLayer, 'DATA_SAVER');
    assert.equal(abr.targetResolution, '640x360');
    assert.equal(abr.targetBitrateKbps, 450);
    assert.ok(abr.actionTaken.includes('Modo Conexión Lenta'));
  });

  it('7. Adaptive Bitrate: Debe degradar a 480p ante pérdida crítica de paquetes (> 8%)', () => {
    const engine = new SmartStreamingEngineV4();
    const abr = engine.evaluateAdaptiveBitrate(
      {
        fps: 22,
        bitrateKbps: 1800,
        packetLossPct: 9.5,
        rttMs: 350,
        frameDrops: 18,
        freezeCount: 3,
        codec: 'H264_HIGH',
        audioLevelDb: -14,
      },
      false
    );

    assert.equal(abr.recommendedLayer, 'LOW');
    assert.equal(abr.targetResolution, '854x480');
    assert.equal(abr.targetBitrateKbps, 1000);
    assert.ok(abr.actionTaken.includes('Degradación automática preventiva'));
  });

  it('8. Adaptive Bitrate: Debe operar a 1080p60 bajo condiciones óptimas de conexión', () => {
    const engine = new SmartStreamingEngineV4();
    const abr = engine.evaluateAdaptiveBitrate(
      {
        fps: 60,
        bitrateKbps: 4500,
        packetLossPct: 0.1,
        rttMs: 40,
        frameDrops: 0,
        freezeCount: 0,
        codec: 'H264_HIGH',
        audioLevelDb: -14,
      },
      false
    );

    assert.equal(abr.recommendedLayer, 'HIGH');
    assert.equal(abr.targetResolution, '1920x1080');
    assert.equal(abr.targetBitrateKbps, 4500);
  });

  it('9. Smart Codec Selector: Debe priorizar AV1 si el cliente lo soporta y no tiene ahorro de batería', () => {
    const engine = new SmartStreamingEngineV4();
    const codecChoice = engine.selectOptimalCodec({
      supportsAV1: true,
      supportsVP9: true,
      supportsHEVC: false,
      isBatteryConstrained: false,
    });

    assert.equal(codecChoice.codec, 'AV1');
    assert.ok(codecChoice.reason.includes('AV1 soportado'));
  });

  it('10. Smart Codec Selector: Debe seleccionar H.264 High si el cliente está con batería restringida', () => {
    const engine = new SmartStreamingEngineV4();
    const codecChoice = engine.selectOptimalCodec({
      supportsAV1: true,
      supportsVP9: true,
      supportsHEVC: false,
      isBatteryConstrained: true,
    });

    assert.equal(codecChoice.codec, 'H264_HIGH');
    assert.ok(codecChoice.reason.includes('aceleración directa por hardware'));
  });

  it('11. Smart Reconnection: Debe aplicar backoff exponencial con delay incremental y limitar a 5 intentos', () => {
    const engine = new SmartStreamingEngineV4();
    const session = engine.startBroadcasterSession('model_recon', 'room_recon');

    const attempt1 = engine.attemptReconnection(session.sessionId, 1);
    assert.equal(attempt1.state, 'BACKOFF_WAIT');
    assert.ok(attempt1.delayMs >= 1000 && attempt1.delayMs <= 1500);

    const attempt3 = engine.attemptReconnection(session.sessionId, 3);
    assert.ok(attempt3.delayMs >= 4000);

    const attempt6 = engine.attemptReconnection(session.sessionId, 6);
    assert.equal(attempt6.state, 'FAILED');
    assert.ok(attempt6.message.includes('Límite de 5 reintentos'));
  });

  it('12. Video QoE Analytics: Debe actualizar telemetría y ajustar puntuación de salud de conexión', () => {
    const engine = new SmartStreamingEngineV4();
    const session = engine.startBroadcasterSession('model_qoe', 'room_qoe');

    const result = engine.updateTelemetryAndQoE(session.sessionId, {
      packetLossPct: 3.5,
      frameDrops: 15,
      freezeCount: 1,
    });

    assert.ok(result.qoe.connectionHealthScore < 90, 'El score debe degradarse ante caídas de paquetes y congelamientos');
  });

  it('13. Low Bandwidth Mode: Debe activar y desactivar el modo de ahorro de datos voluntario', () => {
    const engine = new SmartStreamingEngineV4();
    const session = engine.startBroadcasterSession('model_lbw', 'room_lbw');

    const enabled = engine.toggleLowBandwidthMode(session.sessionId, true);
    assert.equal(enabled, true);
    assert.equal(engine.getSession(session.sessionId)?.lowBandwidthModeEnabled, true);

    const disabled = engine.toggleLowBandwidthMode(session.sessionId, false);
    assert.equal(disabled, true);
    assert.equal(engine.getSession(session.sessionId)?.lowBandwidthModeEnabled, false);
  });

  it('14. Video Laboratory: Debe generar fuentes sintéticas de video con patrón de prueba SMPTE', () => {
    const engine = new SmartStreamingEngineV4();
    const synth = engine.generateSyntheticStream('VERTICAL_9_16', '1080x1920');

    assert.ok(synth.streamId.startsWith('SYNTH-STR-'));
    assert.equal(synth.resolution, '1080x1920');
    assert.equal(synth.fps, 60);
    assert.equal(synth.isSynthetic, true);
  });

  it('15. AI Stream Diagnostics: Debe diagnosticar cuellos de botella y emitir recomendaciones técnicas', () => {
    const engine = new SmartStreamingEngineV4();
    const session = engine.startBroadcasterSession('model_ai_diag', 'room_ai_diag');

    // Forzar telemetría con alta pérdida de paquetes
    engine.updateTelemetryAndQoE(session.sessionId, { packetLossPct: 6.8, freezeCount: 3 });
    const report = engine.diagnoseStreamWithAI(session.sessionId);

    assert.equal(report.diagnosisStatus, 'BOTTLENECK_DETECTED');
    assert.ok(report.identifiedBottleneck?.includes('Congestión de subida'));
    assert.ok(report.recommendedActions.length >= 2);
    assert.ok(report.confidenceScore >= 0.85);
  });

  it('16. Streaming Security Gateway: Debe revocar stream key inmediatamente ante eventos de seguridad', () => {
    const engine = new SmartStreamingEngineV4();
    const session = engine.startBroadcasterSession('model_sec', 'room_sec');

    const revoked = engine.revokeStreamKey(session.sessionId, 'Violación de políticas de sesión');
    assert.equal(revoked, true);

    const updated = engine.getSession(session.sessionId);
    assert.equal(updated?.status, 'REVOKED_SECURITY');
    assert.ok(updated?.streamKeyHmac.startsWith('REVOKED_'));
  });
});
