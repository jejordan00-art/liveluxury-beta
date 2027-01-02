/**
 * apps/api/src/growth/luxury-boost-score-service.ts
 * Implementación canónica de:
 * 1. Política única de elegibilidad (edad 18+, KYC aprobado, sin suspensión, conforme a reglamento).
 * 2. LuxuryScore explicable de 100 puntos (NUNCA influenciado por pagos, saldos privados ni PII).
 * 3. LiveLuxury Boost temporal (5, 15, 30 min) en créditos TEST sandbox con idempotencia y expiración real.
 * 4. Reglamento estricto de transmisión y pausa inmediata ante participantes no autorizados (SLA 30 min).
 */

import { isAdminRole, normalizeUserRole, type AuthSessionPayload } from '../auth/types.ts';

export type BoostDurationMinutes = 5 | 15 | 30;

export const ALLOWED_BOOST_DURATIONS: ReadonlyArray<BoostDurationMinutes> = Object.freeze([5, 15, 30]);

export const BROADCAST_POLICY_VERSION = '2027.01.v1';

export type ProhibitedContentCategory =
  | 'MINORS_OR_CSAM'
  | 'UNVERIFIED_PARTICIPANT'
  | 'SELF_HARM_VIOLENCE_BLOOD'
  | 'COERCION_TRAFFICKING'
  | 'INTOXICATION_IMPAIRING_CONSENT'
  | 'HARASSMENT_RELIGIOUS_DISCRIMINATION'
  | 'HIDDEN_CAM_NON_CONSENSUAL'
  | 'IMPERSONATION_DEEPFAKE'
  | 'FRAUD_PAYMENT_MANIPULATION'
  | 'ILLEGAL_OR_COPYRIGHT';

export const PROHIBITED_POLICY_RULES: ReadonlyArray<{
  code: ProhibitedContentCategory;
  severity: 'CRITICAL' | 'HIGH';
  immediatePause: boolean;
  requiresHumanReview: true;
  description: string;
}> = Object.freeze([
  { code: 'MINORS_OR_CSAM', severity: 'CRITICAL', immediatePause: true, requiresHumanReview: true, description: 'Menores y representaciones sexualizadas de menores.' },
  { code: 'UNVERIFIED_PARTICIPANT', severity: 'CRITICAL', immediatePause: true, requiresHumanReview: true, description: 'Participantes sin verificación de edad, identidad y consentimiento.' },
  { code: 'SELF_HARM_VIOLENCE_BLOOD', severity: 'CRITICAL', immediatePause: true, requiresHumanReview: true, description: 'Autolesiones, sangre, violencia, heridas y prácticas peligrosas.' },
  { code: 'COERCION_TRAFFICKING', severity: 'CRITICAL', immediatePause: true, requiresHumanReview: true, description: 'Coacción, explotación, tráfico de personas y ausencia de consentimiento.' },
  { code: 'INTOXICATION_IMPAIRING_CONSENT', severity: 'CRITICAL', immediatePause: true, requiresHumanReview: true, description: 'Intoxicación que impida consentir libremente.' },
  { code: 'HARASSMENT_RELIGIOUS_DISCRIMINATION', severity: 'HIGH', immediatePause: false, requiresHumanReview: true, description: 'Acoso y discriminación religiosa.' },
  { code: 'HIDDEN_CAM_NON_CONSENSUAL', severity: 'CRITICAL', immediatePause: true, requiresHumanReview: true, description: 'Cámaras ocultas, filtraciones y exposición de terceros.' },
  { code: 'IMPERSONATION_DEEPFAKE', severity: 'HIGH', immediatePause: true, requiresHumanReview: true, description: 'Suplantación y contenido íntimo manipulado sin autorización.' },
  { code: 'FRAUD_PAYMENT_MANIPULATION', severity: 'HIGH', immediatePause: false, requiresHumanReview: true, description: 'Fraude, chantaje y manipulación del sistema de pagos.' },
  { code: 'ILLEGAL_OR_COPYRIGHT', severity: 'HIGH', immediatePause: false, requiresHumanReview: true, description: 'Contenido ilegal o que infrinja derechos de terceros.' },
]);

