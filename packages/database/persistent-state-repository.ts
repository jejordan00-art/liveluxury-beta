import { mkdirSync, readFileSync, writeFileSync, existsSync, renameSync } from 'node:fs';
import { dirname } from 'node:path';
import type { DatabasePool } from './postgres-adapter.ts';

export interface PersistentUserRecord {
  id: string;
  email: string;
  role: string;
  displayName: string;
  passwordHash: string;
  kycVerified: boolean;
  suspended: boolean;
  updatedAt: string;
}

export interface PersistentWalletRecord {
  userId: string;
  balanceCents: number;
  updatedAt: string;
}

export interface PersistentLedgerEntry {
  id: string;
  idempotencyKey: string;
  fromUserId: string;
  toUserId: string;
  amountCents: number;
  kind: 'SANDBOX_TOPUP' | 'TIP' | 'PRIVATE_SHOW' | 'COMMISSION';
  createdAt: string;
}

export interface PersistentTicketRecord {
  id: string;
  userId: string;
  category: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  subject: string;
  history: Array<{ at: string; actor: string; note: string }>;
  updatedAt: string;
}

export interface PersistentModerationRecord {
  id: string;
  reporterId: string;
  targetUserId: string;
  reason: string;
  decision: string | null;
  auditorId: string | null;
  createdAt: string;
}

export interface DomainSnapshotState {
  users: Record<string, PersistentUserRecord>;
  wallets: Record<string, PersistentWalletRecord>;
  ledger: PersistentLedgerEntry[];
  idempotencyKeys: Record<string, string>;
  tickets: Record<string, PersistentTicketRecord>;
  moderationReports: Record<string, PersistentModerationRecord>;
}

/**
 * Repositorio de persistencia desacoplado de la lógica de negocio.
 * Soporta transacciones PostgreSQL (vía DatabasePool) y un respaldo JSON atómico
 * para pruebas locales de reinicio de proceso cuando no hay un servidor PostgreSQL vivo.
 */
export class DomainPersistenceRepository {
  private readonly pool: DatabasePool;
  private readonly localSnapshotPath?: string;
  private unavailable = false;
  private persistenceErrors = 0;
  private transactionFailures = 0;
  private state: DomainSnapshotState = {
    users: {},
    wallets: {},
    ledger: [],
    idempotencyKeys: {},
    tickets: {},
    moderationReports: {},
  };

  constructor(pool: DatabasePool, localSnapshotPath?: string) {
    this.pool = pool;
    this.localSnapshotPath = localSnapshotPath;
    if (localSnapshotPath && existsSync(localSnapshotPath)) {
      this.reloadFromDisk();
    }
  }

  public setSimulatedUnavailable(unavailable: boolean): void {
    this.unavailable = unavailable;
  }

  public getErrorCounters(): { persistenceErrors: number; transactionFailures: number } {
    return {
      persistenceErrors: this.persistenceErrors,
      transactionFailures: this.transactionFailures,
    };
  }

  public reloadFromDisk(): void {
    if (!this.localSnapshotPath || !existsSync(this.localSnapshotPath)) return;
    const raw = readFileSync(this.localSnapshotPath, 'utf8');
    this.state = JSON.parse(raw) as DomainSnapshotState;
  }

  private flushToDisk(): void {
    if (!this.localSnapshotPath) return;
    mkdirSync(dirname(this.localSnapshotPath), { recursive: true });
    const tmpPath = `${this.localSnapshotPath}.tmp`;
    writeFileSync(tmpPath, JSON.stringify(this.state, null, 2), 'utf8');
    renameSync(tmpPath, this.localSnapshotPath);
  }

  private assertAvailable(): void {
    if (this.unavailable) {
      this.persistenceErrors += 1;
      throw new Error('DB_UNAVAILABLE: persistencia no disponible, operación rechazada (fail-closed)');
    }
  }

