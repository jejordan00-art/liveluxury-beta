/**
 * apps/api/src/growth/luxury-boost-score.test.ts
 * Pruebas integrales de GrowthEngine (cuota 25% + solo KYC verificados),
 * LuxuryScore (100 pts explicable), LiveLuxury Boost (5/15/30 min, idempotencia, expiración, cola),
 * Reglamento de transmisión y pausa inmediata ante participante no autorizado (SLA 30 min).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { GrowthEngine } from './growth-engine.ts';
import {
  LuxuryBoostAndPolicyService,
  PROHIBITED_POLICY_RULES,
} from './luxury-boost-score-service.ts';

const mkSession = (userId: string, role: string, extra?: Record<string, unknown>) => ({
  userId,
  email: `${userId}@synthetic.local`,
  role: role as any,
  isAgeVerified: true,
  kycStatus: 'APPROVED' as const,
  country: 'CO',
  issuedAt: Date.now(),
  expiresAt: Date.now() + 60_000,
  ...extra,
});

test('GrowthEngine excluye cuentas no verificadas y aplica cuota mínima del 25% para nuevos talentos', () => {
  const g = new GrowthEngine();
  const res = g.rankCreatorCatalog([
    { userId: 'u-unv', username: 'unv', displayName: 'Unverified', avatarUrl: '', thumbnailUrl: '', registeredDaysAgo: 2, isOnline: true, viewersCount: 900, followersCount: 9000, resolution: '1080p60', hasLovense: true, tags: [], city: 'CO', isKycVerified: false },
    { userId: 'v1', username: 'v1', displayName: 'Vet1', avatarUrl: '', thumbnailUrl: '', registeredDaysAgo: 200, isOnline: true, viewersCount: 500, followersCount: 5000, resolution: '1080p60', hasLovense: true, tags: [], city: 'CO', isKycVerified: true },
    { userId: 'v2', username: 'v2', displayName: 'Vet2', avatarUrl: '', thumbnailUrl: '', registeredDaysAgo: 200, isOnline: true, viewersCount: 450, followersCount: 4000, resolution: '1080p60', hasLovense: true, tags: [], city: 'CO', isKycVerified: true },
    { userId: 'v3', username: 'v3', displayName: 'Vet3', avatarUrl: '', thumbnailUrl: '', registeredDaysAgo: 200, isOnline: true, viewersCount: 400, followersCount: 3000, resolution: '1080p60', hasLovense: true, tags: [], city: 'CO', isKycVerified: true },
    { userId: 'n1', username: 'n1', displayName: 'New1', avatarUrl: '', thumbnailUrl: '', registeredDaysAgo: 5, isOnline: true, viewersCount: 20, followersCount: 100, resolution: '1080p', hasLovense: false, tags: [], city: 'CO', isKycVerified: true },
  ], { targetNewTalentRatio: 0.25 });

  assert.equal(res.rankedRooms.some((r) => r.userId === 'u-unv'), false, 'No debe incluir cuentas no verificadas');
  assert.equal(res.totalRooms, 4);
  assert.equal(res.newTalentCount, 1);
  assert.ok(res.newTalentCount / res.totalRooms >= 0.25);
});

test('LuxuryScore es explicable (100 pts), detecta manipulación y separa Boost del ranking orgánico', () => {
  const svc = new LuxuryBoostAndPolicyService();
  svc.registerOrUpdateCreator({
    creatorId: 'c1', studioId: 'st-1', stageName: 'Valentina', isAgeVerified: true, kycStatus: 'APPROVED', accountStatus: 'ACTIVE',
    registeredDaysAgo: 120, isLive: true, relevanceRaw: 1, technicalQualityRaw: 1, authenticInteractionsRaw: 1, rotationFairnessRaw: 1, satisfactionRaw: 1,
  });
  svc.registerOrUpdateCreator({
    creatorId: 'c2', studioId: 'st-2', stageName: 'Camila', isAgeVerified: true, kycStatus: 'APPROVED', accountStatus: 'ACTIVE',
    registeredDaysAgo: 10, isLive: true, relevanceRaw: 0.8, technicalQualityRaw: 0.8, authenticInteractionsRaw: 0.9, rotationFairnessRaw: 0.8, satisfactionRaw: 0.9,
    artificialMetricsDetected: true, streamDurationHours: 10,
  });
  svc.registerOrUpdateCreator({
    creatorId: 'c-unv', stageName: 'NoKYC', isAgeVerified: true, kycStatus: 'PENDING', accountStatus: 'ACTIVE',
    registeredDaysAgo: 5, isLive: true, relevanceRaw: 1, technicalQualityRaw: 1, authenticInteractionsRaw: 1, rotationFairnessRaw: 1, satisfactionRaw: 1,
  });
  svc.registerOrUpdateCreator({
    creatorId: 'c-out', stageName: 'OutdoorBad', isAgeVerified: true, kycStatus: 'APPROVED', accountStatus: 'ACTIVE',
    registeredDaysAgo: 5, isLive: true, outdoorBroadcast: true, outdoorAuthorizedNoThirdParties: false,
    relevanceRaw: 1, technicalQualityRaw: 1, authenticInteractionsRaw: 1, rotationFairnessRaw: 1, satisfactionRaw: 1,
  });

  const s1 = svc.computeLuxuryScore( (svc as any).creators.get('c1') );
  assert.equal(s1.totalOrganicScore, 100);
  const s2 = svc.computeLuxuryScore( (svc as any).creators.get('c2') );
  assert.equal(s2.authenticInteractions, 0, 'Métricas artificiales anulan puntuación de interacción');
  assert.equal(s2.fatigueCapApplied, true, 'Transmisión > 8h activa tope de fatiga');
  assert.ok(s2.totalOrganicScore <= 70);

  const feedBefore = svc.getDiscoveryFeed();
  assert.equal(feedBefore.organicRanking.some((r) => r.creatorId === 'c-unv'), false);
  assert.equal(feedBefore.organicRanking.some((r) => r.creatorId === 'c-out'), false);
  const c1OrganicBefore = feedBefore.organicRanking.find((r) => r.creatorId === 'c1')!.score.totalOrganicScore;

  // Boost con idempotencia + consentimiento
  const t0 = 1_000_000;
  const studio1 = mkSession('st-owner-1', 'STUDIO', { studioId: 'st-1' });
  const studio2 = mkSession('st-owner-2', 'STUDIO', { studioId: 'st-2' });

  // Aislamiento entre estudios
  assert.equal(svc.requestBoost(studio2, { creatorId: 'c1', durationMinutes: 5, idempotencyKey: 'key-cross', creatorConsented: true, nowMs: t0 }).status, 403);
  // Sala no verificada bloqueada
  assert.equal(svc.requestBoost(mkSession('adm', 'ADMIN'), { creatorId: 'c-unv', durationMinutes: 5, idempotencyKey: 'key-unv', creatorConsented: true, nowMs: t0 }).status, 403);
  // Duración inválida rechazada
  assert.equal(svc.requestBoost(studio1, { creatorId: 'c1', durationMinutes: 99 as any, idempotencyKey: 'key-dur', creatorConsented: true, nowMs: t0 }).status, 400);

  // Boost válido + idempotencia (sin duplicar cobro)
  const b1 = svc.requestBoost(studio1, { creatorId: 'c1', durationMinutes: 5, idempotencyKey: 'key-ok-1', creatorConsented: true, nowMs: t0 });
  assert.equal(b1.status, 201);
  assert.equal(b1.boost?.status, 'ACTIVE');
  const bDup = svc.requestBoost(studio1, { creatorId: 'c1', durationMinutes: 5, idempotencyKey: 'key-ok-1', creatorConsented: true, nowMs: t0 });
  assert.equal(bDup.status, 200);
  assert.equal(bDup.duplicate, true);
  assert.equal(bDup.boost?.boostId, b1.boost?.boostId);

  // Feed separa Promocionado de orgánico sin alterar LuxuryScore
  const feedActive = svc.getDiscoveryFeed(t0 + 60_000);
  assert.equal(feedActive.sponsoredSlots.length, 1);
  assert.equal(feedActive.sponsoredSlots[0].label, 'Promocionado');
  assert.equal(feedActive.organicRanking.find((r) => r.creatorId === 'c1')!.score.totalOrganicScore, c1OrganicBefore);

  // Expiración automática exacta a los 5 minutos
  const feedExpired = svc.getDiscoveryFeed(t0 + 5 * 60_000);
  assert.equal(feedExpired.sponsoredSlots.length, 0);

  // ADMIN puede ajustar precios; solo SUPER_ADMIN puede desactivar globalmente
  assert.equal(svc.updateConfigAsAdmin(mkSession('adm', 'ADMIN'), { pricesTestCredits: { 5: 60, 15: 130, 30: 220 } }).status, 200);
  assert.equal(svc.updateConfigAsAdmin(mkSession('adm', 'ADMIN'), { globallyEnabled: false }).status, 403);
  assert.equal(svc.updateConfigAsAdmin(mkSession('sa', 'SUPER_ADMIN'), { globallyEnabled: false }).status, 200);
  assert.equal(svc.getAuditLog(mkSession('adm', 'ADMIN')).status, 403);
  assert.equal(svc.getAuditLog(mkSession('sa', 'SUPER_ADMIN')).status, 200);
});

test('Reglamento y participante no autorizado: pausa inmediata, SLA 30 min y retiro del catálogo/promociones', () => {
  assert.equal(PROHIBITED_POLICY_RULES.length, 10);
  const svc = new LuxuryBoostAndPolicyService();
  svc.registerOrUpdateCreator({
    creatorId: 'c-live', stageName: 'Sofia', isAgeVerified: true, kycStatus: 'APPROVED', accountStatus: 'ACTIVE',
    registeredDaysAgo: 40, isLive: true, relevanceRaw: 0.9, technicalQualityRaw: 0.9, authenticInteractionsRaw: 0.9, rotationFairnessRaw: 0.9, satisfactionRaw: 0.9,
  });

  const t0 = 5_000_000;
  const b = svc.requestBoost(mkSession('c-live', 'MODEL'), { creatorId: 'c-live', durationMinutes: 15, idempotencyKey: 'k-live', nowMs: t0 });
  assert.equal(b.boost?.status, 'ACTIVE');

  // Aparece participante no autorizado (disparador automatizado)
  const modCase = svc.reportPolicyViolation({
    creatorId: 'c-live',
    roomId: 'room-sofia',
    category: 'UNVERIFIED_PARTICIPANT',
    automatedTriggerOnly: true,
    nowMs: t0 + 10_000,
  });
  assert.equal(modCase.streamPausedImmediately, true);
  assert.equal(modCase.requiresHumanReview, true);
  assert.equal(modCase.permanentBanAppliedAutomatically, false);
  assert.equal(modCase.reviewSlaDeadlineMs, t0 + 10_000 + 30 * 60_000);

  // Sale inmediatamente del catálogo y se revoca el Boost activo
  const after = svc.getDiscoveryFeed(t0 + 20_000);
  assert.equal(after.organicRanking.length, 0);
  assert.equal(after.sponsoredSlots.length, 0);
});
