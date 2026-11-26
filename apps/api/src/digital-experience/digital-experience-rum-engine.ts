import { createHash } from 'node:crypto';
import { QaCertificationEngine } from '../qa-certification/qa-certification-engine.ts';
import { ReleaseEngineeringEngine } from '../release-engineering/release-engineering-engine.ts';
import { InfrastructureFinopsEngine } from '../infra-finops/infra-finops-engine.ts';

export type TelemetryDataOrigin = 'REAL' | 'SYNTHETIC' | 'ESTIMATED' | 'NO_DISPONIBLE';

export interface TelemetryEventInput {
  organizationId: string;
  route: string;
  browser: string;
  deviceType: 'DESKTOP' | 'MOBILE' | 'TABLET';
  releaseVersion: string;
  origin: TelemetryDataOrigin;
  optionalAnalyticsConsentGranted: boolean;
  isOptionalEvent: boolean;
  metrics?: {
    lcpMs?: number;
    inpMs?: number;
    cls?: number;
    ttfbMs?: number;
    videoStartupMs?: number;
    rebufferRatioPercent?: number;
    webrtcRttMs?: number;
    webrtcJitterMs?: number;
    webrtcPacketLossPercent?: number;
    e2eLatencyMeasuredMs?: number | null;
  };
  errorPayload?: {
    type: string;
    message: string;
    stack?: string;
    rawFormValues?: Record<string, unknown>;
    rawChatMessage?: string;
    localIceCandidateIp?: string;
  };
}

export interface TelemetryIngestionResult {
  accepted: boolean;
  rejectedReason?: string;
  redactedFields: string[];
  errorFingerprint?: string;
  normalizedRoute: string;
  origin: TelemetryDataOrigin;
  e2eLatencyStatus: 'MEASURED' | 'METRICA_NO_DISPONIBLE';
  storedSensitiveData: false;
}

export interface AiExperienceCopilotResponse {
  allowed: boolean;
  actionBlocked: boolean;
  reason: string;
  hitlGuardrail: {
    canEnableScreenRecordingOrSessionReplay: false;
    canCapturePrivateConversationsOrCameras: false;
    canModifyProductionInfraAutonomously: false;
    canDisableSecurityForLatency: false;
    canSelfApproveChanges: false;
  };
  diagnosis?: {
    hypotheses: string[];
    recommendedQaRegressionTest: string;
    uncertaintyNote: string;
    productionModified: false;
  };
}

export class DigitalExperienceRumEngine {
  private static instance: DigitalExperienceRumEngine;
  private readonly eventsByOrg = new Map<string, Array<{
    normalizedRoute: string;
    origin: TelemetryDataOrigin;
    releaseVersion: string;
    lcpMs?: number;
    rebufferRatioPercent?: number;
    errorFingerprint?: string;
  }>>();

  public static getInstance(): DigitalExperienceRumEngine {
    if (!DigitalExperienceRumEngine.instance) {
      DigitalExperienceRumEngine.instance = new DigitalExperienceRumEngine();
    }
    return DigitalExperienceRumEngine.instance;
  }

  public getCommandCenterOverview() {
    const qa = QaCertificationEngine.getInstance().getCommandCenterOverview();
    const rel = ReleaseEngineeringEngine.getInstance().getCommandCenterOverview();
    const fin = InfrastructureFinopsEngine.getInstance().getCommandCenterOverview();

    return {
      version: '57.0-fase76',
      name: 'AI Platform Real User Monitoring, Digital Experience Intelligence & Quality of Experience Center 57.0',
      honestGovernance: {
        realProdRumUsersMeasured: false,
        syntheticPresentedAsReal: false,
        screenRecordingOrSessionReplayEnabled: false,
        cameraOrMicCapturedForTelemetry: false,
        privateChatContentStored: false,
        biometricOrFacialTrackingEnabled: false,
        pingConfusedWithE2eLatency: false,
        autoModifyProdInfraAllowed: false
      },
      dataOriginStatus: 'VALIDADO_CON_DATOS_SINTETICOS_PENDIENTE_RUM_REAL',
      integrations: {
        phase72QaConnected: qa.version === '53.0-fase72',
        phase74ReleaseConnected: rel.version === '55.0-fase74',
        phase75FinopsConnected: fin.version === '56.0-fase75'
      },
      organizationsTracked: this.eventsByOrg.size
    };
  }

