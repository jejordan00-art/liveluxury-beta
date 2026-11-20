/**
 * apps/api/src/streaming/live-streaming-orchestrator.test.ts
 * Pruebas automatizadas de Arquitectura y Transmisión en Vivo Multiformato
 */

import { describe, it } from 'node:test';
import { strictEqual, ok, deepStrictEqual } from 'node:assert';
import { LiveStreamingOrchestrator } from './live-streaming-orchestrator.ts';

describe('Paso 1 y 2 - LiveStreamingOrchestrator & Ingesta Multiformato', () => {
  const orchestrator = new LiveStreamingOrchestrator('test_stream_secret_2026');

  it('bloquea la emisión si el creador es menor de edad o no tiene KYC aprobado', () => {
    // 1. Menor de edad
    const underAgeResult = orchestrator.authorizePublisherStream({
      creatorUserId: 'model_minor',
      roomId: 'room_1',
      isAgeVerified: false,
      kycStatus: 'APPROVED',
      sourceMode: 'BROWSER_WEBRTC',
      requestedResolution: '1080p',
      fps: 60,
    });
    strictEqual(underAgeResult.success, false);
    ok(underAgeResult.error?.includes('mayor de 18 años'));

    // 2. KYC pendiente o rechazado
    const kycPendingResult = orchestrator.authorizePublisherStream({
      creatorUserId: 'model_pending',
      roomId: 'room_2',
      isAgeVerified: true,
      kycStatus: 'UNDER_REVIEW',
      sourceMode: 'OBS_STUDIO',
      requestedResolution: '1080p',
      fps: 60,
    });
    strictEqual(kycPendingResult.success, false);
    ok(kycPendingResult.error?.includes('KYC en revisión o no aprobado'));
  });

  it('autoriza emisión OBS con RTMP, RTMPS y WHIP firmados con HMAC', () => {
    const authResult = orchestrator.authorizePublisherStream({
      creatorUserId: 'model_valen_vip',
      roomId: 'room_valen_medellin',
      isAgeVerified: true,
      kycStatus: 'APPROVED',
      sourceMode: 'OBS_STUDIO',
      requestedResolution: '1080p',
      fps: 60,
      ipAddress: '190.145.20.10',
    });

    strictEqual(authResult.success, true);
    ok(authResult.session);
    strictEqual(authResult.session?.status, 'PUBLISHING');
    strictEqual(authResult.session?.currentResolution, '1080p');
    strictEqual(authResult.session?.currentFps, 60);

    // Verificación de credenciales de ingesta
    ok(authResult.ingestUrls?.rtmp.includes('rtmp://'));
    ok(authResult.ingestUrls?.rtmps.includes('rtmps://'));
    ok(authResult.ingestUrls?.whip.includes('/api/whip/room_valen_medellin'));
    ok(authResult.ingestUrls?.streamKey.startsWith('ll_live_model_valen_vip_'));
  });

  it('bloquea sesión concurrente si la misma cuenta intenta emitir desde otra IP sin cerrar', () => {
    const secondTry = orchestrator.authorizePublisherStream({
      creatorUserId: 'model_valen_vip',
      roomId: 'room_valen_medellin',
      isAgeVerified: true,
      kycStatus: 'APPROVED',
      sourceMode: 'STREAMLABS_DESKTOP',
      requestedResolution: '720p',
      fps: 30,
      ipAddress: '200.89.10.44', // IP distinta -> conflicto de sesión concurrente
    });

    strictEqual(secondTry.success, false);
    ok(secondTry.error?.includes('Conflicto de sesión'));
  });

  it('conecta espectador con WebRTC de ultra baja latencia y adapta calidad ante red lenta', () => {
    // 1. Conexión de espectador adulto
    const viewerConn = orchestrator.connectViewerPlayback({
      viewerUserId: 'usr_viewer_bogota',
      roomId: 'room_valen_medellin',
      isAgeVerified: true,
      preferredProtocol: 'WEBRTC',
      requestedQuality: 'AUTO',
      windowMode: 'NORMAL',
    });

    strictEqual(viewerConn.success, true);
    ok(viewerConn.connection);
    strictEqual(viewerConn.connection?.protocol, 'WEBRTC');
    ok(viewerConn.playbackUrl?.includes('wss://'));

    // 2. Reporte de red pobre -> degradación automática adaptativa ABR
    const updateResult = orchestrator.updateViewerPlayback({
      connectionId: viewerConn.connection!.connectionId,
      networkHealth: 'POOR',
    });

    strictEqual(updateResult.success, true);
    strictEqual(updateResult.connection?.networkHealth, 'POOR');
    strictEqual(updateResult.connection?.currentDeliveredQuality, '360p'); // Se ajustó a 360p automáticamente
  });

  it('gestiona modos de ventana PiP, minimizado y maximizado', () => {
    const viewerConn = orchestrator.connectViewerPlayback({
      viewerUserId: 'usr_viewer_2',
      roomId: 'room_valen_medellin',
      isAgeVerified: true,
      requestedQuality: '1080p',
      windowMode: 'PIP_FLOATING',
    });

    strictEqual(viewerConn.success, true);
    strictEqual(viewerConn.connection?.windowMode, 'PIP_FLOATING');

    // Cambiar a minimizado
    const minResult = orchestrator.updateViewerPlayback({
      connectionId: viewerConn.connection!.connectionId,
      windowMode: 'MINIMIZED',
    });
    strictEqual(minResult.success, true);
    strictEqual(minResult.connection?.windowMode, 'MINIMIZED');
  });

  it('maneja telemetría y finalización limpia de la transmisión', () => {
    // Heartbeat con caída de cuadros
    const hb = orchestrator.recordPublisherHeartbeat({
      creatorUserId: 'model_valen_vip',
      actualBitrateKbps: 4200,
      droppedFrames: 85,
    });
    strictEqual(hb.success, true);
    strictEqual(hb.actionTaken, 'BITRATE_THROTTLED_DUE_TO_CONGESTION');

    // Cierre ordenado
    const end = orchestrator.endBroadcastSession('model_valen_vip');
    strictEqual(end.success, true);
  });
});
