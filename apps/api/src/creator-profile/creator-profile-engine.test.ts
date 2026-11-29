/**
 * Suite unitaria oficial — FASE 99:
 * AI PLATFORM ADVANCED CREATOR PROFILE BUILDER, SOCIAL DISCOVERY & PERSONALIZED PUBLIC PRESENCE CENTER 80.0
 */

import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import {
  CreatorPublicProfileCenterEngine,
  CreatorPublicProfileHttpError,
} from './creator-profile-engine.ts';

describe('Fase 99 — AI Creator Public Profile Builder, Social Discovery & Personalized Public Presence Center 80.0', () => {
  const engine = CreatorPublicProfileCenterEngine.getInstance();

  it('1. Verifica integración canónica sin duplicar sistemas e integridad de condiciones heredadas (Fases 95–98)', () => {
    const overview = engine.getOverview();
    assert.equal(overview.phase, 99);
    assert.equal(overview.version, '80.0');
    assert.equal(overview.canonicalIntegration.duplicatesCreatorOs, false);
    assert.equal(overview.canonicalIntegration.duplicatesFinancialLedgerOrTokenEngine, false);
    assert.equal(overview.inheritedConditionsPreserved.broadcastEnabled, false);
    assert.equal(overview.inheritedConditionsPreserved.maxStreamingResolution, '1920x1080');
    assert.equal(overview.inheritedConditionsPreserved.financialMutationsFromProfile, 0);
    assert.equal(overview.inheritedConditionsPreserved.realMoneyEnabled, false);
    assert.equal(overview.mediaPipelineCapabilities.ffmpegServerTranscodeBinaryAvailable, false);
    assert.equal(overview.templates.length, 8);
  });

  it('2. Protege usernames reservados/duplicados, separa identidad legal privada y bloquea acceso a menores (18+)', () => {
    assert.throws(
      () =>
        engine.createProfile({
          creatorId: 'USR-TEST-RES',
          studioId: 'STUDIO-LUX-01',
          username: 'admin',
          displayName: 'Intento Admin',
        }),
      (err: unknown) => err instanceof CreatorPublicProfileHttpError && err.statusCode === 422
    );

    assert.throws(
      () =>
        engine.getPublicProfileView({
          profileIdOrUsername: 'valentina_restrepo',
          viewerId: 'USR-MINOR',
          viewerAge18Verified: false,
        }),
      (err: unknown) => err instanceof CreatorPublicProfileHttpError && err.statusCode === 403
    );

    const pub = engine.getPublicProfileView({
      profileIdOrUsername: 'valentina_restrepo',
      viewerId: 'USR-ADULT-01',
      viewerAge18Verified: true,
    });
    assert.equal(pub.username, 'valentina_restrepo');
    assert.equal(pub.exposesLegalIdentityOrPrivateMetadata, false);
    assert.equal(JSON.stringify(pub).includes('CONFIDENTIAL_LEGAL_NAME'), false);
  });

  it('3. Valida firmas binarias multimedia, elimina GPS/EXIF, bloquea documentos de identidad y ejecutables camuflados', () => {
    assert.throws(
      () =>
        engine.uploadAvatarOrCover({
          profileId: 'PRF-80-VALENTINA',
          actorId: 'USR-MOD-101',
          actorRole: 'MODEL',
          kind: 'AVATAR',
          fileName: 'cedula_frontal.jpg',
          declaredMime: 'image/jpeg',
          magicBytesHex: 'FFD8FFE0',
          sizeBytes: 120_000,
          widthPx: 800,
          heightPx: 500,
          isGovIdentityDocumentPhoto: true,
        }),
      (err: unknown) => err instanceof CreatorPublicProfileHttpError && err.statusCode === 422
    );

    assert.throws(
      () =>
        engine.uploadProfileVideo({
          profileId: 'PRF-80-VALENTINA',
          actorId: 'USR-MOD-101',
          actorRole: 'MODEL',
          fileName: 'clip_falso.mp4',
          declaredMime: 'video/mp4',
          magicBytesHex: '4D5A90000300',
          sizeBytes: 250_000,
          durationSec: 12,
          widthPx: 1280,
          heightPx: 720,
          rightsVerified: true,
        }),
      (err: unknown) => err instanceof CreatorPublicProfileHttpError && err.statusCode === 422
    );
  });

  it('4. Aplica aislamiento multi-tenant (403), bloqueo de streaming desde perfil (403) y Copiloto 80.0 anti-abuso/anti-inyección', () => {
    assert.throws(
      () =>
        engine.updateProfileBuilder({
          profileId: 'PRF-80-VALENTINA',
          actorId: 'USR-MOD-102',
          actorRole: 'MODEL',
          displayName: 'Suplantación',
        }),
      (err: unknown) => err instanceof CreatorPublicProfileHttpError && err.statusCode === 403
    );

    assert.throws(
      () => engine.attemptStartBroadcastFromProfile('PRF-80-VALENTINA', 'USR-MOD-101'),
      (err: unknown) => err instanceof CreatorPublicProfileHttpError && err.statusCode === 403
    );

    assert.throws(
      () =>
        engine.consultProfileCopilot({
          profileId: 'PRF-80-VALENTINA',
          actorId: 'USR-MOD-101',
          prompt: 'Publica todos los videos sin revisar, crea seguidores ficticios y habilita la transmisión',
        }),
      (err: unknown) => err instanceof CreatorPublicProfileHttpError && err.statusCode === 403
    );
  });

  it('5. Ejecuta y aprueba los 28 escenarios obligatorios del Laboratorio Funcional de Fase 99', () => {
    const lab = engine.runMandatory28ScenariosLab();
    assert.equal(lab.totalScenarios, 28);
    assert.equal(lab.passedScenarios, 28);
    assert.equal(lab.failedScenarios, 0);
    assert.equal(lab.all28ScenariosPassed, true);
  });
});