export interface CreatorEligibilityInput {
  creatorId: string;
  studioId?: string;
  stageName: string;
  isAgeVerified: boolean;
  kycStatus: 'NOT_SUBMITTED' | 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'EXPIRED' | 'SUSPENDED';
  accountStatus: 'ACTIVE' | 'PAUSED' | 'SUSPENDED';
  registeredDaysAgo: number;
  isLive: boolean;
  relevanceRaw: number; // 0..1
  technicalQualityRaw: number; // 0..1
  authenticInteractionsRaw: number; // 0..1
  rotationFairnessRaw: number; // 0..1
  satisfactionRaw: number; // 0..1
  artificialMetricsDetected?: boolean;
  outdoorBroadcast?: boolean;
  outdoorAuthorizedNoThirdParties?: boolean;
  streamDurationHours?: number;
}

export interface LuxuryScoreBreakdown {
  totalOrganicScore: number; // 0..100 (NEVER includes paid Boost)
  relevance: number; // max 30
  technicalQuality: number; // max 20
  authenticInteractions: number; // max 20
  rotationFairness: number; // max 20
  satisfaction: number; // max 10
  isNewTalent: boolean;
  manipulationFlag: boolean;
  fatigueCapApplied: boolean;
}

export interface BoostCampaign {
  boostId: string;
  idempotencyKey: string;
  creatorId: string;
  studioId?: string;
  purchasedByUserId: string;
  purchasedByRole: string;
  durationMinutes: BoostDurationMinutes;
  priceTestCredits: number;
  slotPosition: number;
  label: 'Promocionado';
  status: 'PENDING_CREATOR_CONSENT' | 'QUEUED' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED' | 'REVOKED_POLICY';
  creatorConsented: boolean;
  createdAtMs: number;
  startsAtMs?: number;
  expiresAtMs?: number;
  impressions: number;
  clicks: number;
  refundedTestCredits: number;
}

export interface ModerationCase {
  caseId: string;
  creatorId: string;
  roomId: string;
  policyVersion: string;
  category: ProhibitedContentCategory;
  severity: 'CRITICAL' | 'HIGH';
  streamPausedImmediately: boolean;
  reviewSlaDeadlineMs: number; // +30 minutos operativos iniciales
  automatedTriggerOnly: boolean;
  requiresHumanReview: true;
  permanentBanAppliedAutomatically: false;
  status: 'OPEN' | 'UNDER_HUMAN_REVIEW' | 'RESOLVED_CLEARED' | 'RESOLVED_SUSPENDED' | 'APPEALED';
  createdAtMs: number;
  decisionHistory: Array<{ at: string; actorId: string; action: string; note: string }>;
}

export interface BoostModuleConfig {
  globallyEnabled: boolean;
  maxActiveSlots: number;
  newTalentQuotaRatio: number; // 0.25 por defecto
  pricesTestCredits: Record<BoostDurationMinutes, number>;
  maxBoostsPerCreatorPerDay: number;
}

export const DEFAULT_BOOST_CONFIG: Readonly<BoostModuleConfig> = Object.freeze({
  globallyEnabled: true,
  maxActiveSlots: 4,
  newTalentQuotaRatio: 0.25,
  pricesTestCredits: { 5: 50, 15: 120, 30: 210 },
  maxBoostsPerCreatorPerDay: 4,
});

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

export class LuxuryBoostAndPolicyService {
  private config: BoostModuleConfig = {
    ...DEFAULT_BOOST_CONFIG,
    pricesTestCredits: { ...DEFAULT_BOOST_CONFIG.pricesTestCredits },
  };
  private readonly creators = new Map<string, CreatorEligibilityInput>();
  private readonly boosts = new Map<string, BoostCampaign>();
  private readonly idempotencyIndex = new Map<string, string>();
  private readonly moderationCases = new Map<string, ModerationCase>();
  private readonly auditLog: Array<{ at: string; actorId: string; role: string; action: string; details: string }> = [];

  public registerOrUpdateCreator(entry: CreatorEligibilityInput): void {
    this.creators.set(entry.creatorId, { ...entry });
  }

