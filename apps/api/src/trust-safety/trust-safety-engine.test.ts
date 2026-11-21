/**
 * @file trust-safety-engine.test.ts
 * @description Pruebas unitarias para el Trust & Safety Intelligence Center (Fase 13).
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TrustAndSafetyEngine } from './trust-safety-engine.ts';

describe('Fase 13 - Trust & Safety Intelligence Center', () => {
  it('1. Inicializa y calcula métricas globales en el Command Center', () => {
    const engine = new TrustAndSafetyEngine();
    const metrics = engine.getCommandCenterMetrics();

    assert.equal(metrics.activeBroadcastsMonitored, 8);
    assert.equal(metrics.activeModeratorsOnline, 2);
    assert.equal(metrics.criticalP0Reports, 0);
    assert.ok(metrics.averageResolutionTimeMinutes > 0);
  });

  it('2. AI Safety Guardian detecta sospecha de menores y eleva a P0 de Emergencia inmediato', () => {
    const engine = new TrustAndSafetyEngine();
    const evalResult = engine.evaluateContentRisk(
      'Usuario sospechoso menciona que la persona es menor y tiene 16 años',
      'UNDERAGE_SUSPICION'
    );

    assert.equal(evalResult.priority, 'P0_EMERGENCY');
    assert.ok(evalResult.riskScore >= 95);
    assert.ok(evalResult.flags.includes('SUSPECTED_MINORS_ZERO_TOLERANCE'));
    assert.equal(evalResult.recommendation, 'EMERGENCY_TAKEDOWN_AND_LEGAL_ESCALATION');
  });

  it('3. Envío de denuncias multicanal calcula SLA y asigna cola prioritaria P0 automáticamente', () => {
    const engine = new TrustAndSafetyEngine();
    
    // Denuncia P3 (spam)
    const spamReport = engine.submitReport({
      sourceType: 'CHAT',
      sourceId: 'room_bogota',
      reportedBy: 'viewer_1',
      targetId: 'spammer_bot',
      category: 'SPAM',
      description: 'Visita http://spam-site.com para tokens gratis'
    });
    assert.equal(spamReport.priority, 'P3_STANDARD');
    assert.equal(spamReport.slaDeadlineMinutes, 720);

    // Denuncia P0 (contenido no consentido)
    const p0Report = engine.submitReport({
      sourceType: 'ROOM',
      sourceId: 'room_medellin',
      reportedBy: 'model_sofia',
      targetId: 'rogue_streamer',
      category: 'NON_CONSENSUAL',
      description: 'Transmisión sin consentimiento ni permiso del participante'
    });
    assert.equal(p0Report.priority, 'P0_EMERGENCY');
    assert.equal(p0Report.slaDeadlineMinutes, 15);
    // Debe haberse autoasignado al moderador en turno
    assert.ok(p0Report.assignedModerator);
    assert.equal(p0Report.status, 'INVESTIGATING');

    const incidents = engine.listIncidents();
    // El incidente P0 debe estar de primero en la lista ordenada
    assert.equal(incidents[0].priority, 'P0_EMERGENCY');
  });

  it('4. Valida y registra consentimiento de coparticipantes con 18+, prueba de vida y firma HMAC', () => {
    const engine = new TrustAndSafetyEngine();

    // Falla si no es mayor de edad
    assert.throws(() => {
      engine.registerParticipantConsent({
        roomId: 'room_vip',
        primaryModelId: 'valeria_evi',
        participantName: 'Invitado Menor',
        participantDocumentId: '10203040',
        isAdultVerified: false,
        kycLivenessScore: 0.95,
        authorizedScopes: ['BROADCAST']
      });
    }, /RECHAZADO: Todos los coparticipantes deben tener verificación estricta de mayoría de edad/);

    // Falla si la prueba de vida es baja
    assert.throws(() => {
      engine.registerParticipantConsent({
        roomId: 'room_vip',
        primaryModelId: 'valeria_evi',
        participantName: 'Invitado Sin Liveness',
        participantDocumentId: '10203040',
        isAdultVerified: true,
        kycLivenessScore: 0.70,
        authorizedScopes: ['BROADCAST']
      });
    }, /Prueba de vida biométrica insuficiente/);

    // Éxito con datos legítimos
    const consent = engine.registerParticipantConsent({
      roomId: 'room_vip',
      primaryModelId: 'valeria_evi',
      participantName: 'Andrea Gómez',
      participantDocumentId: 'CC-52899120',
      isAdultVerified: true,
      kycLivenessScore: 0.96,
      authorizedScopes: ['BROADCAST', 'PUBLISHING']
    });

    assert.equal(consent.status, 'ACTIVE');
    assert.ok(consent.digitalFingerprint.length === 64);
  });

  it('5. La revocación de consentimiento cambia el estado y dispara reporte automático de retirada', () => {
    const engine = new TrustAndSafetyEngine();
    const consent = engine.registerParticipantConsent({
      roomId: 'room_vip_2',
      primaryModelId: 'valeria_evi',
      participantName: 'Carlos Mario',
      participantDocumentId: 'CC-7128911',
      isAdultVerified: true,
      kycLivenessScore: 0.92,
      authorizedScopes: ['BROADCAST', 'RECORDING']
    });

    const revoked = engine.revokeConsent(consent.id, 'Carlos Mario', 'Decisión voluntaria de no participar más');
    assert.equal(revoked.status, 'REVOKED');
    assert.ok(revoked.revocationReason);

    // Verifica que se generó un reporte P0 de contenido no consentido
    const incidents = engine.listIncidents({ category: 'NON_CONSENSUAL' });
    assert.ok(incidents.length > 0);
    assert.equal(incidents[0].priority, 'P0_EMERGENCY');
  });

  it('6. Ejecuta retirada urgente (Emergency Takedown) con revocación de tokens y firma inmutable', () => {
    const engine = new TrustAndSafetyEngine();
    const takedown = engine.executeEmergencyTakedown({
      targetId: 'stream_rogue_99',
      targetType: 'STREAM',
      legalBasis: 'COLOMBIA_LEY_679',
      executedBy: 'mod-sofia-01'
    });

    assert.equal(takedown.cdnRevocationStatus, 'REVOKED_SUCCESSFULLY');
    assert.equal(takedown.tokensInvalidatedCount, 24);
    assert.ok(takedown.immutableAuditSignature.length === 64);

    const metrics = engine.getCommandCenterMetrics();
    assert.ok(metrics.takedownsExecutedTotal >= 1);
  });

  it('7. Model Safety Center: Bloqueo de usuarios, lista negra de palabras y Botón de Pánico', () => {
    const engine = new TrustAndSafetyEngine();
    
    // Bloquear usuario
    const settings = engine.blockUserForModel('valeria_evi', 'stalker_user_1');
    assert.ok(settings.blockedUsers.includes('stalker_user_1'));

    // Desbloquear usuario
    const unblocked = engine.unblockUserForModel('valeria_evi', 'stalker_user_1');
    assert.ok(!unblocked.blockedUsers.includes('stalker_user_1'));

    // Botón de Pánico de Emergencia
    const panicResult = engine.triggerModelPanicStop('valeria_evi', 'room_valeria');
    assert.equal(panicResult.panicStatus, true);
    assert.ok(panicResult.timestamp);

    const modelSettings = engine.getModelSafetySettings('valeria_evi');
    assert.equal(modelSettings.panicStopActive, true);
  });

  it('8. Gestión de turnos 24/7 y flujo de apelación con revocación de sanción', () => {
    const engine = new TrustAndSafetyEngine();

    // Actualizar estado de moderador
    const modShift = engine.setModeratorStatus('mod-carlos-02', 'ON_BREAK');
    assert.equal(modShift.status, 'ON_BREAK');

    // Crear incidente y sanción
    const report = engine.submitReport({
      sourceType: 'PROFILE',
      sourceId: 'prof_1',
      reportedBy: 'user_x',
      targetId: 'model_sofia',
      category: 'HARASSMENT',
      description: 'Uso de palabras altisonantes en descripción'
    });
    engine.actionIncident({
      incidentId: report.id,
      moderatorId: 'mod-sofia-01',
      action: 'SUSPEND_BROADCAST',
      resolutionNote: 'Suspensión preventiva por 24 horas'
    });

    // Presentar apelación
    const appeal = engine.submitAppeal({
      incidentId: report.id,
      targetId: 'model_sofia',
      appellantType: 'MODEL',
      reason: 'El texto era una cita artística malinterpretada',
      evidenceText: 'Captura de contexto cultural'
    });
    assert.equal(appeal.status, 'PENDING');

    // Dictamen independiente de apelación
    const resolvedAppeal = engine.reviewAppeal(appeal.id, 'mod-carlos-02', 'ACCEPTED', 'Aclaración válida, se revoca sanción');
    assert.equal(resolvedAppeal.status, 'ACCEPTED');

    const updatedIncident = engine.listIncidents().find(i => i.id === report.id);
    assert.equal(updatedIncident?.status, 'RESOLVED');
    assert.ok(updatedIncident?.resolution?.includes('Apelación aceptada'));
  });

  it('9. Blindaje RBAC y aislamiento Multi-Tenant estricto', () => {
    const engine = new TrustAndSafetyEngine();

    // 1. Un moderador NO puede consultar datos financieros ni billeteras
    const modCanViewFinances = engine.verifyPermissionAccess('MONITOR', 'mod-sofia-01', 'VIEW_FINANCIALS', 'user_123');
    assert.equal(modCanViewFinances, false);

    // 2. Un espectador NO puede acceder al Command Center
    const viewerCanAccess = engine.verifyPermissionAccess('VIEWER', 'viewer_1', 'ACCESS_COMMAND_CENTER');
    assert.equal(viewerCanAccess, false);

    // 3. Una modelo no puede editar ajustes de otra modelo
    const modelCanEditOther = engine.verifyPermissionAccess('MODEL', 'valeria_evi', 'EDIT_SAFETY_SETTINGS', 'sofia_medellin');
    assert.equal(modelCanEditOther, false);

    // 4. Auditoría inmutable registra todas las operaciones
    engine.blockUserForModel('valeria_evi', 'troll_user_1');
    engine.executeEmergencyTakedown({
      targetId: 'stream_1',
      targetType: 'STREAM',
      legalBasis: 'USC_2257',
      executedBy: 'admin_1'
    });
    const auditLogs = engine.getAuditTrail();
    assert.ok(auditLogs.length >= 2);
    assert.ok(auditLogs[0].hash.length === 64);
  });
});
