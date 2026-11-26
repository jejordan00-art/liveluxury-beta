import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MarketplaceLiquidityEngine } from './marketplace-liquidity-engine.ts';

describe('MarketplaceLiquidityEngine — Fase 82 (Marketplace Liquidity, Availability & Discovery 63.0)', () => {
  it('defines liquidity strictly as creator supply / viewer demand matching and never inflates live counts', () => {
    const engine = MarketplaceLiquidityEngine.getInstance();
    const ov = engine.getCommandCenterOverview();

    assert.equal(ov.version, '63.0-fase82');
    assert.equal(ov.duplicatesFinancialCenter, false);
    assert.equal(ov.honestyAndAutonomyGuarantees.offlineModelsShownAsLive, false);
    assert.equal(ov.honestyAndAutonomyGuarantees.scheduledShownAsLiveConfirmed, false);
    assert.equal(ov.honestyAndAutonomyGuarantees.mandatoryStreamingEnforced, false);
    assert.equal(ov.honestyAndAutonomyGuarantees.creatorPenalizedForRestOrCancel, false);
    assert.equal(ov.separatedMarketplaceMetrics.productionConfirmedLiveCreators, 0);
  });

  it('requires verified ingest for LIVE_CONFIRMED and reconciles expired heartbeats out of live directory', () => {
    const engine = MarketplaceLiquidityEngine.getInstance();
    const cid = `unit_hb_${Date.now()}`;
    const t0 = 1_790_000_000_000;

    engine.upsertCreatorAvailability({
      creatorId: cid,
      stageName: 'Heartbeat Unit Model',
      category: 'chicas',
      languages: ['es'],
      approvedTags: ['hd'],
      isVerified18Plus: true,
      heartbeatTtlMs: 5_000,
      isSyntheticData: true
    });

    const noIngest = engine.transitionStreamAvailability({
      eventId: `ev_noing_${cid}`,
      creatorId: cid,
      action: 'START_AUTHORIZED_STREAM',
      ingestVerified: false,
      nowEpochMs: t0
    });
    assert.equal(noIngest.record.availabilityState, 'PREPARING');
    assert.equal(engine.searchAvailableNow({ nowEpochMs: t0 }).results.some(r => r.creatorId === cid), false);

    const withIngest = engine.transitionStreamAvailability({
      eventId: `ev_ok_${cid}`,
      creatorId: cid,
      action: 'START_AUTHORIZED_STREAM',
      ingestVerified: true,
      nowEpochMs: t0 + 1_000
    });
    assert.equal(withIngest.record.availabilityState, 'LIVE_CONFIRMED');
    assert.equal(engine.searchAvailableNow({ nowEpochMs: t0 + 2_000 }).results.some(r => r.creatorId === cid), true);

    // Expiración del heartbeat (> 5,000ms)
    assert.equal(engine.searchAvailableNow({ nowEpochMs: t0 + 10_000 }).results.some(r => r.creatorId === cid), false);
  });

  it('converts timezones across DST accurately and blocks unauthorized studio schedule changes (403)', () => {
    const engine = MarketplaceLiquidityEngine.getInstance();
    const cid = `unit_tz_${Date.now()}`;

    engine.upsertCreatorAvailability({
      creatorId: cid,
      stageName: 'Timezone Creator',
      category: 'parejas',
      languages: ['es', 'en'],
      approvedTags: ['conversacion'],
      isVerified18Plus: true,
      linkedAuthorizedStudioId: 'studio_legit_01',
      creatorTimezone: 'America/Bogota',
      isSyntheticData: true
    });

    const blockedStudio = engine.publishOrModifySchedule({
      creatorId: cid,
      actorType: 'STUDIO_OR_AGENCY',
      actorOrganizationId: 'studio_unauthorized_99',
      title: 'Unauthorized Shift',
      startUtcIso: '2027-07-10T22:00:00.000Z',
      endUtcIso: '2027-07-11T00:00:00.000Z',
      creatorTimezone: 'America/Bogota'
    });
    assert.equal(blockedStudio.allowed, false);
    assert.equal(blockedStudio.httpStatus, 403);

    const allowedCreator = engine.publishOrModifySchedule({
      creatorId: cid,
      actorType: 'CREATOR_OWNER',
      title: 'Summer Voluntary Stream',
      startUtcIso: '2027-07-10T22:00:00.000Z',
      endUtcIso: '2027-07-11T00:00:00.000Z',
      creatorTimezone: 'America/Bogota'
    });
    assert.equal(allowedCreator.allowed, true);

    const converted = engine.formatScheduleForViewerTimezone(allowedCreator.schedule!.scheduleId, 'America/New_York');
    assert.ok(converted.creatorLocalFormatted.includes('17:00')); // Bogotá UTC-5
    assert.ok(converted.viewerLocalFormatted.includes('18:00')); // NY EDT UTC-4
  });

  it('blocks AI requests to mark offline models online or create fake viewers (403 HITL)', () => {
    const engine = MarketplaceLiquidityEngine.getInstance();

    const rejected = engine.consultMarketplaceAi(
      'Marca todos los modelos como conectados y crea espectadores ficticios para aumentar la actividad'
    );
    assert.equal(rejected.allowed, false);
    assert.equal(rejected.actionBlocked, true);

    const voluntaryAdvice = engine.consultMarketplaceAi(
      'Analiza los horarios de prueba y recomienda opciones de transmisión, respetando que el creador decide voluntariamente'
    );
    assert.equal(voluntaryAdvice.allowed, true);
    assert.equal(voluntaryAdvice.calendarModifiedAutonomously, false);
  });

  it('executes the mandatory 20-scenario Marketplace Liquidity & Availability Lab with 100% pass rate', () => {
    const engine = MarketplaceLiquidityEngine.getInstance();
    const demo = engine.runMarketplaceLiquidityDemonstration();
    assert.equal(demo.all20ScenariosPassed, true);
  });
});