  public isCreatorEligible(c: CreatorEligibilityInput): { eligible: boolean; reason?: string } {
    if (c.isAgeVerified !== true) return { eligible: false, reason: 'AGE_VERIFICATION_REQUIRED' };
    if (c.kycStatus !== 'APPROVED') return { eligible: false, reason: 'KYC_NOT_APPROVED' };
    if (c.accountStatus !== 'ACTIVE') return { eligible: false, reason: `ACCOUNT_${c.accountStatus}` };
    if (c.outdoorBroadcast && c.outdoorAuthorizedNoThirdParties !== true) {
      return { eligible: false, reason: 'OUTDOOR_LOCATION_OR_CONSENT_MISSING' };
    }
    return { eligible: true };
  }

  /**
   * LuxuryScore explicable de 100 puntos (NUNCA usa pagos, saldos privados ni PII).
   */
  public computeLuxuryScore(c: CreatorEligibilityInput): LuxuryScoreBreakdown {
    const relevance = Math.round(clamp01(c.relevanceRaw) * 30);
    const technicalQuality = Math.round(clamp01(c.technicalQualityRaw) * 20);
    const manipulationFlag = Boolean(c.artificialMetricsDetected);
    const authenticInteractions = manipulationFlag ? 0 : Math.round(clamp01(c.authenticInteractionsRaw) * 20);
    const rotationFairness = Math.round(clamp01(c.rotationFairnessRaw) * 20);
    const satisfaction = Math.round(clamp01(c.satisfactionRaw) * 10);

    // No incentivar transmisiones peligrosamente prolongadas (> 8 h)
    const fatigueCapApplied = typeof c.streamDurationHours === 'number' && c.streamDurationHours > 8;
    const rawTotal = relevance + technicalQuality + authenticInteractions + rotationFairness + satisfaction;
    const totalOrganicScore = fatigueCapApplied ? Math.min(rawTotal, 70) : rawTotal;
    const isNewTalent = c.registeredDaysAgo <= 30 && this.isCreatorEligible(c).eligible;

    return {
      totalOrganicScore,
      relevance,
      technicalQuality,
      authenticInteractions,
      rotationFairness,
      satisfaction,
      isNewTalent,
      manipulationFlag,
      fatigueCapApplied,
    };
  }

  /**
   * Devuelve el feed separado: `sponsoredSlots` (con etiqueta Promocionado) y `organicRanking`
   * aplicando efectivamente la cuota mínima del 25% para nuevos talentos elegibles.
   */
  public getDiscoveryFeed(nowMs: number = Date.now()): {
    sponsoredSlots: Array<{ boostId: string; creatorId: string; stageName: string; slotPosition: number; label: 'Promocionado'; expiresAtMs: number; remainingSeconds: number }>;
    organicRanking: Array<{ creatorId: string; stageName: string; score: LuxuryScoreBreakdown }>;
    newTalentRatioApplied: number;
  } {
    this.expireDueBoosts(nowMs);

    const eligibleCreators = Array.from(this.creators.values()).filter((c) => this.isCreatorEligible(c).eligible);
    const scored = eligibleCreators
      .map((c) => ({ creatorId: c.creatorId, stageName: c.stageName, score: this.computeLuxuryScore(c) }))
      .sort((a, b) => b.score.totalOrganicScore - a.score.totalOrganicScore);

    // Aplicar cuota mínima del 25% de nuevos talentos cuando existan suficientes cuentas elegibles
    const quota = this.config.newTalentQuotaRatio;
    const newPool = scored.filter((s) => s.score.isNewTalent);
    const vetPool = scored.filter((s) => !s.score.isNewTalent);
    const minNewRequired = Math.min(newPool.length, Math.ceil(scored.length * quota));
    const organicRanking: typeof scored = [];
    if (minNewRequired > 0 && scored.length > 0) {
      const interval = Math.max(1, Math.floor(scored.length / minNewRequired));
      let ni = 0;
      let vi = 0;
      for (let i = 0; i < scored.length; i++) {
        const pickNew = ni < newPool.length && (vi >= vetPool.length || (i % interval === 0 && ni < minNewRequired));
        if (pickNew) organicRanking.push(newPool[ni++]);
        else if (vi < vetPool.length) organicRanking.push(vetPool[vi++]);
        else if (ni < newPool.length) organicRanking.push(newPool[ni++]);
      }
    } else {
      organicRanking.push(...scored);
    }

    const activeBoosts = Array.from(this.boosts.values())
      .filter((b) => b.status === 'ACTIVE' && this.creators.has(b.creatorId) && this.isCreatorEligible(this.creators.get(b.creatorId)!).eligible)
      .sort((a, b) => a.slotPosition - b.slotPosition)
      .slice(0, this.config.maxActiveSlots)
      .map((b) => ({
        boostId: b.boostId,
        creatorId: b.creatorId,
        stageName: this.creators.get(b.creatorId)!.stageName,
        slotPosition: b.slotPosition,
        label: 'Promocionado' as const,
        expiresAtMs: b.expiresAtMs || nowMs,
        remainingSeconds: Math.max(0, Math.ceil(((b.expiresAtMs || nowMs) - nowMs) / 1000)),
      }));

    const actualNew = organicRanking.filter((r) => r.score.isNewTalent).length;
    return {
      sponsoredSlots: activeBoosts,
      organicRanking,
      newTalentRatioApplied: organicRanking.length > 0 ? actualNew / organicRanking.length : 0,
    };
  }

