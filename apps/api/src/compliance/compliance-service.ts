/**
 * apps/api/src/compliance/compliance-service.ts
 * Servicio de integración de cumplimiento, guardia de emisión con co-participantes
 * y bitácora de auditoría segura sin exponer PII - Fase 10.C
 */

import { ComplianceEngine } from './compliance-engine.ts';
import type { KycProviderMode } from './types.ts';
import type { AuthSessionPayload } from '../auth/types.ts';
import type { ApiErrorResponse } from '@platform/shared';

export interface AuditLogEntry {
  id: string;
  eventType: 'AGE_VERIFIED' | 'KYC_SUBMITTED' | 'KYC_REVIEWED' | 'CONSENT_SIGNED' | 'CONSENT_REVOKED' | 'BROADCAST_BLOCKED' | 'BROADCAST_PERMITTED';
  userId: string;
  adminId?: string;
  details: string;
  timestamp: string;
}

export interface BroadcastAuthorizationResult {
  allowed: boolean;
  statusCode?: 200 | 403;
  errorResponse?: ApiErrorResponse;
}

export class ComplianceService {
  private readonly engine: ComplianceEngine;
  private readonly auditLogs: AuditLogEntry[] = [];

  constructor(providerMode: KycProviderMode = 'UNCONFIGURED', approvedCountries: string[] = ['CO']) {
    this.engine = new ComplianceEngine({ providerMode, approvedCountries });
  }

  public getEngine(): ComplianceEngine {
    return this.engine;
  }

  public getAuditLogs(): AuditLogEntry[] {
    return [...this.auditLogs];
  }

  public logEvent(
    eventType: AuditLogEntry['eventType'],
    userId: string,
    details: string,
    adminId?: string
  ): AuditLogEntry {
    const entry: AuditLogEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      eventType,
      userId,
      adminId,
      details,
      timestamp: new Date().toISOString(),
    };
    this.auditLogs.push(entry);
    return entry;
  }

  /**
   * Guardia que evalúa la autorización de emisión para una sesión dada y sus co-participantes en cámara
   */
  public authorizeBroadcast(
    session: AuthSessionPayload,
    coParticipantUserIds: string[] = []
  ): BroadcastAuthorizationResult {
    if (session.role !== 'MODEL') {
      this.logEvent(
        'BROADCAST_BLOCKED',
        session.userId,
        `Intento de emisión denegado: el rol ${session.role} no es MODEL.`
      );
      return {
        allowed: false,
        statusCode: 403,
        errorResponse: {
          success: false,
          error: {
            code: 'FORBIDDEN_ROLE',
            message: 'Solo los usuarios con rol MODEL pueden transmitir en vivo.',
          },
        },
      };
    }

    const check = this.engine.evaluateBroadcastCompliance(session.userId, coParticipantUserIds);
    if (!check.allowed) {
      this.logEvent(
        'BROADCAST_BLOCKED',
        session.userId,
        `Emisión bloqueada por cumplimiento: ${check.reasonCode} - ${check.message}`
      );
      return {
        allowed: false,
        statusCode: 403,
        errorResponse: {
          success: false,
          error: {
            code: check.reasonCode ?? 'COMPLIANCE_RESTRICTION',
            message: check.message,
          },
        },
      };
    }

    this.logEvent(
      'BROADCAST_PERMITTED',
      session.userId,
      `Emisión autorizada con ${coParticipantUserIds.length} co-participante(s).`
    );

    return { allowed: true, statusCode: 200 };
  }
}
