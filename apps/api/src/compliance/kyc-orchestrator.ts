/**
 * apps/api/src/compliance/kyc-orchestrator.ts
 * Arquitectura KYC desacoplada compatible con Sumsub y Veriff para LiveLuxury.
 * Implementa 8 estados internos canónicos, validación 18+, revisión manual,
 * webhooks idempotentes/ordenados y aislamiento estricto de los 6 roles.
 */

import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { AuthSessionPayload } from '../auth/types.ts';

export type CanonicalKycStatus =
  | 'NOT_STARTED'
  | 'PENDING'
  | 'IN_REVIEW'
  | 'VERIFIED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'RETRY_REQUIRED'
  | 'MANUAL_REVIEW';

export type KycProviderId = 'SUMSUB' | 'VERIFF';

export interface ProviderSessionResult {
  provider: KycProviderId;
  applicantId: string;
  sessionToken: string;
  verificationUrl: string;
  expiresAt: string;
}

export interface NormalizedWebhookEvent {
  eventId: string;
  provider: KycProviderId;
  applicantId: string;
  externalUserId: string;
  eventTimestampMs: number;
  mappedStatus: CanonicalKycStatus;
  ageVerified18Plus: boolean;
  documentExpired: boolean;
  rejectReasons: string[];
}

export interface KycProviderAdapter {
  readonly providerId: KycProviderId;
  createSession(userId: string, countryCode: string): ProviderSessionResult;
  verifySignature(rawBody: string, signatureHeader: string | undefined): boolean;
  parseWebhook(rawBody: string): NormalizedWebhookEvent;
}

export class SumsubKycAdapter implements KycProviderAdapter {
  public readonly providerId: KycProviderId = 'SUMSUB';
  private readonly webhookSecret: string;

  constructor(webhookSecret?: string) {
    const secret = webhookSecret ?? process.env.SUMSUB_WEBHOOK_SECRET ?? 'dev-sumsub-secret-32-chars!!';
    if (process.env.NODE_ENV === 'production' && secret === 'dev-sumsub-secret-32-chars!!') {
      throw new Error('SUMSUB_WEBHOOK_SECRET_REQUIRED_IN_PRODUCTION');
    }
    this.webhookSecret = secret;
  }

  public createSession(userId: string, countryCode: string): ProviderSessionResult {
    const applicantId = `sumsub_${userId}_${Date.now()}`;
    return {
      provider: 'SUMSUB',
      applicantId,
      sessionToken: `sbx_sumsub_${randomUUID()}`,
      verificationUrl: `https://cockpit.sumsub.com/sandbox/sdk?applicant=${encodeURIComponent(applicantId)}&country=${encodeURIComponent(countryCode)}`,
      expiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
    };
  }

  public verifySignature(rawBody: string, signatureHeader: string | undefined): boolean {
    if (!signatureHeader) return false;
    const expected = createHmac('sha256', this.webhookSecret).update(rawBody).digest('hex');
    const a = Buffer.from(signatureHeader);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  public parseWebhook(rawBody: string): NormalizedWebhookEvent {
    const data = JSON.parse(rawBody);
    const answer = data.reviewResult?.reviewAnswer;
    let mappedStatus: CanonicalKycStatus = 'IN_REVIEW';
    if (data.type === 'applicantPending') mappedStatus = 'PENDING';
    else if (data.type === 'applicantOnHold') mappedStatus = 'MANUAL_REVIEW';
    else if (answer === 'GREEN') mappedStatus = 'VERIFIED';
    else if (answer === 'RETRY') mappedStatus = 'RETRY_REQUIRED';
    else if (answer === 'RED') mappedStatus = 'REJECTED';

    if (data.reviewResult?.documentExpired) {
      mappedStatus = 'EXPIRED';
    }

    return {
      eventId: String(data.eventId || `${data.applicantId}_${data.createdAtMs || Date.now()}`),
      provider: 'SUMSUB',
      applicantId: String(data.applicantId || ''),
      externalUserId: String(data.externalUserId || ''),
      eventTimestampMs: Number(data.createdAtMs || Date.now()),
      mappedStatus,
      ageVerified18Plus: Boolean(data.reviewResult?.ageVerified18Plus),
      documentExpired: Boolean(data.reviewResult?.documentExpired),
      rejectReasons: Array.isArray(data.reviewResult?.rejectLabels) ? data.reviewResult.rejectLabels : [],
    };
  }
}

export class VeriffKycAdapter implements KycProviderAdapter {
  public readonly providerId: KycProviderId = 'VERIFF';
  private readonly sharedSecret: string;

