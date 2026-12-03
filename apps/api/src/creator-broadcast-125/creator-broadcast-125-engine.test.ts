import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CreatorBroadcastExperience125Engine,
  CreatorBroadcast125Error,
  type BroadcastActor125,
} from './creator-broadcast-125-engine.ts';

const MODEL_ID = 'model-camila-125';
const modelActor: BroadcastActor125 = { userId: MODEL_ID, role: 'MODEL', modelId: MODEL_ID };
const studioAuthActor: BroadcastActor125 = {
  userId: 'studio-elite-1',
  role: 'STUDIO',
  assignedModelIds: [MODEL_ID],
  modelAuthorized: true,
};
const studioNoAuthActor: BroadcastActor125 = {
  userId: 'studio-elite-1',
  role: 'STUDIO',
  assignedModelIds: [MODEL_ID],
  modelAuthorized: false,
};
const viewerActor: BroadcastActor125 = { userId: 'viewer-99', role: 'VIEWER' };
const modActor: BroadcastActor125 = { userId: 'mod-1', role: 'MODERATOR' };
const adminNoPerm: BroadcastActor125 = { userId: 'admin-0', role: 'ADMIN', explicitPermissions: [] };
const adminWithPerm: BroadcastActor125 = {
  userId: 'admin-1',
  role: 'ADMIN',
  explicitPermissions: ['broadcast.manage_global'],
};
const superAdmin: BroadcastActor125 = {
  userId: 'super-1',
  role: 'SUPER_ADMIN',
  explicitPermissions: ['broadcast.manage_global', 'broadcast.security_lock'],
};

test('Fase 125: Safe defaults at rest (broadcastEnabled=false, resolutionSelectionEnabled=false, max 1080p)', () => {
  const engine = CreatorBroadcastExperience125Engine.getInstance();
  const overview = engine.getOverview(modelActor, MODEL_ID);
  assert.equal(overview.policies?.broadcastEnabled, false);
  assert.equal(overview.policies?.resolutionSelectionEnabled, false);
  assert.equal(overview.policies?.maxResolution, '1920x1080');
  assert.equal(overview.policies?.realMoneyEnabled, false);
  assert.equal(overview.policies?.releaseStatus, 'NOT READY FOR COMMERCIAL PRODUCTION (BLOCKED)');
});

test('Fase 125: Device selection, local preview != live, and clean release', () => {
  const engine = CreatorBroadcastExperience125Engine.getInstance();
  const dev = engine.selectDevices(modelActor, MODEL_ID, {
    cameraId: 'cam-sony-a7',
    micId: 'mic-shure-sm7b',
    obsVirtualCamActive: true,
    cameraPermission: 'GRANTED',
    micPermission: 'GRANTED',
  });
  assert.equal(dev.selectedCameraId, 'cam-sony-a7');
  assert.equal(dev.obsVirtualCamActive, true);

  const preview = engine.startLocalPreview(modelActor, MODEL_ID);
  assert.equal(preview.state, 'LOCAL_PREVIEW');
  assert.equal(preview.isLive, false);
  assert.equal(preview.publishesPublicly, false);
  assert.equal(preview.createsRoom, false);
  assert.equal(preview.generatesTokens, false);

  const released = engine.releaseDevices(modelActor, MODEL_ID);
  assert.equal(released.devices.cameraReleased, true);
  assert.equal(released.devices.micReleased, true);
  assert.equal(released.preview.state, 'IDLE');
});

test('Fase 125: Permission denied/revoked blocks preview cleanly', () => {
  const engine = CreatorBroadcastExperience125Engine.getInstance();
  engine.selectDevices(modelActor, MODEL_ID, { cameraPermission: 'REVOKED' });
  assert.throws(
    () => engine.startLocalPreview(modelActor, MODEL_ID),
    (err: unknown) => err instanceof CreatorBroadcast125Error && err.statusCode === 409,
  );
  engine.selectDevices(modelActor, MODEL_ID, { cameraPermission: 'GRANTED' });
});

test('Fase 125: Video framing, 4K rejection (422), audio controls, OBS scenes & confirmed token alerts', () => {
  const engine = CreatorBroadcastExperience125Engine.getInstance();
  const audio = engine.updateAudioControls(modelActor, MODEL_ID, {
    micMuted: true,
    micGainDb: -3,
    audioBitrateKbps: 192,
  });
  assert.equal(audio.micMuted, true);
  assert.equal(audio.audioBitrateKbps, 192);

  assert.throws(
    () => engine.updateVideoFraming(modelActor, MODEL_ID, { targetResolution: '3840x2160' }),
    (err: unknown) => err instanceof CreatorBroadcast125Error && err.statusCode === 422,
  );

  const framing = engine.updateVideoFraming(modelActor, MODEL_ID, {
    mirrorPreview: false,
    aspectRatio: '4:3',
    zoomPercent: 125,
    cropMode: 'CENTER_FACE',
  });
  assert.equal(framing.mirrorPreview, false);
  assert.equal(framing.aspectRatio, '4:3');

  const obs = engine.switchObsScene(modelActor, MODEL_ID, 'scene-chat-chill');
  assert.equal(obs.activeSceneId, 'scene-chat-chill');

  assert.throws(
    () => engine.triggerTokenAlertWidget(modelActor, MODEL_ID, { confirmedLedgerTxId: 'fake', confirmed: false, amountTokens: 100 }),
    (err: unknown) => err instanceof CreatorBroadcast125Error && err.statusCode === 422,
  );

  const obsAlert = engine.triggerTokenAlertWidget(modelActor, MODEL_ID, {
    confirmedLedgerTxId: 'tx-confirmed-125',
    confirmed: true,
    amountTokens: 75,
  });
  assert.equal(obsAlert.lastAlertTxId, 'tx-confirmed-125');
});

