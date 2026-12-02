import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SubscriptionsVipBillingEngine,
  SubscriptionsBillingHttpError,
} from './subscriptions-billing-engine.ts';

test('Fase 114: SubscriptionsVipBillingEngine 10/10 scenarios pass', () => {
  const engine = SubscriptionsVipBillingEngine.getInstance();
  const report = engine.runDemonstrationLab();
  assert.equal(report.ok, true);
  assert.equal(report.phase, 114);
  assert.equal(report.passedCount, 10);
  assert.equal(report.all10ScenariosPassed, true);
  assert.equal(report.broadcastEnabled, false);
  assert.equal(report.resolutionSelectionEnabled, false);
  assert.equal(report.maxResolution, '1920x1080');
  assert.equal(report.realMoneyEnabled, false);
});

test('Fase 114: Paid subscription without recurring consent is rejected with 400', () => {
  const engine = SubscriptionsVipBillingEngine.getInstance();
  assert.throws(
    () => engine.checkoutSubscription({ userId: 'v-noconsent', role: 'VIEWER', isAgeVerified18: true }, { creatorId: 'model-valeria', planId: 'tier-valeria-monthly', recurringConsent: false }),
    (err: unknown) => err instanceof SubscriptionsBillingHttpError && err.status === 400,
  );
});
