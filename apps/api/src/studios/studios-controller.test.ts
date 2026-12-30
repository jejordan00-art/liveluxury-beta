/**
 * apps/api/src/studios/studios-controller.test.ts
 * Pruebas unitarias para StudiosController - Fase 25
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StudiosEngine } from './studios-engine.ts';
import { StudiosController } from './studios-controller.ts';

describe('Fase 25 - Controlador HTTP de Estudios, Monitores y Liquidaciones', () => {
  it('handleRegisterStudio exige autenticación, mayoría de edad y valida campos requeridos', async () => {
    const engine = new StudiosEngine();
    const controller = new StudiosController(engine);

    // Sin auth
    const resNoAuth = await controller.handleRegisterStudio({});
    assert.equal(resNoAuth.status, 401);

    // Sin mayoría de edad
    const resUnderage = await controller.handleRegisterStudio({
      user: { id: 'u1', role: 'VIEWER', isAgeVerified: false }
    });
    assert.equal(resUnderage.status, 403);

    // Campos faltantes
    const resMissing = await controller.handleRegisterStudio({
      user: { id: 'u1', role: 'VIEWER', isAgeVerified: true },
      body: { name: 'Studio X' }
    });
    assert.equal(resMissing.status, 400);

    // Registro exitoso
    const resOk = await controller.handleRegisterStudio({
      user: { id: 'u1', role: 'VIEWER', isAgeVerified: true },
      body: {
        name: 'Studio Bogota VIP',
        legalName: 'Bogota VIP S.A.S.',
        nitRut: '901.444.555-1',
        defaultModelSplitPct: 75.0
      }
    });
    assert.equal(resOk.status, 201);
    assert.ok(resOk.body.studio.id);
  });

  it('handleVerifyStudio es de acceso exclusivo para rol ADMIN', async () => {
    const engine = new StudiosEngine();
    const controller = new StudiosController(engine);

    const studio = engine.registerStudio({
      id: 'std_test_01',
      name: 'Studio Test',
      legalName: 'Studio Test S.A.S.',
      nitRut: '900.001.002-3',
      ownerUserId: 'u_owner'
    });

    // Intento con usuario normal
    const resForbidden = await controller.handleVerifyStudio({
      user: { id: 'u_user', role: 'VIEWER' },
      params: { studioId: studio.id },
      body: { approved: true }
    });
    assert.equal(resForbidden.status, 403);

    // Aprobación exitosa por ADMIN
    const resAdmin = await controller.handleVerifyStudio({
      user: { id: 'admin_usr', role: 'ADMIN' },
      params: { studioId: studio.id },
      body: { approved: true }
    });
    assert.equal(resAdmin.status, 200);
    assert.equal(resAdmin.body.studio.verificationStatus, 'VERIFIED');
  });

  it('handleApplyModelUpgrade procesa el flujo Quiero ser modelo y admin lo dictamina', async () => {
    const engine = new StudiosEngine();
    const controller = new StudiosController(engine);

    // Solicitud válida de usuario adulto
    const resApply = await controller.handleApplyModelUpgrade({
      user: { id: 'usr_viewer_to_model', role: 'VIEWER', isAgeVerified: true },
      body: {
        documentType: 'CC',
        documentNumber: '1098765432',
        birthDate: '1998-10-20',
        selfieUrl: 'https://cdn.co/selfie.jpg',
        livenessScore: 0.94,
        termsAccepted: true,
        usc2257ConsentAccepted: true
      }
    });
    assert.equal(resApply.status, 201);
    assert.equal(resApply.body.application.status, 'PENDING');

    // Admin aprueba la solicitud
    const resReview = await controller.handleReviewModelUpgrade({
      user: { id: 'admin_01', role: 'ADMIN' },
      params: { userId: 'usr_viewer_to_model' },
      body: { approved: true }
    });
    assert.equal(resReview.status, 200);
    assert.equal(resReview.body.application.status, 'APPROVED');
  });

  it('handleCalculateSettlement y handleDisburseSettlement gestionan liquidaciones quincenales y previenen doble pago', async () => {
    const engine = new StudiosEngine();
    const controller = new StudiosController(engine);

    // Cargar tokens ganados
    engine.creditEarnedTokens('usr_model_paisa', '2026-11-FIRST_HALF', 5000);

    // Cálculo por ADMIN
    const resCalc = await controller.handleCalculateSettlement({
      user: { id: 'admin_01', role: 'ADMIN' },
      body: {
        modelUserId: 'usr_model_paisa',
        periodYear: 2026,
        periodMonth: 11,
        periodType: 'FIRST_HALF'
      }
    });
    assert.equal(resCalc.status, 200);
    assert.equal(resCalc.body.settlement.grossTokensEarned, 5000);
    assert.equal(resCalc.body.settlement.modelNetTokens, 4000); // 80% independiente

    // Generar statement
    const key = 'idem_payout_2026_11_paisa';
    engine.generateSettlementStatement({
      settlementBatchId: 'b1',
      periodLabel: '2026-11-Q1',
      cutoffDate: '2026-11-15T00:00:00-05:00',
      entityType: 'INDEPENDENT_MODEL',
      entityId: 'usr_model_paisa',
      tokensToDisburse: 4000,
      tokensHeld: 0,
      disbursementCurrency: 'COP',
      idempotencyKey: key
    });

    // Desembolso exitoso
    const resDisburse = await controller.handleDisburseSettlement({
      user: { id: 'admin_01', role: 'ADMIN' },
      body: {
        idempotencyKey: key,
        payoutReference: 'nequi_transfer_00192'
      }
    });
    assert.equal(resDisburse.status, 200);
    assert.equal(resDisburse.body.statement.payoutStatus, 'PAID');

    // Doble desembolso bloqueado
    const resDup = await controller.handleDisburseSettlement({
      user: { id: 'admin_01', role: 'ADMIN' },
      body: {
        idempotencyKey: key,
        payoutReference: 'nequi_dup'
      }
    });
    assert.equal(resDup.status, 400);
    assert.equal(resDup.body.error, 'PAYOUT_ALREADY_EXECUTED_DUPLICATE_PREVENTED');
  });

  it('bloquea acceso cruzado (BOLA) entre estudios en handleInviteModel y handleUnlinkModel', async () => {
    const engine = new StudiosEngine();
    const controller = new StudiosController(engine);
    const reg = await controller.handleRegisterStudio({
      user: { id: 'owner_studio_a', role: 'STUDIO', isAgeVerified: true },
      body: { name: 'Studio A', legalName: 'Studio A SAS', nitRut: '900111222-1' }
    });
    assert.equal(reg.status, 201);
    const studioAId = reg.body.studio.id;

    const invDenied = await controller.handleInviteModel({
      user: { id: 'owner_studio_b', role: 'STUDIO' },
      params: { studioId: studioAId },
      body: { modelUserId: 'm_1', stageName: 'M1', proposedModelSplitPct: 70 }
    });
    assert.equal(invDenied.status, 403);
    assert.equal(invDenied.body.error, 'FORBIDDEN_CROSS_STUDIO_ACCESS');

    const unlinkDenied = await controller.handleUnlinkModel({
      user: { id: 'owner_studio_b', role: 'STUDIO' },
      params: { studioId: studioAId },
      body: { modelUserId: 'm_1' }
    });
    assert.equal(unlinkDenied.status, 403);
    assert.equal(unlinkDenied.body.error, 'FORBIDDEN_CROSS_STUDIO_ACCESS');
  });
});
