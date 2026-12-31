/**
 * apps/api/src/ledger/ledger-controller.ts
 * Controlador HTTP para billetera, recargas TEST, propinas y reversos contables - Fase 14.B
 */

import { LedgerEngine } from './ledger-engine.ts';
import type {
  LedgerTransaction,
  WalletBalance,
} from './types.ts';
import type { ApiResponse, ApiErrorResponse } from '@platform/shared';
import type { AuthSessionPayload } from '../auth/types.ts';

export interface HttpHandlerResult<T> {
  status: number;
  body: ApiResponse<T> | ApiErrorResponse;
}

export class LedgerController {
  private readonly engine: LedgerEngine;

  constructor(engine?: LedgerEngine) {
    this.engine = engine ?? new LedgerEngine();
  }

  public getEngine(): LedgerEngine {
    return this.engine;
  }

  /**
   * GET /api/wallet/balance - Obtiene el saldo de créditos TEST del usuario autenticado
   */
  public handleGetBalance(session: AuthSessionPayload | undefined): HttpHandlerResult<WalletBalance> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Se requiere iniciar sesión para consultar la billetera.',
          },
        },
      };
    }

    if (!session.isAgeVerified) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'AGE_VERIFICATION_REQUIRED',
            message: 'Verificación de mayoría de edad obligatoria.',
          },
        },
      };
    }

    const balance = this.engine.getWalletBalance(session.userId);
    return {
      status: 200,
      body: {
        success: true,
        data: balance,
      },
    };
  }

  /**
   * POST /api/wallet/faucet - Recarga simulada de créditos TEST (EXCLUSIVO ADMIN / SUPER_ADMIN)
   */
  public handleFaucet(
    session: AuthSessionPayload | undefined,
    amount: number | undefined,
    idempotencyKey: string | undefined,
    reason?: string,
    targetUserId?: string,
  ): HttpHandlerResult<LedgerTransaction> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida para recargar créditos de prueba.',
          },
        },
      };
    }

    if (session.role !== 'ADMIN' && session.role !== 'SUPER_ADMIN') {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'FORBIDDEN_ROLE',
            message: 'Operación de faucet restringida exclusivamente a administradores autorizados.',
          },
        },
      };
    }

    if (!session.isAgeVerified) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'AGE_VERIFICATION_REQUIRED',
            message: 'Verificación de mayoría de edad obligatoria.',
          },
        },
      };
    }

    if (!amount || amount <= 0 || !Number.isInteger(amount)) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_AMOUNT',
            message: 'El monto debe ser un número entero positivo.',
          },
        },
      };
    }

    if (!idempotencyKey || !idempotencyKey.trim()) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'MISSING_IDEMPOTENCY_KEY',
            message: 'La clave de idempotencia es obligatoria para prevenir duplicados.',
          },
        },
      };
    }

    const result = this.engine.creditFaucet({
      userId: targetUserId?.trim() || session.userId,
      amount,
      idempotencyKey,
      reason: reason || 'Recarga de prueba controlada (Faucet)',
    });

    if (result.error || !result.transaction) {
      return {
        status: result.status,
        body: {
          success: false,
          error: {
            code: 'FAUCET_ERROR',
            message: result.error || 'Error al emitir créditos TEST.',
          },
        },
      };
    }

    return {
      status: result.status,
      body: {
        success: true,
        data: result.transaction,
      },
    };
  }

  /**
   * POST /api/wallet/tip - Envía una propina simulada en créditos TEST
   */
  public handleTip(
    session: AuthSessionPayload | undefined,
    recipientUserId: string | undefined,
    amount: number | undefined,
    roomId: string | undefined,
    idempotencyKey: string | undefined,
  ): HttpHandlerResult<LedgerTransaction> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida para enviar propinas.',
          },
        },
      };
    }

    if (!session.isAgeVerified) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'AGE_VERIFICATION_REQUIRED',
            message: 'Verificación de mayoría de edad obligatoria.',
          },
        },
      };
    }

    if (!recipientUserId || !roomId) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'El destinatario y la sala son obligatorios.',
          },
        },
      };
    }

    if (!amount || amount <= 0 || !Number.isInteger(amount)) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_AMOUNT',
            message: 'El monto de la propina debe ser un entero positivo.',
          },
        },
      };
    }

    if (!idempotencyKey || !idempotencyKey.trim()) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'MISSING_IDEMPOTENCY_KEY',
            message: 'La clave de idempotencia es requerida.',
          },
        },
      };
    }

    const result = this.engine.processTip({
      senderUserId: session.userId,
      recipientUserId,
      amount,
      roomId,
      idempotencyKey,
      platformCommissionPercent: 20,
    });

    if (result.error || !result.transaction) {
      const code = result.status === 402 ? 'INSUFFICIENT_FUNDS' : 'TIP_ERROR';
      return {
        status: result.status,
        body: {
          success: false,
          error: {
            code,
            message: result.error || 'Error al procesar la propina.',
          },
        },
      };
    }

    return {
      status: result.status,
      body: {
        success: true,
        data: result.transaction,
      },
    };
  }

  /**
   * GET /api/wallet/transactions - Obtiene el historial de movimientos contables
   */
  public handleGetTransactions(session: AuthSessionPayload | undefined): HttpHandlerResult<LedgerTransaction[]> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación requerida.',
          },
        },
      };
    }

    if (!session.isAgeVerified) {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'AGE_VERIFICATION_REQUIRED',
            message: 'Verificación de mayoría de edad obligatoria.',
          },
        },
      };
    }

    // Administradores ven auditoría completa; usuarios regulares solo sus transacciones
    const filterUserId = session.role === 'ADMIN' ? undefined : session.userId;
    const history = this.engine.getTransactionHistory(filterUserId);

    return {
      status: 200,
      body: {
        success: true,
        data: history,
      },
    };
  }

  /**
   * POST /api/admin/ledger/reversal - Realiza un reverso contable auditado (Solo ADMIN)
   */
  public handleReversal(
    session: AuthSessionPayload | undefined,
    originalTransactionId: string | undefined,
    reason: string | undefined,
    idempotencyKey: string | undefined,
  ): HttpHandlerResult<LedgerTransaction> {
    if (!session) {
      return {
        status: 401,
        body: {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Autenticación administrativa requerida.',
          },
        },
      };
    }

    if (session.role !== 'ADMIN') {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Solo administradores pueden autorizar reversos contables.',
          },
        },
      };
    }

    if (!originalTransactionId || !reason || !idempotencyKey) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Parámetros obligatorios incompletos para el reverso.',
          },
        },
      };
    }

    const result = this.engine.processReversal({
      originalTransactionId,
      reason,
      authorizedBy: session.userId,
      idempotencyKey,
    });

    if (result.error || !result.transaction) {
      const code = result.status === 404 ? 'TRANSACTION_NOT_FOUND' : result.status === 409 ? 'ALREADY_REVERSED' : 'REVERSAL_ERROR';
      return {
        status: result.status,
        body: {
          success: false,
          error: {
            code,
            message: result.error || 'Error al revertir la transacción.',
          },
        },
      };
    }

    return {
      status: result.status,
      body: {
        success: true,
        data: result.transaction,
      },
    };
  }
}
