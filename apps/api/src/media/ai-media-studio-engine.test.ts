/**
 * apps/api/src/media/ai-media-studio-engine.test.ts
 * Pruebas unitarias completas para Fase 22 — AI Media Studio Pro
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AiMediaStudioEngine } from './ai-media-studio-engine.ts';

describe('Fase 22 — AI Media Studio Pro Engine', () => {
  const engine = new AiMediaStudioEngine();

  describe('1. Ingesta y Revelado RAW No Destructivo', () => {
    it('importa archivo RAW de cámara Canon (.CR3) y genera receta no destructiva por defecto', () => {
      const asset = engine.importRawMedia({
        ownerId: 'valeria_evi',
        filename: 'TEST_CANON_EOS_R5.CR3',
        fileBufferLength: 45 * 1024 * 1024,
        rawFormat: 'CR3'
      });

      assert.equal(asset.fileType, 'RAW_PHOTO');
      assert.equal(asset.rawFormat, 'CR3');
      assert.ok(asset.recipe, 'Debe incluir receta de revelado');
      assert.equal(asset.recipe.exposure, 0.0);
      assert.equal(asset.recipe.colorTemp, 5500);
      assert.ok(asset.sha256Hash.length > 20, 'Debe generar hash SHA256 criptográfico');
    });

    it('rechaza formato RAW no compatible o tamaño de archivo fuera de límites', () => {
      assert.throws(() => {
        engine.importRawMedia({
          ownerId: 'valeria_evi',
          filename: 'archivo.exe',
          fileBufferLength: 1024,
          rawFormat: 'XYZ' as any
        });
      }, /UNSUPPORTED_RAW_FORMAT/);

      assert.throws(() => {
        engine.importRawMedia({
          ownerId: 'valeria_evi',
          filename: 'demasiado_grande.DNG',
          fileBufferLength: 250 * 1024 * 1024, // > 200MB
          rawFormat: 'DNG'
        });
      }, /INVALID_RAW_SIZE/);
    });

    it('genera propuesta analítica de revelado RAW con detección de subexposición y ruido', () => {
      const asset = engine.importRawMedia({
        ownerId: 'valeria_evi',
        filename: 'SONY_A7R4_NIGHT.ARW',
        fileBufferLength: 50 * 1024 * 1024,
        rawFormat: 'ARW'
      });

      const proposal = engine.generateAiRawProposal(asset.id);
      assert.equal(proposal.mode, 'ASSISTED');
      assert.ok(proposal.confidenceScore >= 0.9);
      assert.ok(proposal.autoAdjustments.exposure! > 0, 'Debe sugerir compensación positiva');
      assert.ok(proposal.detectedIssues.includes('UNDEREXPOSED_SHADOWS'));
    });

    it('aplica ajustes no destructivos a la receta sin sobreescribir el archivo RAW original', () => {
      const asset = engine.importRawMedia({
        ownerId: 'valeria_evi',
        filename: 'NIKON_Z9_STUDIO.NEF',
        fileBufferLength: 48 * 1024 * 1024,
        rawFormat: 'NEF'
      });

      const updated = engine.applyNonDestructiveRecipe(asset.id, {
        exposure: +1.25,
        highlights: -30,
        shadows: +45,
        colorTemp: 6200
      });

      assert.equal(updated.recipe?.exposure, +1.25);
      assert.equal(updated.recipe?.highlights, -30);
      assert.equal(updated.recipe?.colorTemp, 6200);
      assert.equal(updated.originalSize, 48 * 1024 * 1024, 'El tamaño original permanece inmutable');
    });
  });

  describe('2. Mejoramiento Fotográfico con IA y Reglas Éticas', () => {
    it('bloquea procesamiento con IA si no se confirma la integridad ética y consentimiento de personas', () => {
      const asset = engine.importRawMedia({
        ownerId: 'valeria_evi',
        filename: 'SAMPLE_RAW.DNG',
        fileBufferLength: 30 * 1024 * 1024,
        rawFormat: 'DNG'
      });

      assert.throws(() => {
        engine.enhancePhotoWithAi(asset.id, {
          superResolution: '2X',
          denoiseAi: true,
          relightPortrait: false,
          deArtifact: false,
          backgroundBlurStrength: 20,
          reconstructPixelsFlag: false,
          ethicalIntegrityConfirmed: false
        });
      }, /ETHICAL_INTEGRITY_REQUIRED/);
    });

    it('ejecuta mejora con IA con bandera explícita de píxeles reconstruidos', () => {
      const asset = engine.importRawMedia({
        ownerId: 'valeria_evi',
        filename: 'FUJI_XT4_PORTRAIT.RAF',
        fileBufferLength: 32 * 1024 * 1024,
        rawFormat: 'RAF'
      });

      const result = engine.enhancePhotoWithAi(asset.id, {
        superResolution: '4X',
        denoiseAi: true,
        relightPortrait: true,
        deArtifact: true,
        backgroundBlurStrength: 40,
        reconstructPixelsFlag: true,
        ethicalIntegrityConfirmed: true
      });

      assert.equal(result.reconstructedPixelsFlag, true);
      assert.equal(result.auditStatus, 'PASSED_ETHICAL_AI_FILTER_USC_2257');
    });
  });

  describe('3. Presets Profesionales y Exportación XMP', () => {
    it('lista presets precargados y permite crear preset personalizado', () => {
      const presets = engine.listPresets();
      assert.ok(presets.length >= 4, 'Debe incluir al menos 4 presets predeterminados');

      const newPreset = engine.createPreset({
        name: 'Plataforma Vintage Rose',
        category: 'CINEMATIC',
        recipe: { exposure: +0.3, saturation: -20, vibrance: +15, contrast: +10 },
        isPublic: false,
        creatorId: 'valeria_evi'
      });

      assert.ok(newPreset.id.startsWith('preset_'));
      assert.equal(newPreset.name, 'Plataforma Vintage Rose');
    });

    it('exporta preset fotográfico a formato estándar XMP / Adobe Camera Raw', () => {
      const presets = engine.listPresets();
      const first = presets[0];
      const xmp = engine.exportPresetToXmp(first.id);

      assert.ok(xmp.includes('<crs:PresetName>'), 'Debe incluir metadatos XMP válidos');
      assert.ok(xmp.includes('adobe:ns:meta/'));
    });
  });

  describe('4. Editor de Video Profesional y Exportación Smart', () => {
    it('crea proyecto de video, gestiona timeline multi-pista y genera comandos FFmpeg estructurados', () => {
      const proj = engine.getOrCreateVideoProject('proj_vid_001', 'valeria_evi');
      assert.equal(proj.projectId, 'proj_vid_001');

      const updated = engine.updateVideoTimeline('proj_vid_001', {
        title: 'Teaser Exclusivo 4K',
        targetAspectRatio: '9:16',
        clips: [
          { clipId: 'clip_1', sourceUrl: 'https://cdn.liveluxury.co/raw/clip1.mp4', startTimeSec: 0, durationSec: 15, trackIndex: 0, volumeLevel: 1.0 },
          { clipId: 'clip_2', sourceUrl: 'https://cdn.liveluxury.co/raw/clip2.mp4', startTimeSec: 15, durationSec: 10, trackIndex: 1, volumeLevel: 0.8, transitionIn: 'CROSSFADE' }
        ]
      });

      assert.equal(updated.clips.length, 2);
      assert.equal(updated.targetAspectRatio, '9:16');

      const exported = engine.exportSmartVideo('proj_vid_001', {
        format: 'MP4',
        resolution: '1080p',
        aspectRatio: '9:16',
        fps: 60,
        targetBitrateKbps: 8000,
        codec: 'H264',
        estimatedSizeMb: 24.5
      });

      assert.ok(exported.expectedFfmpegArgs.includes('-vf'));
      assert.ok(exported.expectedFfmpegArgs.includes('libx264'));
      assert.ok(exported.expectedFfmpegArgs.includes('8000k'));
    });
  });

  describe('5. Compresión Inteligente, Miniaturas y Detección de Duplicados', () => {
    it('comprime archivo estimando ahorro según perfil de calidad sin corromper metadatos', () => {
      const asset = engine.importRawMedia({
        ownerId: 'valeria_evi',
        filename: 'TEST_COMPRESS.DNG',
        fileBufferLength: 20 * 1024 * 1024,
        rawFormat: 'DNG'
      });

      const comp = engine.compressMedia(asset.id, {
        profile: 'BALANCED',
        targetMime: 'image/webp',
        expectedSavingsPercent: 45
      });

      assert.equal(comp.savingsPercent, 45);
      assert.ok(comp.compressedBytes < comp.originalBytes);
    });

    it('genera miniaturas smart con recorte y distintivos promocionales', () => {
      const asset = engine.importRawMedia({
        ownerId: 'valeria_evi',
        filename: 'TEST_THUMB.DNG',
        fileBufferLength: 10 * 1024 * 1024,
        rawFormat: 'DNG'
      });

      const thumb = engine.generateSmartThumbnail({
        sourceAssetId: asset.id,
        cropSquare: true,
        promoBadgeText: 'HOT VIP'
      });

      assert.equal(thumb.dimensions.width, 500);
      assert.equal(thumb.dimensions.height, 500);
      assert.equal(thumb.badgeApplied, true);
    });

    it('detecta duplicados exactos por SHA-256 y parciales por perceptual hash', () => {
      const asset = engine.importRawMedia({
        ownerId: 'valeria_evi',
        filename: 'ORIGINAL_PHOTO.CR3',
        fileBufferLength: 15 * 1024 * 1024,
        rawFormat: 'CR3'
      });

      const checkExact = engine.detectDuplicates(asset.sha256Hash, 'different_phash');
      assert.equal(checkExact.isDuplicate, true);
      assert.equal(checkExact.matchType, 'EXACT_SHA256');

      const checkPerceptual = engine.detectDuplicates('different_sha256', asset.perceptualHash);
      assert.equal(checkPerceptual.isDuplicate, true);
      assert.equal(checkPerceptual.matchType, 'PERCEPTUAL_PHASH');
    });

    it('purga metadatos privados EXIF y coordenadas GPS para protección de ubicación', () => {
      const asset = engine.importRawMedia({
        ownerId: 'valeria_evi',
        filename: 'LOCATION_SAMPLE.NEF',
        fileBufferLength: 25 * 1024 * 1024,
        rawFormat: 'NEF'
      });

      assert.equal(asset.metadataScrubbed, false);
      const scrubbed = engine.sanitizeMetadata(asset.id);
      assert.equal(scrubbed.metadataScrubbed, true);
    });
  });

  describe('6. Marcas de Agua, Derechos USC 2257 y Programador', () => {
    it('aplica marca de agua con vinculación a manifiesto USC 2257', () => {
      const asset = engine.importRawMedia({
        ownerId: 'valeria_evi',
        filename: 'WATERMARK_TEST.ARW',
        fileBufferLength: 18 * 1024 * 1024,
        rawFormat: 'ARW'
      });

      const wm = engine.applyWatermark(asset.id, 'valeria_evi', 80);
      assert.ok(wm.watermarkText.includes('valeria_evi'));
      assert.ok(wm.watermarkText.includes('USC 2257'));
      assert.ok(wm.manifestId.startsWith('usc2257_'));
    });

    it('programa publicación multimedia validando derechos de publicación', () => {
      const asset = engine.importRawMedia({
        ownerId: 'valeria_evi',
        filename: 'SCHEDULE_TEST.DNG',
        fileBufferLength: 22 * 1024 * 1024,
        rawFormat: 'DNG'
      });
      engine.applyWatermark(asset.id, 'valeria_evi', 85);

      const sched = engine.schedulePublication({
        assetId: asset.id,
        creatorId: 'valeria_evi',
        destination: 'PPV_GALLERY',
        scheduledTime: '2026-12-01T20:00:00Z',
        timezone: 'America/Bogota',
        priceTokens: 75,
        targetAudience: 'ALL'
      });

      assert.equal(sched.status, 'SCHEDULED');
      assert.equal(sched.rightsVerified, true);
      assert.equal(sched.priceTokens, 75);

      const schedules = engine.listPublicationSchedules('valeria_evi');
      assert.ok(schedules.length >= 1);
    });
  });

  describe('7. Cola Distribuida por Lotes y Métricas FinOps', () => {
    it('crea trabajo en lote, avanza pasos con progreso porcentual y finaliza exitosamente', () => {
      const job = engine.createBatchJob('valeria_evi', 'BATCH_WATERMARK', ['file_1', 'file_2']);
      assert.equal(job.status, 'QUEUED');
      assert.equal(job.totalFiles, 2);

      const step1 = engine.processBatchJobStep(job.jobId);
      assert.equal(step1.status, 'PROCESSING');
      assert.equal(step1.progressPercent, 50);

      const step2 = engine.processBatchJobStep(job.jobId);
      assert.equal(step2.status, 'COMPLETED');
      assert.equal(step2.progressPercent, 100);
      assert.ok(step2.completedAt);
    });

    it('devuelve métricas del centro multimedia con cálculo transparente de recursos y costos', () => {
      const stats = engine.getMediaStudioStats();
      assert.ok(stats.totalGbStored > 0);
      assert.ok(stats.estimatedCostUsd > 0);
      assert.ok(stats.totalAssetsCount >= 1);
    });
  });
});
