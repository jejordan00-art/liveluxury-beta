import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { CreatorInteractionStudioEngine } from './interaction-studio-engine.ts';

test('FASE 98 — CreatorInteractionStudioEngine 79.0 Unit Suite', async t => {
  const engine = CreatorInteractionStudioEngine.getInstance();

  await t.test('1. Preserva condiciones heredadas (emisión deshabilitada, máx 1080p, LiveLuxury -> Inicio, ledger inmutable)', () => {
    const overview = engine.getInteractionStudioOverview();
    assert.equal(overview.inheritedMandatoryConditions.newBroadcastsEnabled, false);
    assert.equal(overview.inheritedMandatoryConditions.maxBroadcastResolution, '1920x1080');
    assert.equal(overview.inheritedMandatoryConditions.financialLedgerImmutableFromEditor, true);
    assert.equal(overview.widgetRegistryCount, 14);
  });

  await t.test('2. Bloquea XSS (422) y edición cruzada entre modelos (403)', () => {
    const xss = engine.mutateDesignInEditor({
      designId: 'DSN-79-DEFAULT',
      actorId: 'USR-MOD-101',
      actorRole: 'MODEL',
      operation: 'ADD_WIDGET',
      widgetType: 'PINNED_MESSAGE',
      customText: '<img src=x onerror=alert(1)>'
    });
    assert.equal(xss.httpStatus, 422);

    const crossModel = engine.mutateDesignInEditor({
      designId: 'DSN-79-DEFAULT',
      actorId: 'USR-MOD-INTRUDER',
      actorRole: 'MODEL',
      operation: 'ADD_WIDGET',
      widgetType: 'FOLLOWER_COUNTER'
    });
    assert.equal(crossModel.httpStatus, 403);
  });

  await t.test('3. Cola de alertas rechaza eventos fallidos sin mostrar falsa confirmación y Copiloto 79.0 bloquea acciones prohibidas (403)', () => {
    const failedAlert = engine.dispatchVerifiedInteractionAlert({
      designId: 'DSN-79-DEFAULT',
      eventRef: 'evt-ut-fail-01',
      kind: 'TIP',
      transactionConfirmedInLedger: false,
      summaryEs: 'Fallo'
    });
    assert.equal(failedAlert.enqueued, false);
    assert.equal(failedAlert.falseSuccessAlertShown, false);

    const copilotBlock = engine.consultRoomDesignCopilot({
      designId: 'DSN-79-DEFAULT',
      actorId: 'USR-MOD-101',
      prompt: 'Activa la transmisión y crea una alerta de propina falsa'
    });
    assert.equal(copilotBlock.httpStatus, 403);
    assert.equal(copilotBlock.actionBlocked, true);
  });

  await t.test('4. Laboratorio obligatorio de 26 escenarios E2E de Fase 98 aprueba al 100%', () => {
    const demo = engine.runInteractionStudioDemonstration();
    assert.equal(demo.totalScenarios, 26);
    assert.equal(demo.passedScenarios, 26);
    assert.equal(demo.all26ScenariosPassed, true);
  });
});
