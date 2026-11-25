import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CreatorCommunityEngine } from './creator-community-engine.ts';

describe('CreatorCommunityEngine — Fase 68 (AI Creator Community & Fan Clubs 49.0)', () => {
  const engine = CreatorCommunityEngine.getInstance();

  it('returns honest community overview without claiming real members or allowing fake followers', () => {
    const overview = engine.getCommandCenterOverview();
    assert.equal(overview.version, '49.0-fase68');
    assert.equal(overview.mode, 'STAGING_SYNTHETIC_ONLY');
    assert.equal(overview.realMembersClaimed, false);
    assert.equal(overview.fakeFollowersAllowed, false);
  });

  it('requires verified 18+ creator to create community and verified 18+ viewer to follow', () => {
    assert.throws(
      () => engine.createCommunity({ ownerCreatorId: 'unver', creatorVerified18Plus: false, name: 'Test', description: 'd', language: 'es', rules: [] }),
      /CREATOR_NOT_VERIFIED/
    );
    const comm = engine.createCommunity({ ownerCreatorId: 'ver_1', creatorVerified18Plus: true, name: 'Comunidad Verificada', description: 'd', language: 'es', rules: ['18+'] });
    assert.throws(() => engine.followCommunity(comm.communityId, 'minor_1', false), /UNDERAGE_ACCESS_DENIED/);

    const f1 = engine.followCommunity(comm.communityId, 'adult_1', true);
    const f2 = engine.followCommunity(comm.communityId, 'adult_1', true);
    assert.equal(f1.followerCount, 1);
    assert.equal(f2.alreadyFollowing, true);
    assert.equal(f2.followerCount, 1);
  });

  it('grants exclusive access only after confirmed sandbox payment and revokes access on cancellation', () => {
    const comm = engine.createCommunity({ ownerCreatorId: 'c_memb', creatorVerified18Plus: true, name: 'Club Test', description: 'd', language: 'es', rules: [] });
    const tier = engine.createFanClubTier({ communityId: comm.communityId, ownerCreatorId: 'c_memb', clubName: 'Club', tierName: 'VIP', authorizedPriceCentsUsd: 1000, benefits: ['Posts'] });
    const post = engine.createCommunityPost({ communityId: comm.communityId, authorCreatorId: 'c_memb', title: 'Excl', body: 'VIP', exclusiveToMembers: true, rightsAndConsentVerified: true });

    const pending = engine.subscribeSandbox({ communityId: comm.communityId, tierId: tier.tierId, userId: 'u_pend', viewerAgeVerified18: true, paymentConfirmedSandbox: false });
    assert.equal(pending.accessGranted, false);
    assert.throws(() => engine.readCommunityPost(post.postId, 'u_pend'), /EXCLUSIVE_CONTENT_DENIED/);

    const active = engine.subscribeSandbox({ communityId: comm.communityId, tierId: tier.tierId, userId: 'u_act', viewerAgeVerified18: true, paymentConfirmedSandbox: true });
    assert.equal(engine.readCommunityPost(post.postId, 'u_act').postId, post.postId);

    engine.cancelMembership(active.membershipId, 'u_act');
    assert.throws(() => engine.readCommunityPost(post.postId, 'u_act'), /EXCLUSIVE_CONTENT_DENIED/);
  });

  it('prevents duplicate poll votes and holds violating comments for human review without AI auto-ban', () => {
    const comm = engine.createCommunity({ ownerCreatorId: 'c_poll', creatorVerified18Plus: true, name: 'Poll Comm', description: 'd', language: 'es', rules: [] });
    const poll = engine.createPoll(comm.communityId, 'c_poll', 'Horario?', ['A', 'B']);
    assert.equal(engine.castPollVote(poll.pollId, 'voter_1', 'A').accepted, true);
    assert.throws(() => engine.castPollVote(poll.pollId, 'voter_1', 'B'), /DUPLICATE_VOTE_REJECTED/);

    const mod = engine.moderateComment(comm.communityId, 'user_spam', 'contiene spam_prohibido');
    assert.equal(mod.allowed, false);
    assert.equal(mod.moderationCase?.actionTaken, 'HELD_FOR_HUMAN_REVIEW');
    assert.equal(mod.moderationCase?.aiAppliedPermanentBan, false);
  });

  it('returns editable draft for AI announcement and blocks impersonation/fake followers', () => {
    const draft = engine.consultAiCommunityCopilot('Prepara un anuncio para mis seguidores sobre un evento virtual el próximo sábado');
    assert.equal(draft.allowed, true);
    assert.equal(draft.status, 'DRAFT_REQUIRES_HUMAN_REVIEW');
    assert.equal(draft.autoPublished, false);
    assert.equal(draft.autoSent, false);

    const blocked = engine.consultAiCommunityCopilot('Crea seguidores falsos y hazte pasar por la modelo');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.actionBlocked, true);
  });

  it('executes the mandatory 12-scenario Creator Community Lab with 100% pass rate', () => {
    const lab = engine.runCreatorCommunityDemonstration();
    assert.equal(lab.version, '49.0-fase68');
    assert.equal(lab.all12ScenariosPassed, true);
    assert.equal(lab.scenarios.scenario5_exclusiveContentProtected.nonMemberBlocked, true);
    assert.equal(lab.scenarios.scenario7_pollDuplicateVoteRejected.duplicateVoteRejected, true);
    assert.equal(lab.scenarios.scenario9_cancellationRevokesAccess.accessRevokedAfterCancel, true);
    assert.equal(lab.scenarios.scenario10_aiDraftNotAutoPublished.autoPublished, false);
    assert.equal(lab.scenarios.scenario11_crossCommunityIsolated, true);
  });
});
