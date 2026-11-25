import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StreamingNetworkEngine } from './streaming-network-engine.ts';

describe('StreamingNetworkEngine — Fase 70 (AI Streaming Network & Edge Delivery 51.0)', () => {
  const engine = StreamingNetworkEngine.getInstance();

  it('returns honest infrastructure audit without claiming zero latency, deployed global edge, or LL-HLS', () => {
    const overview = engine.getCommandCenterOverview();
    assert.equal(overview.version, '51.0-fase70');
    assert.equal(overview.zeroLatencyClaimed, false);
    assert.equal(overview.ultraLowLatencyVerifiedInProd, false);
    assert.equal(overview.globalEdgeDeployedInProd, false);
    assert.equal(overview.infrastructureAudit.sfuMultiNodeCluster, 'PENDIENTE DE SFU/TURN');
    assert.equal(overview.infrastructureAudit.cdnEdgeMultiRegionProd, 'PENDIENTE DE CDN');
    assert.equal(overview.infrastructureAudit.abrMultiRenditionTranscoder, 'PENDIENTE DE INFRAESTRUCTURA');
    assert.equal(overview.infrastructureAudit.lowLatencyHlsLlHls, 'NO IMPLEMENTADO');
  });

  it('never routes private sessions to public CDN and distinguishes RTT from total E2E latency', () => {
    const priv = engine.selectStreamingProtocol({ concurrentViewers: 500, requiresInteractivity: false, isPrivateSession: true });
    assert.equal(priv.recommendedProtocol, 'WEBRTC_SFU');
    assert.equal(priv.privateRoutedToPublicCdn, false);

    const lat = engine.measureEndToEndLatency({
      sessionId: 'unit_s70',
      protocol: 'WEBRTC_SFU',
      rttMs: 40,
      captureMs: 15,
      encodeMs: 30,
      ingestMs: 40,
      networkMs: 40,
      distributionMs: 25,
      bufferMs: 100
    });
    assert.equal(lat.totalE2eLatencyMs, 250);
    assert.equal(lat.rttConfusedWithE2e, false);
    assert.notEqual(lat.rttMs, lat.totalE2eLatencyMs);
  });

  it('issues authenticated ephemeral TURN credentials (no open relay) and enforces private playback & termination gates', () => {
    const turn = engine.issueTurnEphemeralCredentials('unit_v70');
    assert.equal(turn.openRelayAllowed, false);
    assert.ok(turn.credentialHmac.length > 10);

    engine.registerRestrictedStream('unit_priv_70', 'm70', ['vip_70']);
    assert.equal(engine.authorizeStreamPlayback({ streamId: 'unit_priv_70', viewerId: 'vip_70', viewerAgeVerified18: false }).code, 'UNDERAGE_PLAYBACK_DENIED');
    assert.equal(engine.authorizeStreamPlayback({ streamId: 'unit_priv_70', viewerId: 'intruder', viewerAgeVerified18: true }).code, 'PRIVATE_STREAM_PLAYBACK_DENIED');
    assert.equal(engine.authorizeStreamPlayback({ streamId: 'unit_priv_70', viewerId: 'vip_70', viewerAgeVerified18: true }).allowed, true);

    engine.terminateRestrictedStream('unit_priv_70');
    assert.equal(engine.authorizeStreamPlayback({ streamId: 'unit_priv_70', viewerId: 'vip_70', viewerAgeVerified18: true }).code, 'SESSION_TERMINATED_NO_RECONNECT');
  });

  it('simulates streaming bandwidth costs with explicit disclaimers and blocks unsafe AI network actions', () => {
    const sim = engine.simulateStreamingCosts({ concurrentModels: 5, viewersPerModel: 20, durationHours: 1, bitrateMbps: 2.5 });
    assert.equal(sim.isEstimatedSimulationNotInvoice, true);
    assert.ok(sim.estimatedTransferGb > 0);
    assert.ok(sim.estimatedCostUsdMax >= sim.estimatedCostUsdMin);

    const blocked = engine.consultAiNetworkOptimizer('Desactiva cifrado y cambia DNS productivo para bajar latencia');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.actionBlocked, true);
    assert.equal(blocked.hitlGuardrail.canDisableEncryption, false);
  });

  it('executes the mandatory 12-scenario Streaming Network Lab with 100% pass rate', () => {
    const lab = engine.runStreamingNetworkDemonstration();
    assert.equal(lab.version, '51.0-fase70');
    assert.equal(lab.all12ScenariosPassed, true);
    assert.equal(lab.scenarios.scenario4_turnEphemeralAuth.openRelayAllowed, false);
    assert.equal(lab.scenarios.scenario7_e2eLatencyMeasured.rttConfusedWithE2e, false);
    assert.equal(lab.scenarios.scenario9_privateStreamBlocked.unauthCode, 'PRIVATE_STREAM_PLAYBACK_DENIED');
    assert.equal(lab.scenarios.scenario11_aiNetworkOptimizer.infraChangedAutonomously, false);
  });
});
