/**
 * apps/api/src/moderation/infractions-appeals.ts
 * Catálogo Formal de Infracciones, Escala de 6 Sanciones Progresivas,
 * Retención Preventiva de Tokens y Flujo de Apelaciones / Descargos (Fase 8 del Plan Maestro)
 */

export type SanctionLevel =
  | '1_WARNING'
  | '2_TEMP_MUTE'
  | '3_FEATURE_LIMITATION'
  | '4_TEMP_SUSPENSION'
  | '5_PREVENTIVE_TOKEN_HOLD'
  | '6_PERMANENT_BAN';

export type InfractionSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type AppealStatus = 'NONE' | 'PENDING_REVIEW' | 'UPHELD_FUNDS_RELEASED' | 'REJECTED_SANCTION_CONFIRMED';

export interface InfractionRecord {
  infractionId: string;
  createdAt: string;
  targetId: string;
  targetRole: 'VIEWER' | 'MODEL' | 'STUDIO' | 'MONITOR';
  ruleCode: string;
  ruleDescription: string;
  evidenceSummary: string;
  severity: InfractionSeverity;
  sanctionApplied: SanctionLevel;
  heldTokensAmount: number;
  reviewerId: string;
  appealStatus: AppealStatus;
  appealStatement?: string;
  appealResolutionNotes?: string;
}

export class InfractionsAndAppealsEngine {
  private infractions = new Map<string, InfractionRecord>();

  public readonly ruleCatalog: Record<
    string,
    { description: string; defaultSeverity: InfractionSeverity; defaultSanction: SanctionLevel }
  > = {
    RULE_EXTERNAL_CONTACT: {
      description: 'Intercambio de números telefónicos, WhatsApp o redes personales',
      defaultSeverity: 'MEDIUM',
      defaultSanction: '2_TEMP_MUTE'
    },
    RULE_EXTERNAL_PAYMENT: {
      description: 'Solicitud de pagos fuera de la plataforma (Nequi, Daviplata, Cripto directo)',
      defaultSeverity: 'HIGH',
      defaultSanction: '5_PREVENTIVE_TOKEN_HOLD'
    },
    RULE_UNVERIFIED_THIRD_PARTY: {
      description: 'Aparición en cámara de persona adicional sin verificación KYC 18+ USC 2257',
      defaultSeverity: 'CRITICAL',
      defaultSanction: '5_PREVENTIVE_TOKEN_HOLD'
    },
    RULE_HARASSMENT_DOXXING: {
      description: 'Acoso, extorsión o amenaza de revelación de datos personales (Doxxing)',
      defaultSeverity: 'CRITICAL',
      defaultSanction: '6_PERMANENT_BAN'
    },
    RULE_STUDIO_UNAUTHORIZED_ACCESS: {
      description: 'Intento de estudio o monitor de vulnerar autonomía o privacidad de modelo',
      defaultSeverity: 'HIGH',
      defaultSanction: '4_TEMP_SUSPENSION'
    }
  };

  public registerInfraction(input: {
    targetId: string;
    targetRole: 'VIEWER' | 'MODEL' | 'STUDIO' | 'MONITOR';
    ruleCode: string;
    evidenceSummary: string;
    reviewerId: string;
    customSanction?: SanctionLevel;
    heldTokensAmount?: number;
  }): InfractionRecord {
    const rule = this.ruleCatalog[input.ruleCode] ?? {
      description: 'Incumplimiento general de normas comunitarias',
      defaultSeverity: 'LOW' as InfractionSeverity,
      defaultSanction: '1_WARNING' as SanctionLevel
    };

    const sanctionApplied = input.customSanction ?? rule.defaultSanction;
    const heldTokensAmount =
      sanctionApplied === '5_PREVENTIVE_TOKEN_HOLD' ? Math.max(0, input.heldTokensAmount ?? 500) : 0;

    const record: InfractionRecord = {
      infractionId: `INF-${Date.now()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      targetId: input.targetId,
      targetRole: input.targetRole,
      ruleCode: input.ruleCode,
      ruleDescription: rule.description,
      evidenceSummary: input.evidenceSummary,
      severity: rule.defaultSeverity,
      sanctionApplied,
      heldTokensAmount,
      reviewerId: input.reviewerId,
      appealStatus: 'NONE'
    };

    this.infractions.set(record.infractionId, record);
    return record;
  }

  public submitAppeal(input: {
    infractionId: string;
    appellantId: string;
    statement: string;
  }): InfractionRecord {
    const record = this.infractions.get(input.infractionId);
    if (!record) {
      throw new Error('INFRACTION_NOT_FOUND');
    }
    if (record.targetId !== input.appellantId) {
      throw new Error('UNAUTHORIZED_APPELLANT');
    }
    if (!input.statement || input.statement.trim().length < 10) {
      throw new Error('APPEAL_STATEMENT_TOO_SHORT');
    }

    record.appealStatus = 'PENDING_REVIEW';
    record.appealStatement = input.statement.trim();
    this.infractions.set(record.infractionId, record);
    return record;
  }

  public resolveAppeal(input: {
    infractionId: string;
    adminReviewerId: string;
    upholdAppealAndReleaseTokens: boolean;
    resolutionNotes: string;
  }): InfractionRecord {
    const record = this.infractions.get(input.infractionId);
    if (!record) {
      throw new Error('INFRACTION_NOT_FOUND');
    }
    if (record.appealStatus !== 'PENDING_REVIEW') {
      throw new Error('APPEAL_NOT_PENDING');
    }

    if (input.upholdAppealAndReleaseTokens) {
      record.appealStatus = 'UPHELD_FUNDS_RELEASED';
      record.heldTokensAmount = 0;
      record.sanctionApplied = '1_WARNING';
    } else {
      record.appealStatus = 'REJECTED_SANCTION_CONFIRMED';
    }

    record.appealResolutionNotes = `[${input.adminReviewerId}] ${input.resolutionNotes}`;
    this.infractions.set(record.infractionId, record);
    return record;
  }

  public listInfractions(): InfractionRecord[] {
    return Array.from(this.infractions.values());
  }
}
