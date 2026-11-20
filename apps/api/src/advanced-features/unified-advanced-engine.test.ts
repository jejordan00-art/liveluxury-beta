/**
 * apps/api/src/advanced-features/unified-advanced-engine.test.ts
 * Pruebas unitarias automatizadas del Paso 7: IA, Recomendaciones, Optimización de Video,
 * Galerías PPV, Redes Sociales, Búsqueda Avanzada Multicriterio y Afiliados
 */

import { describe, it } from 'node:test';
import { strictEqual, ok, deepStrictEqual } from 'node:assert';
import { UnifiedAdvancedEngine } from './unified-advanced-engine.ts';

describe('Paso 7 - Funciones Avanzadas: IA, Video Adaptable, PPV, Búsqueda y Marketing', () => {
  const engine = new UnifiedAdvancedEngine('test_advanced_secret_2026');

  const testCatalog = [
    {
      modelUserId: 'model_valen',
      stageName: 'Valentina Restrepo',
      gender: 'chicas',
      tags: ['medellín', '1080p', 'lovense', 'baile'],
      city: 'Medellín, Antioquia',
      isLive: true,
      viewersCount: 840,
      privatePriceTokens: 60,
    },
    {
      modelUserId: 'model_sofia',
      stageName: 'Sofía Castro',
      gender: 'chicas',
      tags: ['bogotá', '4k', 'conversación'],
      city: 'Bogotá D.C.',
      isLive: false,
      viewersCount: 0,
      privatePriceTokens: 45,
    },
    {
      modelUserId: 'model_pareja',
      stageName: 'Carlos & Ana',
      gender: 'parejas',
      tags: ['cali', 'baile', '1080p'],
      city: 'Cali, Valle del Cauca',
      isLive: true,
      viewersCount: 320,
      privatePriceTokens: 80,
    },
  ];

  it('1. Genera recomendaciones personalizadas con cálculo de puntuación contextual', () => {
    const recs = engine.getPersonalizedRecommendations({
      viewerUserId: 'usr_viewer_1',
      favoriteTags: ['lovense', 'baile'],
      preferredRegion: 'Medellín',
      availableCatalog: testCatalog,
    });

    ok(recs.length > 0);
    // Valentina debe ser el primer resultado con el score más alto por coincidencia de tags + región + en vivo
    strictEqual(recs[0].modelUserId, 'model_valen');
    ok(recs[0].matchScore >= 80);
    ok(recs[0].reason.includes('etiquetas') || recs[0].reason.includes('Medellín'));
  });

  it('2. Asistente IA genera sugerencias para metas y mensajes de sala', () => {
    const suggestions = engine.generateAiModelSuggestions({
      category: 'GOAL_TITLE',
      style: 'VIP_EXCLUSIVO',
    });

    ok(suggestions.length > 0);
    ok(suggestions[0].includes('VIP') || suggestions[0].includes('Caballeros'));
  });

  it('3. Optimización ABR calcula perfil de video exacto según ancho de banda', () => {
    const highProfile = engine.calculateAdaptiveVideoProfile(16000);
    strictEqual(highProfile.resolution, '4K_UHD_2160p');
    strictEqual(highProfile.codec, 'AV1');

    const lowProfile = engine.calculateAdaptiveVideoProfile(800);
    strictEqual(lowProfile.resolution, 'AUDIO_ONLY');
  });

  it('4. Crea galería PPV cifrada y gestiona redes sociales verificadas', () => {
    const gallery = engine.createPpvGallery({
      modelUserId: 'model_valen',
      title: 'Set Exclusivo Medellín 4K',
      mediaType: 'PHOTO_ALBUM',
      itemCount: 15,
      priceTokens: 150,
      blurredThumbnailUrl: 'https://cdn.liveluxury.co/thumb_blur.webp',
      fullMediaUrls: ['https://cdn.liveluxury.co/pic1.jpg', 'https://cdn.liveluxury.co/pic2.jpg'],
    });

    strictEqual(gallery.priceTokens, 150);
    ok(gallery.id.startsWith('ppv_'));
    strictEqual(gallery.fullMediaUrlsEncrypted.length, 2);

    // Redes sociales
    const socialRes = engine.setModelVerifiedSocials('model_valen', {
      instagram: 'valentina_official',
      twitter: 'valencams',
      unsupported_net: 'hack_attempt',
    });

    strictEqual(socialRes.success, true);
    strictEqual(socialRes.sanitized.instagram, 'valentina_official');
    strictEqual(socialRes.sanitized.unsupported_net, undefined);
  });

  it('5. Búsqueda avanzada multicriterio y seguimiento de campañas de afiliados', () => {
    // Búsqueda combinada: solo en vivo + chicas + maxPrivatePrice 70
    const searchResults = engine.executeAdvancedSearch({
      gender: 'chicas',
      isLiveOnly: true,
      maxPrivatePrice: 70,
      catalog: testCatalog,
    });

    strictEqual(searchResults.length, 1);
    strictEqual(searchResults[0].stageName, 'Valentina Restrepo');

    // Marketing y Afiliados
    const affiliate = engine.createAffiliateLink('model_valen', 20);
    ok(affiliate.code.startsWith('REF_MODEL_'));

    engine.trackAffiliateClick(affiliate.code);
    const conv = engine.recordAffiliateConversion(affiliate.code, 500); // 500 tokens gastados al 20%
    strictEqual(conv.success, true);
    strictEqual(conv.commissionEarned, 100);
  });
});
