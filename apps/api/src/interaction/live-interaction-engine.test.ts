/**
 * apps/api/src/interaction/live-interaction-engine.test.ts
 * Suite de Pruebas Unitarias para LIVE INTERACTION ENGINE 5.0
 * Fase 24: Automatización de Salas, Dispositivos Inteligentes, OBS, Eventos y Experiencias Interactivas
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { LiveInteractionEngine } from './live-interaction-engine.ts';

describe('Fase 24: Live Interaction Engine 5.0', () => {
  const engine = new LiveInteractionEngine('test_interaction_secret_key');
  const testRoom = 'room_valeria_colombia';
  const testModel = 'usr_valeria_model_kyc';

  it('1. getInteractionOverview debe retornar el estado integral del Command Center', () => {
    const overview = engine.getInteractionOverview(testRoom, testModel);

    assert.strictEqual(overview.roomId, testRoom);
    assert.strictEqual(overview.modelUserId, testModel);
    assert.ok(overview.obsState.connected, 'OBS debe figurar conectado');
    assert.strictEqual(overview.obsState.activeScene, 'SCENE_MAIN_TALK');
    assert.ok(overview.connectedDevices.length >= 2, 'Debe haber dispositivos conectados o simulados');
    assert.ok(overview.activeRules.length >= 2, 'Debe haber reglas de automatización iniciales');
    assert.ok(overview.activeGoals.length >= 1, 'Debe haber al menos una meta inicial');
    assert.ok(overview.telemetry.obsHealthScore >= 90, 'Score de salud OBS debe ser óptimo');
  });

  it('2. dispatchEvent debe registrar eventos con firma criptográfica HMAC y PTS timestamp', () => {
    const event = engine.dispatchEvent(
      'CHAT_MESSAGE',
      'VIEWER',
      testRoom,
      'usr_fan_101',
      { message: '¡Hola Valeria desde Cali!', isVip: true }
    );

    assert.ok(event.id.startsWith('evt_'));
    assert.strictEqual(event.status, 'PROCESSED');
    assert.ok(event.signature.length === 64, 'La firma HMAC debe ser SHA-256 (64 hex)');
    assert.ok(event.ptsTimestampMs > 0);
  });

  it('3. dispatchEvent debe descartar eventos duplicados en ventana de 1 segundo (idempotencia)', () => {
    const payload = { message: 'Mensaje repetido', deduplicationTest: true };
    const evt1 = engine.dispatchEvent('CHAT_MESSAGE', 'VIEWER', testRoom, 'usr_fan_101', payload);
    const evt2 = engine.dispatchEvent('CHAT_MESSAGE', 'VIEWER', testRoom, 'usr_fan_101', payload);

    assert.strictEqual(evt1.status, 'PROCESSED');
    assert.strictEqual(evt2.status, 'DISCARDED', 'Evento idéntico debe ser descartado');
  });

  it('4. dispatchEvent debe rechazar TIP_CONFIRMED sin txHash o monto numérico (Regla 5 & Módulo 9)', () => {
    assert.throws(() => {
      engine.dispatchEvent('TIP_CONFIRMED', 'VIEWER', testRoom, 'usr_fan_101', {
        amount: 50 // falta txHash del ledger
      });
    }, /EVENT_REJECTED/);
  });

  it('5. createAutomationRule debe crear regla y ordenar por prioridad descendente', () => {
    const rule = engine.createAutomationRule(testRoom, testModel, {
      name: 'Super Alerta VIP',
      enabled: true,
      priority: 95,
      trigger: 'ON_TIP_RECEIVED',
      conditions: [{ field: 'amount', operator: 'GTE', value: 100 }],
      actions: [{ type: 'SHOW_OVERLAY_ALERT', params: { style: 'GOLD_FIREWORKS' } }],
      cooldownSeconds: 3
    });

    assert.ok(rule.id.startsWith('rule_'));
    assert.strictEqual(rule.priority, 95);

    const overview = engine.getInteractionOverview(testRoom, testModel);
    assert.strictEqual(overview.activeRules[0].priority >= overview.activeRules[1].priority, true);
  });

  it('6. exportAutomationRules e importAutomationRules deben validar checksum SHA-256', () => {
    const exported = engine.exportAutomationRules(testRoom);
    assert.strictEqual(exported.schemaVersion, '5.0.0-LiveLuxury');
    assert.ok(exported.checksum.length === 64);

    // Importación válida
    const importedCount = engine.importAutomationRules(testRoom, testModel, exported);
    assert.strictEqual(importedCount, exported.rules.length);

    // Importación con firma adulterada debe fallar
    assert.throws(() => {
      engine.importAutomationRules(testRoom, testModel, {
        checksum: 'checksum_falso_adulterado_00000000000000000000000000000000000000000000',
        rules: exported.rules
      });
    }, /IMPORT_CORRUPTED/);
  });

  it('7. pairSmartDevice debe registrar periférico con límites seguros', () => {
    const device = engine.pairSmartDevice(testRoom, testModel, {
      name: 'Ambient Studio Nanoleaf',
      type: 'SMART_LIGHT',
      vendor: 'Nanoleaf OpenAPI',
      hasActiveConsent: true,
      maxIntensityPercent: 90,
      maxDurationSeconds: 30,
      cooldownSeconds: 2,
      isSimulated: true
    });

    assert.ok(device.deviceId.startsWith('dev_'));
    assert.strictEqual(device.status, 'CONNECTED');
    assert.strictEqual(device.maxIntensityPercent, 90);
  });

  it('8. dispatchDeviceCommand debe aplicar límites de intensidad y duración configurados por la modelo', () => {
    const res = engine.dispatchDeviceCommand(testRoom, testModel, {
      deviceId: 'dev_sim_haptic_02', // maxIntensity: 80%, maxDuration: 15s
      intensityPercent: 100, // solicitó 100%
      durationSeconds: 40    // solicitó 40s
    });

    assert.strictEqual(res.success, true);
    assert.strictEqual(res.executedIntensity, 80, 'Debe limitar al 80% configurado por la modelo');
    assert.strictEqual(res.executedDuration, 15, 'Debe limitar a los 15s configurados por la modelo');
  });

  it('9. dispatchDeviceCommand debe rechazar comandos en salas ajenas o sin consentimiento', () => {
    assert.throws(() => {
      engine.dispatchDeviceCommand('sala_ajena_hack', testModel, {
        deviceId: 'dev_sim_haptic_02',
        intensityPercent: 50,
        durationSeconds: 5
      });
    }, /DEVICE_UNAUTHORIZED/);
  });

  it('10. triggerEmergencyStop debe apagar dispositivos y conmutar OBS a cortina de emergencia', () => {
    const stopResult = engine.triggerEmergencyStop(testRoom, testModel);

    assert.ok(stopResult.stoppedDevicesCount >= 2);
    assert.strictEqual(stopResult.obsCurtainActive, true);

    const overview = engine.getInteractionOverview(testRoom, testModel);
    assert.strictEqual(overview.obsState.activeScene, 'SCENE_EMERGENCY_CURTAIN');

    // Intentar enviar comando durante parada de emergencia debe fallar
    assert.throws(() => {
      engine.dispatchDeviceCommand(testRoom, testModel, {
        deviceId: 'dev_sim_haptic_02',
        intensityPercent: 10,
        durationSeconds: 2
      });
    }, /SAFETY_LOCKOUT/);

    // Restaurar bloqueo
    engine.resetEmergencyLockout(testRoom, testModel);
  });

  it('11. switchObsScene debe conmutar escenas respetando anti-flapping', () => {
    // Escena principal
    const obs = engine.switchObsScene(testRoom, testModel, 'SCENE_MAIN_PERFORMANCE');
    assert.strictEqual(obs.activeScene, 'SCENE_MAIN_PERFORMANCE');

    // Intentar conmutar de inmediato en menos de 2s debe ser bloqueado por anti-flapping
    assert.throws(() => {
      engine.switchObsScene(testRoom, testModel, 'SCENE_PAUSE_AFK');
    }, /OBS_FLAPPING_PREVENTED/);
  });

  it('12. createTipGoal y recordTipContributionToGoals deben avanzar meta e invocar GOAL_REACHED', () => {
    const goal = engine.createTipGoal(testRoom, testModel, {
      title: 'Meta Show Especial',
      targetTokens: 100,
      rewardDescription: 'Show exclusivo'
    });

    assert.strictEqual(goal.targetTokens, 100);
    assert.strictEqual(goal.currentTokens, 0);

    // Contribución de 100 tokens a la meta creada
    const result = engine.recordTipContributionToGoals(testRoom, 100, 'usr_supporter_99', goal.id);
    assert.strictEqual(result.goalCompleted, true);

    const updated = result.updatedGoals.find(g => g.id === goal.id);
    assert.strictEqual(updated?.isCompleted, true);
  });

  it('13. createLivePoll y voteLivePoll deben registrar votos únicos y bloquear duplicados', () => {
    const poll = engine.createLivePoll(testRoom, testModel, '¿Cuál canción bailamos ahora?', [
      'Salsa Choke',
      'Cumbia',
      'Reggaeton'
    ], 30);

    assert.strictEqual(poll.options.length, 3);
    assert.strictEqual(poll.totalVotes, 0);

    // Voto 1
    const voted = engine.voteLivePoll(testRoom, poll.id, 'usr_viewer_01', 'opt_1');
    assert.strictEqual(voted.totalVotes, 1);
    assert.strictEqual(voted.options[0].votes, 1);

    // Mismo usuario no puede votar dos veces
    assert.throws(() => {
      engine.voteLivePoll(testRoom, poll.id, 'usr_viewer_01', 'opt_2');
    }, /ALREADY_VOTED/);
  });

  it('14. aggregateReactions y runAiRuleDiagnostics deben evaluar ráfagas y salud de sala', () => {
    const cluster = engine.aggregateReactions(testRoom, { '❤️': 45, '🔥': 22, '⭐': 10 });
    assert.strictEqual(cluster.totalCount, 77);

    const diag = engine.runAiRuleDiagnostics(testRoom);
    assert.ok(typeof diag.safeScore === 'number');
    assert.ok(diag.safeScore >= 80);
  });

  it('15. debugRuleDryRun debe simular la ejecución paso a paso con traza detallada', () => {
    const overview = engine.getInteractionOverview(testRoom, testModel);
    const rule = overview.activeRules.find(r => r.trigger === 'ON_TIP_RECEIVED');
    assert.ok(rule);

    const simulatedEvent = {
      id: 'evt_sim_999',
      type: 'TIP_CONFIRMED' as const,
      origin: 'LEDGER' as const,
      timestamp: new Date().toISOString(),
      ptsTimestampMs: Date.now(),
      roomId: testRoom,
      userId: 'usr_donor_77',
      status: 'PROCESSED' as const,
      payload: { amount: 150, txHash: 'tx_sim_001', isVip: true },
      signature: 'sim_sig'
    };

    const debug = engine.debugRuleDryRun(rule, simulatedEvent);
    assert.strictEqual(debug.evaluated, true);
    assert.strictEqual(debug.conditionsMatched, true);
    assert.ok(debug.executionTrace.length >= 4);
  });
});
