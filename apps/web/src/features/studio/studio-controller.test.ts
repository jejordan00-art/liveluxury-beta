/**
 * apps/web/src/features/studio/studio-controller.test.ts
 * Pruebas unitarias para StudioController: ciclo de vida, telemetría y solicitudes privadas.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { StudioController } from './studio-controller.ts';

test('Fase 7.C - Integración de StudioController, telemetría y solicitudes privadas', async (t) => {
  await t.test('debe inicializarse en PREPARING con controles de inicio y Alt+X', () => {
    const controller = new StudioController({ creatorId: 'mod-123' });
    assert.equal(controller.getState(), 'PREPARING');

    const rendered = controller.render();
    assert.equal(rendered.state, 'PREPARING');
    assert.match(rendered.html, /Iniciar Transmisión en Vivo/);
    assert.match(rendered.html, /Detener Emisión de Emergencia \(Alt\+X\)/);
    assert.equal(rendered.hasActivePrivateRequest, false);
  });

  await t.test('debe iniciar transmisión pública y procesar telemetría con insignia de calidad', () => {
    const controller = new StudioController({ creatorId: 'mod-123' });
    const liveState = controller.goLive();
    assert.equal(liveState, 'LIVE_PUBLIC');

    controller.updateTelemetry({
      bitrateKbps: 3200,
      fps: 30,
      pingMs: 40,
      packetLossPercent: 0.2,
    });

    const rendered = controller.render();
    assert.equal(rendered.state, 'LIVE_PUBLIC');
    assert.equal(rendered.healthQuality, 'EXCELLENT');
    assert.match(rendered.html, /Calidad: <strong>EXCELLENT<\/strong>/);
    assert.match(rendered.html, /Bitrate: 3200 kbps/);
    assert.match(rendered.html, /FPS: 30/);
    assert.match(rendered.html, /Pausar con Cortina de Privacidad/);
  });

  await t.test('debe recibir solicitud de privado, aceptarla y pasar a IN_PRIVATE_SESSION', () => {
    const controller = new StudioController({ creatorId: 'mod-123' });
    controller.goLive();

    const received = controller.receivePrivateRequest({
      requestId: 'req-99',
      viewerId: 'view-user-1',
      viewerName: 'carlos_viewer',
      ratePerMinute: 80,
      viewerBalance: 400,
      maxMinutesAvailable: 5,
      requestedAt: new Date().toISOString(),
    });
    assert.equal(received, true);
    assert.notEqual(controller.getPendingPrivateRequest(), null);

    const renderedBefore = controller.render();
    assert.equal(renderedBefore.hasActivePrivateRequest, true);
    assert.match(renderedBefore.html, /Solicitud de Show Privado/);
    assert.match(renderedBefore.html, /carlos_viewer/);

    const decision = controller.respondToPrivateRequest(true);
    assert.equal(decision.accepted, true);
    assert.equal(decision.newState, 'IN_PRIVATE_SESSION');
    assert.equal(controller.getState(), 'IN_PRIVATE_SESSION');

    // Finalizar sesión privada y volver a público
    const backState = controller.endPrivateSession();
    assert.equal(backState, 'LIVE_PUBLIC');
  });

  await t.test('debe rechazar solicitud de privado y mantenerse en LIVE_PUBLIC', () => {
    const controller = new StudioController({ creatorId: 'mod-123' });
    controller.goLive();

    controller.receivePrivateRequest({
      requestId: 'req-100',
      viewerId: 'view-user-2',
      viewerName: 'pedro_viewer',
      ratePerMinute: 60,
      viewerBalance: 300,
      maxMinutesAvailable: 5,
      requestedAt: new Date().toISOString(),
    });

    const decision = controller.respondToPrivateRequest(false);
    assert.equal(decision.accepted, false);
    assert.equal(decision.newState, 'LIVE_PUBLIC');
    assert.equal(controller.getState(), 'LIVE_PUBLIC');
    assert.equal(controller.getPendingPrivateRequest(), null);
  });

  await t.test('debe ejecutar parada de pánico (Alt+X) limpiando solicitudes y pasando a ENDED', () => {
    const controller = new StudioController({ creatorId: 'mod-123' });
    controller.goLive();
    controller.receivePrivateRequest({
      requestId: 'req-101',
      viewerId: 'view-3',
      viewerName: 'maria_fan',
      ratePerMinute: 100,
      viewerBalance: 1000,
      maxMinutesAvailable: 10,
      requestedAt: new Date().toISOString(),
    });

    const endState = controller.panicStop();
    assert.equal(endState, 'ENDED');
    assert.equal(controller.getState(), 'ENDED');
    assert.equal(controller.getPendingPrivateRequest(), null);

    const rendered = controller.render();
    assert.equal(rendered.state, 'ENDED');
    assert.doesNotMatch(rendered.html, /data-action="panic-stop"/);
  });
});
