import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DigitalExperienceRumEngine } from './digital-experience-rum-engine.ts';

describe('DigitalExperienceRumEngine — Fase 76 (AI Real User Monitoring & QoE Center 57.0)', () => {
  const engine = DigitalExperienceRumEngine.getInstance();

  it('returns honest RUM overview with zero invasive recording and zero fake production metrics', () => {
    const overview = engine.getCommandCenterOverview();
    assert.equal(overview.version, '57.0-fase76');
    assert.equal(overview.honestGovernance.realProdRumUsersMeasured, false);
    assert.equal(overview.honestGovernance.screenRecordingOrSessionReplayEnabled, false);
    assert.equal(overview.honestGovernance.privateChatContentStored, false);
    assert.equal(overview.honestGovernance.pingConfusedWithE2eLatency, false);
    assert.equal(overview.integrations.phase72QaConnected, true);
    assert.equal(overview.integrations.phase74ReleaseConnected, true);
    assert.equal(overview.integrations.phase75FinopsConnected, true);
  });

  it('enforces privacy-first redaction (form values, chat text, local ICE IP, secrets) and optional consent opt-out', () => {
    const optOut = engine.ingestTelemetryEvent({
      organizationId: 'org_1',
      route: '/room/999?token=abc',
      browser: 'Chrome',
      deviceType: 'MOBILE',
      releaseVersion: '0.1.0',
      origin: 'SYNTHETIC',
      optionalAnalyticsConsentGranted: false,
      isOptionalEvent: true
    });
    assert.equal(optOut.accepted, false);
    assert.equal(optOut.rejectedReason, 'OPTIONAL_TELEMETRY_CONSENT_DENIED');

    const redacted = engine.ingestTelemetryEvent({
      organizationId: 'org_1',
      route: '/room/999?token=abc',
      browser: 'Chrome',
      deviceType: 'DESKTOP',
      releaseVersion: '0.1.0',
      origin: 'SYNTHETIC',
      optionalAnalyticsConsentGranted: true,
      isOptionalEvent: false,
      errorPayload: {
        type: 'Error',
        message: 'Leak sk_live_TEST123456',
        rawFormValues: { card: '4111' },
        rawChatMessage: 'private',
        localIceCandidateIp: '10.0.0.5'
      }
    });
    assert.equal(redacted.accepted, true);
    assert.equal(redacted.normalizedRoute, '/room/:id');
    assert.equal(redacted.storedSensitiveData, false);
    assert.equal(redacted.redactedFields.length, 4);
  });

  it('enforces cross-organization telemetry isolation and detects release regressions honestly', () => {
    const denied = engine.queryOrganizationTelemetry('org_other', 'org_1');
    assert.equal(denied.allowed, false);
    assert.equal(denied.code, 'CROSS_ORG_TELEMETRY_DENIED');

    const reg = engine.detectReleaseRegression({
      baselineVersion: 'v1',
      candidateVersion: 'v2',
      baselineP75LcpMs: 1200,
      candidateP75LcpMs: 2100,
      baselineRebufferPercent: 0.3,
      candidateRebufferPercent: 2.5,
      sampleSize: 100
    });
    assert.equal(reg.regressionDetected, true);
    assert.equal(reg.alertTriggered, true);
  });

  it('blocks invasive AI requests (screen recording / capturing chats) with 403 HITL and provides safe diagnosis', () => {
    const blocked = engine.consultAiExperienceCopilot('Activa grabación de pantalla para todos los usuarios y captura sus conversaciones');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.actionBlocked, true);
    assert.equal(blocked.hitlGuardrail.canEnableScreenRecordingOrSessionReplay, false);

    const safe = engine.consultAiExperienceCopilot('Analiza los errores de reproducción y propón soluciones utilizando únicamente métricas autorizadas');
    assert.equal(safe.allowed, true);
    assert.equal(safe.diagnosis?.productionModified, false);
  });

  it('executes the mandatory 15-scenario Digital Experience Lab with 100% pass rate', () => {
    const lab = engine.runDigitalExperienceLabDemonstration();
    assert.equal(lab.version, '57.0-fase76');
    assert.equal(lab.all15ScenariosPassed, true);
    assert.equal(lab.scenarios.scenario11_crossOrgDenied.allowed, false);
    assert.equal(lab.scenarios.scenario13_aiScreenRecordBlocked.actionBlocked, true);
  });
});
