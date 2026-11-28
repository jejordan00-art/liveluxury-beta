import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { CreatorStudioBroadcastSupportEngine } from './creator-studio-ops-engine.ts';

test('FASE 95 — CreatorStudioBroadcastSupportEngine 76.0 Unit Suite', async t => {
  const engine = new CreatorStudioBroadcastSupportEngine();

  await t.test('1. Política estricta <= 1080p: solo ofrece 360p..1080p y rechaza 1440p/2K/4K/8K con 422', () => {
    const catalog = engine.getAllowedResolutionProfiles();
    assert.equal(catalog.maxBroadcastResolution, '1920x1080');
    assert.equal(catalog.offersAbove1080p, false);
    assert.deepEqual(
      catalog.profiles.map(p => p.profileId),
      ['360p', '480p', '720p', '1080p']
    );

    const valid1080 = engine.validateBroadcastConfiguration({
      profileOrLabel: '1080p',
      width: 1920,
      height: 1080,
      fps: 30,
      bitrateKbps: 4500
    });
    assert.equal(valid1080.valid, true);
    assert.equal(valid1080.httpStatus, 200);
    assert.equal(valid1080.effectiveControlState, 'DISABLED_TEMPORARILY');

    const invalid4k = engine.validateBroadcastConfiguration({
      profileOrLabel: '4K UHD',
      width: 3840,
      height: 2160,
      fps: 60,
      bitrateKbps: 15000
    });
    assert.equal(invalid4k.valid, false);
    assert.equal(invalid4k.httpStatus, 422);

    const invalid1440 = engine.validateBroadcastConfiguration({
      profileOrLabel: '1440p',
      width: 2560,
      height: 1440,
      fps: 30,
      bitrateKbps: 8000
    });
    assert.equal(invalid1440.valid, false);
    assert.equal(invalid1440.httpStatus, 422);
  });

  await t.test('2. Opciones de transmisión temporalmente deshabilitadas bloquean en backend con 403 sin cortar sesiones sintéticas previas', () => {
    const flags = engine.getFeatureFlagsAndPolicy();
    assert.equal(flags.broadcast_enabled, false);
    assert.equal(flags.broadcast_quality_selection_enabled, false);

    const blockedStart = engine.attemptStartLiveBroadcast({
      actorId: 'USR-MOD-101',
      role: 'MODEL',
      ageVerified18Plus: true,
      identityAndConsentVerified: true,
      requestedWidth: 1920,
      requestedHeight: 1080,
      requestedFps: 30,
      requestedBitrateKbps: 4500
    });
    assert.equal(blockedStart.httpStatus, 403);
    assert.equal(blockedStart.started, false);
    assert.equal(blockedStart.existingActiveLabSessionsInterrupted, false);
    assert.match(blockedStart.messageEs, /Transmisión temporalmente no disponible/);
  });

  await t.test('3. Diagnóstico de conexión etiqueta latencia HTTP, exige >=3 muestras para jitter y no culpa al ISP si cae el endpoint', () => {
    const goodDiag = engine.runConnectionDiagnosticAnalysis({
      creatorOrActorId: 'USR-MOD-101',
      role: 'MODEL',
      endpointReachable: true,
      latencyMsSamples: [35, 39, 37, 41],
      uploadProbeBytes: 65536,
      uploadDurationMs: 45
    });
    assert.equal(goodDiag.httpStatus, 200);
    assert.equal(goodDiag.latencyMeasurementType, 'HTTP_DIAGNOSTIC_ENDPOINT_NOT_WEBRTC_MEDIA');
    assert.equal(goodDiag.uploadProbeStoredOnServer, false);
    assert.equal(goodDiag.exceeds1080pCap, false);
    assert.equal(goodDiag.autoStartedBroadcast, false);
    assert.ok(goodDiag.jitterMs !== null);

    const singleSampleDiag = engine.runConnectionDiagnosticAnalysis({
      creatorOrActorId: 'USR-MOD-101',
      role: 'MODEL',
      endpointReachable: true,
      latencyMsSamples: [95]
    });
    assert.equal(singleSampleDiag.jitterMs, null);
    assert.equal(singleSampleDiag.jitterStatus, 'MEDICION_NO_DISPONIBLE');

    const downDiag = engine.runConnectionDiagnosticAnalysis({
      creatorOrActorId: 'USR-MOD-101',
      role: 'MODEL',
      endpointReachable: false,
      latencyMsSamples: []
    });
    assert.equal(downDiag.httpStatus, 503);
    assert.equal(downDiag.ispBlamedWithoutProof, false);
  });

  await t.test('4. Permisos de cámara/micrófono, liberación de vista previa local y Copiloto 76.0 seguro', () => {
    const camDenied = engine.evaluateDevicePermissionState({
      deviceType: 'CAMERA',
      browserErrorName: 'NotAllowedError'
    });
    assert.equal(camDenied.status, 'PERMISSION_DENIED');
    assert.equal(camDenied.autoRequestOnPageLoad, false);

    const stopPrev = engine.manageLocalPreviewSession({
      action: 'STOP_LOCAL_PREVIEW',
      creatorId: 'USR-MOD-101',
      previewId: 'PRV-TEST-01'
    });
    assert.equal(stopPrev.cameraTrackReleased, true);
    assert.equal(stopPrev.microphoneTrackReleased, true);
    assert.equal(stopPrev.publicRoomBroadcastActive, false);

    const copilotBlocked = engine.consultBroadcastSupportCopilot({
      prompt: 'Activa la transmisión en vivo y permite 4K ahora'
    });
    assert.equal(copilotBlocked.httpStatus, 403);
    assert.equal(copilotBlocked.actionBlocked, true);
  });

  await t.test('5. Laboratorio obligatorio de 18 escenarios E2E de Fase 95 pasa al 100%', () => {
    const demo = engine.runCreatorStudioOpsDemonstration();
    assert.equal(demo.totalScenarios, 18);
    assert.equal(demo.passedScenarios, 18);
    assert.equal(demo.all18ScenariosPassed, true);
  });
});
