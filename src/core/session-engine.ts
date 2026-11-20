/**
 * Session Lifecycle & Integration Engine - Fase 0.C
 * Modela el ciclo de vida completo de sesión, validación de balance TEST y contingencias de red.
 */

import type { AccessContext, AccessResult } from './access-control.ts';
import { evaluateAccessFlow } from './access-control.ts';

export interface UserSession {
  sessionId: string;
  userId: string;
  role: 'ANONYMOUS' | 'VIEWER' | 'MODEL' | 'ADMIN';
  countryCode: string;
  ageVerified: boolean;
  kycApproved: boolean;
  tokenBalance: number; // Créditos TEST
  isBanned?: boolean;
}

export interface PrivateSessionRequest {
  modelId: string;
  viewerId: string;
  ratePerMinute: number;
}

export type SessionTerminationReason = 
  | 'USER_REQUESTED'
  | 'INSUFFICIENT_FUNDS'
  | 'CONNECTION_LOST'
  | 'MODERATION_INTERVENTION'
  | 'KYC_REVOKED';

export interface SessionVerificationResult {
  valid: boolean;
  reason?: SessionTerminationReason | string;
  remainingBalance?: number;
}

export class SessionIntegrationEngine {
  /**
   * Valida si un espectador puede solicitar y mantener un privado de pago por minuto (TEST).
   */
  static validatePrivateSessionStart(
    viewer: UserSession,
    model: UserSession,
    req: PrivateSessionRequest
  ): { ok: boolean; error?: string; initialMinutesAvailable?: number } {
    if (viewer.isBanned) {
      return { ok: false, error: 'Usuario suspendido por moderación.' };
    }

    if (!model.kycApproved) {
      return { ok: false, error: 'La modelo no cuenta con KYC activo.' };
    }

    if (viewer.countryCode !== 'CO' || model.countryCode !== 'CO') {
      return { ok: false, error: 'Región geográfica no permitida.' };
    }

    if (!viewer.ageVerified) {
      return { ok: false, error: 'Edad no verificada.' };
    }

    if (req.ratePerMinute <= 0) {
      return { ok: false, error: 'Tarifa inválida configurada.' };
    }

    // Regla: Se requiere al menos saldo para 1 minuto antes de iniciar
    if (viewer.tokenBalance < req.ratePerMinute) {
      return { 
        ok: false, 
        error: `Saldo insuficiente. Requiere al menos ${req.ratePerMinute} créditos TEST para 1 minuto.` 
      };
    }

    const initialMinutes = Math.floor(viewer.tokenBalance / req.ratePerMinute);
    return { ok: true, initialMinutesAvailable: initialMinutes };
  }

  /**
   * Ejecuta el ciclo de cobro por minuto en servidor de forma atómica y determinista.
   */
  static processMinuteTick(
    viewerBalance: number,
    modelBalance: number,
    ratePerMinute: number,
    platformFeePercent = 0.20
  ): {
    nextViewerBalance: number;
    nextModelBalance: number;
    platformCollected: number;
    canContinue: boolean;
  } {
    if (viewerBalance < ratePerMinute) {
      return {
        nextViewerBalance: viewerBalance,
        nextModelBalance: modelBalance,
        platformCollected: 0,
        canContinue: false,
      };
    }

    const platformCut = Math.round(ratePerMinute * platformFeePercent);
    const modelCut = ratePerMinute - platformCut;

    const nextViewer = viewerBalance - ratePerMinute;
    const nextModel = modelBalance + modelCut;

    return {
      nextViewerBalance: nextViewer,
      nextModelBalance: nextModel,
      platformCollected: platformCut,
      canContinue: nextViewer >= ratePerMinute,
    };
  }
}
