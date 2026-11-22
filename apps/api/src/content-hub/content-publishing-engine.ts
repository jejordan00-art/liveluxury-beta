import crypto from 'node:crypto';

export type ContentRating = 'EXPLICIT_ADULT_18+' | 'TEASER_CLEAN_18+' | 'GENERAL_PROMOTIONAL' | 'EDUCATIONAL';
export type MediaFormat = 'VERTICAL_9_16' | 'HORIZONTAL_16_9' | 'SQUARE_1_1';
export type ChannelType = 'OWN_PLATFORM' | 'MODEL_WEBSITE' | 'STUDIO_PORTAL' | 'YOUTUBE' | 'INSTAGRAM' | 'TIKTOK' | 'PINTEREST';

export interface ContentItem {
  id: string;
  creatorId: string;
  title: string;
  mediaType: 'VIDEO' | 'PHOTO' | 'CLIP' | 'SUBTITLE' | 'THUMBNAIL';
  rating: ContentRating;
  originalMediaUrl: string;
  previewUrl: string;
  format: MediaFormat;
  durationSeconds?: number;
  hasConsent: boolean;
  consentRecordHash: string;
  createdAt: string;
}

export interface PublishingDestination {
  id: string;
  name: string;
  channelType: ChannelType;
  supportsExplicitAdult: boolean;
  allowedFormats: MediaFormat[];
  status: 'CONNECTED' | 'DISCONNECTED' | 'POLICY_RESTRICTED';
  lastVerifiedAt: string;
}

export interface PublishingJob {
  id: string;
  contentId: string;
  creatorId: string;
  destinationId: string;
  channelType: ChannelType;
  scheduledAt: string;
  status: 'DRAFT' | 'VALIDATING' | 'SCHEDULED' | 'PROCESSING' | 'PUBLISHED' | 'POLICY_BLOCKED' | 'FAILED';
  publishedAt?: string;
  policyCheckNotes?: string;
  externalPostId?: string;
  retryCount: number;
  createdAt: string;
}

export interface SubtitleCue {
  startSec: number;
  endSec: number;
  text: string;
}

export interface SubtitleTrack {
  id: string;
  contentId: string;
  language: string;
  format: 'SRT' | 'VTT';
  cues: SubtitleCue[];
  createdAt: string;
}

export interface PerformanceMetric {
  jobId: string;
  destinationName: string;
  views: number;
  clicks: number;
  engagementRate: number;
  utmCampaign?: string;
}

export class ContentPublishingEngine {
  private mediaLibrary: Map<string, ContentItem> = new Map();
  private destinations: Map<string, PublishingDestination> = new Map();
  private jobs: Map<string, PublishingJob> = new Map();
  private subtitleTracks: Map<string, SubtitleTrack> = new Map();
  private metrics: Map<string, PerformanceMetric> = new Map();

  constructor() {
    this.seedInitialPublishingData();
  }

