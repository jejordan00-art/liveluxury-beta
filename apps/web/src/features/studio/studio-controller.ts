/**
 * apps/web/src/features/studio/studio-controller.ts
 * Orquestador principal de emisión, telemetría y solicitudes privadas del Studio - Fase 7.C
 */

import { StudioEngine } from './studio-engine.ts';
import {
  renderStudioPreviewShell,
  type DevicePermissionStatus,
} from './studio-preview-shell.ts';
import type {
  StudioState,
  MediaDeviceDescriptor,
  StreamHealthMetrics,
  IncomingPrivateRequest,
} from './types.ts';

export interface StudioControllerOptions {
  creatorId: string;
  initialVideoDevices?: MediaDeviceDescriptor[];
  initialAudioDevices?: MediaDeviceDescriptor[];
  selectedVideoDeviceId?: string;
  selectedAudioDeviceId?: string;
}

export interface PrivateResponseResult {
  accepted: boolean;
  requestId: string;
  newState: StudioState;
  activePrivateRequestId?: string;
}

export class StudioController {
  private engine: StudioEngine;
  private videoDevices: MediaDeviceDescriptor[];
  private audioDevices: MediaDeviceDescriptor[];
  private selectedVideoDeviceId: string;
  private selectedAudioDeviceId: string;
  private permissionStatus: DevicePermissionStatus = 'GRANTED';
  private audioLevelPercent: number = 45;
  private isMirrored: boolean = true;
  private activePrivateRequest: IncomingPrivateRequest | null = null;
  private latestHealth: StreamHealthMetrics | null = null;

  constructor(options: StudioControllerOptions) {
    this.engine = new StudioEngine();
    this.videoDevices = options.initialVideoDevices ?? [
      { deviceId: 'cam-1', label: 'Cámara Principal HD', kind: 'videoinput' },
    ];
    this.audioDevices = options.initialAudioDevices ?? [
      { deviceId: 'mic-1', label: 'Micrófono USB Pro', kind: 'audioinput' },
    ];
    this.selectedVideoDeviceId =
      options.selectedVideoDeviceId ?? this.videoDevices[0]?.deviceId ?? '';
    this.selectedAudioDeviceId =
      options.selectedAudioDeviceId ?? this.audioDevices[0]?.deviceId ?? '';
  }

  public getState(): StudioState {
    return this.engine.getState();
  }

  public getPendingPrivateRequest(): IncomingPrivateRequest | null {
    return this.activePrivateRequest;
  }

  public setAudioLevel(percent: number): void {
    this.audioLevelPercent = Math.max(0, Math.min(100, Math.round(percent)));
  }

  public setMirrored(mirrored: boolean): void {
    this.isMirrored = mirrored;
  }

  public setPermissionStatus(status: DevicePermissionStatus): void {
    this.permissionStatus = status;
  }

  public goLive(): StudioState {
    const res = this.engine.goLivePublic();
    return res.state;
  }

  public togglePrivacy(): StudioState {
    const res = this.engine.togglePrivacyPause();
    return res.state;
  }

  public panicStop(): StudioState {
    this.activePrivateRequest = null;
    const res = this.engine.triggerEmergencyStop();
    return res.state;
  }

  public updateTelemetry(metrics: {
    bitrateKbps: number;
    fps: number;
    pingMs: number;
    packetLossPercent: number;
  }): StreamHealthMetrics {
    this.latestHealth = StudioEngine.evaluateHealth(metrics);
    return this.latestHealth;
  }

  public receivePrivateRequest(req: IncomingPrivateRequest): boolean {
    if (this.engine.getState() !== 'LIVE_PUBLIC') {
      return false;
    }
    const ok = this.engine.receivePrivateRequest(req);
    if (ok) {
      this.activePrivateRequest = req;
    }
    return ok;
  }

  public respondToPrivateRequest(accept: boolean): PrivateResponseResult {
    if (!this.activePrivateRequest) {
      return {
        accepted: false,
        requestId: '',
        newState: this.engine.getState(),
      };
    }

    const reqId = this.activePrivateRequest.requestId;

    if (accept) {
      const res = this.engine.acceptPrivateRequest(reqId);
      return {
        accepted: res.success,
        requestId: reqId,
        newState: res.state,
        activePrivateRequestId: res.success ? reqId : undefined,
      };
    } else {
      this.activePrivateRequest = null;
      return {
        accepted: false,
        requestId: reqId,
        newState: this.engine.getState(),
      };
    }
  }

  public endPrivateSession(): StudioState {
    if (this.engine.getState() === 'IN_PRIVATE_SESSION') {
      this.activePrivateRequest = null;
      const res = this.engine.goLivePublic();
      return res.state;
    }
    return this.engine.getState();
  }