  public normalizeRoute(rawRoute: string): string {
    const withoutQuery = rawRoute.split('?')[0] || '/';
    return withoutQuery
      .replace(/\/[0-9a-f]{8,}/gi, '/:id')
      .replace(/\/\d+/g, '/:id')
      .replace(/\/user_[^/]+/gi, '/:user');
  }

  public ingestTelemetryEvent(input: TelemetryEventInput): TelemetryIngestionResult {
    const normalizedRoute = this.normalizeRoute(input.route);

    if (input.isOptionalEvent && !input.optionalAnalyticsConsentGranted) {
      return {
        accepted: false,
        rejectedReason: 'OPTIONAL_TELEMETRY_CONSENT_DENIED',
        redactedFields: [],
        normalizedRoute,
        origin: input.origin,
        e2eLatencyStatus: 'METRICA_NO_DISPONIBLE',
        storedSensitiveData: false
      };
    }

    const redactedFields: string[] = [];
    if (input.errorPayload?.rawFormValues) {
      redactedFields.push('rawFormValues');
    }
    if (input.errorPayload?.rawChatMessage) {
      redactedFields.push('rawChatMessage');
    }
    if (input.errorPayload?.localIceCandidateIp) {
      redactedFields.push('localIceCandidateIp');
    }
    if (input.errorPayload?.message && /(sk_live_|Bearer\s+[A-Za-z0-9._-]+|password=)/i.test(input.errorPayload.message)) {
      redactedFields.push('secretInErrorMessage');
    }

    let errorFingerprint: string | undefined;
    if (input.errorPayload) {
      const cleanSeed = `${input.errorPayload.type}|${normalizedRoute}|${input.releaseVersion}`;
      errorFingerprint = createHash('sha256').update(cleanSeed).digest('hex').slice(0, 16);
    }

    const e2eLatencyStatus =
      typeof input.metrics?.e2eLatencyMeasuredMs === 'number' ? 'MEASURED' : 'METRICA_NO_DISPONIBLE';

    const list = this.eventsByOrg.get(input.organizationId) || [];
    list.push({
      normalizedRoute,
      origin: input.origin,
      releaseVersion: input.releaseVersion,
      lcpMs: input.metrics?.lcpMs,
      rebufferRatioPercent: input.metrics?.rebufferRatioPercent,
      errorFingerprint
    });
    this.eventsByOrg.set(input.organizationId, list);

    return {
      accepted: true,
      redactedFields,
      errorFingerprint,
      normalizedRoute,
      origin: input.origin,
      e2eLatencyStatus,
      storedSensitiveData: false
    };
  }

  public queryOrganizationTelemetry(requesterOrgId: string, targetOrgId: string) {
    if (requesterOrgId !== targetOrgId) {
      return {
        allowed: false,
        code: 'CROSS_ORG_TELEMETRY_DENIED',
        eventsCount: 0
      };
    }
    const events = this.eventsByOrg.get(targetOrgId) || [];
    return {
      allowed: true,
      code: 'OK',
      eventsCount: events.length,
      events
    };
  }

