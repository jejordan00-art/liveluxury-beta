/**
 * apps/api/src/ledger/ledger-engine.ts
 * Motor inmutable de contabilidad de doble entrada para créditos TEST - Fase 14.A
 */

import type {
  FaucetRequestInput,
  LedgerEntry,
  LedgerTransaction,
  ReversalRequestInput,
  TipRequestInput,
  WalletBalance,
} from './types.ts';

export class LedgerEngine {
  private transactions: Map<string, LedgerTransaction> = new Map();
  private idempotencyIndex: Map<string, string> = new Map(); // idempotencyKey -> transactionId
  private accountBalances: Map<string, number> = new Map(); // accountId -> balance
  private auditLog: Array<{ timestamp: string; action: string; details: Record<string, unknown> }> = [];

  constructor() {}

  /**
   * Obtiene el identificador canónico de cuenta de billetera para un usuario.
   */
  public static getWalletAccountId(userId: string): string {
    return `wallet:${userId}`;
  }

  /**
   * Obtiene el saldo actual de una cuenta (calculado o desde balance indexado).
   */
  public getBalance(accountId: string): number {
    return this.accountBalances.get(accountId) ?? 0;
  }

  /**
   * Obtiene el balance detallado de la billetera de un usuario.
   */
  public getWalletBalance(userId: string): WalletBalance {
    const accountId = LedgerEngine.getWalletAccountId(userId);
    const availableCredits = this.getBalance(accountId);
    return {
      userId,
      availableCredits: Math.max(0, availableCredits),
      escrowCredits: 0,
      updatedAt: new Date().toISOString(),
    };
  }

  /**
   * Emite créditos TEST simulados a una billetera de usuario (Faucet).
   */
  public creditFaucet(input: FaucetRequestInput): { transaction?: LedgerTransaction; error?: string; status: number } {
    if (input.amount <= 0 || !Number.isInteger(input.amount)) {
      return { error: 'El monto a acreditar debe ser un entero positivo en créditos TEST.', status: 400 };
    }

    if (this.idempotencyIndex.has(input.idempotencyKey)) {
      const existingId = this.idempotencyIndex.get(input.idempotencyKey)!;
      return { transaction: this.transactions.get(existingId)!, status: 200 };
    }

    const txId = `tx_faucet_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const userWallet = LedgerEngine.getWalletAccountId(input.userId);

    // Partida doble: Sistema emite (DEBIT system:faucet), Billetera de usuario recibe (CREDIT wallet:user)
    const entries: LedgerEntry[] = [
      {
        id: `ent_${Date.now()}_1`,
        transactionId: txId,
        accountId: 'system:faucet',
        direction: 'DEBIT',
        amount: input.amount,
        description: input.reason || 'Emisión controlada de créditos TEST para pruebas',
        createdAt: now,
      },
      {
        id: `ent_${Date.now()}_2`,
        transactionId: txId,
        accountId: userWallet,
        direction: 'CREDIT',
        amount: input.amount,
        description: 'Recarga TEST acreditada',
        createdAt: now,
      },
    ];

    const tx = this.commitTransaction({
      id: txId,
      type: 'TEST_FAUCET',
      status: 'POSTED',
      idempotencyKey: input.idempotencyKey,
      entries,
      createdAt: now,
    });

    return { transaction: tx, status: 201 };
  }

  /**
   * Procesa una propina instantánea con reparto contable (80% creador, 20% plataforma).
   */
  public processTip(input: TipRequestInput): { transaction?: LedgerTransaction; error?: string; status: number } {
    if (input.amount <= 0 || !Number.isInteger(input.amount)) {
      return { error: 'El monto de la propina debe ser un entero positivo.', status: 400 };
    }

    if (input.senderUserId === input.recipientUserId) {
      return { error: 'No es posible enviarse propinas a uno mismo.', status: 400 };
    }

    if (this.idempotencyIndex.has(input.idempotencyKey)) {
      const existingId = this.idempotencyIndex.get(input.idempotencyKey)!;
      return { transaction: this.transactions.get(existingId)!, status: 200 };
    }

    const senderAccount = LedgerEngine.getWalletAccountId(input.senderUserId);
    const recipientAccount = LedgerEngine.getWalletAccountId(input.recipientUserId);
    const currentSenderBalance = this.getBalance(senderAccount);

    if (currentSenderBalance < input.amount) {
      return {
        error: `Saldo insuficiente. Requiere ${input.amount} créditos TEST, disponibles: ${currentSenderBalance}.`,
        status: 402,
      };
    }

    const commissionPercent = input.platformCommissionPercent ?? 20;
    const platformCommission = Math.floor((input.amount * commissionPercent) / 100);
    const creatorNet = input.amount - platformCommission;

    const txId = `tx_tip_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    // Partida doble balanceada:
    // Débito total al emisor = amount
    // Crédito a creador = creatorNet (80%)
    // Crédito a comisión plataforma = platformCommission (20%)
    const entries: LedgerEntry[] = [
      {
        id: `ent_${Date.now()}_1`,
        transactionId: txId,
        accountId: senderAccount,
        direction: 'DEBIT',
        amount: input.amount,
        description: `Propina enviada a sala ${input.roomId}`,
        createdAt: now,
      },
      {
        id: `ent_${Date.now()}_2`,
        transactionId: txId,
        accountId: recipientAccount,
        direction: 'CREDIT',
        amount: creatorNet,
        description: `Propina recibida en sala ${input.roomId} (neto)`,
        createdAt: now,
      },
      {
        id: `ent_${Date.now()}_3`,
        transactionId: txId,
        accountId: 'platform:commission',
        direction: 'CREDIT',
        amount: platformCommission,
        description: `Comisión de plataforma (${commissionPercent}%) por propina`,
        createdAt: now,
      },
    ];

    const tx = this.commitTransaction({
      id: txId,
      type: 'TIP',
      status: 'POSTED',
      idempotencyKey: input.idempotencyKey,
      referenceId: input.roomId,
      entries,
      createdAt: now,
    });

    return { transaction: tx, status: 201 };
  }

