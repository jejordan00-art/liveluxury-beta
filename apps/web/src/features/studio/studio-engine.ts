/**
 * Motor de Estados y Salud de Emisión del Studio - Fase 7.A
 */

import type { StudioState, StreamHealthMetrics, IncomingPrivateRequest } from './types.ts';

export class StudioEngine {
  private currentState: StudioState = 'PREPARING';
  private pendingPrivateRequests: IncomingPrivateRequest[] = [];

  public getState(): StudioState {
    return this.currentState;
  }

  public getPendingRequests(): IncomingPrivateRequest[] {
    return [...this.pendingPrivateRequests];
  }

  /**
   * Inicia la emisión pública
   */
  public goLivePublic(): { success: boolean; state: StudioState; error?: string } {
    if (this.currentState === 'ENDED') {
      return { success: false, state: this.currentState, error: 'La transmisión ya ha finalizado.' };
    }
    this.currentState = 'LIVE_PUBLIC';
    return { success: true, state: this.currentState };
  }

  /**
   * Activa la pausa de privacidad (cortina visual y silenciado de audio)
   */
  public togglePrivacyPause(): { isPaused: boolean; state: StudioState } {
    if (this.currentState === 'LIVE_PUBLIC') {
      this.currentState = 'PAUSED_PRIVACY';
      return { isPaused: true, state: this.currentState };
    }

    if (this.currentState === 'PAUSED_PRIVACY') {
      this.currentState = 'LIVE_PUBLIC';
      return { isPaused: false, state: this.currentState };
    }

    return { isPaused: false, state: this.currentState };
  }

  /**
   * Recibe una solicitud de sesión privada de un espectador
   */
  public receivePrivateRequest(req: IncomingPrivateRequest): boolean {
    if (this.currentState !== 'LIVE_PUBLIC') {
      return false;
    }
    this.pendingPrivateRequests.push(req);
    return true;
  }

  /**
   * Acepta una solicitud privada y cambia de sala pública a privado exclusivo
   */
  public acceptPrivateRequest(requestId: string): { success: boolean; state: StudioState; acceptedRequest?: IncomingPrivateRequest } {
    const idx = this.pendingPrivateRequests.findIndex((r) => r.requestId === requestId);
    if (idx === -1) {
      return { success: false, state: this.currentState };
    }

    const accepted = this.pendingPrivateRequests[idx];
    this.pendingPrivateRequests = []; // Limpiamos solicitudes pendientes
    this.currentState = 'IN_PRIVATE_SESSION';

    return { success: true, state: this.currentState, acceptedRequest: accepted };
  }

  /**
   * Botón de Pánico / Detención de Emergencia (Alt + X)
   */
  public triggerEmergencyStop(): { stopped: boolean; state: StudioState } {
    this.currentState = 'ENDED';
    this.pendingPrivateRequests = [];
    return { stopped: true, state: this.currentState };
  }

  /**
   * Evalúa la calidad de red según telemetría WebRTC
   */
  public static evaluateHealth(metrics: {
    bitrateKbps: number;
    fps: number;
    pingMs: number;
    packetLossPercent: number;
  }): StreamHealthMetrics {
    let quality: 'EXCELLENT' | 'FAIR' | 'POOR' = 'EXCELLENT';

    if (metrics.packetLossPercent > 5 || metrics.pingMs > 250 || metrics.fps < 20 || metrics.bitrateKbps < 1000) {
      quality = 'POOR';
    } else if (metrics.packetLossPercent > 2 || metrics.pingMs > 120 || metrics.fps < 25) {
      quality = 'FAIR';
    }

    return {
      ...metrics,
      quality,
    };
  }
}