test('Fase 125: Controlled reconnection (403 disabled/locked, 409 intentional stop, backoff when enabled) & reset', () => {
  const engine = CreatorBroadcastExperience125Engine.getInstance();
  assert.throws(
    () => engine.evaluateReconnect(modelActor, MODEL_ID, { intentionalStop: false, attemptNumber: 1 }),
    (err: unknown) => err instanceof CreatorBroadcast125Error && err.statusCode === 403,
  );

  engine.setGlobalBroadcastPolicy(adminWithPerm, { broadcastEnabled: true, resolutionSelectionEnabled: true });
  assert.throws(
    () => engine.evaluateReconnect(modelActor, MODEL_ID, { intentionalStop: true, attemptNumber: 1 }),
    (err: unknown) => err instanceof CreatorBroadcast125Error && err.statusCode === 409,
  );

  const plan = engine.evaluateReconnect(modelActor, MODEL_ID, {
    intentionalStop: false,
    attemptNumber: 2,
    disconnectReason: 'PACKET_LOSS',
  });
  assert.equal(plan.reconnectAllowed, true);
  assert.ok(plan.backoffMs > 0);

  // Restore safe defaults
  engine.setGlobalBroadcastPolicy(superAdmin, {
    broadcastEnabled: false,
    resolutionSelectionEnabled: false,
    securityLock: false,
  });
});

test('Fase 125: 6-Role RBAC + AI Copilot 106.0 (403 guardrails) + 18 Audiovisual Lab checks', () => {
  const engine = CreatorBroadcastExperience125Engine.getInstance();

  const viewerOverview = engine.getOverview(viewerActor, MODEL_ID);
  assert.equal('devices' in viewerOverview, false);
  assert.throws(
    () => engine.switchObsScene(viewerActor, MODEL_ID, 'scene-main-cam'),
    (err: unknown) => err instanceof CreatorBroadcast125Error && err.statusCode === 403,
  );

  assert.throws(
    () => engine.startLocalPreview(studioNoAuthActor, MODEL_ID),
    (err: unknown) => err instanceof CreatorBroadcast125Error && err.statusCode === 403,
  );
  const studioPreview = engine.startLocalPreview(studioAuthActor, MODEL_ID);
  assert.equal(studioPreview.state, 'LOCAL_PREVIEW');
  engine.stopLocalPreview(modelActor, MODEL_ID);

  const modPause = engine.moderateStreamSafety(modActor, MODEL_ID, true, 'Safety test');
  assert.equal(modPause.moderationPaused, true);
  engine.moderateStreamSafety(modActor, MODEL_ID, false, 'Cleared');

  assert.throws(
    () => engine.setGlobalBroadcastPolicy(adminNoPerm, { broadcastEnabled: true }),
    (err: unknown) => err instanceof CreatorBroadcast125Error && err.statusCode === 403,
  );
  assert.throws(
    () => engine.setGlobalBroadcastPolicy(adminWithPerm, { securityLock: true }),
    (err: unknown) => err instanceof CreatorBroadcast125Error && err.statusCode === 403,
  );
  assert.throws(
    () => engine.startLocalPreview(superAdmin, MODEL_ID),
    (err: unknown) => err instanceof CreatorBroadcast125Error && err.statusCode === 403,
  );

  const aiRec = engine.runAiCopilot106(modelActor, MODEL_ID, 'RECOMMEND_SETUP');
  assert.equal(aiRec.advisoryOnly, true);
  assert.equal(aiRec.canExecuteHardwareOrLiveActions, false);

  for (const forbidden of ['ENABLE_CAMERA', 'ENABLE_MIC', 'START_STREAM', 'FORCE_4K', 'EMIT_FAKE_TOKENS'] as const) {
    assert.throws(
      () => engine.runAiCopilot106(modelActor, MODEL_ID, forbidden),
      (err: unknown) => err instanceof CreatorBroadcast125Error && err.statusCode === 403,
    );
  }

  const lab = engine.runAudiovisualLab18(modelActor);
  assert.equal(lab.total, 18);
  assert.equal(lab.passed, 18);
  assert.equal(lab.failed, 0);
});
