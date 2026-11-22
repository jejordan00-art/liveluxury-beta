import test from 'node:test';
import assert from 'node:assert/strict';
import { CreatorContentProtectionEngine } from './creator-content-protection-engine.ts';

test('Fase 53: Creator Content Protection, Anti-Piracy & Digital Rights Shield 34.0', async (t) => {
  const engine = new CreatorContentProtectionEngine('test-protection-secret-2026');

  await t.test('1. getProtectionOverview retorna estado del sistema y aviso de no protección absoluta', () => {
    const ov = engine.getProtectionOverview();
    assert.ok(ov.version.includes('34.0'));
    assert.ok(ov.totalAssetsProtected >= 1);
    assert.ok(ov.totalRightsRegistered >= 1);
    assert.equal(ov.antiPiracyActive, true);
    assert.equal(ov.forensicWatermarkEnabled, true);
    assert.ok(ov.noAbsoluteProtectionDisclaimer.includes('puede impedir'));
  });

  await t.test('2. registerOriginalAsset registra activo con cálculo estricto de SHA-256 y pHash', () => {
    const asset = engine.registerOriginalAsset({
      creatorId: 'creator-uuid-002',
      title: 'Sesión Privada Velvet Gold',
      type: 'PHOTO',
      rawPayload: 'binary_synthetic_data_velvet_gold_photo',
      dimensions: { width: 3840, height: 2160 }
    });

    assert.ok(asset.assetId.startsWith('asset-'));
    assert.equal(asset.creatorId, 'creator-uuid-002');
    assert.ok(asset.sha256Hash.length === 64);
    assert.ok(asset.perceptualHash.length > 0);
    assert.equal(asset.accessPolicy, 'STREAM_ONLY');
    assert.equal(asset.isEncryptedStorage, true);
  });

  await t.test('3. registerCreatorRights valida mayoría de edad 18+ y expediente USC 2257', () => {
    const rights = engine.registerCreatorRights({
      assetId: 'asset-test-rights-001',
      creatorId: 'creator-uuid-001',
      declaredOwner: 'Valentina Restrepo',
      participants: [
        {
          participantId: 'creator-uuid-001',
          stageName: 'Valentina_Luxury',
          isAge18PlusVerified: true,
          usc2257RecordId: 'USC-2257-2026-VAL-001',
          consentSignedDate: '2026-01-15T00:00:00.000Z'
        }
      ],
      licenseType: 'EXCLUSIVE_CREATOR'
    });

    assert.equal(rights.status, 'ACTIVE');
    assert.equal(rights.legalOwnerVerified, true);
    assert.ok(rights.evidenceHash.length === 64);
  });

  await t.test('4. registerCreatorRights rechaza participantes menores o sin verificación 18+', () => {
    assert.throws(() => {
      engine.registerCreatorRights({
        assetId: 'asset-invalid-001',
        creatorId: 'creator-uuid-999',
        declaredOwner: 'Unknown',
        participants: [
          {
            participantId: 'unverified-user',
            stageName: 'NoVerified',
            isAge18PlusVerified: false,
            usc2257RecordId: 'PENDING',
            consentSignedDate: '2026-01-01'
          }
        ],
        licenseType: 'EXCLUSIVE_CREATOR'
      });
    }, /REJECTED_UNDERAGE_OR_UNVERIFIED_PARTICIPANT/);
  });

  await t.test('5. comparePerceptualSimilarity calcula distancia de Hamming y distingue coincidencia de infracción', () => {
    const exact = engine.comparePerceptualSimilarity('f0e1d2c3b4a59687', 'f0e1d2c3b4a59687');
    assert.equal(exact.isExactMatch, true);
    assert.equal(exact.similarityPercentage, 100);

    const croppedDerivative = engine.comparePerceptualSimilarity('f0e1d2c3b4a59687', 'f0e1d2c3b4a59680');
    assert.equal(croppedDerivative.isExactMatch, false);
    assert.ok(croppedDerivative.isSuspectedDerivative);
    assert.ok(croppedDerivative.similarityPercentage >= 80);

    const falsePositive = engine.comparePerceptualSimilarity('f0e1d2c3b4a59687', '0000000000000000');
    assert.equal(falsePositive.isFalsePositiveLikely, true);
    assert.ok(falsePositive.similarityPercentage < 60);
  });

  await t.test('6. generateSignedExpiringUrl genera enlace temporal HMAC con ID forense seudónimo', () => {
    const signed = engine.generateSignedExpiringUrl({
      assetId: 'asset-photo-001',
      viewerId: 'viewer-uuid-444',
      ttlSeconds: 300
    });

    assert.ok(signed.signedUrl.includes('exp='));
    assert.ok(signed.signedUrl.includes('sig='));
    assert.ok(signed.signedUrl.includes('vid='));
    assert.ok(!signed.signedUrl.includes('viewer-uuid-444')); // Cero PII
    assert.equal(signed.viewerPseudonymHash.length, 12);
  });

  await t.test('7. verifySignedUrl valida tokens legítimos y bloquea firmas alteradas o expiradas', () => {
    const signed = engine.generateSignedExpiringUrl({
      assetId: 'asset-photo-001',
      viewerId: 'viewer-uuid-555',
      ttlSeconds: 600
    });

    const isValid = engine.verifySignedUrl(
      'asset-photo-001',
      signed.viewerPseudonymHash,
      signed.expiresAtEpoch,
      signed.tokenSignature
    );
    assert.equal(isValid, true);

    const isExpired = engine.verifySignedUrl(
      'asset-photo-001',
      signed.viewerPseudonymHash,
      Math.floor(Date.now() / 1000) - 100, // expirado en el pasado
      signed.tokenSignature
    );
    assert.equal(isExpired, false);
  });

  await t.test('8. WatermarkConfig permite marcas dinámicas y forenses sin revelar datos íntimos', () => {
    const wm = engine.setWatermarkConfig({
      configId: 'wm-custom-001',
      creatorId: 'creator-uuid-002',
      stageName: 'Sofía_Medellin',
      watermarkText: '© Sofía_Medellin • LiveLuxury VIP',
      position: 'BOTTOM_RIGHT',
      opacity: 0.65,
      fontSizePx: 18,
      enableForensicViewerId: true,
      updatedAt: new Date().toISOString()
    });

    assert.equal(wm.creatorId, 'creator-uuid-002');
    assert.equal(wm.enableForensicViewerId, true);
  });

  await t.test('9. recordLeakIncident registra incidente con cadena de custodia inmutable', () => {
    const inc = engine.recordLeakIncident({
      creatorId: 'creator-uuid-001',
      assetId: 'asset-photo-001',
      leakSourceUrl: 'https://pirate-portal-sample.test/leak123.jpg',
      reportedBy: 'Creator_Valentina',
      riskLevel: 'CRITICAL'
    });

    assert.ok(inc.incidentId.startsWith('INC-LEAK-'));
    assert.equal(inc.riskLevel, 'CRITICAL');
    assert.equal(inc.status, 'OPEN');
    assert.ok(inc.chainOfCustodyHash.length === 64);
  });

  await t.test('10. prepareTakedownRequest redacta borrador formal DMCA 512(c) no enviado', () => {
    const takedown = engine.prepareTakedownRequest({
      incidentId: 'INC-LEAK-001',
      creatorId: 'creator-uuid-001',
      targetPlatform: 'MegaFileHost.test',
      infringingUrl: 'https://megafilehost.test/file/leak123.jpg',
      noticeType: 'DMCA_512C'
    });

    assert.ok(takedown.takedownId.startsWith('TKD-'));
    assert.equal(takedown.status, 'PREPARADO');
    assert.equal(takedown.humanReviewerApproved, false);
    assert.ok(takedown.officialNoticeDraft.includes('DEMAND'));
  });

  await t.test('11. signOffTakedown exige aprobación humana explícita (HITL - Regla 19)', () => {
    const takedown = engine.prepareTakedownRequest({
      incidentId: 'INC-LEAK-002',
      creatorId: 'creator-uuid-001',
      targetPlatform: 'TubePortal.test',
      infringingUrl: 'https://tubeportal.test/watch?v=leak456',
      noticeType: 'NON_CONSENSUAL_LEAK'
    });

    const approved = engine.signOffTakedown(takedown.takedownId, 'legal-reviewer-carlos-001');
    assert.equal(approved.humanReviewerApproved, true);
    assert.equal(approved.status, 'APROBADO');
    assert.ok(approved.submissionTimestamp);
    assert.ok(approved.responseNotes?.includes('carlos-001'));
  });

  await t.test('12. getAIContentMatchAdvice prohíbe acciones jurídicas autónomas (Regla 19)', () => {
    const adv = engine.getAIContentMatchAdvice('match-001');
    assert.equal(adv.canExecuteAutonomously, false, 'Regla 19: Cero acciones jurídicas autónomas por IA');
    assert.ok(adv.confidenceScore > 0);
    assert.ok(adv.reasoning.length > 0);
  });

  await t.test('13. runMandatoryDemonstration ejecuta los 16 pasos obligatorios de la Fase 53', () => {
    const demo = engine.runMandatoryDemonstration();
    assert.ok(demo.step1_assetRegistration.assetId);
    assert.equal(demo.step2_rightsRegistry.status, 'ACTIVE');
    assert.ok(demo.step3_fingerprintGeneration.sha256.length === 64);
    assert.ok(demo.step4_watermarkApplication.watermarkText);
    assert.equal(demo.step5_protectedAssetGenerated, true);
    assert.equal(demo.step6_accessRestricted, true);
    assert.ok(demo.step7_temporarySignedUrl.includes('sig='));
    assert.ok(demo.step8_simulatedCopyDetected.similarityPercentage > 0);
    assert.equal(demo.step9_matchVsInfringementDifferentiated, true);
    assert.ok(demo.step10_incidentCreated.incidentId);
    assert.ok(demo.step11_evidencePreserved.length === 64);
    assert.ok(demo.step12_takedownDraftPrepared.includes('DEMAND'));
    assert.equal(demo.step13_humanReviewSignOff, true);
    assert.equal(demo.step14_statusUpdated, 'APROBADO');
    assert.equal(demo.step15_auditLogged, true);
    assert.equal(demo.step16_securityTestsPassed, true);
  });
});