  private seedInitialPublishingData(): void {
    // 1. Initial Destinations
    const destList: PublishingDestination[] = [
      {
        id: 'dest_own_platform',
        name: 'LiveLuxury Colombia (Plataforma Propia)',
        channelType: 'OWN_PLATFORM',
        supportsExplicitAdult: true,
        allowedFormats: ['VERTICAL_9_16', 'HORIZONTAL_16_9', 'SQUARE_1_1'],
        status: 'CONNECTED',
        lastVerifiedAt: new Date().toISOString()
      },
      {
        id: 'dest_model_web',
        name: 'Sitio Web Personal de la Modelo (Headless)',
        channelType: 'MODEL_WEBSITE',
        supportsExplicitAdult: true,
        allowedFormats: ['VERTICAL_9_16', 'HORIZONTAL_16_9', 'SQUARE_1_1'],
        status: 'CONNECTED',
        lastVerifiedAt: new Date().toISOString()
      },
      {
        id: 'dest_youtube',
        name: 'YouTube Data API v3 (Canal Oficial)',
        channelType: 'YOUTUBE',
        supportsExplicitAdult: false, // Prohibido contenido explícito
        allowedFormats: ['HORIZONTAL_16_9', 'VERTICAL_9_16'],
        status: 'CONNECTED',
        lastVerifiedAt: new Date().toISOString()
      },
      {
        id: 'dest_instagram',
        name: 'Instagram Graph API (Perfil de Creadora)',
        channelType: 'INSTAGRAM',
        supportsExplicitAdult: false, // Prohibida desnudez/adultos
        allowedFormats: ['VERTICAL_9_16', 'SQUARE_1_1'],
        status: 'CONNECTED',
        lastVerifiedAt: new Date().toISOString()
      },
      {
        id: 'dest_tiktok',
        name: 'TikTok Content Posting API (Cuenta de Marca)',
        channelType: 'TIKTOK',
        supportsExplicitAdult: false, // Prohibido estrictamente
        allowedFormats: ['VERTICAL_9_16'],
        status: 'POLICY_RESTRICTED',
        lastVerifiedAt: new Date().toISOString()
      }
    ];

    destList.forEach(d => this.destinations.set(d.id, d));

    // 2. Initial Media Item
    const seedItem: ContentItem = {
      id: 'med_teaser_01',
      creatorId: 'USR-MOD-101',
      title: 'Teaser Promocional Sesión Neon & RNNoise 1080p60',
      mediaType: 'VIDEO',
      rating: 'TEASER_CLEAN_18+',
      originalMediaUrl: 'https://cdn.liveluxury.co/videos/teaser_neon_raw.mp4',
      previewUrl: 'https://cdn.liveluxury.co/videos/teaser_neon_preview.mp4',
      format: 'VERTICAL_9_16',
      durationSeconds: 45,
      hasConsent: true,
      consentRecordHash: crypto.createHash('sha256').update('consent_mod_101_teaser').digest('hex'),
      createdAt: new Date().toISOString()
    };
    this.mediaLibrary.set(seedItem.id, seedItem);

    // 3. Initial Job
    const seedJob: PublishingJob = {
      id: 'job_pub_01',
      contentId: seedItem.id,
      creatorId: seedItem.creatorId,
      destinationId: 'dest_own_platform',
      channelType: 'OWN_PLATFORM',
      scheduledAt: new Date().toISOString(),
      status: 'PUBLISHED',
      publishedAt: new Date().toISOString(),
      policyCheckNotes: 'Aprobado para distribución en plataforma propia y club de fans.',
      externalPostId: 'POST-LL-2026-9901',
      retryCount: 0,
      createdAt: new Date().toISOString()
    };
    this.jobs.set(seedJob.id, seedJob);

    // 4. Initial Metrics
    this.metrics.set(seedJob.id, {
      jobId: seedJob.id,
      destinationName: 'LiveLuxury Colombia',
      views: 3420,
      clicks: 810,
      engagementRate: 23.68,
      utmCampaign: 'promo_neon_vip'
    });
  }

  // --- Media Library ---
  public addMediaItem(data: {
    creatorId: string;
    title: string;
    mediaType: 'VIDEO' | 'PHOTO' | 'CLIP' | 'SUBTITLE' | 'THUMBNAIL';
    rating: ContentRating;
    originalMediaUrl: string;
    format: MediaFormat;
    durationSeconds?: number;
    hasConsent: boolean;
  }): { success: boolean; item?: ContentItem; error?: string } {
    if (!data.hasConsent) {
      return { success: false, error: 'Se requiere consentimiento legal explícito y verificado para incorporar medios a la biblioteca.' };
    }
    if (!data.title || !data.originalMediaUrl) {
      return { success: false, error: 'Título y URL del medio son obligatorios.' };
    }

    const itemId = `med_${crypto.randomUUID()}`;
    const consentRecordHash = crypto.createHash('sha256')
      .update(`${itemId}:${data.creatorId}:${Date.now()}`)
      .digest('hex');

    const item: ContentItem = {
      id: itemId,
      creatorId: data.creatorId,
      title: data.title,
      mediaType: data.mediaType,
      rating: data.rating,
      originalMediaUrl: data.originalMediaUrl,
      previewUrl: `${data.originalMediaUrl}?watermark=liveluxury_protected`,
      format: data.format,
      durationSeconds: data.durationSeconds,
      hasConsent: true,
      consentRecordHash,
      createdAt: new Date().toISOString()
    };

    this.mediaLibrary.set(itemId, item);
    return { success: true, item };
  }

