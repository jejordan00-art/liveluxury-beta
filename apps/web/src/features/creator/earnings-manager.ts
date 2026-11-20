/**
 * Gestor de Historial de Ganancias y Retiros Simulados - Fase 6.C
 */

import type { EarningTransactionItem } from './types.ts';

export class EarningsManager {
  public static readonly MIN_PAYOUT_AMOUNT = 500; // Mínimo 500 créditos TEST para solicitar retiro

  private transactions: EarningTransactionItem[] = [];
  private currentBalance = 0;

  constructor(initialBalance = 0, initialTransactions: EarningTransactionItem[] = []) {
    this.currentBalance = initialBalance;
    this.transactions = [...initialTransactions];
  }

  public getBalance(): number {
    return this.currentBalance;
  }

  public getTransactions(): EarningTransactionItem[] {
    return [...this.transactions];
  }

  public recordEarning(grossAmount: number, type: 'TIP_PUBLIC' | 'PRIVATE_SESSION', description: string): void {
    const fee = Math.round(grossAmount * 0.20);
    const net = grossAmount - fee;

    this.currentBalance += net;
    this.transactions.unshift({
      id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      type,
      grossAmount,
      platformFee: fee,
      netAmount: net,
      description,
    });
  }

  public requestPayout(amount: number): { success: boolean; newBalance: number; error?: string } {
    if (amount < EarningsManager.MIN_PAYOUT_AMOUNT) {
      return {
        success: false,
        newBalance: this.currentBalance,
        error: `El retiro mínimo es de ${EarningsManager.MIN_PAYOUT_AMOUNT} créditos TEST.`,
      };
    }

    if (amount > this.currentBalance) {
      return {
        success: false,
        newBalance: this.currentBalance,
        error: `Saldo insuficiente para retirar ${amount} créditos TEST (Disponible: ${this.currentBalance}).`,
      };
    }

    this.currentBalance -= amount;
    this.transactions.unshift({
      id: `tx-payout-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'WITHDRAWAL_SIMULATED',
      grossAmount: amount,
      platformFee: 0,
      netAmount: -amount,
      description: `Retiro simulado TEST transferido a cuenta bancaria registrada.`,
    });

    return {
      success: true,
      newBalance: this.currentBalance,
    };
  }
}
