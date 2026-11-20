import test from 'node:test';
import assert from 'node:assert/strict';
import { StudioEngine } from './studio-engine.ts';
import type { IncomingPrivateRequest } from './types.ts';

test('Fase 7.A - Motor de estados, control de privado y telemetría de red del Studio', async (t) => {
  await t.test('Studio transiciona de PREPARING a LIVE_PUBLIC correctamente', () => {
    const studio = new StudioEngine();
    assert.equal(studio.getState(), 'PREPARING');

    const res = studio.goLivePublic();
    assert.equal(res.success, true);
    assert.equal(studio.getState(), 'LIVE_PUBLIC');
  });

  await t.test('togglePrivacyPause alterna entre emisión activa y cortina de privacidad', () => {
    const studio = new StudioEngine();
    studio.goLivePublic();

    const p1 = studio.togglePrivacyPause();
    assert.equal(p1.isPaused, true);
    assert.equal(studio.getState(), 'PAUSED_PRIVACY');

    const p2 = studio.togglePrivacyPause();
    assert.equal(p2.isPaused, false);
    assert.equal(studio.getState(), 'LIVE_PUBLIC');
  });

  await t.test('Aceptación de solicitud privada conmuta a IN_PRIVATE_SESSION', () => {
    const studio = new StudioEngine();
    studio.goLivePublic();

    const mockReq: IncomingPrivateRequest = {
      requestId: 'req-99',
      viewerId: 'v-1',
      viewerName: 'CarlosEspectador',
      ratePerMinute: 60,
      viewerBalance: 300,
      maxMinutesAvailable: 5,
      requestedAt: new Date().toISOString(),
    };

    assert.equal(studio.receivePrivateRequest(mockReq), true);
    assert.equal(studio.getPendingRequests().length, 1);

    const acceptRes = studio.acceptPrivateRequest('req-99');
    assert.equal(acceptRes.success, true);
    assert.equal(studio.getState(), 'IN_PRIVATE_SESSION');
    assert.equal(studio.getPendingRequests().length, 0); // Limpio
  });

  await t.test('triggerEmergencyStop detiene inmediatamente cualquier transmisión y la lleva a ENDED', () => {
    const studio = new StudioEngine();
    studio.goLivePublic();

    const stopRes = studio.triggerEmergencyStop();
    assert.equal(stopRes.stopped, true);
    assert.equal(studio.getState(), 'ENDED');
  });

  await t.test('evaluateHealth clasifica correctamente red excelente, regular y pobre', () => {
    const good = StudioEngine.evaluateHealth({
      bitrateKbps: 3500,
      fps: 30,
      pingMs: 45,
      packetLossPercent: 0,
    });
    assert.equal(good.quality, 'EXCELLENT');

    const fair = StudioEngine.evaluateHealth({
      bitrateKbps: 2000,
      fps: 24,
      pingMs: 140,
      packetLossPercent: 2.5,
    });
    assert.equal(fair.quality, 'FAIR');

    const bad = StudioEngine.evaluateHealth({
      bitrateKbps: 600,
      fps: 15,
      pingMs: 350,
      packetLossPercent: 12,
    });
    assert.equal(bad.quality, 'POOR');
  });
});
