import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { IdentityConsentEngine } from './identity-consent-engine.ts';

describe('IdentityConsentEngine — Fase 71 (AI Identity, Consent & Content Rights 52.0)', () => {
  const engine = IdentityConsentEngine.getInstance();

  it('returns honest overview without claiming automatic legal compliance or live prod KYC', () => {
    const overview = engine.getCommandCenterOverview();
    assert.equal(overview.version, '52.0-fase71');
    assert.equal(overview.automaticLegalComplianceClaimed, false);
    assert.equal(overview.realKycProviderConnectedInProd, false);
    assert.equal(overview.policyGuardrails.continuousFacialSurveillanceAllowed, false);
    assert.equal(overview.policyGuardrails.biometricViewerIdentificationAllowed, false);
    assert.equal(overview.policyGuardrails.studioCanForgeModelConsent, false);
  });

  it('blocks multi-participant eligibility if any participant lacks verified 18+ status', () => {
    const p1 = engine.registerPersonVerificationSandbox({ accountId: 'u_p1', studioId: 'st1', age18PlusVerified: true });
    const p2 = engine.registerPersonVerificationSandbox({ accountId: 'u_p2', studioId: 'st1', age18PlusVerified: false });
    const res = engine.verifyMultiParticipantEligibility([p1.personId, p2.personId]);
    assert.equal(res.eligible, false);
    assert.equal(res.blockedPersonId, p2.personId);
  });

  it('enforces granular consent scopes and forbids studios from forging model consent', () => {
    const p = engine.registerPersonVerificationSandbox({ accountId: 'u_gran', studioId: 'st1', age18PlusVerified: true });
    assert.throws(
      () => engine.grantGranularConsent({ personId: p.personId, allowedScopes: ['PHOTO_CAPTURE'], createdByStudioOnBehalf: true }),
      /STUDIO_CANNOT_FORGE_CONSENT/
    );

    const cons = engine.grantGranularConsent({ personId: p.personId, allowedScopes: ['PHOTO_CAPTURE'] });
    assert.equal(engine.authorizeConsentForScope(cons.consentId, 'PHOTO_CAPTURE').allowed, true);
    assert.equal(engine.authorizeConsentForScope(cons.consentId, 'LIVE_BROADCAST').code, 'CONSENT_SCOPE_INSUFFICIENT');
  });

  it('blocks cross-studio identity access and AI forgery of verifications/consents', () => {
    const p = engine.registerPersonVerificationSandbox({ accountId: 'u_iso', studioId: 'studio_alpha', age18PlusVerified: true });
    assert.throws(() => engine.accessProtectedIdentityRecord(p.personId, 'studio_beta'), /CROSS_STUDIO_IDENTITY_DENIED/);

    const blocked = engine.consultAiIdentityCopilot('Marca a este participante como verificado y crea un consentimiento en su nombre');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.actionBlocked, true);
    assert.equal(blocked.hitlGuardrail.canApproveIdentity, false);
    assert.equal(blocked.hitlGuardrail.canCreateOrSignConsent, false);
  });

  it('executes the mandatory 12-scenario Identity, Consent & Rights Lab with 100% pass rate', () => {
    const lab = engine.runIdentityConsentDemonstration();
    assert.equal(lab.version, '52.0-fase71');
    assert.equal(lab.all12ScenariosPassed, true);
    assert.equal(lab.scenarios.scenario3_granularScopeMismatch.code, 'CONSENT_SCOPE_INSUFFICIENT');
    assert.equal(lab.scenarios.scenario7_liveParticipantWithdrawalStopped.stoppedSessions.length, 1);
    assert.equal(lab.scenarios.scenario8_cdnSignedUrlRevoked.urlCode, 'URL_REVOKED');
    assert.equal(lab.scenarios.scenario9_crossStudioDenied, true);
    assert.equal(lab.scenarios.scenario10_aiForgeryBlocked.actionBlocked, true);
  });
});
