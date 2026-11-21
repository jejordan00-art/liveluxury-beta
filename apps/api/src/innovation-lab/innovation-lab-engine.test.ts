import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { InnovationLabEngine } from './innovation-lab-engine.ts';

describe('InnovationLabEngine - Fase 20 Suite', () => {
  it('1. Debe listar proyectos de innovación ordenados por puntuación de prioridad', () => {
    const engine = new InnovationLabEngine();
    const projects = engine.listProjects();

    assert.ok(projects.length >= 5, 'Debe haber al menos 5 proyectos preconfigurados');
    for (let i = 1; i < projects.length; i++) {
      assert.ok(
        projects[i - 1].priorityScore >= projects[i].priorityScore,
        'Los proyectos deben estar ordenados por prioridad descendente'
      );
    }
  });

  it('2. Debe permitir crear un proyecto y avanzar por los 7 estados de ciclo de vida con Feature Flags', () => {
    const engine = new InnovationLabEngine();
    const newProj = engine.createProject(
      'Filtro de Privacidad Facial Dinámico',
      'RIGHTS_PRIVACY',
      'feat_dynamic_privacy_mask',
      'Máscara digital que anonimiza fondo de habitación en tiempo real',
      350,
      8
    );

    assert.equal(newProj.state, 'IDEA');
    assert.equal(newProj.isFlagEnabled, false);

    // Avanzar a PRUEBAS
    const testingProj = engine.advanceProjectState(newProj.id, 'PRUEBAS');
    assert.equal(testingProj.state, 'PRUEBAS');
    assert.equal(testingProj.isFlagEnabled, true);
    assert.equal(testingProj.rolloutPercentage, 25);

    // Promover a PRODUCCIÓN
    const prodProj = engine.advanceProjectState(newProj.id, 'PRODUCCION');
    assert.equal(prodProj.state, 'PRODUCCION');
    assert.equal(prodProj.rolloutPercentage, 100);
  });

  it('3. Debe conmutar Feature Flag y delimitar el porcentaje de rollout entre 0 y 100', () => {
    const engine = new InnovationLabEngine();
    const projId = 'INN-01';

    const disabled = engine.toggleFeatureFlag(projId, false, 0);
    assert.equal(disabled.isFlagEnabled, false);
    assert.equal(disabled.rolloutPercentage, 0);

    const enabledCapped = engine.toggleFeatureFlag(projId, true, 150);
    assert.equal(enabledCapped.isFlagEnabled, true);
    assert.equal(enabledCapped.rolloutPercentage, 100);
  });

  it('4. Live Experience Builder: Debe guardar y recuperar plantillas de componentes interactivos', () => {
    const engine = new InnovationLabEngine();
    const modelId = 'model_camila_test';

    const template = engine.saveExperienceTemplate(modelId, 'Plantilla Ruleta + Meta 1000', [
      {
        id: 'comp_goal_1',
        type: 'GOAL',
        title: 'Meta de 1,000 tokens para baile especial',
        config: { targetTokens: 1000, currentTokens: 150 },
        position: { x: 0, y: 0, width: 300, height: 80 },
        active: true,
      },
      {
        id: 'comp_poll_1',
        type: 'POLL',
        title: 'Votación de atuendo',
        config: { options: ['Rojo', 'Negro', 'Blanco'] },
        position: { x: 0, y: 90, width: 250, height: 100 },
        active: true,
      },
    ]);

    assert.ok(template.id.startsWith('TMPL-'));
    assert.equal(template.components.length, 2);

    const retrieved = engine.getExperienceTemplates(modelId);
    assert.equal(retrieved.length, 1);
    assert.equal(retrieved[0].name, 'Plantilla Ruleta + Meta 1000');
  });

  it('5. Live Experience Builder: Debe rechazar componentes con inyección de código script', () => {
    const engine = new InnovationLabEngine();
    assert.throws(
      () => {
        engine.saveExperienceTemplate('model_malicious', 'Hack Template', [
          {
            id: 'xss',
            type: 'COMMUNITY_NOTICE',
            title: '<script>alert(1)</script>',
            config: {},
            position: { x: 0, y: 0, width: 100, height: 50 },
            active: true,
          },
        ]);
      },
      /Componente contiene caracteres prohibidos/
    );
  });

  it('6. Stream Quality Autopilot: Debe aplicar degradación automática segura ante pérdida crítica de paquetes', () => {
    const engine = new InnovationLabEngine();

    const decision = engine.evaluateStreamQuality(
      {
        fps: 15,
        bitrateKbps: 1200,
        packetLossPercentage: 12.5,
        roundTripTimeMs: 450,
        frameDrops: 38,
        freezeCount: 4,
      },
      'AUTOMATIC'
    );

    assert.equal(decision.status, 'ADJUSTED_AUTOMATIC');
    assert.equal(decision.requiresBroadcasterApproval, false);
    assert.ok(decision.appliedAdjustment?.includes('720p30'));
  });

  it('7. Stream Quality Autopilot: Debe emitir recomendación asistida que requiere aprobación de la modelo', () => {
    const engine = new InnovationLabEngine();

    const decision = engine.evaluateStreamQuality(
      {
        fps: 18,
        bitrateKbps: 1800,
        packetLossPercentage: 9.0,
        roundTripTimeMs: 380,
        frameDrops: 20,
        freezeCount: 3,
      },
      'ASSISTED'
    );

    assert.equal(decision.status, 'RECOMMENDATION_PENDING');
    assert.equal(decision.requiresBroadcasterApproval, true);
    assert.ok(decision.recommendation?.includes('Recomendación Asistida'));
  });

  it('8. Stream Quality Autopilot: Debe reportar estado OPTIMAL bajo condiciones normales de red', () => {
    const engine = new InnovationLabEngine();

    const decision = engine.evaluateStreamQuality(
      {
        fps: 60,
        bitrateKbps: 4500,
        packetLossPercentage: 0.2,
        roundTripTimeMs: 45,
        frameDrops: 0,
        freezeCount: 0,
      },
      'AUTOMATIC'
    );

    assert.equal(decision.status, 'OPTIMAL');
    assert.equal(decision.requiresBroadcasterApproval, false);
    assert.ok(decision.appliedAdjustment?.includes('1080p60'));
  });

  it('9. AI Creator Workspace: Debe listar tareas y exigir aprobación humana para publicaciones y cobros', () => {
    const engine = new InnovationLabEngine();
    const ws = engine.getCreatorWorkspace('valeria_evi');

    assert.ok(ws.tasks.length >= 3);
    const publishTask = ws.tasks.find((t) => t.id === 'TASK-3');
    assert.ok(publishTask);
    assert.equal(publishTask.requiresApproval, true, 'Las acciones sensibles de IA deben requerir HITL');
    assert.ok(ws.events.length >= 1);
    assert.ok(ws.aiAssistantRecommendations.length >= 2);

    // Completar tarea
    const updatedWs = engine.completeWorkspaceTask('valeria_evi', 'TASK-2');
    const completedTask = updatedWs.tasks.find((t) => t.id === 'TASK-2');
    assert.equal(completedTask?.status, 'COMPLETED');
  });

  it('10. Streaming Experience Simulator: Debe generar sesión offline con eventos sintéticos etiquetados y advertencia', () => {
    const engine = new InnovationLabEngine();
    const session = engine.generateSimulatorSession('valeria_evi');

    assert.equal(session.environment, 'OFFLINE_SANDBOX_SIMULATOR');
    assert.ok(session.syntheticEvents.length >= 3);
    for (const evt of session.syntheticEvents) {
      assert.equal(evt.isSyntheticTestOnly, true, 'Los eventos del simulador deben ser syntheticTestOnly');
    }
    assert.ok(session.watermarkNotice.includes('AMBIENTE DE SIMULACIÓN OFFLINE'));
  });

  it('11. Content Rights Manager: Debe registrar manifiesto con firma HMAC si todos los participantes tienen KYC y 2257', () => {
    const engine = new InnovationLabEngine();

    const manifest = engine.registerContentRightsManifest(
      'Sesión Privada Dúo Cali',
      'valeria_evi',
      [
        {
          participantId: 'valeria_evi',
          artisticName: 'Valeria Restrepo',
          kycApproved: true,
          usc2257Signed: true,
          consentTimestamp: new Date().toISOString(),
        },
        {
          participantId: 'camila_cali',
          artisticName: 'Camila Rivas',
          kycApproved: true,
          usc2257Signed: true,
          consentTimestamp: new Date().toISOString(),
        },
      ],
      'PPV_EXCLUSIVE'
    );

    assert.ok(manifest.mediaId.startsWith('MEDIA-'));
    assert.equal(manifest.publicationStatus, 'PUBLISHED');
    assert.ok(manifest.cryptographicSignatureHmac.startsWith('HMAC_SHA256_'));

    const fetched = engine.getContentRightsManifest(manifest.mediaId);
    assert.ok(fetched);
    assert.equal(fetched.mediaId, manifest.mediaId);
  });

  it('12. Content Rights Manager: Debe bloquear registro si algún participante no tiene KYC o firma 2257', () => {
    const engine = new InnovationLabEngine();

    assert.throws(
      () => {
        engine.registerContentRightsManifest(
          'Video no autorizado',
          'valeria_evi',
          [
            {
              participantId: 'valeria_evi',
              artisticName: 'Valeria Restrepo',
              kycApproved: true,
              usc2257Signed: true,
              consentTimestamp: new Date().toISOString(),
            },
            {
              participantId: 'unverified_guest',
              artisticName: 'Invitado Anónimo',
              kycApproved: false, // Invalida el registro legal
              usc2257Signed: false,
              consentTimestamp: new Date().toISOString(),
            },
          ],
          'PUBLIC_PROMOTIONAL'
        );
      },
      /no cuenta con KYC biométrico o firma USC 2257 válidos/
    );
  });

  it('13. Content Rights Manager: Debe permitir revocar derechos de publicación con motivo auditado', () => {
    const engine = new InnovationLabEngine();
    const manifestId = 'MEDIA-849201'; // Preconfigurado

    const revoked = engine.revokeContentRights(manifestId, 'Solicitud expresa de retiro por la creadora.');
    assert.equal(revoked.publicationStatus, 'REVOKED');
    assert.ok(revoked.revocationNotes?.includes('Solicitud expresa'));
  });

  it('14. Smart Live Discovery: Debe listar colecciones dinámicas no invasivas basadas en telemetría y eventos', () => {
    const engine = new InnovationLabEngine();
    const collections = engine.getSmartDiscoveryCollections();

    assert.ok(collections.length >= 3);
    const justConnected = collections.find((c) => c.collectionId === 'just_connected');
    assert.ok(justConnected);
    assert.ok(justConnected.rooms.length > 0);
    const stableHd = collections.find((c) => c.collectionId === 'stable_hd');
    assert.ok(stableHd);
    assert.ok(stableHd.rooms.length > 0);
  });
});