  constructor(sharedSecret?: string) {
    const secret = sharedSecret ?? process.env.VERIFF_WEBHOOK_SECRET ?? 'dev-veriff-secret-32-chars!!';
    if (process.env.NODE_ENV === 'production' && secret === 'dev-veriff-secret-32-chars!!') {
      throw new Error('VERIFF_WEBHOOK_SECRET_REQUIRED_IN_PRODUCTION');
    }
    this.sharedSecret = secret;
  }

  public createSession(userId: string, countryCode: string): ProviderSessionResult {
    const applicantId = `veriff_${userId}_${Date.now()}`;
    return {
      provider: 'VERIFF',
      applicantId,
      sessionToken: `sbx_veriff_${randomUUID()}`,
      verificationUrl: `https://magic.veriff.me/sandbox/${encodeURIComponent(applicantId)}?country=${encodeURIComponent(countryCode)}`,
      expiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
    };
  }

  public verifySignature(rawBody: string, signatureHeader: string | undefined): boolean {
    if (!signatureHeader) return false;
    const expected = createHmac('sha256', this.sharedSecret).update(rawBody).digest('hex');
    const a = Buffer.from(signatureHeader);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  public parseWebhook(rawBody: string): NormalizedWebhookEvent {
    const data = JSON.parse(rawBody);
    const status = String(data.verification?.status || '').toLowerCase();
    let mappedStatus: CanonicalKycStatus = 'IN_REVIEW';
    if (status === 'approved') mappedStatus = 'VERIFIED';
    else if (status === 'declined') mappedStatus = 'REJECTED';
    else if (status === 'resubmission_requested') mappedStatus = 'RETRY_REQUIRED';
    else if (status === 'expired') mappedStatus = 'EXPIRED';
    else if (status === 'review') mappedStatus = 'MANUAL_REVIEW';

    return {
      eventId: String(data.id || `${data.verification?.id}_${Date.now()}`),
      provider: 'VERIFF',
      applicantId: String(data.verification?.id || ''),
      externalUserId: String(data.verification?.vendorData || ''),
      eventTimestampMs: Number(data.timestampMs || Date.now()),
      mappedStatus,
      ageVerified18Plus: Boolean(data.verification?.ageVerified18Plus),
      documentExpired: status === 'expired',
      rejectReasons: data.verification?.reason ? [String(data.verification.reason)] : [],
    };
  }
}

export interface KycUserRecord {
  userId: string;
  provider?: KycProviderId;
  applicantId?: string;
  status: CanonicalKycStatus;
  ageVerified18Plus: boolean;
  sessionExpiresAtMs?: number;
  lastEventTimestampMs: number;
  rejectReasons: string[];
  updatedAt: string;
}

export interface KycManualReviewEntry {
  reviewId: string;
  userId: string;
  status: CanonicalKycStatus;
  reason: string;
  reviewerId: string;
  reviewerRole: string;
  correlationId: string;
  createdAt: string;
}

export interface KycAuditEntry {
  correlationId: string;
  action: string;
  userId: string;
  actorId: string;
  provider?: KycProviderId;
  status: CanonicalKycStatus;
  timestamp: string;
}

export class KycOrchestrator {
  private readonly adapters = new Map<KycProviderId, KycProviderAdapter>();
  private readonly records = new Map<string, KycUserRecord>();
  private readonly applicantOwner = new Map<string, string>();
  private readonly processedEventIds = new Set<string>();
  private readonly suspendedUsers = new Set<string>();
  private readonly manualReviews: KycManualReviewEntry[] = [];
  private readonly auditLog: KycAuditEntry[] = [];