  public render(): {
    html: string;
    state: StudioState;
    healthQuality: string;
    hasActivePrivateRequest: boolean;
  } {
    const state = this.engine.getState();
    const previewData = renderStudioPreviewShell({
      studioState: state,
      permissionStatus: this.permissionStatus,
      videoDevices: this.videoDevices,
      audioDevices: this.audioDevices,
      selectedVideoDeviceId: this.selectedVideoDeviceId,
      selectedAudioDeviceId: this.selectedAudioDeviceId,
      audioLevelPercent: this.audioLevelPercent,
      isMirrored: this.isMirrored,
    });

    const isLive = state === 'LIVE_PUBLIC';
    const isPaused = state === 'PAUSED_PRIVACY';
    const isInPrivate = state === 'IN_PRIVATE_SESSION';
    const isEnded = state === 'ENDED';

    let controlsHtml = `
      <section class="studio-controls-bar" aria-label="Controles de transmisión">
        ${
          !isLive && !isPaused && !isInPrivate && !isEnded
            ? `<button type="button" class="btn btn-primary btn-golive" data-action="go-live">Iniciar Transmisión en Vivo</button>`
            : ''
        }
        ${
          isLive || isPaused
            ? `<button type="button" class="btn btn-secondary btn-privacy" data-action="toggle-privacy" aria-pressed="${isPaused}">
                ${isPaused ? 'Quitar Cortina de Privacidad' : 'Pausar con Cortina de Privacidad'}
              </button>`
            : ''
        }
        ${
          isInPrivate
            ? `<button type="button" class="btn btn-warning btn-end-private" data-action="end-private">Finalizar Privado y Volver a Público</button>`
            : ''
        }
        ${
          !isEnded
            ? `<button type="button" class="btn btn-danger btn-panic" data-action="panic-stop" aria-keyshortcuts="Alt+X">
                Detener Emisión de Emergencia (Alt+X)
              </button>`
            : ''
        }
      </section>
    `;

    let healthBadgeHtml = '';
    if (this.latestHealth) {
      healthBadgeHtml = `
        <div class="studio-telemetry-badge quality-${this.latestHealth.quality.toLowerCase()}" role="status" aria-live="polite">
          <span class="telemetry-item">Calidad: <strong>${this.latestHealth.quality}</strong></span>
          <span class="telemetry-item">Bitrate: ${this.latestHealth.bitrateKbps} kbps</span>
          <span class="telemetry-item">FPS: ${this.latestHealth.fps}</span>
          <span class="telemetry-item">Ping: ${this.latestHealth.pingMs} ms</span>
          <span class="telemetry-item">Pérdida: ${this.latestHealth.packetLossPercent}%</span>
        </div>
      `;
    }

    let privateModalHtml = '';
    if (this.activePrivateRequest && state === 'LIVE_PUBLIC') {
      privateModalHtml = `
        <div class="private-request-dialog-backdrop" role="dialog" aria-modal="true" aria-labelledby="private-modal-title">
          <div class="private-request-card">
            <h3 id="private-modal-title">Solicitud de Show Privado</h3>
            <p>El espectador <strong>${this.activePrivateRequest.viewerName}</strong> solicita un show privado a <strong>${this.activePrivateRequest.ratePerMinute} créditos TEST/min</strong>.</p>
            <p class="viewer-funds">Saldo disponible: ${this.activePrivateRequest.viewerBalance} créditos TEST (${this.activePrivateRequest.maxMinutesAvailable} min máx)</p>
            <div class="private-actions">
              <button type="button" class="btn btn-success" data-action="accept-private">Aceptar Solicitud</button>
              <button type="button" class="btn btn-outline" data-action="reject-private">Rechazar</button>
            </div>
          </div>
        </div>
      `;
    }

    const html = `
      <div class="studio-controller-root state-${state.toLowerCase()}">
        <header class="studio-header">
          <h2>Estudio de Transmisión</h2>
          ${healthBadgeHtml}
        </header>
        <main class="studio-main">
          <div class="studio-preview-wrapper ${previewData.containerClass}">
            ${
              previewData.previewOverlay.showPrivacyCurtain
                ? `<div class="privacy-curtain" role="alert">${previewData.previewOverlay.curtainText}</div>`
                : ''
            }
            <div class="preview-device-info">
              <span>Cámaras: ${previewData.deviceControls.videoDeviceCount}</span>
              <span>Micrófonos: ${previewData.deviceControls.audioDeviceCount}</span>
              <span class="vu-meter" aria-label="${previewData.deviceControls.audioLevelAriaLabel}">${this.audioLevelPercent}%</span>
            </div>
          </div>
          ${controlsHtml}
        </main>
        ${privateModalHtml}
      </div>
    `.trim();

    return {
      html,
      state,
      healthQuality: this.latestHealth?.quality ?? 'UNKNOWN',
      hasActivePrivateRequest: this.activePrivateRequest !== null,
    };
  }
}
