/**
 * apps/api/src/studios/studios-engine.test.ts
 * Pruebas unitarias e integración para el Motor de Estudios, Monitores y Liquidaciones - Fase 25
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StudiosEngine } from './studios-engine.ts';

describe('Fase 25 - Motor de Estudios, Monitores, Liquidaciones y Conversión de Modelos', () => {
  it('registra un estudio legal y admin aprueba su verificación de NIT/RUT', () => {
    const engine = new StudiosEngine();

    const studio = engine.registerStudio({
      id: 'std_medellin_elite',
      name: 'Medellín Elite Studios',
      legalName: 'Elite Productions S.A.S.',
      nitRut: '901.442.118-2',
      ownerUserId: 'usr_owner_01',
      defaultModelSplitPct: 75.0,
      cameraCommerceDocUrl: 'https://docs.liveluxury.co/cc_elite.pdf'
    });

    assert.equal(studio.verificationStatus, 'UNDER_REVIEW');
    assert.equal(studio.defaultModelSplitPct, 75.0);

    const verified = engine.verifyStudioLegalDocs('std_medellin_elite', 'usr_admin', true);
    assert.equal(verified.verificationStatus, 'VERIFIED');
  });

  it('rechaza registro de estudio si faltan campos obligatorios o el split está fuera de rango', () => {
    const engine = new StudiosEngine();

    assert.throws(
      () =>
        engine.registerStudio({
          id: 'std_bad',
          name: '',
          legalName: 'Bad S.A.S.',
          nitRut: '',
          ownerUserId: 'usr_01'
        }),
      /MISSING_REQUIRED_STUDIO_FIELDS/
    );

    assert.throws(
      () =>
        engine.registerStudio({
          id: 'std_bad_split',
          name: 'Studio X',
          legalName: 'Studio X S.A.S.',
          nitRut: '900.111.222-3',
          ownerUserId: 'usr_01',
          defaultModelSplitPct: 30.0 // Menor al 50% mínimo ético
        }),
      /INVALID_SPLIT_PERCENTAGE_OUT_OF_RANGE/
    );
  });

  it('un estudio verificado invita a una modelo y esta debe aceptar el acuerdo para activarse', () => {
    const engine = new StudiosEngine();
    engine.registerStudio({
      id: 'std_cali_vip',
      name: 'Cali VIP Studio',
      legalName: 'Cali VIP S.A.S.',
      nitRut: '901.889.332-1',
      ownerUserId: 'usr_owner_cali',
      defaultModelSplitPct: 70.0
    });
    engine.verifyStudioLegalDocs('std_cali_vip', 'admin', true);

    // Invitar modelo
    const aff = engine.inviteModelToStudio({
      studioId: 'std_cali_vip',
      modelUserId: 'usr_model_valentina',
      stageName: 'Valentina Restrepo',
      proposedModelSplitPct: 70.0
    });

    assert.equal(aff.status, 'INVITED');
    assert.equal(aff.agreementStatus, 'PENDING_ACCEPTANCE');

    // Modelo acepta acuerdo formal
    const activeAff = engine.respondToSplitAgreement('std_cali_vip', 'usr_model_valentina', true);
    assert.equal(activeAff.status, 'ACTIVE');
    assert.equal(activeAff.agreementStatus, 'ACTIVE');
    assert.ok(activeAff.joinedAt);
  });

  it('la modelo puede desvincularse conservando su cuenta e historial sin bloqueo del estudio', () => {
    const engine = new StudiosEngine();
    engine.registerStudio({
      id: 'std_bogota',
      name: 'Bogota Models',
      legalName: 'Bogota Models S.A.S.',
      nitRut: '900.555.444-1',
      ownerUserId: 'usr_owner_bogota'
    });
    engine.verifyStudioLegalDocs('std_bogota', 'admin', true);

    engine.inviteModelToStudio({
      studioId: 'std_bogota',
      modelUserId: 'usr_model_sofia',
      stageName: 'Sofia Gomez'
    });
    engine.respondToSplitAgreement('std_bogota', 'usr_model_sofia', true);

    // Desvinculación voluntaria de la modelo
    const unlinked = engine.requestModelUnlink('std_bogota', 'usr_model_sofia');
    assert.equal(unlinked.status, 'UNLINKED');
    assert.equal(unlinked.agreementStatus, 'TERMINATED');
    assert.ok(unlinked.unlinkedAt);
  });

  it('monitores autorizados pueden dar soporte supervisado sin suplantación y se bloquean intentos de alterar finanzas', () => {
    const engine = new StudiosEngine();
    engine.registerStudio({
      id: 'std_paisa',
      name: 'Paisa Cam Studio',
      legalName: 'Paisa Cam S.A.S.',
      nitRut: '901.222.333-4',
      ownerUserId: 'usr_owner_paisa'
    });
    engine.verifyStudioLegalDocs('std_paisa', 'admin', true);

    engine.inviteModelToStudio({
      studioId: 'std_paisa',
      modelUserId: 'usr_model_camila',
      stageName: 'Camila Vega'
    });
    engine.respondToSplitAgreement('std_paisa', 'usr_model_camila', true);

    // Registrar y asignar monitor
    const monitor = engine.registerMonitor('std_paisa', 'usr_monitor_juan', 'Juan Perez Monitor');
    engine.assignMonitorToModel('std_paisa', 'usr_monitor_juan', 'usr_model_camila');

    // Iniciar soporte supervisado
    const session = engine.startSupervisedSupportSession({
      studioId: 'std_paisa',
      monitorUserId: 'usr_monitor_juan',
      modelUserId: 'usr_model_camila',
      roomId: 'room_camila_102',
      reason: 'Ajuste de audio WebRTC y luces'
    });
    assert.equal(session.isActive, true);

    // Registrar acción autorizada
    engine.logSupportAction(session.id, 'usr_monitor_juan', 'Reconfigurada sensibilidad de micrófono a 92%');

    // Intentar acción prohibida de seguridad (alterar billetera o contraseña)
    assert.throws(
      () => engine.logSupportAction(session.id, 'usr_monitor_juan', 'Cambiar password de la modelo y transfer wallet'),
      /FORBIDDEN_MONITOR_ACTION_SECURITY_VIOLATION/
    );

    // Finalizar sesión
    const closed = engine.endSupervisedSupportSession(session.id, 'usr_monitor_juan');
    assert.equal(closed.isActive, false);
    assert.ok(closed.endedAt);
  });

  it('flujo Quiero ser modelo: valida mayoría de edad, liveness biométrico y consentimiento legal', () => {
    const engine = new StudiosEngine();

    // Intento con menor de edad
    assert.throws(
      () =>
        engine.applyToBecomeModel({
          userId: 'usr_minor',
          documentType: 'CC',
          documentNumber: '1098000111',
          birthDate: '2012-05-10', // 14 años
          selfieUrl: 'https://docs.co/selfie.jpg',
          livenessScore: 0.95,
          termsAccepted: true,
          usc2257ConsentAccepted: true
        }),
      /UNDERAGE_REGISTRATION_FORBIDDEN_COLOMBIA/
    );

    // Intento con liveness biométrico deficiente (posible foto de foto / bot)
    assert.throws(
      () =>
        engine.applyToBecomeModel({
          userId: 'usr_bot',
          documentType: 'CC',
          documentNumber: '1098111222',
          birthDate: '2000-01-01',
          selfieUrl: 'https://docs.co/static_photo.jpg',
          livenessScore: 0.60, // Menor a 0.85
          termsAccepted: true,
          usc2257ConsentAccepted: true
        }),
      /BIOMETRIC_LIVENESS_FAILED_SCORE_TOO_LOW/
    );

    // Solicitud válida de modelo adulta
    const app = engine.applyToBecomeModel({
      userId: 'usr_new_adult_creator',
      documentType: 'CC',
      documentNumber: '1020304050',
      birthDate: '2001-08-15', // 25 años
      selfieUrl: 'https://docs.co/live_selfie.jpg',
      livenessScore: 0.96,
      termsAccepted: true,
      usc2257ConsentAccepted: true
    });

    assert.equal(app.status, 'PENDING');
    assert.equal(app.isAdultConfirmed, true);

    // Aprobación por administrador
    const approved = engine.reviewModelUpgrade('usr_new_adult_creator', 'usr_admin', true);
    assert.equal(approved.status, 'APPROVED');
  });

  it('liquidaciones quincenales: calcula repartos exactos, separa contabilidad y previene pagos duplicados', () => {
    const engine = new StudiosEngine();
    engine.registerStudio({
      id: 'std_antioquia',
      name: 'Antioquia Studio',
      legalName: 'Antioquia Studio S.A.S.',
      nitRut: '900.123.456-7',
      ownerUserId: 'usr_owner_ant',
      defaultModelSplitPct: 70.0
    });
    engine.verifyStudioLegalDocs('std_antioquia', 'admin', true);

    engine.inviteModelToStudio({
      studioId: 'std_antioquia',
      modelUserId: 'usr_model_lucia',
      stageName: 'Lucia'
    });
    engine.respondToSplitAgreement('std_antioquia', 'usr_model_lucia', true);

    // Acreditar 10,000 tokens ganados en la 1ra quincena de Noviembre 2026
    const periodKey = '2026-11-FIRST_HALF';
    engine.creditEarnedTokens('usr_model_lucia', periodKey, 10000);

    // Calcular liquidación quincenal
    const summary = engine.calculateQuinquennialSettlement({
      modelUserId: 'usr_model_lucia',
      studioId: 'std_antioquia',
      periodYear: 2026,
      periodMonth: 11,
      periodType: 'FIRST_HALF'
    });

    // Desglose matemático:
    // Bruto: 10,000 TEST
    // Comisión plataforma (20%): 2,000 TEST
    // Restante a distribuir: 8,000 TEST
    // Estudio (30% de 8,000): 2,400 TEST
    // Modelo (70% de 8,000): 5,600 TEST
    assert.equal(summary.grossTokensEarned, 10000);
    assert.equal(summary.platformFeeTokens, 2000);
    assert.equal(summary.studioShareTokens, 2400);
    assert.equal(summary.modelNetTokens, 5600);

    // Generar comprobante de liquidación (SettlementStatement)
    const idempotencyKey = 'payout_2026_11_q1_usr_model_lucia';
    const stmt1 = engine.generateSettlementStatement({
      settlementBatchId: 'batch_2026_11_q1',
      periodLabel: '2026-11-Q1 (1-15 Noviembre)',
      cutoffDate: '2026-11-15T00:00:00-05:00',
      entityType: 'STUDIO_MODEL',
      entityId: 'usr_model_lucia',
      tokensToDisburse: summary.modelNetTokens,
      tokensHeld: 0,
      disbursementCurrency: 'COP',
      idempotencyKey
    });

    assert.equal(stmt1.totalTokensToDisburse, 5600);
    assert.equal(stmt1.totalFiatEstimated, 5600 * 200); // 1,120,000 COP
    assert.equal(stmt1.payoutStatus, 'APPROVED');

    // Prevención de doble comprobante con misma clave de idempotencia
    const stmt2 = engine.generateSettlementStatement({
      settlementBatchId: 'batch_2026_11_q1',
      periodLabel: '2026-11-Q1',
      cutoffDate: '2026-11-15T00:00:00-05:00',
      entityType: 'STUDIO_MODEL',
      entityId: 'usr_model_lucia',
      tokensToDisburse: summary.modelNetTokens,
      tokensHeld: 0,
      disbursementCurrency: 'COP',
      idempotencyKey
    });
    assert.equal(stmt1.id, stmt2.id);

    // Ejecutar desembolso bancario
    const paid = engine.executeDisbursementPayout(idempotencyKey, 'transfiya_ref_892144');
    assert.equal(paid.payoutStatus, 'PAID');
    assert.equal(paid.payoutReference, 'transfiya_ref_892144');

    // Intento de doble desembolso rechazado
    assert.throws(
      () => engine.executeDisbursementPayout(idempotencyKey, 'transfiya_ref_dup'),
      /PAYOUT_ALREADY_EXECUTED_DUPLICATE_PREVENTED/
    );
  });
});
