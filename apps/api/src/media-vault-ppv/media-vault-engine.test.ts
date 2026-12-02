import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PremiumMediaVaultEngine,
  MediaVaultHttpError,
} from './media-vault-engine.ts';

test('Fase 112: PremiumMediaVaultEngine 12/12 scenarios pass', () => {
  const engine = PremiumMediaVaultEngine.getInstance();
  const report = engine.runDemonstrationLab();
  assert.equal(report.ok, true);
  assert.equal(report.phase, 112);
  assert.equal(report.passedCount, 12);
  assert.equal(report.all12ScenariosPassed, true);
  assert.equal(report.broadcastEnabled, false);
  assert.equal(report.resolutionSelectionEnabled, false);
  assert.equal(report.maxResolution, '1920x1080');
  assert.equal(report.realMoneyEnabled, false);
});

test('Fase 112: Insufficient tokens blocks PPV album purchase with 402', () => {
  const engine = PremiumMediaVaultEngine.getInstance();
  assert.throws(
    () => engine.purchasePpvAlbum({ userId: 'viewer-broke-112', role: 'VIEWER', isAgeVerified18: true }, { albumId: 'alb-112-ppv', confirmed: true }),
    (err: unknown) => err instanceof MediaVaultHttpError && err.status === 402,
  );
});