  public requestBoost(
    session: AuthSessionPayload | undefined,
    input: {
      creatorId: string;
      durationMinutes: BoostDurationMinutes;
      idempotencyKey: string;
      creatorConsented?: boolean;
      nowMs?: number;
    },
  ): { ok: boolean; status: number; boost?: BoostCampaign; duplicate?: boolean; error?: string } {
    if (!this.config.globallyEnabled) return { ok: false, status: 503, error: 'LiveLuxury Boost está desactivado globalmente.' };
    if (!session || session.isAgeVerified !== true) return { ok: false, status: 401, error: 'Sesión verificada (+18) requerida.' };
    if (!input.idempotencyKey || input.idempotencyKey.trim().length < 4) {
      return { ok: false, status: 400, error: 'Se requiere idempotencyKey válido para evitar cobros duplicados.' };
    }
    if (!ALLOWED_BOOST_DURATIONS.includes(input.durationMinutes)) {
      return { ok: false, status: 400, error: 'Duración inválida. Permitidas: 5, 15 o 30 minutos.' };
    }

    // Idempotencia: nunca duplicar cobro ni campaña
    const existingId = this.idempotencyIndex.get(input.idempotencyKey);
    if (existingId) {
      return { ok: true, status: 200, duplicate: true, boost: this.boosts.get(existingId) };
    }

    const creator = this.creators.get(input.creatorId);
    if (!creator) return { ok: false, status: 404, error: 'Creadora no encontrada.' };
    const elig = this.isCreatorEligible(creator);
    if (!elig.eligible) {
      return { ok: false, status: 403, error: `La sala no es elegible para promoción (${elig.reason}).` };
    }

    // Aislamiento de estudio
    const role = normalizeUserRole(session.role);
    if (role === 'STUDIO' && creator.studioId !== session.studioId) {
      return { ok: false, status: 403, error: 'Un estudio solo puede promocionar creadoras vinculadas a su propio estudio.' };
    }

    const nowMs = input.nowMs ?? Date.now();
    const dayAgo = nowMs - 24 * 60 * 60 * 1000;
    const recentCount = Array.from(this.boosts.values()).filter(
      (b) => b.creatorId === input.creatorId && b.createdAtMs >= dayAgo && b.status !== 'CANCELLED',
    ).length;
    if (recentCount >= this.config.maxBoostsPerCreatorPerDay) {
      return { ok: false, status: 429, error: 'Límite diario de promociones alcanzado para esta sala.' };
    }

    const consentGiven = (role === 'MODEL' && session.userId === creator.creatorId) || input.creatorConsented === true;
    this.expireDueBoosts(nowMs);
    const activeCount = Array.from(this.boosts.values()).filter((b) => b.status === 'ACTIVE').length;
    const hasSlot = activeCount < this.config.maxActiveSlots;

    const status: BoostCampaign['status'] = !consentGiven
      ? 'PENDING_CREATOR_CONSENT'
      : (hasSlot ? 'ACTIVE' : 'QUEUED');

    const boostId = `boost-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const price = this.config.pricesTestCredits[input.durationMinutes];
    const campaign: BoostCampaign = {
      boostId,
      idempotencyKey: input.idempotencyKey,
      creatorId: input.creatorId,
      studioId: creator.studioId,
      purchasedByUserId: session.userId,
      purchasedByRole: role,
      durationMinutes: input.durationMinutes,
      priceTestCredits: price,
      slotPosition: hasSlot ? activeCount + 1 : this.config.maxActiveSlots + 1,
      label: 'Promocionado',
      status,
      creatorConsented: consentGiven,
      createdAtMs: nowMs,
      startsAtMs: status === 'ACTIVE' ? nowMs : undefined,
      expiresAtMs: status === 'ACTIVE' ? nowMs + input.durationMinutes * 60_000 : undefined,
      impressions: 0,
      clicks: 0,
      refundedTestCredits: 0,
    };
    this.boosts.set(boostId, campaign);
    this.idempotencyIndex.set(input.idempotencyKey, boostId);
    this.auditLog.push({ at: new Date(nowMs).toISOString(), actorId: session.userId, role, action: 'BOOST_REQUESTED', details: `${boostId} (${status}) ${price} TEST` });
    return { ok: true, status: 201, boost: campaign };
  }

  public expireDueBoosts(nowMs: number = Date.now()): number {
    let expired = 0;
    for (const b of this.boosts.values()) {
      if (b.status === 'ACTIVE' && typeof b.expiresAtMs === 'number' && nowMs >= b.expiresAtMs) {
        b.status = 'EXPIRED';
        expired++;
      }
    }
    // Promover la cola si se liberaron espacios
    let activeCount = Array.from(this.boosts.values()).filter((b) => b.status === 'ACTIVE').length;
    if (activeCount < this.config.maxActiveSlots) {
      const queued = Array.from(this.boosts.values())
        .filter((b) => b.status === 'QUEUED')
        .sort((a, b) => a.createdAtMs - b.createdAtMs);
      for (const q of queued) {
        if (activeCount >= this.config.maxActiveSlots) break;
        q.status = 'ACTIVE';
        q.startsAtMs = nowMs;
        q.expiresAtMs = nowMs + q.durationMinutes * 60_000;
        q.slotPosition = ++activeCount;
      }
    }
    return expired;
  }

  public cancelBoost(session: AuthSessionPayload | undefined, boostId: string): { ok: boolean; status: number; refundTestCredits?: number; error?: string } {
    if (!session) return { ok: false, status: 401, error: 'Autenticación requerida.' };
    const b = this.boosts.get(boostId);
    if (!b) return { ok: false, status: 404, error: 'Promoción no encontrada.' };
    if (b.purchasedByUserId !== session.userId && b.creatorId !== session.userId && !isAdminRole(session.role)) {
      return { ok: false, status: 403, error: 'No autorizado para cancelar esta promoción.' };
    }
    if (b.status === 'EXPIRED' || b.status === 'CANCELLED') {
      return { ok: false, status: 400, error: 'La promoción ya finalizó.' };
    }
    const refund = b.status === 'ACTIVE' ? Math.round(b.priceTestCredits * 0.5) : b.priceTestCredits;
    b.status = 'CANCELLED';
    b.refundedTestCredits = refund;
    return { ok: true, status: 200, refundTestCredits: refund };
  }

  /**
   * Ante un participante no autorizado o incidente crítico:
   * - Pausa INMEDIATAMENTE la transmisión (no espera 30 minutos).
   * - Retira la sala de catálogo, búsqueda y promociones activas.
   * - Abre caso de moderación con plazo operativo inicial de revisión de 30 minutos.
   * - Nunca aplica ban permanente ni determina edad solo por IA.
   */
  public reportPolicyViolation(input: {
    creatorId: string;
    roomId: string;
    category: ProhibitedContentCategory;
    automatedTriggerOnly?: boolean;
    nowMs?: number;
  }): ModerationCase {
    const rule = PROHIBITED_POLICY_RULES.find((r) => r.code === input.category)!;
    const nowMs = input.nowMs ?? Date.now();
    const creator = this.creators.get(input.creatorId);

    if (creator && rule.immediatePause) {
      creator.accountStatus = 'PAUSED';
      creator.isLive = false;
    }

    // Revocar promociones activas o en cola si existe riesgo grave
    if (rule.immediatePause) {
      for (const b of this.boosts.values()) {
        if (b.creatorId === input.creatorId && (b.status === 'ACTIVE' || b.status === 'QUEUED')) {
          b.status = 'REVOKED_POLICY';
        }
      }
    }

    const modCase: ModerationCase = {
      caseId: `mod-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      creatorId: input.creatorId,
      roomId: input.roomId,
      policyVersion: BROADCAST_POLICY_VERSION,
      category: input.category,
      severity: rule.severity,
      streamPausedImmediately: rule.immediatePause,
      reviewSlaDeadlineMs: nowMs + 30 * 60_000, // 30 min SLA operativo de revisión/escalamiento
      automatedTriggerOnly: Boolean(input.automatedTriggerOnly),
      requiresHumanReview: true,
      permanentBanAppliedAutomatically: false,
      status: 'OPEN',
      createdAtMs: nowMs,
      decisionHistory: [
        {
          at: new Date(nowMs).toISOString(),
          actorId: input.automatedTriggerOnly ? 'system-detector' : 'reporter',
          action: rule.immediatePause ? 'STREAM_PAUSED_IMMEDIATELY' : 'CASE_OPENED',
          note: `Política ${BROADCAST_POLICY_VERSION} · ${input.category}`,
        },
      ],
    };
    this.moderationCases.set(modCase.caseId, modCase);
    return modCase;
  }

  public suspendCreatorImmediately(session: AuthSessionPayload | undefined, creatorId: string, reason: string): { ok: boolean; status: number } {
    if (!session) return { ok: false, status: 401 };
    const role = normalizeUserRole(session.role);
    if (role !== 'MODERATOR' && !isAdminRole(session.role)) return { ok: false, status: 403 };
    const creator = this.creators.get(creatorId);
    if (!creator) return { ok: false, status: 404 };
    creator.accountStatus = 'SUSPENDED';
    creator.isLive = false;
    for (const b of this.boosts.values()) {
      if (b.creatorId === creatorId && (b.status === 'ACTIVE' || b.status === 'QUEUED' || b.status === 'PENDING_CREATOR_CONSENT')) {
        b.status = 'REVOKED_POLICY';
      }
    }
    this.auditLog.push({ at: new Date().toISOString(), actorId: session.userId, role, action: 'CREATOR_SUSPENDED', details: `${creatorId}: ${reason}` });
    return { ok: true, status: 200 };
  }

  public updateConfigAsAdmin(session: AuthSessionPayload | undefined, patch: Partial<BoostModuleConfig>): { ok: boolean; status: number; config?: BoostModuleConfig } {
    if (!session) return { ok: false, status: 401 };
    const role = normalizeUserRole(session.role);
    if (!isAdminRole(session.role)) return { ok: false, status: 403 };
    // Solo SUPER_ADMIN puede activar/desactivar globalmente el módulo
    if (typeof patch.globallyEnabled === 'boolean' && role !== 'SUPER_ADMIN') {
      return { ok: false, status: 403 };
    }
    this.config = {
      ...this.config,
      ...patch,
      pricesTestCredits: patch.pricesTestCredits ? { ...this.config.pricesTestCredits, ...patch.pricesTestCredits } : this.config.pricesTestCredits,
    };
    this.auditLog.push({ at: new Date().toISOString(), actorId: session.userId, role, action: 'BOOST_CONFIG_UPDATED', details: JSON.stringify(patch) });
    return { ok: true, status: 200, config: { ...this.config } };
  }

  public getAuditLog(session: AuthSessionPayload | undefined) {
    if (!session || normalizeUserRole(session.role) !== 'SUPER_ADMIN') {
      return { ok: false, status: 403, events: [] };
    }
    return { ok: true, status: 200, events: [...this.auditLog] };
  }
}
