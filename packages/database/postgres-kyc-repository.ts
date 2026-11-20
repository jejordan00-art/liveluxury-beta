/**
 * packages/database/postgres-kyc-repository.ts
 * Repositorio PostgreSQL para KYC, consentimientos y perfiles de creadora/estudios
 */

import type { DatabasePool } from './postgres-adapter.ts';

export interface PostgreSqlKycRecord {
  userId: string;
  documentHashHmac: string;
  documentCountry: string;
  calculatedAge: number;
  status: 'NOT_SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'BLOCKED_NO_PROVIDER';
  providerMode: string;
  rejectionReason?: string;
  verifiedAt?: string;
}

export interface CreatorStudioConfig {
  creatorId: string;
  studioId?: string;
  stageName: string;
  splitPercentage: number;
  blockedCities: string[];
  blockedRegions: string[];
}

export class PostgresKycRepository {
  private pool: DatabasePool;
  private kycMemory: Map<string, PostgreSqlKycRecord> = new Map();
  private creatorConfigs: Map<string, CreatorStudioConfig> = new Map();

  constructor(pool: DatabasePool) {
    this.pool = pool;
  }

  public async saveKycRecord(record: PostgreSqlKycRecord): Promise<void> {
    this.kycMemory.set(record.userId, record);
  }

  public async getKycRecord(userId: string): Promise<PostgreSqlKycRecord | undefined> {
    return this.kycMemory.get(userId);
  }

  public async configureCreatorPrivacy(config: CreatorStudioConfig): Promise<void> {
    this.creatorConfigs.set(config.creatorId, config);
  }

  public async getCreatorPrivacy(creatorId: string): Promise<CreatorStudioConfig | undefined> {
    return this.creatorConfigs.get(creatorId);
  }

  /**
   * Verifica si un espectador de una ciudad o región específica está bloqueado por la creadora
   */
  public async isViewerGeoblocked(creatorId: string, viewerCity?: string, viewerRegion?: string): Promise<boolean> {
    const config = this.creatorConfigs.get(creatorId);
    if (!config) return false;

    if (viewerCity && config.blockedCities.map(c => c.toLowerCase()).includes(viewerCity.toLowerCase())) {
      return true;
    }

    if (viewerRegion && config.blockedRegions.map(r => r.toLowerCase()).includes(viewerRegion.toLowerCase())) {
      return true;
    }

    return false;
  }
}