  constructor(adapters?: KycProviderAdapter[]) {
    const list = adapters ?? [new SumsubKycAdapter(), new VeriffKycAdapter()];
    for (const adapter of list) {
      this.adapters.set(adapter.providerId, adapter);
    }
  }

  public suspendUser(userId: string): void {
    this.suspendedUsers.add(userId);
  }

  public getRecord(userId: string): KycUserRecord {
    return (
      this.records.get(userId) ?? {
        userId,
        status: 'NOT_STARTED',
        ageVerified18Plus: false,
        lastEventTimestampMs: 0,
        rejectReasons: [],
        updatedAt: new Date(0).toISOString(),
      }
    );
  }

  public canAccessRestrictedCommercialFeatures(session: AuthSessionPayload): {
    allowed: boolean;
    reason?: string;
  } {
    if (this.suspendedUsers.has(session.userId)) {
      return { allowed: false, reason: 'ACCOUNT_SUSPENDED' };
    }
    const rec = this.getRecord(session.userId);
    if (rec.status !== 'VERIFIED' || !rec.ageVerified18Plus) {
      return { allowed: false, reason: `KYC_${rec.status}` };
    }
    return { allowed: true };
  }

  public startVerificationSession(
    session: AuthSessionPayload,
    providerId: KycProviderId = 'SUMSUB',
  ): { status: number; session?: ProviderSessionResult; error?: string } {
    if (!session?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (this.suspendedUsers.has(session.userId)) return { status: 403, error: 'ACCOUNT_SUSPENDED' };

    const adapter = this.adapters.get(providerId);
    if (!adapter) return { status: 400, error: 'UNSUPPORTED_PROVIDER' };

    const created = adapter.createSession(session.userId, session.country || 'CO');
    this.applicantOwner.set(created.applicantId, session.userId);

    const next: KycUserRecord = {
      userId: session.userId,
      provider: providerId,
      applicantId: created.applicantId,
      status: 'PENDING',
      ageVerified18Plus: false,
      sessionExpiresAtMs: Date.parse(created.expiresAt),
      lastEventTimestampMs: Date.now(),
      rejectReasons: [],
      updatedAt: new Date().toISOString(),
    };
    this.records.set(session.userId, next);
    this.recordAudit('SESSION_STARTED', session.userId, session.userId, providerId, 'PENDING');
    return { status: 201, session: created };
  }

  public processProviderWebhook(
    providerId: KycProviderId,
    rawBody: string,
    signatureHeader: string | undefined,
  ): { status: number; duplicate?: boolean; ignoredOutOfOrder?: boolean; record?: KycUserRecord; error?: string } {
    const adapter = this.adapters.get(providerId);
    if (!adapter) return { status: 400, error: 'UNSUPPORTED_PROVIDER' };

    if (!adapter.verifySignature(rawBody, signatureHeader)) {
      return { status: 401, error: 'INVALID_WEBHOOK_SIGNATURE' };
    }

    const evt = adapter.parseWebhook(rawBody);
    if (this.processedEventIds.has(evt.eventId)) {
      return { status: 200, duplicate: true, record: this.getRecord(evt.externalUserId) };
    }

    // Evitar reutilización de applicantId de otra cuenta
    const owner = this.applicantOwner.get(evt.applicantId);
    if (owner && owner !== evt.externalUserId) {
      return { status: 403, error: 'APPLICANT_ACCOUNT_MISMATCH' };
    }
    if (!owner && evt.applicantId) {
      this.applicantOwner.set(evt.applicantId, evt.externalUserId);
    }

    const current = this.getRecord(evt.externalUserId);
    // Protección contra eventos fuera de orden
    if (evt.eventTimestampMs < current.lastEventTimestampMs) {
      this.processedEventIds.add(evt.eventId);
      return { status: 200, ignoredOutOfOrder: true, record: current };
    }

    this.processedEventIds.add(evt.eventId);

    // Regla 18+: si el proveedor no confirma 18+, nunca marcar VERIFIED
    let finalStatus = evt.mappedStatus;
    if (finalStatus === 'VERIFIED' && !evt.ageVerified18Plus) {
      finalStatus = 'MANUAL_REVIEW';
    }

    const updated: KycUserRecord = {
      userId: evt.externalUserId,
      provider: providerId,
      applicantId: evt.applicantId,
      status: finalStatus,
      ageVerified18Plus: finalStatus === 'VERIFIED' && evt.ageVerified18Plus,
      lastEventTimestampMs: evt.eventTimestampMs,
      rejectReasons: evt.rejectReasons,
      updatedAt: new Date().toISOString(),
    };
    this.records.set(evt.externalUserId, updated);
    this.recordAudit('WEBHOOK_PROCESSED', evt.externalUserId, providerId, providerId, finalStatus);

    return { status: 200, duplicate: false, ignoredOutOfOrder: false, record: updated };
  }

  /**
   * Impide que el frontend o roles no autorizados (VIEWER, MODEL, STUDIO, MODERATOR) aprueben KYC.
   * Solo ADMIN o SUPER_ADMIN con motivo explícito pueden dictaminar revisión manual.
   */
  public submitManualReview(
    actorSession: AuthSessionPayload,
    targetUserId: string,
    decision: 'VERIFIED' | 'REJECTED' | 'RETRY_REQUIRED',
    reason: string,
    ageVerified18Plus: boolean,
  ): { status: number; review?: KycManualReviewEntry; error?: string } {
    if (!actorSession?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (actorSession.role !== 'ADMIN' && actorSession.role !== 'SUPER_ADMIN') {
      return { status: 403, error: 'FORBIDDEN_MANUAL_KYC_APPROVAL' };
    }
    if (!reason || reason.trim().length < 5) {
      return { status: 400, error: 'REASON_REQUIRED' };
    }
    if (decision === 'VERIFIED' && !ageVerified18Plus) {
      return { status: 400, error: 'AGE_18_PLUS_REQUIRED' };
    }

    const current = this.getRecord(targetUserId);
    const updated: KycUserRecord = {
      ...current,
      userId: targetUserId,
      status: decision,
      ageVerified18Plus: decision === 'VERIFIED' ? ageVerified18Plus : false,
      lastEventTimestampMs: Date.now(),
      rejectReasons: decision === 'REJECTED' ? [reason] : [],
      updatedAt: new Date().toISOString(),
    };
    this.records.set(targetUserId, updated);

    const correlationId = randomUUID();
    const entry: KycManualReviewEntry = {
      reviewId: `rev_${randomUUID().slice(0, 8)}`,
      userId: targetUserId,
      status: decision,
      reason,
      reviewerId: actorSession.userId,
      reviewerRole: actorSession.role,
      correlationId,
      createdAt: new Date().toISOString(),
    };
    this.manualReviews.push(entry);
    this.recordAudit('MANUAL_REVIEW', targetUserId, actorSession.userId, current.provider, decision, correlationId);
    return { status: 200, review: entry };
  }

  public getAuditTrail(): KycAuditEntry[] {
    return [...this.auditLog];
  }

  private recordAudit(
    action: string,
    userId: string,
    actorId: string,
    provider: KycProviderId | undefined,
    status: CanonicalKycStatus,
    correlationId = randomUUID(),
  ): void {
    this.auditLog.push({
      correlationId,
      action,
      userId,
      actorId,
      provider,
      status,
      timestamp: new Date().toISOString(),
    });
  }
}
