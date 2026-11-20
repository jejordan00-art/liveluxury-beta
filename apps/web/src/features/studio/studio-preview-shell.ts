/**
 * Renderizador de Vista Previa Local y Selector de Dispositivos - Fase 7.B
 * Manejo de vista previa en espejo, selector de cámara/micrófono, medidor VU y estados de error.
 */

import type { MediaDeviceDescriptor, StudioState } from './types.ts';

export type DevicePermissionStatus = 'GRANTED' | 'DENIED' | 'PROMPT';

export interface StudioPreviewShellProps {
  studioState: StudioState;
  permissionStatus: DevicePermissionStatus;
  videoDevices: MediaDeviceDescriptor[];
  audioDevices: MediaDeviceDescriptor[];
  selectedVideoDeviceId?: string;
  selectedAudioDeviceId?: string;
  audioLevelPercent: number; // 0 a 100
  isMirrored?: boolean;
}

export interface StudioPreviewShellOutput {
  containerClass: string;
  hasPermissionError: boolean;
  permissionErrorMessage?: string;
  previewOverlay: {
    showPrivacyCurtain: boolean;
    curtainText?: string;
    mirrorClass: string;
  };
  deviceControls: {
    videoOptions: Array<{ id: string; label: string; isSelected: boolean }>;
    audioOptions: Array<{ id: string; label: string; isSelected: boolean }>;
    audioMeterPercent: number;
    audioMeterAccessibleLabel: string;
  };
}

export function renderStudioPreviewShell(props: StudioPreviewShellProps): StudioPreviewShellOutput {
  const hasPermissionError = props.permissionStatus === 'DENIED';
  const showPrivacyCurtain = props.studioState === 'PAUSED_PRIVACY';

  const curtainText = showPrivacyCurtain
    ? 'Cortina de privacidad activa. Tu cámara y micrófono están ocultos para los espectadores.'
    : undefined;

  const mirrorClass = props.isMirrored ? 'scale-x-[-1]' : '';

  const permissionErrorMessage = hasPermissionError
    ? 'Acceso a cámara o micrófono denegado. Permita el acceso en los ajustes de su navegador para poder emitir.'
    : undefined;

  const videoOptions = props.videoDevices.map((d) => ({
    id: d.deviceId,
    label: d.label,
    isSelected: d.deviceId === props.selectedVideoDeviceId,
  }));

  const audioOptions = props.audioDevices.map((d) => ({
    id: d.deviceId,
    label: d.label,
    isSelected: d.deviceId === props.selectedAudioDeviceId,
  }));

  return {
    containerClass: 'relative aspect-video w-full rounded-xl bg-slate-950 overflow-hidden border border-slate-800',
    hasPermissionError,
    permissionErrorMessage,
    previewOverlay: {
      showPrivacyCurtain,
      curtainText,
      mirrorClass,
    },
    deviceControls: {
      videoOptions,
      audioOptions,
      audioMeterPercent: Math.min(100, Math.max(0, props.audioLevelPercent)),
      audioMeterAccessibleLabel: `Nivel de entrada de micrófono: ${props.audioLevelPercent}%`,
    },
  };
}
