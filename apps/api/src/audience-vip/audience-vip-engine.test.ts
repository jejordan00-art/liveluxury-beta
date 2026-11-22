/**
 * @file apps/api/src/audience-vip/audience-vip-engine.test.ts
 * @description Pruebas unitarias para Creator Audience Relationship & VIP Experience 20.0 (Fase 39)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { AudienceVipEngine } from './audience-vip-engine.ts';

describe('Fase 39: Creator Audience Relationship & VIP Experience 20.0', () => {
  const engine = new AudienceVipEngine();
  const creatorId = 'creator_test_01';
  const viewerId = 'viewer_test_01';

  it('1. Debe inicializar el motor con club semilla, planes y suscriptores', () => {
    const club = engine.getOrCreateFanClub('creator_valeria');
    assert.strictEqual(club.clubId, 'club_valeria_vip');
    assert.strictEqual(club.creatorId, 'creator_valeria');

    const plans = engine.getMembershipPlans('creator_valeria');
    assert.strictEqual(plans.length, 3);
    assert.strictEqual(plans[0].tier, 'SUPPORTER');
    assert.strictEqual(plans[1].tier, 'VIP');
    assert.strictEqual(plans[2].tier, 'PREMIUM');
  });

  it('2. Debe permitir crear y actualizar la información y reglas del club de fans', () => {
    const club = engine.getOrCreateFanClub(creatorId, {
      clubName: 'Club VIP Diana Colombia',
      description: 'Espacio de modelaje y shows en vivo.',
      rules: ['Respeto mutuo']
    });
    assert.strictEqual(club.clubName, 'Club VIP Diana Colombia');

    const updated = engine.updateFanClub(creatorId, {
      clubName: 'Club Diana Exclusive VIP',
      isPublic: true
    });
    assert.strictEqual(updated.clubName, 'Club Diana Exclusive VIP');
  });

  it('3. Debe permitir configurar planes de membresía por nivel', () => {
    const plan = engine.configureMembershipPlan(creatorId, {
      creatorId,
      tier: 'VIP',
      name: 'Diana VIP Oro',
      monthlyFeeTokens: 300,
      benefits: ['Galerías privadas', 'Whispers prioritarios'],
      isActive: true,
      durationDays: 30
    });
    assert.strictEqual(plan.monthlyFeeTokens, 300);
    assert.strictEqual(plan.tier, 'VIP');

    const plans = engine.getMembershipPlans(creatorId);
    assert.strictEqual(plans.length, 1);
  });

  it('4. Sistema de Seguimiento: debe seguir, marcar favorito y dejar de seguir limpiamente', () => {
    const record = engine.followCreator(viewerId, creatorId, true);
    assert.strictEqual(record.isFavorite, true);

    const status = engine.getFollowStatus(viewerId, creatorId);
    assert.ok(status);
    assert.strictEqual(status.viewerId, viewerId);

    const list = engine.listFollowedCreators(viewerId);
    assert.strictEqual(list.length, 1);

    const unfollowed = engine.unfollowCreator(viewerId, creatorId);
    assert.strictEqual(unfollowed, true);
    assert.strictEqual(engine.getFollowStatus(viewerId, creatorId), null);
  });

  it('5. Debe suscribir a un espectador a un plan activo con idempotencia', () => {
    const res1 = engine.subscribeToTier({
      viewerId,
      creatorId,
      tier: 'VIP',
      idempotencyKey: 'idem_test_sub_01'
    });
    assert.strictEqual(res1.success, true);
    assert.ok(res1.subscription);
    assert.strictEqual(res1.subscription.status, 'ACTIVE');
    assert.strictEqual(res1.subscription.monthlyFeeTokens, 300);

    // Reintento idempotente
    const res2 = engine.subscribeToTier({
      viewerId,
      creatorId,
      tier: 'VIP',
      idempotencyKey: 'idem_test_sub_01'
    });
    assert.strictEqual(res2.success, true);
    assert.strictEqual(res2.subscription?.subscriptionId, res1.subscription?.subscriptionId);
  });

  it('6. Entitlements System: debe conceder acceso si el nivel de membresía es igual o superior', () => {
    // El usuario es VIP (Nivel 2)
    const checkSupporter = engine.checkEntitlement({
      viewerId,
      creatorId,
      requiredTier: 'SUPPORTER'
    });
    assert.strictEqual(checkSupporter.granted, true);

    const checkVip = engine.checkEntitlement({
      viewerId,
      creatorId,
      requiredTier: 'VIP'
    });
    assert.strictEqual(checkVip.granted, true);

    // Debe denegar acceso si el recurso requiere PREMIUM (Nivel 3)
    const checkPremium = engine.checkEntitlement({
      viewerId,
      creatorId,
      requiredTier: 'PREMIUM'
    });
    assert.strictEqual(checkPremium.granted, false);
    assert.match(checkPremium.reason, /Nivel insuficiente/);
  });

  it('7. Entitlements System: debe permitir acceso a seguidores para recursos abiertos', () => {
    const checkFollower = engine.checkEntitlement({
      viewerId: 'random_viewer',
      creatorId,
      requiredTier: 'FOLLOWER'
    });
    assert.strictEqual(checkFollower.granted, true);
  });

  it('8. Cancelación Transparente (One-Click): debe cancelar pero preservar acceso hasta vencimiento', () => {
    const subs = engine.getViewerSubscriptions(viewerId);
    assert.strictEqual(subs.length, 1);
    const subId = subs[0].subscriptionId;

    const cancelRes = engine.cancelSubscription(subId, viewerId, 'Probando cancelación voluntaria');
    assert.strictEqual(cancelRes.success, true);

    // El derecho aún debe concederse porque expiresAt está en el futuro
    const checkVip = engine.checkEntitlement({
      viewerId,
      creatorId,
      requiredTier: 'VIP'
    });
    assert.strictEqual(checkVip.granted, true);
  });

  it('9. Seguridad IDOR: no debe permitir que otro usuario cancele una suscripción ajena', () => {
    const subs = engine.getViewerSubscriptions(viewerId);
    const subId = subs[0].subscriptionId;

    const res = engine.cancelSubscription(subId, 'malicious_user_02');
    assert.strictEqual(res.success, false);
    assert.match(res.error || '', /No autorizado/);
  });

  it('10. Eventos VIP: debe permitir crear eventos con aforo y nivel requerido', () => {
    const event = engine.createVipEvent(creatorId, {
      creatorId,
      title: 'Sesión Privada Acústica & Chat',
      description: 'En vivo para miembros VIP y Premium.',
      scheduledAt: new Date(Date.now() + 86400000).toISOString(),
      durationMinutes: 45,
      requiredTier: 'VIP',
      maxCapacity: 2
    });

    assert.ok(event.eventId);
    assert.strictEqual(event.maxCapacity, 2);
    assert.strictEqual(event.bookedUserIds.length, 0);
  });

  it('11. Reservas VIP: debe permitir reservar cupos si cumple derechos y respetar aforo máximo', () => {
    const events = engine.listVipEvents(creatorId);
    const event = events[0];

    // viewerId es VIP, debe permitir reserva
    const book1 = engine.bookVipEvent(viewerId, event.eventId);
    assert.strictEqual(book1.success, true);

    // Crear un segundo usuario con membresía VIP
    engine.subscribeToTier({
      viewerId: 'viewer_amigo_02',
      creatorId,
      tier: 'VIP'
    });
    const book2 = engine.bookVipEvent('viewer_amigo_02', event.eventId);
    assert.strictEqual(book2.success, true);

    // Crear un tercer usuario y verificar rechazo por aforo lleno (capacidad = 2)
    engine.subscribeToTier({
      viewerId: 'viewer_tercero_03',
      creatorId,
      tier: 'VIP'
    });
    const book3 = engine.bookVipEvent('viewer_tercero_03', event.eventId);
    assert.strictEqual(book3.success, false);
    assert.match(book3.error || '', /Aforo completo/);
  });

  it('12. Feed de Comunidad: debe filtrar publicaciones según nivel de membresía', () => {
    engine.createCommunityPost(creatorId, {
      creatorId,
      title: 'Aviso para todos los seguidores',
      content: 'Hoy transmisión pública a las 8pm.',
      requiredTier: 'FOLLOWER'
    });

    engine.createCommunityPost(creatorId, {
      creatorId,
      title: 'Contenido exclusivo para VIPs',
      content: 'Código de acceso al show de gala.',
      requiredTier: 'VIP'
    });

    const followerFeed = engine.listCommunityPosts(creatorId, 'FOLLOWER');
    assert.strictEqual(followerFeed.length, 1);

    const vipFeed = engine.listCommunityPosts(creatorId, 'VIP');
    assert.strictEqual(vipFeed.length, 2);
  });

  it('13. Encuestas Comunitarias: debe registrar encuestas, votos y bloquear doble votación', () => {
    const survey = engine.createSurvey(creatorId, {
      creatorId,
      question: '¿Qué canción bailamos?',
      options: [
        { id: 'opt_1', text: 'Salsa', votes: 0 },
        { id: 'opt_2', text: 'Reggaeton', votes: 0 }
      ],
      requiredTier: 'VIP',
      expiresAt: new Date(Date.now() + 86400000).toISOString()
    });

    const vote1 = engine.voteSurvey(viewerId, survey.surveyId, 'opt_1');
    assert.strictEqual(vote1.success, true);
    assert.strictEqual(vote1.survey?.options[0].votes, 1);

    // Intento de doble votación debe fallar
    const vote2 = engine.voteSurvey(viewerId, survey.surveyId, 'opt_2');
    assert.strictEqual(vote2.success, false);
    assert.match(vote2.error || '', /Ya has emitido tu voto/);
  });

  it('14. Coleccionables Simbólicos: debe emitir reconocimientos honoríficos no especulativos', () => {
    const badge = engine.grantCollectible(
      creatorId,
      viewerId,
      'Fiel Seguidor 2026',
      '🌟',
      'Reconocimiento por 6 meses de permanencia continua.'
    );
    assert.strictEqual(badge.name, 'Fiel Seguidor 2026');

    const badges = engine.getViewerCollectibles(viewerId);
    assert.strictEqual(badges.length, 1);
  });

  it('15. Analítica de Retención y Asesoría IA: debe calcular métricas reales y sugerencias de comunidad', () => {
    const metrics = engine.getRetentionMetrics(creatorId);
    assert.ok(metrics.totalFollowers >= 0);
    assert.ok(metrics.activeSubscribers >= 1);
    assert.ok(metrics.monthlyGrossTokens > 0);
    assert.ok(metrics.renewalRatePercent >= 0);

    const aiAdvice = engine.getAiCommunityAdvice(creatorId);
    assert.ok(aiAdvice.draftPosts.length >= 2);
    assert.ok(aiAdvice.retentionSuggestions.length >= 3);
  });
});