  // --- Smart Clip Extraction & Reframe ---
  public extractSmartClip(originalContentId: string, options: {
    title: string;
    startSec: number;
    endSec: number;
    targetFormat: MediaFormat;
  }): ContentItem {
    const original = this.mediaLibrary.get(originalContentId);
    if (!original) {
      throw new Error(`Contenido original ${originalContentId} no encontrado.`);
    }

    const clipDuration = Math.max(1, options.endSec - options.startSec);
    const clipId = `clip_${crypto.randomUUID()}`;

    const clip: ContentItem = {
      id: clipId,
      creatorId: original.creatorId,
      title: options.title,
      mediaType: 'CLIP',
      rating: original.rating,
      originalMediaUrl: `${original.originalMediaUrl}#t=${options.startSec},${options.endSec}`,
      previewUrl: `${original.originalMediaUrl}#t=${options.startSec},${options.endSec}&watermark=clip_preview`,
      format: options.targetFormat,
      durationSeconds: clipDuration,
      hasConsent: original.hasConsent,
      consentRecordHash: original.consentRecordHash,
      createdAt: new Date().toISOString()
    };

    this.mediaLibrary.set(clipId, clip);
    return clip;
  }

  // --- Destination Policy Engine & Compliance ---
  public evaluateDestinationPolicy(contentId: string, destinationId: string): {
    allowed: boolean;
    reason: string;
    recommendedMode: 'DIRECT_API' | 'MANUAL_EXPORT_KIT' | 'BLOCKED';
  } {
    const content = this.mediaLibrary.get(contentId);
    if (!content) {
      throw new Error(`Contenido ${contentId} no encontrado.`);
    }

    const dest = this.destinations.get(destinationId);
    if (!dest) {
      throw new Error(`Destino ${destinationId} no encontrado.`);
    }

    // Rule: Strict adult content policy gating
    if (content.rating === 'EXPLICIT_ADULT_18+' && !dest.supportsExplicitAdult) {
      return {
        allowed: false,
        reason: `Políticas de ${dest.name} prohíben taxativamente contenido adulto explícito. Solo permitido en Plataforma Propia o Bóvedas Privadas.`,
        recommendedMode: 'BLOCKED'
      };
    }

    // Check format compatibility
    if (!dest.allowedFormats.includes(content.format)) {
      return {
        allowed: false,
        reason: `El formato ${content.format} no es compatible con ${dest.name}. Requiere transcodificación o reencuadre.`,
        recommendedMode: 'MANUAL_EXPORT_KIT'
      };
    }

    return {
      allowed: true,
      reason: `El contenido cumple las políticas de elegibilidad de ${dest.name}.`,
      recommendedMode: 'DIRECT_API'
    };
  }

  // --- Scheduling & Job Queue ---
  public schedulePublishingJob(data: {
    contentId: string;
    creatorId: string;
    destinationId: string;
    scheduledAt: string;
  }): { success: boolean; job?: PublishingJob; error?: string } {
    const policy = this.evaluateDestinationPolicy(data.contentId, data.destinationId);
    const dest = this.destinations.get(data.destinationId)!;

    if (!policy.allowed && policy.recommendedMode === 'BLOCKED') {
      return {
        success: false,
        error: `Publicación rechazada por política: ${policy.reason}`
      };
    }

    const jobId = `job_${crypto.randomUUID()}`;
    const newJob: PublishingJob = {
      id: jobId,
      contentId: data.contentId,
      creatorId: data.creatorId,
      destinationId: data.destinationId,
      channelType: dest.channelType,
      scheduledAt: data.scheduledAt,
      status: policy.allowed ? 'SCHEDULED' : 'POLICY_BLOCKED',
      policyCheckNotes: policy.reason,
      retryCount: 0,
      createdAt: new Date().toISOString()
    };

    this.jobs.set(jobId, newJob);
    return { success: true, job: newJob };
  }