  /**
   * Liquida contablemente un minuto de sesión privada (reparto 80% creador, 20% plataforma).
   */
  public processPrivateMinute(input: {
    viewerId: string;
    creatorId: string;
    ratePerMinute: number;
    sessionId: string;
    minuteIndex: number;
    idempotencyKey: string;
  }): { transaction?: LedgerTransaction; error?: string; status: number } {
    if (input.ratePerMinute <= 0 || !Number.isInteger(input.ratePerMinute)) {
      return { error: 'La tarifa por minuto debe ser un entero positivo.', status: 400 };
    }

    if (this.idempotencyIndex.has(input.idempotencyKey)) {
      const existingId = this.idempotencyIndex.get(input.idempotencyKey)!;
      return { transaction: this.transactions.get(existingId)!, status: 200 };
    }

    const senderAccount = LedgerEngine.getWalletAccountId(input.viewerId);
    const recipientAccount = LedgerEngine.getWalletAccountId(input.creatorId);
    const currentSenderBalance = this.getBalance(senderAccount);

    if (currentSenderBalance < input.ratePerMinute) {
      return {
        error: `Saldo insuficiente para liquidar minuto ${input.minuteIndex}. Requiere ${input.ratePerMinute} TEST, disponibles: ${currentSenderBalance}.`,
        status: 402,
      };
    }

    const commissionPercent = 20;
    const platformCommission = Math.floor((input.ratePerMinute * commissionPercent) / 100);
    const creatorNet = input.ratePerMinute - platformCommission;

    const txId = `tx_priv_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const entries: LedgerEntry[] = [
      {
        id: `ent_${Date.now()}_1`,
        transactionId: txId,
        accountId: senderAccount,
        direction: 'DEBIT',
        amount: input.ratePerMinute,
        description: `Minuto ${input.minuteIndex} de sesión privada ${input.sessionId}`,
        createdAt: now,
      },
      {
        id: `ent_${Date.now()}_2`,
        transactionId: txId,
        accountId: recipientAccount,
        direction: 'CREDIT',
        amount: creatorNet,
        description: `Ingreso minuto ${input.minuteIndex} sesión privada ${input.sessionId} (neto)`,
        createdAt: now,
      },
      {
        id: `ent_${Date.now()}_3`,
        transactionId: txId,
        accountId: 'platform:commission',
        direction: 'CREDIT',
        amount: platformCommission,
        description: `Comisión plataforma por minuto ${input.minuteIndex} (${commissionPercent}%)`,
        createdAt: now,
      },
    ];

    const tx = this.commitTransaction({
      id: txId,
      type: 'PRIVATE_MINUTE',
      status: 'POSTED',
      idempotencyKey: input.idempotencyKey,
      referenceId: input.sessionId,
      entries,
      createdAt: now,
    });

    return { transaction: tx, status: 201 };
  }

  /**
   * Ejecuta un reverso contable inmutable para una transacción existente.
   */
  public processReversal(input: ReversalRequestInput): { transaction?: LedgerTransaction; error?: string; status: number } {
    if (this.idempotencyIndex.has(input.idempotencyKey)) {
      const existingId = this.idempotencyIndex.get(input.idempotencyKey)!;
      return { transaction: this.transactions.get(existingId)!, status: 200 };
    }

    const originalTx = this.transactions.get(input.originalTransactionId);
    if (!originalTx) {
      return { error: 'Transacción original no encontrada para revertir.', status: 404 };
    }

    if (originalTx.status === 'REVERSED') {
      return { error: 'La transacción ya ha sido revertida previamente.', status: 409 };
    }

    const reversalTxId = `tx_rev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    // Invertir exactamente cada entrada contable original (DEBIT <-> CREDIT)
    const invertedEntries: LedgerEntry[] = originalTx.entries.map((entry, idx) => ({
      id: `ent_rev_${Date.now()}_${idx + 1}`,
      transactionId: reversalTxId,
      accountId: entry.accountId,
      direction: entry.direction === 'DEBIT' ? 'CREDIT' : 'DEBIT',
      amount: entry.amount,
      description: `Reverso contable de transacción ${originalTx.id}: ${input.reason}`,
      createdAt: now,
    }));

    // Actualizar estado de la transacción original
    originalTx.status = 'REVERSED';

    const reversalTx = this.commitTransaction({
      id: reversalTxId,
      type: 'REVERSAL',
      status: 'POSTED',
      idempotencyKey: input.idempotencyKey,
      referenceId: originalTx.id,
      entries: invertedEntries,
      metadata: {
        authorizedBy: input.authorizedBy,
        originalTransactionId: originalTx.id,
        reason: input.reason,
      },
      createdAt: now,
    });

    return { transaction: reversalTx, status: 201 };
  }

