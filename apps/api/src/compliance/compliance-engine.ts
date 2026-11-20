/**
 * apps/api/src/compliance/compliance-engine.ts
 * Motor backend de verificación de edad, región, KYC y consentimiento informado - Fase 10.A
 */

import { createHash, createHmac } from 'node:crypto';
import type {
  AgeAndRegionCheckInput,
  AgeAndRegionCheckResult,
  BroadcastComplianceCheck,
  ConsentRecord,
  KycProviderMode,
  KycRecord,
  KycSubmissionInput,
} from './types.ts';

export interface ComplianceEngineOptions {
  providerMode?: KycProviderMode;
  approvedCountries?: string[];
}

export class ComplianceEngine {
  private readonly providerMode: KycProviderMode;
  private readonly approvedCountries: Set<string>;
  private readonly kycRecords: Map<string, KycRecord> = new Map();
  private readonly consentRecords: Map<string, ConsentRecord> = new Map();

  constructor(options: ComplianceEngineOptions = {}) {
    this.providerMode = options.providerMode ?? 'UNCONFIGURED';
    const countries = options.approvedCountries ?? ['CO'];
    this.approvedCountries = new Set(countries.map((c) => c.trim().toUpperCase()));
  }

  public getProviderMode(): KycProviderMode {
    return this.providerMode;
  }

  public getKycRecord(userId: string): KycRecord | undefined {
    return this.kycRecords.get(userId);
  }

  public getConsentRecord(userId: string): ConsentRecord | undefined {
    return this.consentRecords.get(userId);
  }

  /**
   * Calcula la edad exacta en años usando componentes UTC para evitar desfases de zona horaria.
   */
  public calculateExactAge(birthDateIso: string, referenceDateIso?: string): number | null {
    if (!birthDateIso || typeof birthDateIso !== 'string') {
      return null;
    }

    const birth = new Date(birthDateIso);
    const ref = referenceDateIso ? new Date(referenceDateIso) : new Date();

    if (Number.isNaN(birth.getTime()) || Number.isNaN(ref.getTime())) {
      return null;
    }

    if (birth.getTime() > ref.getTime()) {
      return null;
    }

    let age = ref.getUTCFullYear() - birth.getUTCFullYear();
    const monthDiff = ref.getUTCMonth() - birth.getUTCMonth();

    if (monthDiff < 0 || (monthDiff === 0 && ref.getUTCDate() < birth.getUTCDate())) {
      age -= 1;
    }

    return age >= 0 ? age : null;
  }

  /**
   * Verifica mayoría de edad (>= 18) y región autorizada (CO por defecto).
   */
  public verifyAgeAndRegion(input: AgeAndRegionCheckInput): AgeAndRegionCheckResult {
    const age = this.calculateExactAge(input.birthDateIso, input.referenceDateIso);
    if (age === null) {
      return {
        allowed: false,
        reasonCode: 'INVALID_BIRTHDATE',
        message: 'La fecha de nacimiento proporcionada no es válida.',
      };
    }

    if (age < 18) {
      return {
        allowed: false,
        age,
        reasonCode: 'UNDERAGE',
        message: 'Acceso denegado: debes ser mayor de 18 años (Ley 679 de 2001).',
      };
    }

    const normalizedCountry = (input.countryCode ?? '').trim().toUpperCase();
    if (!normalizedCountry || !this.approvedCountries.has(normalizedCountry)) {
      return {
        allowed: false,
        age,
        reasonCode: 'COUNTRY_BLOCKED',
        message: `Servicio no disponible en la región (${normalizedCountry || 'DESCONOCIDA'}).`,
      };
    }

    return {
      allowed: true,
      age,
      message: 'Edad y región verificadas correctamente.',
    };
  }

  /**
   * Registra una solicitud KYC generando únicamente huella SHA-256 del documento.
   * En modo UNCONFIGURED bloquea explícitamente para no simular proveedor real.
   */
  public submitKyc(input: KycSubmissionInput): { accepted: boolean; record: KycRecord; error?: string } {
    const now = new Date().toISOString();
    const normalizedCountry = (input.documentCountry ?? '').trim().toUpperCase();
    const cleanDoc = (input.documentNumber ?? '').trim();
    const cleanName = (input.fullName ?? '').trim();

    const kycPepper = process.env.KYC_PEPPER_SECRET || 'liveluxury-kyc-pepper-salt-32chars!!';
    const documentHashSha256 = createHmac('sha256', kycPepper)
      .update(`${normalizedCountry}:${cleanDoc}`)
      .digest('hex');

    const calculatedAge = this.calculateExactAge(input.birthDateIso);

    if (!cleanName || !cleanDoc || !normalizedCountry || calculatedAge === null || calculatedAge < 18) {
      const rejectedRecord: KycRecord = {
        submissionId: `kyc-${Date.now()}-${input.userId}`,
        userId: input.userId,
        documentHashSha256,
        documentCountry: normalizedCountry || 'UNKNOWN',
        calculatedAge: calculatedAge ?? 0,
        status: 'REJECTED',
        providerMode: this.providerMode,
        rejectionReason:
          calculatedAge === null || calculatedAge < 18
            ? 'Mayoría de edad no cumplida o fecha inválida.'
            : 'Datos de identidad incompletos.',
        updatedAt: now,
      };
      this.kycRecords.set(input.userId, rejectedRecord);
      return {
        accepted: false,
        record: rejectedRecord,
        error: rejectedRecord.rejectionReason,
      };
    }

    if (this.providerMode === 'UNCONFIGURED') {
      const blockedRecord: KycRecord = {
        submissionId: `kyc-${Date.now()}-${input.userId}`,
        userId: input.userId,
        documentHashSha256,
        documentCountry: normalizedCountry,
        calculatedAge,
        status: 'BLOCKED_NO_PROVIDER',
        providerMode: this.providerMode,
        rejectionReason: 'PROVIDER_NOT_CONFIGURED: No hay proveedor KYC aprobado configurado.',
        updatedAt: now,
      };
      this.kycRecords.set(input.userId, blockedRecord);
      return {
        accepted: false,
        record: blockedRecord,
        error: blockedRecord.rejectionReason,
      };
    }

    const reviewRecord: KycRecord = {
      submissionId: `kyc-${Date.now()}-${input.userId}`,
      userId: input.userId,
      documentHashSha256,
      documentCountry: normalizedCountry,
      calculatedAge,
      status: 'UNDER_REVIEW',
      providerMode: this.providerMode,
      updatedAt: now,
    };
    this.kycRecords.set(input.userId, reviewRecord);

    return {
      accepted: true,
      record: reviewRecord,
    };
  }