  public executeJob(jobId: string): PublishingJob {
    const job = this.jobs.get(jobId);
    if (!job) {
      throw new Error(`Trabajo ${jobId} no encontrado.`);
    }
    if (job.status === 'POLICY_BLOCKED') {
      throw new Error(`El trabajo está bloqueado por políticas de destino.`);
    }

    job.status = 'PUBLISHED';
    job.publishedAt = new Date().toISOString();
    job.externalPostId = `EXT_${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    // Record initial metrics
    this.metrics.set(job.id, {
      jobId: job.id,
      destinationName: this.destinations.get(job.destinationId)?.name || 'Canal',
      views: 0,
      clicks: 0,
      engagementRate: 0.0,
      utmCampaign: `camp_${Date.now()}`
    });

    return job;
  }

  // --- Subtitles & Transcriptions ---
  public generateSubtitleTrack(contentId: string, language: string, cues: SubtitleCue[]): SubtitleTrack {
    const trackId = `sub_${crypto.randomUUID()}`;
    const track: SubtitleTrack = {
      id: trackId,
      contentId,
      language,
      format: 'SRT',
      cues,
      createdAt: new Date().toISOString()
    };

    this.subtitleTracks.set(trackId, track);
    return track;
  }

  public exportSubtitleFile(trackId: string, format: 'SRT' | 'VTT'): string {
    const track = this.subtitleTracks.get(trackId);
    if (!track) {
      throw new Error(`Pista de subtítulos ${trackId} no encontrada.`);
    }

    if (format === 'VTT') {
      let vtt = 'WEBVTT\n\n';
      track.cues.forEach((c, i) => {
        const start = this.formatTimeSecToVtt(c.startSec);
        const end = this.formatTimeSecToVtt(c.endSec);
        vtt += `${i + 1}\n${start} --> ${end}\n${c.text}\n\n`;
      });
      return vtt;
    } else {
      let srt = '';
      track.cues.forEach((c, i) => {
        const start = this.formatTimeSecToSrt(c.startSec);
        const end = this.formatTimeSecToSrt(c.endSec);
        srt += `${i + 1}\n${start} --> ${end}\n${c.text}\n\n`;
      });
      return srt;
    }
  }

  private formatTimeSecToSrt(sec: number): string {
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(Math.floor(sec % 60)).padStart(2, '0');
    const ms = String(Math.floor((sec % 1) * 1000)).padStart(3, '0');
    return `${h}:${m}:${s},${ms}`;
  }

  private formatTimeSecToVtt(sec: number): string {
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(Math.floor(sec % 60)).padStart(2, '0');
    const ms = String(Math.floor((sec % 1) * 1000)).padStart(3, '0');
    return `${h}:${m}:${s}.${ms}`;
  }

  // --- Manual Export Kit Generator ---
  public generateManualExportKit(contentId: string): {
    mediaUrl: string;
    suggestedTitle: string;
    suggestedHashtags: string[];
    downloadLinks: { videoUrl: string; thumbnailUrl: string; srtUrl: string };
  } {
    const content = this.mediaLibrary.get(contentId);
    if (!content) {
      throw new Error(`Contenido ${contentId} no encontrado.`);
    }

    return {
      mediaUrl: content.originalMediaUrl,
      suggestedTitle: `${content.title} | LiveLuxury Creadora Oficial`,
      suggestedHashtags: ['#Creator', '#LiveStreaming', '#MedellinCams', '#OfficialTeaser'],
      downloadLinks: {
        videoUrl: content.originalMediaUrl,
        thumbnailUrl: `${content.originalMediaUrl}_thumb.jpg`,
        srtUrl: `${content.originalMediaUrl}_subtitles.srt`
      }
    };
  }

  // --- Overview & Metrics ---
  public getPublishingOverview(): {
    totalMediaItems: number;
    totalDestinations: number;
    totalScheduledJobs: number;
    totalPublishedJobs: number;
    totalBlockedJobs: number;
  } {
    const scheduled = Array.from(this.jobs.values()).filter(j => j.status === 'SCHEDULED').length;
    const published = Array.from(this.jobs.values()).filter(j => j.status === 'PUBLISHED').length;
    const blocked = Array.from(this.jobs.values()).filter(j => j.status === 'POLICY_BLOCKED').length;

    return {
      totalMediaItems: this.mediaLibrary.size,
      totalDestinations: this.destinations.size,
      totalScheduledJobs: scheduled,
      totalPublishedJobs: published,
      totalBlockedJobs: blocked
    };
  }

  public getAllMedia(): ContentItem[] {
    return Array.from(this.mediaLibrary.values());
  }

  public getAllDestinations(): PublishingDestination[] {
    return Array.from(this.destinations.values());
  }

  public getAllJobs(): PublishingJob[] {
    return Array.from(this.jobs.values());
  }

  public getJobMetrics(jobId: string): PerformanceMetric | undefined {
    return this.metrics.get(jobId);
  }
}

export const contentPublishingEngine = new ContentPublishingEngine();
