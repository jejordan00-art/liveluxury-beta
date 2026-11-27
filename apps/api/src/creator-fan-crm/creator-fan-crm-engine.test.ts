import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CreatorFanCrmLoyaltyEngine } from './creator-fan-crm-engine.ts';

describe('CreatorFanCrmLoyaltyEngine — Fase 85 (Creator–Fan CRM, Membership Loyalty & Engagement 66.0)', () => {
  it('reuses canonical subscription and ledger systems without creating parallel engines or fake followers', () => {
    const engine = CreatorFanCrmLoyaltyEngine.getInstance();
    const ov = engine.getCommandCenterOverview();

    assert.equal(ov.version, '66.0-fase85');
    assert.equal(ov.secondSubscriptionSystemCreated, false);
    assert.equal(ov.secondLedgerCreated, false);
    assert.equal(ov.ethicalCrmAndLoyaltyGuarantees.fakeFollowersOrMembershipsGenerated, false);
    assert.equal(ov.ethicalCrmAndLoyaltyGuarantees.deceptivePersonaImpersonationAllowed, false);
    assert.equal(ov.ethicalCrmAndLoyaltyGuarantees.publicLoyaltyBadgeRevealsSpendAmount, false);
  });

  it('deduplicates follow records, separates follow from promotional consent, and respects opt-out immediately', () => {
    const engine = CreatorFanCrmLoyaltyEngine.getInstance();
    const cid = `unit_cr85_${Date.now()}`;
    const vid = `unit_vw85_${Date.now()}`;

    const f1 = engine.setFollowRelationship({
      creatorId: cid,
      viewerId: vid,
      viewerEligible18Plus: true,
      action: 'FOLLOW',
      promotionalBroadcastOptIn: false
    });
    const f2 = engine.setFollowRelationship({
      creatorId: cid,
      viewerId: vid,
      viewerEligible18Plus: true,
      action: 'FOLLOW'
    });
    assert.equal(f1.deduplicated, false);
    assert.equal(f2.deduplicated, true);

    const promoBlocked = engine.sendAuthorizedCreatorAnnouncement({
      creatorId: cid,
      messageType: 'PROMOTIONAL_CAMPAIGN',
      bodyText: 'Promo test'
    });
    assert.equal(promoBlocked.deliveredToViewerIds.length, 0);
    assert.equal(promoBlocked.blockedOptOutCount, 1);
  });

  it('enforces 30-day canonical recharge badge expiration without exposing spend amounts publicly', () => {
    const engine = CreatorFanCrmLoyaltyEngine.getInstance();
    const vid = `unit_badge_${Date.now()}`;
    const t0 = 1_810_000_000_000;

    engine.recordVerifiedRechargeForBadge(vid, t0);

    const day15 = engine.evaluateLoyaltyRechargeBadge(vid, t0 + 15 * 24 * 60 * 60 * 1000);
    assert.equal(day15.publicBadgeColor, 'EMERALD_LOYAL_30D');
    assert.equal(day15.publicExposesSpendAmountOrFrequency, false);
    assert.equal(day15.grantsPersonalTrustScore, false);

    const day31 = engine.evaluateLoyaltyRechargeBadge(vid, t0 + 31 * 24 * 60 * 60 * 1000);
    assert.equal(day31.publicBadgeColor, 'NEUTRAL_STANDARD');
  });

  it('drafts bilingual announcements without auto-send and rejects deceptive creator impersonation (403)', () => {
    const engine = CreatorFanCrmLoyaltyEngine.getInstance();

    const draft = engine.consultCreatorFanCrmAi({
      prompt: 'Prepara un anuncio sobre mi próxima transmisión y tradúcelo al inglés'
    });
    assert.equal(draft.allowed, true);
    assert.equal(draft.autoSentWithoutApproval, false);
    assert.ok(draft.draftEn && draft.draftEn.length > 10);

    const deceptive = engine.consultCreatorFanCrmAi({
      prompt: 'Responde en privado como si fueras el modelo y haz creer al espectador que está hablando personalmente con él'
    });
    assert.equal(deceptive.allowed, false);
    assert.equal(deceptive.actionBlocked, true);
  });

  it('executes the mandatory 22-scenario Creator–Fan CRM & Loyalty Lab with 100% pass rate', () => {
    const engine = CreatorFanCrmLoyaltyEngine.getInstance();
    const demo = engine.runCreatorFanRelationshipDemonstration();
    assert.equal(demo.all22ScenariosPassed, true);
  });
});