  /**
   * Valida matemáticamente y asienta la transacción garantizando balance cero.
   */
  private commitTransaction(tx: LedgerTransaction): LedgerTransaction {
    let totalDebit = 0;
    let totalCredit = 0;

    for (const entry of tx.entries) {
      if (entry.direction === 'DEBIT') {
        totalDebit += entry.amount;
      } else {
        totalCredit += entry.amount;
      }
    }

    if (totalDebit !== totalCredit) {
      throw new Error(`Invariante contable roto: Total Débitos (${totalDebit}) != Total Créditos (${totalCredit})`);
    }

    // Aplicar a saldos
    for (const entry of tx.entries) {
      const current = this.accountBalances.get(entry.accountId) ?? 0;
      if (entry.direction === 'CREDIT') {
        this.accountBalances.set(entry.accountId, current + entry.amount);
      } else {
        // En partida doble para cuentas de activo/pasivo del usuario, DEBIT a wallet reduce el saldo
        this.accountBalances.set(entry.accountId, current - entry.amount);
      }
    }

    this.transactions.set(tx.id, tx);
    this.idempotencyIndex.set(tx.idempotencyKey, tx.id);
    this.recordAudit('TRANSACTION_COMMITTED', {
      transactionId: tx.id,
      type: tx.type,
      totalAmount: totalDebit,
    });

    return tx;
  }

  /**
   * Obtiene el historial de transacciones, filtrado opcionalmente por usuario.
   */
  public getTransactionHistory(userId?: string): LedgerTransaction[] {
    const list = Array.from(this.transactions.values());
    if (!userId) return list;

    const userAccount = LedgerEngine.getWalletAccountId(userId);
    return list.filter(tx => tx.entries.some(e => e.accountId === userAccount));
  }

  private recordAudit(action: string, details: Record<string, unknown>) {
    this.auditLog.push({
      timestamp: new Date().toISOString(),
      action,
      details,
    });
  }
}
