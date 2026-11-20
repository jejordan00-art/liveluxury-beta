import test from 'node:test';
import assert from 'node:assert/strict';
import { renderStudioPreviewShell } from './studio-preview-shell.ts';
import type { MediaDeviceDescriptor } from './types.ts';

test('Fase 7.B - Flujo vertical de vista previa local del Studio y selector de dispositivos', async (t) => {
  const mockCameras: MediaDeviceDescriptor[] = [
    { deviceId: 'cam-1', label: 'Cámara Web Logitech C920 (1080p)', kind: 'videoinput' },
    { deviceId: 'cam-2', label: 'Cámara Integrada', kind: 'videoinput' },
  ];

  const mockMics: MediaDeviceDescriptor[] = [
    { deviceId: 'mic-1', label: 'Micrófono USB Blue Yeti', kind: 'audioinput' },
  ];

  await t.test('Preview shell renderiza controles de cámara y nivel de audio con permisos concedidos', () => {
    const view = renderStudioPreviewShell({
      studioState: 'PREPARING',
      permissionStatus: 'GRANTED',
      videoDevices: mockCameras,
      audioDevices: mockMics,
      selectedVideoDeviceId: 'cam-1',
      selectedAudioDeviceId: 'mic-1',
      audioLevelPercent: 65,
      isMirrored: true,
    });

    assert.equal(view.hasPermissionError, false);
    assert.equal(view.previewOverlay.showPrivacyCurtain, false);
    assert.match(view.previewOverlay.mirrorClass, /scale-x-/);
    assert.equal(view.deviceControls.videoOptions.length, 2);
    assert.equal(view.deviceControls.videoOptions[0].isSelected, true);
    assert.equal(view.deviceControls.audioOptions.length, 1);
    assert.equal(view.deviceControls.audioOptions[0].isSelected, true);
    assert.equal(view.deviceControls.audioMeterPercent, 65);
    assert.match(view.deviceControls.audioMeterAccessibleLabel, /65%/);
  });

  await t.test('Preview shell muestra cortina de privacidad cuando studioState es PAUSED_PRIVACY', () => {
    const view = renderStudioPreviewShell({
      studioState: 'PAUSED_PRIVACY',
      permissionStatus: 'GRANTED',
      videoDevices: mockCameras,
      audioDevices: mockMics,
      audioLevelPercent: 0,
    });

    assert.equal(view.previewOverlay.showPrivacyCurtain, true);
    assert.match(view.previewOverlay.curtainText || '', /Cortina de privacidad activa/);
  });

  await t.test('Preview shell reporta error comprensible cuando los permisos son denegados', () => {
    const view = renderStudioPreviewShell({
      studioState: 'PREPARING',
      permissionStatus: 'DENIED',
      videoDevices: [],
      audioDevices: [],
      audioLevelPercent: 0,
    });

    assert.equal(view.hasPermissionError, true);
    assert.match(view.permissionErrorMessage || '', /Acceso a cámara o micrófono denegado/);
  });
});
