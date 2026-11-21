/**
 * Growth Engine Unit Tests (Fase 10)
 * LiveLuxury Technologies
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { GrowthEngine } from './growth-engine.ts';

describe('Fase 10 - Growth Engine: SEO, Afiliados y Posicionamiento Inteligente', () => {
  it('1. Posicionamiento de Nuevos Talentos: aplica boost de descubrimiento a modelos <= 30 días para evitar monopolio', () => {
    const engine = new GrowthEngine();
    const catalog = [
      {
        userId: 'model_veteran_1',
        username: 'veteran_star',
        displayName: 'Veteran Star',
        avatarUrl: '/avatars/1.jpg',
        thumbnailUrl: '/thumbs/1.jpg',
        registeredDaysAgo: 180,
        isOnline: true,
        viewersCount: 200,
        followersCount: 5000,
        resolution: '1080p60',
        hasLovense: true,
        tags: ['#latina', '#vip'],
        city: 'Medellín',
        isKycVerified: true,
      },
      {
        userId: 'model_new_talent_1',
        username: 'camila_debut',
        displayName: 'Camila Debut',
        avatarUrl: '/avatars/2.jpg',
        thumbnailUrl: '/thumbs/2.jpg',
        registeredDaysAgo: 8, // Nuevo talento (<= 30 días)
        isOnline: true,
        viewersCount: 15,
        followersCount: 80,
        resolution: '1080p60',
        hasLovense: true,
        tags: ['#nueva', '#colombia', '#baile'],
        city: 'Bogotá',
        isKycVerified: true,
      },
    ];

    const result = engine.rankCreatorCatalog(catalog);
    assert.equal(result.totalRooms, 2);
    assert.equal(result.newTalentCount, 1);

    const newTalentEntry = result.rankedRooms.find((r) => r.userId === 'model_new_talent_1');
    assert.ok(newTalentEntry);
    assert.equal(newTalentEntry.isNewTalent, true);
    assert.equal(newTalentEntry.discoveryBoostApplied, true);
    // Verifica que gracias al boost de 350 pts, la nueva modelo compite en visibilidad
    assert.ok(newTalentEntry.rankScore >= 800);
  });

  it('2. Filtra exclusivamente nuevos talentos cuando se solicita filterNewOnly', () => {
    const engine = new GrowthEngine();
    const catalog = [
      {
        userId: 'm1',
        username: 'model_old',
        displayName: 'Old',
        avatarUrl: '',
        thumbnailUrl: '',
        registeredDaysAgo: 90,
        isOnline: true,
        viewersCount: 50,
        followersCount: 1000,
        resolution: '720p',
        hasLovense: false,
        tags: [],
        city: 'Cali',
        isKycVerified: true,
      },
      {
        userId: 'm2',
        username: 'model_fresh',
        displayName: 'Fresh',
        avatarUrl: '',
        thumbnailUrl: '',
        registeredDaysAgo: 12,
        isOnline: true,
        viewersCount: 5,
        followersCount: 30,
        resolution: '1080p',
        hasLovense: true,
        tags: [],
        city: 'Medellín',
        isKycVerified: true,
      },
    ];

    const result = engine.rankCreatorCatalog(catalog, { filterNewOnly: true });
    assert.equal(result.totalRooms, 1);
    assert.equal(result.rankedRooms[0].userId, 'm2');
  });

  it('3. Genera robots.txt compliant con directivas SafeSearch y sitemap XML oficial', () => {
    const engine = new GrowthEngine();
    const robots = engine.generateRobotsTxt();

    assert.ok(robots.includes('User-agent: *'));
    assert.ok(robots.includes('Disallow: /room/private/'));
    assert.ok(robots.includes('Disallow: /admin/'));
    assert.ok(robots.includes('Sitemap: https://liveluxury.co/sitemap.xml'));
    assert.ok(robots.includes('RTA-5042-1996-1400-1577-RTA'));
  });

  it('4. Genera Sitemap XML válido con etiquetas hreflang internacionales para perfiles de modelos', () => {
    const engine = new GrowthEngine();
    const sitemap = engine.generateXmlSitemap([
      { username: 'valentina_cams', updatedAt: '2026-11-20' },
      { username: 'valeria_evi', updatedAt: '2026-11-20' },
    ]);

    assert.ok(sitemap.includes('<?xml version="1.0" encoding="UTF-8"?>'));
    assert.ok(sitemap.includes('<loc>https://liveluxury.co/profile/valentina_cams</loc>'));
    assert.ok(sitemap.includes('hreflang="es"'));
    assert.ok(sitemap.includes('hreflang="en"'));
    assert.ok(sitemap.includes('hreflang="pt"'));
  });

  it('5. Genera Schema.org BroadcastEvent y VideoObject estructurado con clasificación adulta RTA', () => {
    const engine = new GrowthEngine();
    const jsonLd = engine.generateBroadcastEventJsonLd({
      roomTitle: 'Show VIP en Vivo con Lovense',
      modelUsername: 'valentina_cams',
      modelDisplayName: 'Valentina Cams',
      isLive: true,
      startDate: '2026-11-20T21:00:00Z',
      thumbnailUrl: 'https://liveluxury.co/thumbs/val.jpg',
    });

    assert.equal(jsonLd['@context'], 'https://schema.org');
    const broadcastEvent = jsonLd['@graph'].find((g: any) => g['@type'] === 'BroadcastEvent');
    assert.ok(broadcastEvent);
    assert.equal(broadcastEvent.isLiveBroadcast, true);
    assert.equal(broadcastEvent.video.contentRating, 'RTA-5042-1996-1400-1577-RTA');
  });

  it('6. Genera enlaces de afiliados con parámetros de campaña y UTM rastreables', () => {
    const engine = new GrowthEngine();
    const aff = engine.registerAffiliate({ name: 'Traffic Master', email: 'traffic@master.com', commissionPct: 20 });
    const link = engine.generateTrackingLink({
      affiliateId: aff.id,
      campaign: 'black_friday_promo',
      source: 'twitter',
    });

    assert.ok(link.code.startsWith('LNK-'));
    assert.ok(link.url.includes(`ref=${aff.id}`));
    assert.ok(link.url.includes('utm_source=twitter'));
    assert.ok(link.url.includes('utm_campaign=black_friday_promo'));
  });

  it('7. Registra clics legítimos y bloquea tráfico de bots o clics duplicados desde la misma IP', () => {
    const engine = new GrowthEngine();
    const aff = engine.registerAffiliate({ name: 'Web Partner', email: 'partner@web.com' });
    const link = engine.generateTrackingLink({ affiliateId: aff.id });

    // Clic legítimo 1
    const click1 = engine.trackClick({
      code: link.code,
      ip: '203.0.113.10',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0',
    });
    assert.equal(click1.recorded, true);
    assert.equal(click1.isBotOrDuplicate, false);

    // Clic duplicado inmediato desde la misma IP (ventana 10 min)
    const clickDup = engine.trackClick({
      code: link.code,
      ip: '203.0.113.10',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0',
    });
    assert.equal(clickDup.recorded, false);
    assert.equal(clickDup.isBotOrDuplicate, true);

    // Clic de bot scraper
    const clickBot = engine.trackClick({
      code: link.code,
      ip: '198.51.100.99',
      userAgent: 'HeadlessChrome Googlebot Crawler',
    });
    assert.equal(clickBot.recorded, false);
    assert.equal(clickBot.isBotOrDuplicate, true);
  });

  it('8. Atribuye conversiones y calcula comisiones contractuales para afiliados', () => {
    const engine = new GrowthEngine();
    const aff = engine.registerAffiliate({ name: 'Affiliate Pro', email: 'pro@aff.com', commissionPct: 20 });
    const link = engine.generateTrackingLink({ affiliateId: aff.id });

    // Atribuye compra de 1,000 tokens
    const conv = engine.attributeConversion({ code: link.code, tokensSpent: 1000 });
    assert.equal(conv.success, true);
    assert.equal(conv.commissionEarned, 200); // 20% de 1000

    const updatedAff = engine.getAffiliate(aff.id);
    assert.equal(updatedAff?.totalConversions, 1);
    assert.equal(updatedAff?.totalEarningsTokens, 200);
  });

  it('9. AI Growth Advisor: analiza títulos de sala, sugiere tags en tendencia y franjas estelares', () => {
    const engine = new GrowthEngine();
    const insights = engine.generateCreatorGrowthInsights({
      modelUserId: 'usr_model_valentina',
      currentTitle: 'Hola', // Título muy corto (< 15 chars)
      tags: ['#latina'],
      hasBio: true,
      hasCoverPhoto: false,
    });

    assert.ok(insights.titleScore < 80);
    assert.ok(insights.titleFeedback.includes('muy corto'));
    assert.ok(insights.suggestedTags.length > 0);
    assert.ok(insights.recommendedScheduleHours.includes('20:00 - 23:59 COT'));
    assert.equal(insights.profileCompletionPct, 80);
  });
});
