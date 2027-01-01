import { createHash } from 'node:crypto';
import type { DatabasePool } from './postgres-adapter.ts';

export interface MigrationDefinition {
  version: string;
  name: string;
  sql: string;
}

export interface AppliedMigrationRecord {
  version: string;
  name: string;
  checksumSha256: string;
  appliedAt: string;
}

export interface MigrationRunReport {
  applied: string[];
  skipped: string[];
  totalKnown: number;
}

export function computeMigrationChecksum(sql: string): string {
  return createHash('sha256').update(sql.replace(/\r\n/g, '\n').trim(), 'utf8').digest('hex');
}

const DESTRUCTIVE_SQL_PATTERN = /\b(DROP\s+DATABASE|TRUNCATE\s+TABLE|DROP\s+TABLE\s+users|DROP\s+TABLE\s+wallets|DROP\s+TABLE\s+ledger_transactions)\b/i;

/**
 * Ejecutor controlado de migraciones versionadas con detección de duplicados,
 * validación de checksums históricos y bloqueo ante sentencias destructivas accidentales.
 */
export class ControlledMigrationRunner {
  private readonly appliedStore = new Map<string, AppliedMigrationRecord>();

  public async getAppliedMigrations(pool: DatabasePool): Promise<AppliedMigrationRecord[]> {
    if (pool.isRealDatabase()) {
      const res = await pool.query<{
        version: string;
        name: string;
        checksum_sha256: string;
        applied_at: string;
      }>('SELECT version, name, checksum_sha256, applied_at FROM schema_migrations ORDER BY version ASC');
      return res.rows.map((r) => ({
        version: r.version,
        name: r.name,
        checksumSha256: r.checksum_sha256,
        appliedAt: r.applied_at,
      }));
    }
    return Array.from(this.appliedStore.values()).sort((a, b) => a.version.localeCompare(b.version));
  }

  public validateMigrations(
    migrations: MigrationDefinition[],
    applied: AppliedMigrationRecord[],
    allowDestructive = false,
  ): void {
    const seenVersions = new Set<string>();
    const appliedByVersion = new Map(applied.map((m) => [m.version, m]));

    for (const mig of migrations) {
      if (seenVersions.has(mig.version)) {
        throw new Error(`MIGRATION_DUPLICATE_VERSION: versión duplicada ${mig.version}`);
      }
      seenVersions.add(mig.version);

      if (!allowDestructive && DESTRUCTIVE_SQL_PATTERN.test(mig.sql)) {
        throw new Error(`MIGRATION_DESTRUCTIVE_BLOCKED: operación destructiva bloqueada en ${mig.version}`);
      }

      const existing = appliedByVersion.get(mig.version);
      if (existing) {
        const currentChecksum = computeMigrationChecksum(mig.sql);
        if (existing.checksumSha256 !== currentChecksum) {
          throw new Error(
            `MIGRATION_CHECKSUM_MISMATCH: la migración histórica ${mig.version} fue alterada después de aplicarse`,
          );
        }
      }
    }
  }

  public async runPending(
    pool: DatabasePool,
    migrations: MigrationDefinition[],
    options: { allowDestructive?: boolean } = {},
  ): Promise<MigrationRunReport> {
    const ordered = [...migrations].sort((a, b) => a.version.localeCompare(b.version));
    const applied = await this.getAppliedMigrations(pool);
    this.validateMigrations(ordered, applied, options.allowDestructive ?? false);

    const appliedSet = new Set(applied.map((m) => m.version));
    const report: MigrationRunReport = {
      applied: [],
      skipped: [],
      totalKnown: ordered.length,
    };

    for (const mig of ordered) {
      if (appliedSet.has(mig.version)) {
        report.skipped.push(mig.version);
        continue;
      }

      const checksum = computeMigrationChecksum(mig.sql);
      await pool.withTransaction(async (client) => {
        await client.query(mig.sql);
        await client.query(
          'INSERT INTO schema_migrations (version, name, checksum_sha256) VALUES ($1, $2, $3)',
          [mig.version, mig.name, checksum],
        );
      });

      if (!pool.isRealDatabase()) {
        this.appliedStore.set(mig.version, {
          version: mig.version,
          name: mig.name,
          checksumSha256: checksum,
          appliedAt: new Date().toISOString(),
        });
      }
      report.applied.push(mig.version);
    }

    return report;
  }
}
