/**
 * apps/api/src/legal/legal-acceptance.ts
 * Sistema de registro y control de versiones de aceptación legal (Privacidad, Términos, Normas).
 * Garantiza aceptación explícita (nunca automática), historial inmutable y aislamiento BOLA/IDOR.
 */

import { randomUUID } from 'node:crypto';
import type { AuthSessionPayload } from '../auth/types.ts';

export type LegalDocumentType = 'PRIVACY_POLICY' | 'TERMS_AND_CONDITIONS' | 'COMMUNITY_GUIDELINES';

export interface LegalDocumentVersion {
  documentType: LegalDocumentType;
  title: string;
  version: string;
  effectiveAt: string;
  requiresLegalReview: boolean;
}

export interface LegalAcceptanceRecord {
  acceptanceId: string;
  userId: string;
  documentType: LegalDocumentType;
  version: string;
  acceptedAt: string;
  evidence: {
    channel: 'WEB_REGISTER' | 'ACCOUNT_SETTINGS' | 'API';
    ipMasked?: string;
    userAgent?: string;
  };
}

export class LegalAcceptanceService {
  private readonly currentDocuments = new Map<LegalDocumentType, LegalDocumentVersion>([
    [
      'PRIVACY_POLICY',
      {
        documentType: 'PRIVACY_POLICY',
        title: 'Política de Privacidad (Borrador Beta)',
        version: '1.0.0-beta',
        effectiveAt: '2026-12-30T00:00:00Z',
        requiresLegalReview: true,
      },
    ],
    [
      'TERMS_AND_CONDITIONS',
      {
        documentType: 'TERMS_AND_CONDITIONS',
        title: 'Términos y Condiciones (Borrador Beta)',
        version: '1.0.0-beta',
        effectiveAt: '2026-12-30T00:00:00Z',
        requiresLegalReview: true,
      },
    ],
    [
      'COMMUNITY_GUIDELINES',
      {
        documentType: 'COMMUNITY_GUIDELINES',
        title: 'Normas de la Comunidad (Borrador Beta)',
        version: '1.0.0-beta',
        effectiveAt: '2026-12-30T00:00:00Z',
        requiresLegalReview: true,
      },
    ],
  ]);

  private readonly history: LegalAcceptanceRecord[] = [];

  public listCurrentDocuments(): LegalDocumentVersion[] {
    return Array.from(this.currentDocuments.values());
  }

  public registerAcceptance(
    session: AuthSessionPayload | undefined,
    input: {
      documentType?: LegalDocumentType;
      version?: string;
      explicitlyAccepted?: boolean;
      channel?: 'WEB_REGISTER' | 'ACCOUNT_SETTINGS' | 'API';
      ipMasked?: string;
      userAgent?: string;
    },
  ): { status: number; record?: LegalAcceptanceRecord; error?: string } {
    if (!session?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (input.explicitlyAccepted !== true) {
      return { status: 400, error: 'EXPLICIT_ACCEPTANCE_REQUIRED' };
    }
    if (!input.documentType || !this.currentDocuments.has(input.documentType)) {
      return { status: 400, error: 'INVALID_DOCUMENT_TYPE' };
    }

    const currentDoc = this.currentDocuments.get(input.documentType)!;
    const targetVersion = input.version || currentDoc.version;
    if (targetVersion !== currentDoc.version) {
      return { status: 409, error: 'STALE_DOCUMENT_VERSION' };
    }

    const record: LegalAcceptanceRecord = {
      acceptanceId: `leg_${randomUUID().slice(0, 12)}`,
      userId: session.userId,
      documentType: input.documentType,
      version: targetVersion,
      acceptedAt: new Date().toISOString(),
      evidence: {
        channel: input.channel ?? 'API',
        ipMasked: input.ipMasked,
        userAgent: input.userAgent,
      },
    };
    this.history.push(record);
    return { status: 201, record: { ...record, evidence: { ...record.evidence } } };
  }

  public hasAcceptedAllCurrent(userId: string): {
    complete: boolean;
    missingDocuments: LegalDocumentType[];
  } {
    const missing: LegalDocumentType[] = [];
    for (const [docType, doc] of this.currentDocuments.entries()) {
      const found = this.history.some(
        (h) => h.userId === userId && h.documentType === docType && h.version === doc.version,
      );
      if (!found) missing.push(docType);
    }
    return { complete: missing.length === 0, missingDocuments: missing };
  }

  public getUserHistory(
    actorSession: AuthSessionPayload | undefined,
    targetUserId?: string,
  ): { status: number; records?: LegalAcceptanceRecord[]; error?: string } {
    if (!actorSession?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    const resolvedTarget = targetUserId ?? actorSession.userId;
    const isAdmin = actorSession.role === 'ADMIN' || actorSession.role === 'SUPER_ADMIN';
    if (!isAdmin && resolvedTarget !== actorSession.userId) {
      return { status: 403, error: 'FORBIDDEN_FOREIGN_LEGAL_HISTORY' };
    }
    return {
      status: 200,
      records: this.history
        .filter((h) => h.userId === resolvedTarget)
        .map((h) => ({ ...h, evidence: { ...h.evidence } })),
    };
  }

  public bumpDocumentVersion(
    actorSession: AuthSessionPayload | undefined,
    documentType: LegalDocumentType,
    newVersion: string,
  ): { status: number; document?: LegalDocumentVersion; error?: string } {
    if (!actorSession?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (actorSession.role !== 'ADMIN' && actorSession.role !== 'SUPER_ADMIN') {
      return { status: 403, error: 'FORBIDDEN_ROLE' };
    }
    const existing = this.currentDocuments.get(documentType);
    if (!existing) return { status: 404, error: 'DOCUMENT_NOT_FOUND' };
    const updated: LegalDocumentVersion = {
      ...existing,
      version: newVersion,
      effectiveAt: new Date().toISOString(),
    };
    this.currentDocuments.set(documentType, updated);
    return { status: 200, document: updated };
  }

  public rejectHistoryMutation(): { status: number; error: string } {
    return { status: 403, error: 'IMMUTABLE_LEGAL_HISTORY' };
  }
}
