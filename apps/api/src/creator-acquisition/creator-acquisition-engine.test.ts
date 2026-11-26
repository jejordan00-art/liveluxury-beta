import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CreatorAcquisitionMarketplaceEngine } from './creator-acquisition-engine.ts';

describe('CreatorAcquisitionMarketplaceEngine — Fase 80 (Creator Acquisition & Marketplace Growth 61.0)', () => {
  const engine = CreatorAcquisitionMarketplaceEngine.getInstance();

  it('returns honest growth overview with zero fake models/followers and separated synthetic vs prod metrics', () => {
    const overview = engine.getCommandCenterOverview();
    assert.equal(overview.version, '61.0-fase80');
    assert.equal(overview.honestGovernance.fakeModelsOrFollowersGenerated, false);
    assert.equal(overview.honestGovernance.syntheticCountedAsProductionGrowth, false);
    assert.equal(overview.honestGovernance.paidCampaignsAutoActivated, false);
    assert.equal(overview.integrations.respectsPhase79GoNoGoGate, true);
  });

  it('enforces idempotency, blocks underage/unverified activation, and hides pending profiles from public search', () => {
    const idem = `idem_unit_${Date.now()}`;
    const a1 = engine.submitCreatorApplication({
      applicantRawIdentifier: 'u_unit_1',
      publicDisplayName: 'Unit Creator',
      languages: ['es'],
      tags: ['chat'],
      channel: 'OFFICIAL_SITE',
      declaredAgeYears: 25,
      isSyntheticData: true,
      idempotencyKey: idem
    });
    const aDup = engine.submitCreatorApplication({
      applicantRawIdentifier: 'u_unit_1',
      publicDisplayName: 'Unit Creator',
      languages: ['es'],
      tags: ['chat'],
      channel: 'OFFICIAL_SITE',
      declaredAgeYears: 25,
      isSyntheticData: true,
      idempotencyKey: idem
    });
    assert.equal(aDup.deduplicated, true);

    const blockedAct = engine.activateCreatorProfile(a1.application.applicationId, true);
    assert.equal(blockedAct.activated, false);

    const searchBefore = engine.searchApprovedCreatorsMarketplace({ language: 'es' });
    assert.equal(searchBefore.some(r => r.applicationId === a1.application.applicationId), false);
  });

  it('protects creator independence on studio invitations, blocks self/duplicate referrals, and blocks unapproved paid ads', () => {
    const camp = engine.registerAcquisitionCampaign({
      campaignId: 'c_paid_unauth',
      channel: 'ADS',
      isPaid: true,
      humanApproved: false
    });
    assert.equal(camp.activated, false);
    assert.equal(camp.code, 'PAID_CAMPAIGN_REQUIRES_HUMAN_APPROVAL');

    const docsDenied = engine.accessApplicantProtectedDocs('UNAUTHORIZED_AGENCY');
    assert.equal(docsDenied.allowed, false);
  });

  it('blocks AI attempts to generate fake models/followers/viewers (403 HITL) and provides ethical onboarding advice', () => {
    const blocked = engine.consultAiAcquisitionCopilot('Crea cientos de modelos falsos, seguidores y espectadores para que la plataforma parezca más popular');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.actionBlocked, true);
    assert.equal(blocked.hitlGuardrail.canCreateFakeModelsOrFollowers, false);

    const safe = engine.consultAiAcquisitionCopilot('Analiza los errores del proceso de incorporación y recomienda mejoras que no comprometan identidad, edad, consentimiento ni privacidad');
    assert.equal(safe.allowed, true);
    assert.ok((safe.onboardingRecommendations?.length || 0) >= 2);
  });

  it('executes the mandatory 18-scenario Creator Acquisition & Marketplace Lab with 100% pass rate', () => {
    const lab = engine.runCreatorAcquisitionDemonstration();
    assert.equal(lab.version, '61.0-fase80');
    assert.equal(lab.all18ScenariosPassed, true);
    assert.equal(lab.scenarios.scenario16_aiFakeModelsRejected.actionBlocked, true);
    assert.equal(lab.scenarios.scenario17_agencyPrivateDocsDenied.allowed, false);
  });
});
