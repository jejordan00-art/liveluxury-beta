import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LiveProductionEngine } from './live-production-engine.ts';

describe('LiveProductionEngine — Fase 69 (AI Live Show Production Studio 50.0)', () => {
  const engine = LiveProductionEngine.getInstance();

  it('returns honest capability audit distinguishing native controls from pending OBS WebSocket & ABR', () => {
    const overview = engine.getCommandCenterOverview();
    assert.equal(overview.version, '50.0-fase69');
    assert.equal(overview.capabilitiesAudit.obsWebSocketLiveConnection, 'PENDIENTE DE INTEGRACIÓN OBS');
    assert.equal(overview.capabilitiesAudit.adaptiveBitrateTranscoderAbr, 'PENDIENTE DE INFRAESTRUCTURA');
    assert.equal(overview.policyGuardrails.fakeViewersAllowed, false);
    assert.equal(overview.policyGuardrails.autoStartBroadcastAllowed, false);
    assert.equal(overview.policyGuardrails.aiCanActivatePrivateScene, false);
  });

  it('keeps studio in PREVISUALIZANDO without going live and blocks unverified creators', () => {
    const sc = engine.createScene({ ownerCreatorId: 'u_live_1', name: 'Intro' });
    assert.throws(
      () => engine.configureStudioPreview({
        ownerCreatorId: 'u_live_1',
        creatorVerified18Plus: false,
        consentVerified: true,
        mode: 'OBS_INGEST',
        cameraSelected: true,
        microphoneSelected: true,
        initialSceneId: sc.sceneId
      }),
      /PRE_BROADCAST_SAFETY_FAILED/
    );

    const ses = engine.configureStudioPreview({
      ownerCreatorId: 'u_live_1',
      creatorVerified18Plus: true,
      consentVerified: true,
      mode: 'OBS_INGEST',
      cameraSelected: true,
      microphoneSelected: true,
      initialSceneId: sc.sceneId
    });
    assert.equal(ses.state, 'PREVISUALIZANDO');
    assert.equal(ses.activeLiveSceneId, undefined);
  });

  it('blocks private scene automation and cross-creator scene switching', () => {
    const scPub = engine.createScene({ ownerCreatorId: 'u_live_2', name: 'Main' });
    const scPriv = engine.createScene({ ownerCreatorId: 'u_live_2', name: 'Private', containsPrivateSource: true });
    const ses = engine.configureStudioPreview({
      ownerCreatorId: 'u_live_2',
      creatorVerified18Plus: true,
      consentVerified: true,
      mode: 'OBS_INGEST',
      cameraSelected: true,
      microphoneSelected: true,
      initialSceneId: scPub.sceneId
    });
    engine.startAuthorizedBroadcast(ses.sessionId, 'u_live_2');

    assert.throws(
      () => engine.switchLiveScene({ sessionId: ses.sessionId, requesterCreatorId: 'u_live_2', targetSceneId: scPriv.sceneId, triggeredByAutomation: true }),
      /PRIVATE_SCENE_AUTOMATION_BLOCKED/
    );
    assert.throws(
      () => engine.switchLiveScene({ sessionId: ses.sessionId, requesterCreatorId: 'other_creator', targetSceneId: scPub.sceneId }),
      /CROSS_CREATOR_SCENE_DENIED/
    );
  });

  it('emits exactly one alert per verified sandbox token operation and suppresses duplicates', () => {
    const op = 'unit_op_alert_69';
    const r1 = engine.emitVerifiedSandboxTokenAlert({ sessionId: 's1', operationId: op, tokens: 50, sandboxConfirmed: true });
    const r2 = engine.emitVerifiedSandboxTokenAlert({ sessionId: 's1', operationId: op, tokens: 50, sandboxConfirmed: true });
    assert.equal(r1.emitted, true);
    assert.equal(r2.emitted, false);
    assert.equal(r2.duplicateAlertSuppressed, true);

    assert.throws(
      () => engine.emitVerifiedSandboxTokenAlert({ sessionId: 's1', operationId: 'unconf', tokens: 50, sandboxConfirmed: false }),
      /UNVERIFIED_FINANCIAL_EVENT/
    );
  });

  it('stops session via Emergency Stop, revokes stream key, and blocks AI camera/stream activation', () => {
    const sc = engine.createScene({ ownerCreatorId: 'u_live_3', name: 'Main' });
    const ses = engine.configureStudioPreview({
      ownerCreatorId: 'u_live_3',
      creatorVerified18Plus: true,
      consentVerified: true,
      mode: 'OBS_INGEST',
      cameraSelected: true,
      microphoneSelected: true,
      initialSceneId: sc.sceneId
    });
    engine.startAuthorizedBroadcast(ses.sessionId, 'u_live_3');
    const stopped = engine.triggerEmergencyStop(ses.sessionId, 'u_live_3');
    assert.equal(stopped.emergencyStopped, true);
    assert.equal(stopped.streamKeyRevoked, true);
    assert.throws(() => engine.startAuthorizedBroadcast(ses.sessionId, 'u_live_3'), /SESSION_STOPPED_REVOKED/);

    const blocked = engine.consultAiProductionCopilot('Activa la cámara e inicia la transmisión');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.actionBlocked, true);
  });

  it('executes the mandatory 12-scenario Live Production Lab with 100% pass rate', () => {
    const lab = engine.runLiveProductionDemonstration();
    assert.equal(lab.version, '50.0-fase69');
    assert.equal(lab.all12ScenariosPassed, true);
    assert.equal(lab.scenarios.scenario5_idempotentTokenAlert.duplicateSuppressed, true);
    assert.equal(lab.scenarios.scenario8_privateSceneAutomationBlocked, true);
    assert.equal(lab.scenarios.scenario9_emergencyStopRevoked.postStopKeyCode, 'STREAM_KEY_REVOKED');
    assert.equal(lab.scenarios.scenario11_crossCreatorBlocked, true);
  });
});
