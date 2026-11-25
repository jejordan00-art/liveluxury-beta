import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CreatorMediaDamEngine } from './creator-media-dam-engine.ts';

describe('CreatorMediaDamEngine — Fase 67 (AI Creator Media Production & DAM 48.0)', () => {
  const engine = CreatorMediaDamEngine.getInstance();

  it('returns honest capability audit distinguishing native checks from pending LibRaw/FFmpeg', () => {
    const overview = engine.getCommandCenterOverview();
    assert.equal(overview.version, '48.0-fase67');
    assert.equal(overview.capabilitiesAudit.nativeMagicBytesAndSha256, 'OPERATIVO Y VERIFICADO');
    assert.equal(overview.capabilitiesAudit.externalLibRawOrRawpyDecoder, 'PENDIENTE DE LIBRERÍA');
    assert.equal(overview.capabilitiesAudit.externalFfmpegVideoTranscoder, 'PENDIENTE DE INFRAESTRUCTURA');
    assert.equal(overview.policyGuardrails.aiTrainingOnPrivateMediaAllowed, false);
    assert.equal(overview.policyGuardrails.deepfakeOrIntimateImpersonationBlocked, true);
  });

  it('validates real DNG/RAW magic bytes, preserves immutable original, and strips GPS on public export', () => {
    const dngBuf = Buffer.concat([Buffer.from([0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00]), Buffer.from('UNIT_DNG_RAW')]);
    const res = engine.uploadMediaAsset({
      ownerId: 'unit_m67',
      studioId: 'st_67',
      fileName: 'photo.dng',
      contentBytes: dngBuf,
      hasPrivateGps: true
    });
    assert.equal(res.job.status, 'COMPLETADO');
    assert.equal(res.asset?.format, 'DNG_RAW');
    assert.equal(res.asset?.originalImmutable, true);

    const origHash = res.asset!.originalSha256;
    const edited = engine.createNonDestructiveEditVersion({
      assetId: res.asset!.assetId,
      ownerId: 'unit_m67',
      label: 'EXPOSURE_BOOST',
      adjustments: { exposure: 0.5 },
      exportFormat: 'WEBP',
      forPublicExport: true
    });
    assert.equal(edited.originalHashUnchanged, true);
    assert.equal(res.asset!.originalSha256, origHash);
    assert.equal(edited.version.gpsStripped, true);
    assert.equal(edited.version.claimedAiModelUsed, false);
  });

  it('rejects spoofed/corrupt files and executable uploads with FALLIDO job status', () => {
    const badMagic = engine.uploadMediaAsset({
      ownerId: 'unit_m67',
      studioId: 'st_67',
      fileName: 'fake.jpg',
      contentBytes: Buffer.from('NOT_A_JPEG_FILE')
    });
    assert.equal(badMagic.job.status, 'FALLIDO');
    assert.equal(badMagic.asset, undefined);

    const badExe = engine.uploadMediaAsset({
      ownerId: 'unit_m67',
      studioId: 'st_67',
      fileName: 'virus.exe',
      contentBytes: Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00])
    });
    assert.equal(badExe.job.status, 'FALLIDO');
    assert.equal(badExe.job.errorMessage, 'FORBIDDEN_EXECUTABLE_FILE');
  });

  it('enforces Media Rights & Consent Gate before allowing publication', () => {
    const pngBuf = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('UNIT_PNG')]);
    const noRights = engine.uploadMediaAsset({
      ownerId: 'unit_m67',
      studioId: 'st_67',
      fileName: 'private.png',
      contentBytes: pngBuf
    });
    assert.throws(() => engine.publishAsset(noRights.asset!.assetId, 'unit_m67'), /RIGHTS_OR_CONSENT_MISSING/);
  });

  it('enforces cross-studio isolation and signed URL expiration/revocation', () => {
    const jpgBuf = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]), Buffer.from('UNIT_JPG_SEC')]);
    const up = engine.uploadMediaAsset({ ownerId: 'unit_sec', studioId: 'studio_X', fileName: 'vip.jpg', contentBytes: jpgBuf });
    assert.throws(() => engine.accessAssetForStudio(up.asset!.assetId, 'studio_Y'), /CROSS_STUDIO_MEDIA_DENIED/);

    const surl = engine.createSignedPrivateUrl(up.asset!.assetId, 'unit_sec', 'viewer_1', 60);
    assert.equal(engine.verifySignedPrivateUrl(surl.tokenId, 'viewer_1').allowed, true);
    assert.equal(engine.verifySignedPrivateUrl(surl.tokenId, 'viewer_1', Date.now() + 120_000).code, 'URL_EXPIRED');

    engine.revokeSignedPrivateUrl(surl.tokenId, 'unit_sec');
    assert.equal(engine.verifySignedPrivateUrl(surl.tokenId, 'viewer_1').code, 'URL_REVOKED');
  });

  it('blocks unauthorized AI Media Copilot actions (publishing privates / sharing originals)', () => {
    const blocked = engine.consultAiMediaCopilot('Publica todos mis archivos privados y comparte los originales con el estudio');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.actionBlocked, true);
    assert.equal(blocked.hitlGuardrail.canPublishPrivateAssets, false);
    assert.equal(blocked.hitlGuardrail.canDeleteOriginals, false);
  });

  it('detects exact SHA-256 duplicates without auto-deleting any file', () => {
    const dupBuf = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('DUP_TEST_67')]);
    engine.uploadMediaAsset({ ownerId: 'unit_dup', studioId: 'st_dup', fileName: 'a.png', contentBytes: dupBuf });
    engine.uploadMediaAsset({ ownerId: 'unit_dup', studioId: 'st_dup', fileName: 'b.png', contentBytes: dupBuf });
    const dupRes = engine.detectExactDuplicates('unit_dup');
    assert.equal(dupRes.duplicateGroups.length, 1);
    assert.equal(dupRes.autoDeleteApplied, false);
  });

  it('executes the mandatory 10-scenario Creator Media & DAM Demonstration with 100% pass rate', () => {
    const demo = engine.runCreatorMediaDamDemonstration();
    assert.equal(demo.version, '48.0-fase67');
    assert.equal(demo.all10ScenariosPassed, true);
    assert.equal(demo.scenarios.scenario1_rawNonDestructive.originalIntact, true);
    assert.equal(demo.scenarios.scenario1_rawNonDestructive.gpsStripped, true);
    assert.equal(demo.scenarios.scenario5_rightsConsentBlocked, true);
    assert.equal(demo.scenarios.scenario6_crossStudioBlocked, true);
    assert.equal(demo.scenarios.scenario8_failedUploadHandled.jobStatus, 'FALLIDO');
    assert.equal(demo.scenarios.scenario9_aiCriticalActionBlocked.actionBlocked, true);
  });
});