  /**
   * Revisión humana administrativa en modo SANDBOX_MANUAL.
   */
  public reviewKycByAdmin(
    userId: string,
    adminId: string,
    approve: boolean,
    reason?: string
  ): KycRecord {
    const existing = this.kycRecords.get(userId);
    if (!existing) {
      throw new Error(`No existe solicitud KYC para el usuario ${userId}`);
    }
    if (existing.status !== 'UNDER_REVIEW') {
      throw new Error(`El expediente KYC no está en revisión (estado actual: ${existing.status})`);
    }
    if (!adminId || !adminId.trim()) {
      throw new Error('Se requiere identificador de administrador revisor');
    }

    const updated: KycRecord = {
      ...existing,
      status: approve ? 'APPROVED' : 'REJECTED',
      reviewedByAdminId: adminId.trim(),
      rejectionReason: approve ? undefined : reason?.trim() || 'Rechazado en revisión administrativa.',
      updatedAt: new Date().toISOString(),
    };

    this.kycRecords.set(userId, updated);
    return updated;
  }

  /**
   * Registra firma de consentimiento informado vigente para aparecer en cámara.
   */
  public signConsent(userId: string, version: string): ConsentRecord {
    if (!version || !version.trim()) {
      throw new Error('La versión del consentimiento es obligatoria');
    }

    const record: ConsentRecord = {
      consentId: `cons-${Date.now()}-${userId}`,
      userId,
      version: version.trim(),
      status: 'ACTIVE',
      signedAt: new Date().toISOString(),
    };

    this.consentRecords.set(userId, record);
    return record;
  }

  /**
   * Revoca de inmediato el consentimiento informado del usuario.
   */
  public revokeConsent(userId: string): ConsentRecord {
    const existing = this.consentRecords.get(userId);
    const now = new Date().toISOString();

    const revoked: ConsentRecord = existing
      ? {
          ...existing,
          status: 'REVOKED',
          revokedAt: now,
        }
      : {
          consentId: `cons-rev-${Date.now()}-${userId}`,
          userId,
          version: 'N/A',
          status: 'REVOKED',
          signedAt: now,
          revokedAt: now,
        };

    this.consentRecords.set(userId, revoked);
    return revoked;
  }

  /**
   * Evalúa si el creador titular y todos sus co-participantes cumplen KYC APPROVED + Consentimiento ACTIVE.
   */
  public evaluateBroadcastCompliance(
    creatorUserId: string,
    coParticipantUserIds: string[] = []
  ): BroadcastComplianceCheck {
    const creatorKyc = this.kycRecords.get(creatorUserId);
    if (!creatorKyc || creatorKyc.status !== 'APPROVED') {
      return {
        allowed: false,
        reasonCode: 'CREATOR_KYC_NOT_APPROVED',
        message: 'Emisión bloqueada: el creador no tiene KYC aprobado.',
      };
    }

    const creatorConsent = this.consentRecords.get(creatorUserId);
    if (!creatorConsent || creatorConsent.status !== 'ACTIVE') {
      return {
        allowed: false,
        reasonCode: 'CREATOR_CONSENT_MISSING_OR_REVOKED',
        message: 'Emisión bloqueada: falta consentimiento informado vigente o fue revocado.',
      };
    }

    for (const coId of coParticipantUserIds) {
      const coKyc = this.kycRecords.get(coId);
      const coConsent = this.consentRecords.get(coId);
      if (!coKyc || coKyc.status !== 'APPROVED' || !coConsent || coConsent.status !== 'ACTIVE') {
        return {
          allowed: false,
          reasonCode: 'COPARTICIPANT_NON_COMPLIANT',
          message: `Emisión bloqueada: el co-participante ${coId} no cumple KYC aprobado y consentimiento activo.`,
        };
      }
    }

    return {
      allowed: true,
      message: 'Cumplimiento verificado para todos los participantes en cámara.',
    };
  }
}
