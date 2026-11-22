import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ContentPublishingEngine } from './content-publishing-engine.ts';

describe('Fase 38: Creator Content Distribution & Publishing Hub 19.0', () => {
  it('1. Debe inicializar el motor con biblioteca multimedia, destinos oficiales y trabajo semilla', () => {
    const engine = new ContentPublishingEngine();
    const overview = engine.getPublishingOverview();

    assert.ok(overview.totalMediaItems >= 1);
    assert.ok(overview.totalDestinations >= 4);
    assert.ok(overview.totalPublishedJobs >= 1);

    const dests = engine.getAllDestinations();
    assert.ok(dests.some(d => d.channelType === 'OWN_PLATFORM'));
    assert.ok(dests.some(d => d.channelType === 'YOUTUBE'));
    assert.ok(dests.some(d => d.channelType === 'INSTAGRAM'));
  });

  it('2. Debe rechazar la incorporación de medios a la biblioteca sin consentimiento explícito verificado', () => {
    const engine = new ContentPublishingEngine();
    const res = engine.addMediaItem({
      creatorId: 'USR-MOD-101',
      title: 'Video sin autorización',
      mediaType: 'VIDEO',
      rating: 'EXPLICIT_ADULT_18+',
      originalMediaUrl: 'https://cdn.liveluxury.co/videos/unauthorized.mp4',
      format: 'HORIZONTAL_16_9',
      durationSeconds: 120,
      hasConsent: false
    });

    assert.equal(res.success, false);
    assert.match(res.error!, /consentimiento legal explícito/);
  });

  it('3. Debe registrar un nuevo ítem multimedia con previsualización protegida y hash de consentimiento', () => {
    const engine = new ContentPublishingEngine();
    const res = engine.addMediaItem({
      creatorId: 'USR-MOD-101',
      title: 'Sesión Fotográfica Editorial Estudio',
      mediaType: 'PHOTO',
      rating: 'TEASER_CLEAN_18+',
      originalMediaUrl: 'https://cdn.liveluxury.co/photos/editorial_raw_01.jpg',
      format: 'VERTICAL_9_16',
      hasConsent: true
    });

    assert.equal(res.success, true);
    assert.ok(res.item);
    assert.match(res.item!.previewUrl, /watermark=/);
    assert.equal(res.item!.consentRecordHash.length, 64);
  });

  it('4. Debe permitir la extracción inteligente de clips preservando la trazabilidad del original', () => {
    const engine = new ContentPublishingEngine();
    const clip = engine.extractSmartClip('med_teaser_01', {
      title: 'Clip Vertical 15s para Reels/Shorts',
      startSec: 5,
      endSec: 20,
      targetFormat: 'VERTICAL_9_16'
    });

    assert.ok(clip.id);
    assert.equal(clip.mediaType, 'CLIP');
    assert.equal(clip.durationSeconds, 15);
    assert.equal(clip.format, 'VERTICAL_9_16');
  });

  it('5. Motor de Políticas: debe bloquear taxativamente contenido adulto explícito en YouTube, Instagram y TikTok', () => {
    const engine = new ContentPublishingEngine();
    const explicitItem = engine.addMediaItem({
      creatorId: 'USR-MOD-101',
      title: 'Show Grabado Explícito 1080p',
      mediaType: 'VIDEO',
      rating: 'EXPLICIT_ADULT_18+',
      originalMediaUrl: 'https://cdn.liveluxury.co/videos/explicit_show.mp4',
      format: 'HORIZONTAL_16_9',
      hasConsent: true
    }).item!;

    // Evaluar contra YouTube
    const ytEval = engine.evaluateDestinationPolicy(explicitItem.id, 'dest_youtube');
    assert.equal(ytEval.allowed, false);
    assert.equal(ytEval.recommendedMode, 'BLOCKED');
    assert.match(ytEval.reason, /prohíben taxativamente contenido adulto explícito/);

    // Evaluar contra Instagram
    const igEval = engine.evaluateDestinationPolicy(explicitItem.id, 'dest_instagram');
    assert.equal(igEval.allowed, false);
    assert.equal(igEval.recommendedMode, 'BLOCKED');

    // Evaluar contra TikTok
    const ttEval = engine.evaluateDestinationPolicy(explicitItem.id, 'dest_tiktok');
    assert.equal(ttEval.allowed, false);
    assert.equal(ttEval.recommendedMode, 'BLOCKED');
  });

  it('6. Motor de Políticas: debe autorizar contenido adulto explícito en Plataforma Propia y Web Personal', () => {
    const engine = new ContentPublishingEngine();
    const explicitItem = engine.addMediaItem({
      creatorId: 'USR-MOD-101',
      title: 'Galería VIP Privada',
      mediaType: 'PHOTO',
      rating: 'EXPLICIT_ADULT_18+',
      originalMediaUrl: 'https://cdn.liveluxury.co/photos/vip_gallery.jpg',
      format: 'VERTICAL_9_16',
      hasConsent: true
    }).item!;

    const ownEval = engine.evaluateDestinationPolicy(explicitItem.id, 'dest_own_platform');
    assert.equal(ownEval.allowed, true);
    assert.equal(ownEval.recommendedMode, 'DIRECT_API');

    const webEval = engine.evaluateDestinationPolicy(explicitItem.id, 'dest_model_web');
    assert.equal(webEval.allowed, true);
  });

  it('7. Motor de Políticas: debe autorizar teasers limpios y material educativo en destinos externos compatibles', () => {
    const engine = new ContentPublishingEngine();
    const cleanTeaser = engine.addMediaItem({
      creatorId: 'USR-MOD-101',
      title: 'Tutorial Configuración OBS y Audio RNNoise',
      mediaType: 'VIDEO',
      rating: 'EDUCATIONAL',
      originalMediaUrl: 'https://cdn.liveluxury.co/videos/obs_tutorial.mp4',
      format: 'HORIZONTAL_16_9',
      hasConsent: true
    }).item!;

    const ytEval = engine.evaluateDestinationPolicy(cleanTeaser.id, 'dest_youtube');
    assert.equal(ytEval.allowed, true);
    assert.equal(ytEval.recommendedMode, 'DIRECT_API');
  });

  it('8. Motor de Políticas: debe detectar incompatibilidad de formato y recomendar modo de exportación o reencuadre', () => {
    const engine = new ContentPublishingEngine();
    const squarePhoto = engine.addMediaItem({
      creatorId: 'USR-MOD-101',
      title: 'Foto Cuadrada 1:1',
      mediaType: 'PHOTO',
      rating: 'EDUCATIONAL',
      originalMediaUrl: 'https://cdn.liveluxury.co/photos/square.jpg',
      format: 'SQUARE_1_1',
      hasConsent: true
    }).item!;

    // YouTube solo admite 16:9 y 9:16
    const ytEval = engine.evaluateDestinationPolicy(squarePhoto.id, 'dest_youtube');
    assert.equal(ytEval.allowed, false);
    assert.equal(ytEval.recommendedMode, 'MANUAL_EXPORT_KIT');
    assert.match(ytEval.reason, /no es compatible/);
  });

  it('9. Debe programar un trabajo de publicación en la cola si la política lo autoriza', () => {
    const engine = new ContentPublishingEngine();
    const scheduled = engine.schedulePublishingJob({
      contentId: 'med_teaser_01',
      creatorId: 'USR-MOD-101',
      destinationId: 'dest_own_platform',
      scheduledAt: '2026-11-28T18:00:00Z'
    });

    assert.equal(scheduled.success, true);
    assert.ok(scheduled.job);
    assert.equal(scheduled.job!.status, 'SCHEDULED');
  });

  it('10. Debe rechazar la programación de un trabajo si el contenido está bloqueado por política', () => {
    const engine = new ContentPublishingEngine();
    const explicit = engine.addMediaItem({
      creatorId: 'USR-MOD-101',
      title: 'Show Explícito',
      mediaType: 'VIDEO',
      rating: 'EXPLICIT_ADULT_18+',
      originalMediaUrl: 'https://cdn.liveluxury.co/videos/show.mp4',
      format: 'HORIZONTAL_16_9',
      hasConsent: true
    }).item!;

    const scheduled = engine.schedulePublishingJob({
      contentId: explicit.id,
      creatorId: 'USR-MOD-101',
      destinationId: 'dest_youtube',
      scheduledAt: '2026-11-28T20:00:00Z'
    });

    assert.equal(scheduled.success, false);
    assert.match(scheduled.error!, /Rechazada por política/i);
  });

  it('11. Debe ejecutar un trabajo programado pasando a estado PUBLISHED y registrando ID externo', () => {
    const engine = new ContentPublishingEngine();
    const scheduled = engine.schedulePublishingJob({
      contentId: 'med_teaser_01',
      creatorId: 'USR-MOD-101',
      destinationId: 'dest_own_platform',
      scheduledAt: '2026-11-28T18:00:00Z'
    }).job!;

    const executed = engine.executeJob(scheduled.id);
    assert.equal(executed.status, 'PUBLISHED');
    assert.ok(executed.publishedAt);
    assert.ok(executed.externalPostId);
  });

  it('12. Debe crear pistas de subtítulos con marcas de tiempo sincronizadas', () => {
    const engine = new ContentPublishingEngine();
    const track = engine.generateSubtitleTrack('med_teaser_01', 'es', [
      { startSec: 0, endSec: 3.5, text: 'Hola a todos, bienvenidos a mi transmisión en vivo' },
      { startSec: 3.6, endSec: 7.2, text: 'Hoy tenemos ruleta de premios y show privado interactivo' }
    ]);

    assert.ok(track.id);
    assert.equal(track.cues.length, 2);
    assert.equal(track.language, 'es');
  });

  it('13. Debe exportar subtítulos en formato SRT estándar', () => {
    const engine = new ContentPublishingEngine();
    const track = engine.generateSubtitleTrack('med_teaser_01', 'es', [
      { startSec: 1.5, endSec: 4.0, text: 'Prueba de audio RNNoise' }
    ]);

    const srt = engine.exportSubtitleFile(track.id, 'SRT');
    assert.match(srt, /00:00:01,500 --> 00:00:04,000/);
    assert.match(srt, /Prueba de audio RNNoise/);
  });

  it('14. Debe exportar subtítulos en formato WebVTT con cabecera estándar', () => {
    const engine = new ContentPublishingEngine();
    const track = engine.generateSubtitleTrack('med_teaser_01', 'es', [
      { startSec: 2.0, endSec: 5.5, text: 'Texto en WebVTT' }
    ]);

    const vtt = engine.exportSubtitleFile(track.id, 'VTT');
    assert.match(vtt, /^WEBVTT/);
    assert.match(vtt, /00:00:02\.000 --> 00:00:05\.500/);
  });

  it('15. Kit de Exportación Manual: debe empaquetar URLs de descarga, miniaturas y hashtags sugeridos', () => {
    const engine = new ContentPublishingEngine();
    const kit = engine.generateManualExportKit('med_teaser_01');

    assert.ok(kit.mediaUrl);
    assert.ok(kit.suggestedTitle);
    assert.ok(kit.suggestedHashtags.length >= 2);
    assert.ok(kit.downloadLinks.videoUrl);
    assert.ok(kit.downloadLinks.thumbnailUrl);
  });
});