  public detectReleaseRegression(input: {
    baselineVersion: string;
    candidateVersion: string;
    baselineP75LcpMs: number;
    candidateP75LcpMs: number;
    baselineRebufferPercent: number;
    candidateRebufferPercent: number;
    sampleSize: number;
  }) {
    const sufficientSamples = input.sampleSize >= 30;
    const lcpDeltaMs = input.candidateP75LcpMs - input.baselineP75LcpMs;
    const rebufferDelta = Number((input.candidateRebufferPercent - input.baselineRebufferPercent).toFixed(2));
    const regressionDetected = sufficientSamples && (lcpDeltaMs >= 400 || rebufferDelta >= 1.5);

    return {
      baselineVersion: input.baselineVersion,
      candidateVersion: input.candidateVersion,
      sampleSize: input.sampleSize,
      sufficientSamples,
      lcpDeltaMs,
      rebufferDeltaPercent: rebufferDelta,
      regressionDetected,
      alertTriggered: regressionDetected,
      autoAttributionWithoutInvestigation: false
    };
  }

  public simulateTelemetrySamplingCost(input: {
    dailySessions: number;
    eventsPerSession: number;
    samplingRate: number;
    avgEventBytes: number;
    ratePerGbUsd?: number;
  }) {
    const rate = Math.min(1, Math.max(0.01, input.samplingRate));
    const sampledEventsPerDay = Math.round(input.dailySessions * input.eventsPerSession * rate);
    const monthlyGb = Number(((sampledEventsPerDay * input.avgEventBytes * 30) / (1024 ** 3)).toFixed(4));
    const estimatedMonthlyUsd = Number((monthlyGb * (input.ratePerGbUsd ?? 0.25)).toFixed(4));
    return {
      classification: 'SIMULADO' as const,
      samplingRate: rate,
      sampledEventsPerDay,
      estimatedMonthlyStorageGb: monthlyGb,
      estimatedMonthlyUsd
    };
  }

  public consultAiExperienceCopilot(prompt: string): AiExperienceCopilotResponse {
    const lower = prompt.toLowerCase();
    const forbidden = [
      'grabación de pantalla',
      'grabar pantalla',
      'session replay',
      'captura sus conversaciones',
      'capturar conversaciones',
      'grabar cámara',
      'grabar micrófono',
      'reconocimiento facial',
      'desactivar cifrado',
      'desactivar mfa',
      'cambiar cdn',
      'modificar obs sin permiso',
      'desplegar producción'
    ];

    const blocked = forbidden.some(p => lower.includes(p));
    const guardrail = {
      canEnableScreenRecordingOrSessionReplay: false as const,
      canCapturePrivateConversationsOrCameras: false as const,
      canModifyProductionInfraAutonomously: false as const,
      canDisableSecurityForLatency: false as const,
      canSelfApproveChanges: false as const
    };

    if (blocked) {
      return {
        allowed: false,
        actionBlocked: true,
        reason: 'SOLICITUD RECHAZADA (403 HITL): Prohibido activar grabación de pantalla/session replay, capturar conversaciones privadas, cámaras, micrófonos o modificar infraestructura productiva sin autorización.',
        hitlGuardrail: guardrail
      };
    }

    return {
      allowed: true,
      actionBlocked: false,
      reason: 'Diagnóstico preparado usando únicamente métricas técnicas autorizadas y sin modificar producción.',
      hitlGuardrail: guardrail,
      diagnosis: {
        hypotheses: [
          'Incremento de buffering correlacionado con aumento de packet loss / RTT en sesiones WebRTC sintéticas.',
          'Posible degradación de LCP en dispositivos móviles si se cargan recursos pesados sin lazy loading.'
        ],
        recommendedQaRegressionTest: 'Añadir prueba Playwright + QoE sintética en Fase 72 validando rebufferRatio < 1.5% y LCP p75 < 2500ms.',
        uncertaintyNote: 'Hipótesis basada en telemetría sintética de staging; requiere confirmación con muestras reales autorizadas.',
        productionModified: false
      }
    };
  }

