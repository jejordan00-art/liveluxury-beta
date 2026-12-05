import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FanEngagementMonetization127Engine,
  FanEngagement127Error,
} from './fan-engagement-127-engine.ts';
import type { BroadcastActor125 } from '../creator-broadcast-125/creator-broadcast-125-engine.ts';

const MODEL_ID = 'model-camila-125';
const modelActor: BroadcastActor125 = { userId: MODEL_ID, role: 'MODEL', modelId: MODEL_ID };
const studioActor: BroadcastActor125 = { userId: 'studio-1', role: 'STUDIO', assignedModelIds: [MODEL_ID] };
const studioOtherActor: BroadcastActor125 = { userId: 'studio-2', role: 'STUDIO', assignedModelIds: ['other-model'] };
const viewerActor: BroadcastActor125 = { userId: 'viewer-127', role: 'VIEWER' };
const modActor: BroadcastActor125 = { userId: 'mod-127', role: 'MODERATOR' };
const adminActor: BroadcastActor125 = { userId: 'admin-127', role: 'ADMIN', explicitPermissions: ['broadcast.manage_global'] };

test('Fase 127: Token goals, confirmed sandbox tips, duplicate/fake anti-fraud (409/422) & benefits', () => {
  const engine = FanEngagementMonetization127Engine.getInstance();

  const goal = engine.createTokenGoal(modelActor, MODEL_ID, {
    title: 'Meta Acústica 108.0',
    targetTokens: 200,
    description: 'Meta sandbox verificada',
  });
  assert.equal(goal.status, 'ACTIVE');
  assert.equal(goal.source, 'BACKEND_CONFIRMED_LEDGER_ONLY');

  // Unconfirmed tip rejected (422)
  assert.throws(
    () => engine.recordConfirmedSandboxTip(viewerActor, MODEL_ID, { txId: 'tx-fake', confirmed: false, amountTokens: 50 }),
    (err: unknown) => err instanceof FanEngagement127Error && err.statusCode === 422,
  );

  // Confirmed tip updates goal progress
  const tip = engine.recordConfirmedSandboxTip(viewerActor, MODEL_ID, {
    txId: 'tx-127-confirmed-1',
    confirmed: true,
    amountTokens: 100,
    goalId: goal.goalId,
  });
  assert.equal(tip.goal?.currentTokens, 100);

  // Duplicate txId blocked (409)
  assert.throws(
    () => engine.recordConfirmedSandboxTip(viewerActor, MODEL_ID, { txId: 'tx-127-confirmed-1', confirmed: true, amountTokens: 100 }),
    (err: unknown) => err instanceof FanEngagement127Error && err.statusCode === 409,
  );

  const benefit = engine.configureBenefit(modelActor, MODEL_ID, {
    title: 'Insignia VIP Club',
    kind: 'BADGE',
    requiredTier: 'SUBSCRIBER',
  });
  assert.equal(benefit.active, true);
});

test('Fase 127: Viewer activity, PPV authorization, 6-role RBAC, campaigns, moderation & feature flags', () => {
  const engine = FanEngagementMonetization127Engine.getInstance();

  const ff = engine.viewerToggleFollowFavorite(viewerActor, MODEL_ID, { follow: true, favorite: true });
  assert.ok(ff.follows.includes(MODEL_ID));
  assert.ok(ff.favorites.includes(MODEL_ID));

  // Unpurchased PPV blocked (403)
  assert.throws(
    () => engine.accessPpvItem(viewerActor, 'ppv-127-pack'),
    (err: unknown) => err instanceof FanEngagement127Error && err.statusCode === 403,
  );
  const ppvOk = engine.accessPpvItem(viewerActor, 'ppv-127-pack', true);
  assert.equal(ppvOk.unlocked, true);

  // Studio multi-tenant isolation
  const analytics = engine.getCreatorAnalytics(studioActor, MODEL_ID);
  assert.equal(analytics.inventedStats, false);
  assert.throws(
    () => engine.getCreatorAnalytics(studioOtherActor, MODEL_ID),
    (err: unknown) => err instanceof FanEngagement127Error && err.statusCode === 403,
  );

  // Campaign creation & Admin supervision
  assert.throws(
    () => engine.createCampaign(modelActor, MODEL_ID, { title: 'Oferta', kind: 'AUTHORIZED_PROMO', description: 'Desc', falseUrgency: true }),
    (err: unknown) => err instanceof FanEngagement127Error && err.statusCode === 422,
  );
  const camp = engine.createCampaign(modelActor, MODEL_ID, {
    title: 'Noche Acústica',
    kind: 'SCHEDULED_EVENT',
    description: 'Evento programado sin urgencia falsa',
  });
  const paused = engine.adminManageCampaign(adminActor, camp.campaignId, { status: 'PAUSED' });
  assert.equal(paused.status, 'PAUSED');

  // Moderation & negative check
  const rep = engine.reportAndModerate(viewerActor, { mode: 'REPORT', targetId: camp.campaignId, reason: 'Revisión de rutina' });
  assert.throws(
    () => engine.reportAndModerate(viewerActor, { mode: 'MODERATE', caseId: rep.caseId, action: 'RESTRICT' }),
    (err: unknown) => err instanceof FanEngagement127Error && err.statusCode === 403,
  );
  const modRes = engine.reportAndModerate(modActor, { mode: 'MODERATE', caseId: rep.caseId, action: 'DISMISS', note: 'Sin infracción' });
  assert.equal(modRes.status, 'DISMISSED');

  // Feature flags restricted to Admin/SuperAdmin
  assert.throws(
    () => engine.setFeatureFlags(modelActor, { campaignsEnabled: false }),
    (err: unknown) => err instanceof FanEngagement127Error && err.statusCode === 403,
  );
  const flags = engine.setFeatureFlags(adminActor, { campaignsEnabled: true });
  assert.equal(flags.campaignsEnabled, true);
});
