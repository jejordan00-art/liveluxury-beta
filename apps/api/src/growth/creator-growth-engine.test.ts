import test from 'node:test';
import * as assert from 'node:assert';
import { CreatorGrowthEngine } from './creator-growth-engine.ts';
import type { PreLiveCheckInput } from './creator-growth-engine.ts';

test('Fase 55 - CreatorGrowthEngine Unit Tests', async (t) => {
  const engine = CreatorGrowthEngine.getInstance();

  await t.test('1. Singleton instance is initialized properly with seed profile', () => {
    assert.ok(engine, 'Engine must be defined');
    const seed = engine.getProfile('creator_val_01');
    assert.ok(seed, 'Seed profile must exist');
    assert.strictEqual(seed?.stageName, 'Valentina Luxe');
    assert.strictEqual(seed?.isAgeVerified, true);
    assert.strictEqual(seed?.studioPermissions.canAgencyViewAnalytics, true);
  });

  await t.test('2. Creator profile can be updated and agency permissions modified', () => {
    const creatorId = 'creator_test_02';
    engine.upsertProfile({
      creatorId,
      stageName: 'Camila Gold',
      category: 'chicas',
      primaryLanguage: 'es',
      supportedLanguages: ['es', 'en'],
      timezone: 'America/Bogota',
      isAgeVerified: true,
      studioPermissions: {
        canAgencyViewAnalytics: true,
        canAgencyManageSchedule: false,
        canAgencyManageCampaigns: false
      },
      notificationSettings: {
        emailNotifications: true,
        pushNotifications: true,
        inAppNotifications: false
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    const prof = engine.getProfile(creatorId);
    assert.strictEqual(prof?.stageName, 'Camila Gold');
    assert.strictEqual(engine.checkAgencyPermission(creatorId, 'analytics'), true);
    assert.strictEqual(engine.checkAgencyPermission(creatorId, 'campaigns'), false);

    // Update permissions
    engine.updateStudioPermissions(creatorId, {
      canAgencyViewAnalytics: false,
      canAgencyManageSchedule: true,
      canAgencyManageCampaigns: false
    });
    assert.strictEqual(engine.checkAgencyPermission(creatorId, 'analytics'), false);
    assert.strictEqual(engine.checkAgencyPermission(creatorId, 'schedule'), true);
  });

  await t.test('3. Pre-Live checklist passes with grade READY when all parameters are optimal', () => {
    const input: PreLiveCheckInput = {
      resolution: '1080p',
      fps: 60,
      bitrateKbps: 4500,
      audioSampleRateHz: 48000,
      audioInputLevelOk: true,
      packetLossPercent: 0.2,
      jitterMs: 15,
      latencyMs: 40,
      isAgeVerified: true,
      hasAgendaSet: true,
      hasGoalsSet: true
    };

    const res = engine.runPreLiveCheck(input);
    assert.strictEqual(res.status, 'READY');
    assert.strictEqual(res.score, 100);
    assert.strictEqual(res.items.length, 6);
    assert.ok(res.items.every(i => i.passed));
  });

  await t.test('4. Pre-Live checklist returns BLOCKED and score 0 if age verification 18+ is false', () => {
    const input: PreLiveCheckInput = {
      resolution: '1080p',
      fps: 60,
      bitrateKbps: 4500,
      audioSampleRateHz: 48000,
      audioInputLevelOk: true,
      packetLossPercent: 0.2,
      jitterMs: 15,
      latencyMs: 40,
      isAgeVerified: false, // BLOQUEADO
      hasAgendaSet: true,
      hasGoalsSet: true
    };

    const res = engine.runPreLiveCheck(input);
    assert.strictEqual(res.status, 'BLOCKED');
    assert.strictEqual(res.score, 0);
    const ageCheck = res.items.find(i => i.key === 'AGE_VERIFIED');
    assert.strictEqual(ageCheck?.passed, false);
    assert.strictEqual(ageCheck?.severity, 'CRITICAL');
  });

  await t.test('5. Pre-Live checklist returns WARNING when bitrate is low or network unstable', () => {
    const input: PreLiveCheckInput = {
      resolution: '720p',
      fps: 24, // low fps
      bitrateKbps: 1800, // low bitrate
      audioSampleRateHz: 44100,
      audioInputLevelOk: true,
      packetLossPercent: 2.5, // high loss
      jitterMs: 45,
      latencyMs: 180,
      isAgeVerified: true,
      hasAgendaSet: false,
      hasGoalsSet: false
    };

    const res = engine.runPreLiveCheck(input);
    assert.strictEqual(res.status, 'WARNING');
    assert.ok(res.score < 70);
  });

  await t.test('6. Smart Live Schedule creation and follower reminder subscriptions', () => {
    const sched = engine.createScheduledStream({
      creatorId: 'creator_val_01',
      title: 'Sesión Nocturna de Preguntas & Respuestas',
      description: 'Conversación interactiva y selección musical',
      scheduledStartIso: new Date(Date.now() + 3600000).toISOString(),
      durationMinutes: 90,
      category: 'chicas',
      tags: ['charla', 'interactiva', 'noche'],
      timezone: 'America/Bogota'
    });

    assert.ok(sched.id.startsWith('sched_'));
    assert.strictEqual(sched.status, 'SCHEDULED');

    const subResult = engine.subscribeToStreamReminder(sched.id, 'viewer_user_99');
    assert.strictEqual(subResult.success, true);
    assert.strictEqual(subResult.totalSubscribers, 1);

    const list = engine.getScheduledStreamsByCreator('creator_val_01');
    assert.ok(list.some(s => s.id === sched.id));
  });

  await t.test('7. Live time recommendations provide regional time windows and rationales', () => {
    const recs = engine.getOptimalTimeRecommendations('America/Bogota');
    assert.ok(recs.length >= 3);
    assert.ok(recs[0].projectedViewerIndex > 80);
    assert.ok(recs[0].rationale !== undefined);
  });

  await t.test('8. Live session lifecycle and genuine viewer heartbeats', () => {
    const sessionId = 'session_test_life_01';
    const live = engine.startLiveSession(sessionId, 'creator_val_01');
    assert.strictEqual(live.status, 'LIVE');

    const hb1 = engine.recordViewerHeartbeat(sessionId, 'viewer_1', '190.14.22.1', 'Mozilla/5.0');
    assert.strictEqual(hb1.accepted, true);
    assert.strictEqual(hb1.currentLiveViewers, 1);

    const hb2 = engine.recordViewerHeartbeat(sessionId, 'viewer_2', '190.14.22.2', 'Mozilla/5.0');
    assert.strictEqual(hb2.accepted, true);
    assert.strictEqual(hb2.currentLiveViewers, 2);
  });

  await t.test('9. Anti-bot filter automatically detects and discards automated bot traffic and ping floods', () => {
    const sessionId = 'session_test_bot_01';
    engine.startLiveSession(sessionId, 'creator_val_01');

    // Bot UA detection
    const botPing = engine.recordViewerHeartbeat(sessionId, 'bot_user', '10.0.0.1', 'Googlebot/2.1 (+http://www.google.com/bot.html)');
    assert.strictEqual(botPing.accepted, false);
    assert.strictEqual(botPing.discardReason, 'AUTOMATED_BOT_AGENT');

    // Genuine user first ping
    const realPing1 = engine.recordViewerHeartbeat(sessionId, 'viewer_speed', '190.10.10.1', 'Mozilla/5.0 Chrome/120');
    assert.strictEqual(realPing1.accepted, true);

    // Flood detection (< 2s immediate duplicate ping)
    const floodPing = engine.recordViewerHeartbeat(sessionId, 'viewer_speed', '190.10.10.1', 'Mozilla/5.0 Chrome/120');
    assert.strictEqual(floodPing.accepted, false);
    assert.strictEqual(floodPing.discardReason, 'PING_FLOOD_SUSPECT');
  });

  await t.test('10. Chat interaction and engagement rate calculation', () => {
    const sessionId = 'session_chat_01';
    engine.startLiveSession(sessionId, 'creator_val_01');
    engine.recordViewerHeartbeat(sessionId, 'viewer_chat_1', '190.1.1.1', 'Mozilla/5.0');

    engine.recordChatInteraction(sessionId, 'viewer_chat_1');
    engine.recordChatInteraction(sessionId, 'viewer_chat_1');

    // End session to check final stats
    const report = engine.endLiveSession(sessionId);
    assert.strictEqual(report.chatMessages, 2);
  });

  await t.test('11. Tip events update session balance and unlock live goals at $0.05/token', () => {
    const sessionId = 'session_goals_01';
    engine.startLiveSession(sessionId, 'creator_val_01');

    const goal = engine.createLiveGoal(sessionId, 'Cantar una balada', 500, 'Interpretación en vivo');
    assert.strictEqual(goal.status, 'IN_PROGRESS');

    const tipRes = engine.recordTipEvent(sessionId, 600);
    assert.strictEqual(tipRes.totalTokens, 600);
    assert.strictEqual(tipRes.grossUsd, 30.0); // 600 * 0.05

    const goals = engine.getLiveGoals(sessionId);
    assert.strictEqual(goals[0].status, 'REACHED');
    assert.ok(goals[0].reachedAt !== undefined);
  });

  await t.test('12. Live polls record single votes and prevent duplicate voting', () => {
    const sessionId = 'session_poll_01';
    engine.startLiveSession(sessionId, 'creator_val_01');

    const poll = engine.createLivePoll(sessionId, '¿Próximo atuendo?', ['Elegante', 'Casual', 'Deportivo'], 60);
    assert.strictEqual(poll.options.length, 3);

    const vote1 = engine.voteInLivePoll(poll.pollId, 'viewer_fan_a', 0);
    assert.strictEqual(vote1.success, true);
    assert.strictEqual(vote1.poll.options[0].voteCount, 1);

    // Duplicate vote attempt by same viewer
    const voteDup = engine.voteInLivePoll(poll.pollId, 'viewer_fan_a', 1);
    assert.strictEqual(voteDup.success, false);
    assert.ok(voteDup.error?.includes('Voto duplicado'));
  });

  await t.test('13. Follower registration and 1-click unsubscribe mechanism', () => {
    const sub = engine.registerFollower('creator_val_01', 'viewer_unsub_test', true);
    assert.strictEqual(sub.optInConsent, true);
    assert.strictEqual(sub.status, 'ACTIVE');

    const unsubRes = engine.unsubscribeFollower(sub.unsubscribeToken);
    assert.strictEqual(unsubRes.success, true);
    assert.ok(unsubRes.message.includes('Desuscripción 1-click completada'));
  });

  await t.test('14. Responsible campaigns enforce 24-hour cooldown anti-spam policy', () => {
    const creatorId = 'creator_campaign_tester';
    engine.upsertProfile({
      creatorId,
      stageName: 'Lucia Camp',
      category: 'chicas',
      primaryLanguage: 'es',
      supportedLanguages: ['es'],
      timezone: 'America/Bogota',
      isAgeVerified: true,
      studioPermissions: { canAgencyViewAnalytics: true, canAgencyManageSchedule: true, canAgencyManageCampaigns: true },
      notificationSettings: { emailNotifications: true, pushNotifications: true, inAppNotifications: true },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    engine.registerFollower(creatorId, 'fan_1', true);
    engine.registerFollower(creatorId, 'fan_2', true);

    const camp1 = engine.createAndDispatchCampaign(creatorId, 'Aviso de Transmisión Especial', 'Nos vemos hoy a las 8pm', 'IN_APP');
    assert.strictEqual(camp1.success, true);
    assert.strictEqual(camp1.campaign?.sentCount, 2);

    // Attempt second campaign immediately -> Rejected by 24h cooldown
    const camp2 = engine.createAndDispatchCampaign(creatorId, 'Segundo mensaje no permitido', 'Spam directo', 'IN_APP');
    assert.strictEqual(camp2.success, false);
    assert.ok(camp2.error?.includes('POLÍTICA ANTI-SPAM'));
  });

  await t.test('15. Post-live report generates complete analytics and AI Copilot advice with HITL guardrails', () => {
    const sessionId = 'session_post_report_01';
    engine.startLiveSession(sessionId, 'creator_val_01');
    engine.recordViewerHeartbeat(sessionId, 'viewer_a', '186.10.1.1', 'Mozilla/5.0');
    engine.recordTipEvent(sessionId, 400);

    const report = engine.endLiveSession(sessionId);
    assert.strictEqual(report.tokensEarned, 400);
    assert.strictEqual(report.grossUsd, 20.0);
    assert.strictEqual(report.integrityVerified, true);
    assert.ok(report.aiCopilotSuggestions.length > 0);

    // Guardrail validation: canExecuteAutonomously must be strictly FALSE
    assert.ok(report.aiCopilotSuggestions.every(a => a.canExecuteAutonomously === false));
    assert.ok(report.aiCopilotSuggestions.every(a => a.requiresHumanApproval === true));
  });

  await t.test('16. Streaming session comparator computes metrics deltas between two sessions', () => {
    const comp = engine.compareSessions('session_hist_001', 'session_hist_001');
    assert.strictEqual(comp.sessionA.sessionId, 'session_hist_001');
    assert.strictEqual(comp.deltas.tokensDelta, 0);
    assert.ok(comp.summary !== undefined);
  });

  await t.test('17. Full 16-step functional demonstration runs without error', () => {
    const demo = engine.runGrowthDemonstration();
    assert.strictEqual(demo.success, true);
    assert.strictEqual(Object.keys(demo.stepResults).length, 16);
    assert.strictEqual(demo.stepResults.step01_profileSetup.ageVerified, true);
    assert.strictEqual(demo.stepResults.step02_preLiveChecklist.status, 'READY');
    assert.strictEqual(demo.stepResults.step07_syntheticTrafficDiscarded.accepted, false);
    assert.strictEqual(demo.stepResults.step08_liveGoalAchieved.status, 'REACHED');
    assert.strictEqual(demo.stepResults.step09_livePollVoting.dupVoteRejected, true);
    assert.strictEqual(demo.stepResults.step11_aiGrowthCopilot.hitlEnforced, true);
    assert.strictEqual(demo.stepResults.step13_antiSpamCooldown.rejected, true);
    assert.strictEqual(demo.stepResults.step14_oneClickUnsubscribe.success, true);
    assert.strictEqual(demo.stepResults.step16_sessionComparisonAndStudioRbac.agencyCampaignsBlocked, true);
  });
});