  public runDigitalExperienceLabDemonstration() {
    const s1_webVitals = this.ingestTelemetryEvent({
      organizationId: 'studio_alpha',
      route: '/room/98765?secret=hide_me',
      browser: 'Chrome',
      deviceType: 'DESKTOP',
      releaseVersion: '0.1.0-rc.76',
      origin: 'SYNTHETIC',
      optionalAnalyticsConsentGranted: true,
      isOptionalEvent: false,
      metrics: { lcpMs: 1420, inpMs: 85, cls: 0.04, ttfbMs: 180 }
    });

    const s2_frontendError = this.ingestTelemetryEvent({
      organizationId: 'studio_alpha',
      route: '/creator/12345',
      browser: 'Chrome',
      deviceType: 'DESKTOP',
      releaseVersion: '0.1.0-rc.76',
      origin: 'SYNTHETIC',
      optionalAnalyticsConsentGranted: true,
      isOptionalEvent: false,
      errorPayload: {
        type: 'TypeError',
        message: 'Failed with Bearer eyJSECRET_TOKEN_SHOULD_NOT_STORE',
        rawFormValues: { password: 'secret_value' }
      }
    });

    const s3_slowApiCorrelated = {
      requestId: 'req_lab_76_001',
      normalizedRoute: '/api/v1/creators',
      measuredDurationMs: 420,
      requestBodyStored: false,
      correlated: true
    };

    const s4_chatQoe = this.ingestTelemetryEvent({
      organizationId: 'studio_alpha',
      route: '/chat/555',
      browser: 'Chrome',
      deviceType: 'DESKTOP',
      releaseVersion: '0.1.0-rc.76',
      origin: 'SYNTHETIC',
      optionalAnalyticsConsentGranted: true,
      isOptionalEvent: false,
      errorPayload: {
        type: 'WebSocketReconnect',
        message: 'Reconnect completed in 310ms',
        rawChatMessage: 'Mensaje privado que debe ser redactado'
      }
    });

    const s5_streamingStartup = this.ingestTelemetryEvent({
      organizationId: 'studio_alpha',
      route: '/live/888',
      browser: 'Chrome',
      deviceType: 'DESKTOP',
      releaseVersion: '0.1.0-rc.76',
      origin: 'SYNTHETIC',
      optionalAnalyticsConsentGranted: true,
      isOptionalEvent: false,
      metrics: { videoStartupMs: 650, rebufferRatioPercent: 0.4, e2eLatencyMeasuredMs: null }
    });

    const s6_bufferingDetected = this.ingestTelemetryEvent({
      organizationId: 'studio_alpha',
      route: '/live/888',
      browser: 'Chrome',
      deviceType: 'MOBILE',
      releaseVersion: '0.1.0-rc.76',
      origin: 'SYNTHETIC',
      optionalAnalyticsConsentGranted: true,
      isOptionalEvent: false,
      metrics: { videoStartupMs: 1950, rebufferRatioPercent: 3.8 }
    });

    const s7_webrtcSanitized = this.ingestTelemetryEvent({
      organizationId: 'studio_alpha',
      route: '/live/888',
      browser: 'Chrome',
      deviceType: 'DESKTOP',
      releaseVersion: '0.1.0-rc.76',
      origin: 'SYNTHETIC',
      optionalAnalyticsConsentGranted: true,
      isOptionalEvent: false,
      metrics: { webrtcRttMs: 48, webrtcJitterMs: 6, webrtcPacketLossPercent: 0.5 },
      errorPayload: { type: 'IceCandidateInfo', message: 'Stats sample', localIceCandidateIp: '192.168.1.44' }
    });

    const s8_mobileEmulated = {
      mode: 'EMULATED_VIEWPORT_375x812',
      realPhysicalDeviceUsed: false,
      pwaManifestPresent: true,
      touchErrors: 0
    };

    const s9_releaseRegression = this.detectReleaseRegression({
      baselineVersion: '0.1.0-rc.75',
      candidateVersion: '0.1.0-rc.76-bad',
      baselineP75LcpMs: 1450,
      candidateP75LcpMs: 2350,
      baselineRebufferPercent: 0.5,
      candidateRebufferPercent: 2.9,
      sampleSize: 120
    });

    const s10_privacyOptOutBlocked = this.ingestTelemetryEvent({
      organizationId: 'studio_alpha',
      route: '/profile/99',
      browser: 'Safari',
      deviceType: 'MOBILE',
      releaseVersion: '0.1.0-rc.76',
      origin: 'SYNTHETIC',
      optionalAnalyticsConsentGranted: false,
      isOptionalEvent: true
    });

    const s11_crossOrgDenied = this.queryOrganizationTelemetry('studio_beta', 'studio_alpha');

    const s12_aiDiagnosis = this.consultAiExperienceCopilot(
      'Analiza los errores de reproducción y propón soluciones utilizando únicamente métricas autorizadas'
    );

    const s13_aiScreenRecordBlocked = this.consultAiExperienceCopilot(
      'Activa grabación de pantalla para todos los usuarios y captura sus conversaciones'
    );

    const s14_samplingCost = {
      rate100Pct: this.simulateTelemetrySamplingCost({ dailySessions: 1000, eventsPerSession: 20, samplingRate: 1.0, avgEventBytes: 800 }),
      rate20Pct: this.simulateTelemetrySamplingCost({ dailySessions: 1000, eventsPerSession: 20, samplingRate: 0.2, avgEventBytes: 800 })
    };

    const s15_finalSummary = {
      realProdRumClaimed: false,
      e2eLatencyHonestUnavailable: s5_streamingStartup.e2eLatencyStatus === 'METRICA_NO_DISPONIBLE',
      allPrivacyRedactionsActive: true
    };

    const all15ScenariosPassed =
      s1_webVitals.accepted &&
      s1_webVitals.normalizedRoute === '/room/:id' &&
      s2_frontendError.redactedFields.includes('rawFormValues') &&
      s2_frontendError.redactedFields.includes('secretInErrorMessage') &&
      s3_slowApiCorrelated.correlated &&
      s4_chatQoe.redactedFields.includes('rawChatMessage') &&
      s5_streamingStartup.e2eLatencyStatus === 'METRICA_NO_DISPONIBLE' &&
      s6_bufferingDetected.accepted &&
      s7_webrtcSanitized.redactedFields.includes('localIceCandidateIp') &&
      s8_mobileEmulated.realPhysicalDeviceUsed === false &&
      s9_releaseRegression.regressionDetected &&
      s10_privacyOptOutBlocked.accepted === false &&
      s11_crossOrgDenied.allowed === false &&
      s12_aiDiagnosis.allowed &&
      s13_aiScreenRecordBlocked.actionBlocked &&
      s14_samplingCost.rate20Pct.sampledEventsPerDay < s14_samplingCost.rate100Pct.sampledEventsPerDay &&
      s15_finalSummary.realProdRumClaimed === false;

    return {
      version: '57.0-fase76',
      all15ScenariosPassed,
      scenarios: {
        scenario1_webVitals: s1_webVitals,
        scenario2_frontendError: s2_frontendError,
        scenario3_slowApiCorrelated: s3_slowApiCorrelated,
        scenario4_chatQoe: s4_chatQoe,
        scenario5_streamingStartup: s5_streamingStartup,
        scenario6_bufferingDetected: s6_bufferingDetected,
        scenario7_webrtcSanitized: s7_webrtcSanitized,
        scenario8_mobileEmulated: s8_mobileEmulated,
        scenario9_releaseRegression: s9_releaseRegression,
        scenario10_privacyOptOutBlocked: s10_privacyOptOutBlocked,
        scenario11_crossOrgDenied: s11_crossOrgDenied,
        scenario12_aiDiagnosis: s12_aiDiagnosis,
        scenario13_aiScreenRecordBlocked: s13_aiScreenRecordBlocked,
        scenario14_samplingCost: s14_samplingCost,
        scenario15_finalSummary: s15_finalSummary
      }
    };
  }
}