  public async upsertUser(user: PersistentUserRecord): Promise<PersistentUserRecord> {
    this.assertAvailable();
    return this.pool.withTransaction(async (client) => {
      if (this.pool.isRealDatabase()) {
        await client.query(
          'INSERT INTO users (id, email, role, display_name, password_hash) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role, display_name = EXCLUDED.display_name',
          [user.id, user.email, user.role, user.displayName, user.passwordHash],
        );
      }
      this.state.users[user.id] = { ...user };
      this.flushToDisk();
      return { ...user };
    });
  }

  public async getUser(userId: string): Promise<PersistentUserRecord | null> {
    this.assertAvailable();
    const u = this.state.users[userId];
    return u ? { ...u } : null;
  }

  public async getWalletBalanceCents(userId: string): Promise<number> {
    this.assertAvailable();
    return this.state.wallets[userId]?.balanceCents ?? 0;
  }

  public async recordSandboxLedgerMovement(input: {
    id: string;
    idempotencyKey: string;
    fromUserId: string;
    toUserId: string;
    amountCents: number;
    kind: PersistentLedgerEntry['kind'];
  }): Promise<{ entry: PersistentLedgerEntry; deduplicated: boolean }> {
    this.assertAvailable();
    if (!Number.isInteger(input.amountCents) || input.amountCents <= 0) {
      this.transactionFailures += 1;
      throw new Error('INVALID_AMOUNT_CENTS: monto entero positivo requerido');
    }

    try {
      return await this.pool.withTransaction(async () => {
        const existingId = this.state.idempotencyKeys[input.idempotencyKey];
        if (existingId) {
          const existing = this.state.ledger.find((l) => l.id === existingId)!;
          return { entry: { ...existing }, deduplicated: true };
        }

        const now = new Date().toISOString();
        const fromBalance = this.state.wallets[input.fromUserId]?.balanceCents ?? 0;
        if (input.kind !== 'SANDBOX_TOPUP' && fromBalance < input.amountCents) {
          this.transactionFailures += 1;
          throw new Error('INSUFFICIENT_SANDBOX_BALANCE: saldo insuficiente, no se permite saldo negativo');
        }

        if (input.kind !== 'SANDBOX_TOPUP') {
          this.state.wallets[input.fromUserId] = {
            userId: input.fromUserId,
            balanceCents: fromBalance - input.amountCents,
            updatedAt: now,
          };
        }

        const toBalance = this.state.wallets[input.toUserId]?.balanceCents ?? 0;
        this.state.wallets[input.toUserId] = {
          userId: input.toUserId,
          balanceCents: toBalance + input.amountCents,
          updatedAt: now,
        };

        const entry: PersistentLedgerEntry = {
          ...input,
          createdAt: now,
        };
        this.state.ledger.push(entry);
        this.state.idempotencyKeys[input.idempotencyKey] = entry.id;
        this.flushToDisk();
        return { entry: { ...entry }, deduplicated: false };
      });
    } catch (error) {
      this.transactionFailures += 1;
      throw error;
    }
  }

  public async saveSupportTicket(ticket: PersistentTicketRecord): Promise<PersistentTicketRecord> {
    this.assertAvailable();
    this.state.tickets[ticket.id] = { ...ticket, history: [...ticket.history] };
    this.flushToDisk();
    return { ...ticket, history: [...ticket.history] };
  }

  public async getSupportTicket(ticketId: string): Promise<PersistentTicketRecord | null> {
    this.assertAvailable();
    const t = this.state.tickets[ticketId];
    return t ? { ...t, history: [...t.history] } : null;
  }

  public async saveModerationReport(report: PersistentModerationRecord): Promise<PersistentModerationRecord> {
    this.assertAvailable();
    this.state.moderationReports[report.id] = { ...report };
    this.flushToDisk();
    return { ...report };
  }

  public async getModerationReport(reportId: string): Promise<PersistentModerationRecord | null> {
    this.assertAvailable();
    const r = this.state.moderationReports[reportId];
    return r ? { ...r } : null;
  }
}
