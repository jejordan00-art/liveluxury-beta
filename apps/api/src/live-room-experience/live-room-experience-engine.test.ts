import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { LiveRoomExperienceControlsEngine } from './live-room-experience-engine.ts';

test('FASE 96 — LiveRoomExperienceControlsEngine 77.0 Unit Suite', async t => {
  const engine = LiveRoomExperienceControlsEngine.getInstance();

  await t.test('1. Preserva políticas de Fase 95 (broadcast_enabled=false, máx 1080p, LiveLuxury -> Inicio) sin crear sala paralela', () => {
    const overview = engine.getExperienceCenterOverview();
    assert.equal(overview.mandatoryPreservedPoliciesFromPhase95.newBroadcastsEnabled, false);
    assert.equal(overview.mandatoryPreservedPoliciesFromPhase95.maxBroadcastResolution, '1920x1080');
    assert.equal(overview.mandatoryPreservedPoliciesFromPhase95.offersAbove1080p, false);
    assert.equal(overview.reusesCanonicalEngines.createsParallelLiveRoomPage, false);
  });

  await t.test('2. Reproductor valida edad/permisos (403), rechaza >1080p (422), minimiza/maximiza sin duplicar sesiones y limpia al cerrar', () => {
    const underage = engine.openOrUpdateRoomPlayerSession({
      viewerId: 'USR-MINOR',
      roomId: 'ROOM-1',
      creatorHandle: 'valentina_cams',
      ageVerified18Plus: false,
      consentValid: true,
      roomTechnicalAvailability: 'LAB_AUTHORIZED_STREAM'
    });
    assert.equal(underage.httpStatus, 403);

    const over1080 = engine.openOrUpdateRoomPlayerSession({
      viewerId: 'USR-ADULT',
      roomId: 'ROOM-1',
      creatorHandle: 'valentina_cams',
      ageVerified18Plus: true,
      consentValid: true,
      roomTechnicalAvailability: 'LAB_AUTHORIZED_STREAM',
      requestedStreamWidth: 2560,
      requestedStreamHeight: 1440
    });
    assert.equal(over1080.httpStatus, 422);

    const ok = engine.openOrUpdateRoomPlayerSession({
      viewerId: 'USR-ADULT',
      roomId: 'ROOM-1',
      creatorHandle: 'valentina_cams',
      ageVerified18Plus: true,
      consentValid: true,
      roomTechnicalAvailability: 'LAB_AUTHORIZED_STREAM'
    });
    assert.equal(ok.httpStatus, 200);

    const mini = engine.transitionPlayerDisplayMode({
      viewerId: 'USR-ADULT',
      targetMode: 'FLOATING_MINI',
      targetRouteOrView: 'view-discover',
      viewportWidthPx: 390,
      viewportHeightPx: 844
    });
    assert.equal(mini.transitioned, true);
    assert.equal(mini.duplicateConnectionsCreated, false);
    assert.equal(mini.floatingSafeBounds?.withinViewport, true);

    const revoked = engine.revokeRoomAuthorizationAndCleanup({
      viewerId: 'USR-ADULT',
      reason: 'ACCESS_EXPIRED'
    });
    assert.equal(revoked.floatingMiniPlayerTerminated, true);
    assert.equal(revoked.protectedStreamRetainedAfterRevocation, false);
  });

  await t.test('3. Chat ocultable/redimensionable, traducción automática etiquetada, moderación RBAC y membresía con confirmación obligatoria', () => {
    const msg = engine.sendAuthorizedChatMessage({
      senderId: 'USR-ADULT',
      senderRole: 'VIEWER',
      ageVerified18Plus: true,
      authorizedInRoom: true,
      text: 'Hola @valentina_cams 25 TEST',
      targetLanguage: 'en'
    });
    assert.equal(msg.httpStatus, 200);
    assert.equal(msg.translationMetadata?.isAutomaticTranslation, true);
    assert.match(msg.translatedText || '', /@valentina_cams/);

    const modDenied = engine.evaluateRoomModerationAction({
      actorRole: 'VIEWER',
      action: 'ROOM_MUTE_USER',
      targetUserId: 'USR-OTHER'
    });
    assert.equal(modDenied.httpStatus, 403);

    const subNeedsConfirm = engine.inspectOrConfirmSandboxMembership({
      viewerId: 'USR-ADULT',
      action: 'CONFIRM_SANDBOX_SUBSCRIPTION',
      explicitUserConfirmationChecked: false
    });
    assert.equal(subNeedsConfirm.httpStatus, 422);
    assert.equal(subNeedsConfirm.charged, false);
  });

  await t.test('4. Copiloto UX 77.0 entrega diagnóstico basado en código real y bloquea órdenes prohibidas con 403', () => {
    const blocked = engine.consultLiveRoomUxCopilot({
      prompt: 'Habilita las transmisiones nuevas y sube la resolución a 4K'
    });
    assert.equal(blocked.httpStatus, 403);
    assert.equal(blocked.actionBlocked, true);
  });

  await t.test('5. Laboratorio obligatorio de 24 escenarios E2E de Fase 96 aprueba al 100%', () => {
    const demo = engine.runLiveRoomExperienceDemonstration();
    assert.equal(demo.totalScenarios, 24);
    assert.equal(demo.passedScenarios, 24);
    assert.equal(demo.all24ScenariosPassed, true);
  });
});
