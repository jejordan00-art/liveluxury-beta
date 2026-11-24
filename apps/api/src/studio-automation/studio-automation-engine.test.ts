import test from 'node:test';
import * as assert from 'node:assert';
import { StudioAutomationEngine } from './studio-automation-engine.ts';

test('Fase 56 - StudioAutomationEngine Unit Tests', async (t) => {
  const engine = StudioAutomationEngine.getInstance();

  await t.test('1. Singleton instance initializes with default seed studio workspace', () => {
    assert.ok(engine, 'Engine must exist');
    const studio = engine.getStudio('studio_lux_01');
    assert.ok(studio, 'Seed studio workspace must exist');
    assert.strictEqual(studio?.name, 'LuxStudio International Bogotá');
    assert.strictEqual(studio?.isVerified, true);
    assert.strictEqual(studio?.status, 'ACTIVE');
  });

  await t.test('2. Multi-tenant studio workspace registration and strict tenant isolation check', () => {
    const newStudio = engine.registerStudio({
      name: 'Studio Cali Glamour',
      taxId: '901.554.123-4',
      country: 'CO',
      ownerId: 'owner_cali_01',
      status: 'ACTIVE'
    });
    assert.ok(newStudio.id.startsWith('studio_'));

    // Tenant access enforcement
    assert.doesNotThrow(() => {
      engine.enforceTenantAccess(newStudio.id, newStudio.id);
    });

    // Cross-tenant access attempt throws error
    assert.throws(() => {
      engine.enforceTenantAccess(newStudio.id, 'studio_lux_01');
    }, /ACCESO DENEGADO/);
  });

  await t.test('3. Creator affiliation invitation, voluntary acceptance and consent controls', () => {
    const creatorId = 'creator_test_consent_01';
    const aff = engine.inviteCreator('studio_lux_01', creatorId, 'Camila Stars', 0.25);
    assert.strictEqual(aff.status, 'PENDING');

    const acceptedAff = engine.respondAffiliation('studio_lux_01', creatorId, true);
    assert.strictEqual(acceptedAff.status, 'ACCEPTED');
    assert.strictEqual(acceptedAff.permissions.canStudioManageSchedule, true);
  });

  await t.test('4. Creator availability management and preferred time slots', () => {
    const creatorId = 'creator_test_avail_01';
    const avail = engine.setCreatorAvailability({
      creatorId,
      preferredSlots: [
        { dayOfWeek: 1, startTimeUtc: '14:00', endTimeUtc: '18:00' },
        { dayOfWeek: 3, startTimeUtc: '14:00', endTimeUtc: '18:00' }
      ],
      blackoutDates: ['2026-05-01'],
      maxHoursPerWeek: 20,
      lastUpdated: new Date().toISOString()
    });

    assert.strictEqual(avail.creatorId, creatorId);
    assert.strictEqual(avail.preferredSlots.length, 2);
    assert.strictEqual(avail.maxHoursPerWeek, 20);

    const retrieved = engine.getCreatorAvailability(creatorId);
    assert.strictEqual(retrieved?.preferredSlots[0].startTimeUtc, '14:00');
  });

  await t.test('5. Propose shift without conflict and model declines without penalty', () => {
    const studioId = 'studio_lux_01';
    const creatorId = 'creator_test_shift_01';
    const startIso = new Date(Date.now() + 86400000).toISOString();
    const endIso = new Date(Date.now() + 93600000).toISOString();

    const { shift, conflict } = engine.proposeShift(studioId, creatorId, startIso, endIso);
    assert.ok(shift, 'Shift should be proposed');
    assert.strictEqual(conflict, undefined);
    assert.strictEqual(shift.status, 'PROPOSED');

    const { shift: declinedShift } = engine.respondToShift(shift.id, creatorId, false);
    assert.strictEqual(declinedShift.status, 'DECLINED');
  });

  await t.test('6. Shift acceptance triggers automated workflow to reserve room, equipment and create checklist', () => {
    const studioId = 'studio_lux_01';
    const creatorId = 'creator_val_01';
    const startIso = new Date(Date.now() + 10000000).toISOString();
    const endIso = new Date(Date.now() + 17200000).toISOString();
    const roomId = 'room_lux_a';
    const eqIds = ['eq_cam_01', 'eq_mic_01'];

    const { shift } = engine.proposeShift(studioId, creatorId, startIso, endIso, roomId, eqIds);
    assert.ok(shift);

    const { shift: acceptedShift, workflowExecution } = engine.respondToShift(shift.id, creatorId, true);
    assert.strictEqual(acceptedShift.status, 'ACCEPTED');
    assert.ok(workflowExecution, 'Workflow execution log must exist');
    assert.strictEqual(workflowExecution.status, 'SUCCESS');

    // Verify resources were reserved
    const rooms = engine.getRooms(studioId);
    const roomA = rooms.find(r => r.id === roomId);
    assert.strictEqual(roomA?.status, 'RESERVED');

    const equipment = engine.getEquipment(studioId);
    const cam = equipment.find(e => e.id === 'eq_cam_01');
    assert.strictEqual(cam?.status, 'RESERVED');
  });

  await t.test('7. Conflict detector prevents overlapping room and equipment bookings', () => {
    const studioId = 'studio_lux_01';
    const startIso = new Date(Date.now() + 10000000).toISOString();
    const endIso = new Date(Date.now() + 17200000).toISOString();
    const roomId = 'room_lux_a';
    const eqIds = ['eq_cam_01'];

    // Another creator attempts to book the same room/equipment during same window
    const conflictResult = engine.checkShiftConflict(studioId, 'creator_other_99', roomId, eqIds, startIso, endIso);
    assert.strictEqual(conflictResult.hasConflict, true);
    assert.strictEqual(conflictResult.conflictType, 'ROOM_OCCUPIED');
    assert.ok(conflictResult.conflictMessage?.includes('cabina seleccionada ya se encuentra reservada'));
  });

  await t.test('8. Task management lifecycle and status updates', () => {
    const studioId = 'studio_lux_01';
    const task = engine.createTask({
      studioId,
      title: 'Limpieza e Higienización de Set',
      description: 'Desinfectar superficies y ordenar reflectores tras sesión.',
      priority: 'MEDIUM',
      status: 'TODO'
    });
    assert.ok(task.id.startsWith('task_'));
    assert.strictEqual(task.status, 'TODO');

    const inProgress = engine.updateTaskStatus(task.id, 'IN_PROGRESS');
    assert.strictEqual(inProgress.status, 'IN_PROGRESS');

    const done = engine.updateTaskStatus(task.id, 'DONE');
    assert.strictEqual(done.status, 'DONE');

    const studioTasks = engine.getTasksByStudio(studioId);
    assert.ok(studioTasks.some(t => t.id === task.id));
  });

  await t.test('9. Production project pipeline: deliverable submission and SHA-256 verification', () => {
    const studioId = 'studio_lux_01';
    const proj = engine.createProductionProject({
      studioId,
      creatorId: 'creator_val_01',
      title: 'Sesión Fotográfica Alta Costura 4K',
      category: 'PHOTO_SHOOT',
      status: 'IN_PRODUCTION'
    });
    assert.ok(proj.id.startsWith('proj_'));
    assert.strictEqual(proj.deliverables.length, 0);

    const deliv = engine.submitDeliverable(proj.id, 'Foto 1 - Primer Plano', 'https://storage.liveluxury.co/deliv/p1.png', 3200000);
    assert.strictEqual(deliv.status, 'PENDING_REVIEW');
    assert.ok(deliv.sha256Hash.length === 64, 'Must have 64-character SHA-256 hash');
  });

  await t.test('10. Human approval workflow (HITL) for deliverables and project auto-completion', () => {
    const studioId = 'studio_lux_01';
    const proj = engine.createProductionProject({
      studioId,
      creatorId: 'creator_val_01',
      title: 'Video Teaser VIP',
      category: 'VIDEO_CLIP',
      status: 'IN_PRODUCTION'
    });

    const deliv = engine.submitDeliverable(proj.id, 'Video Teaser 1080p', 'https://storage.liveluxury.co/deliv/clip.mp4', 15000000);
    assert.strictEqual(deliv.status, 'PENDING_REVIEW');

    const reviewed = engine.reviewDeliverable(proj.id, deliv.id, true, 'reviewer_producer_01', 'Excelente calidad técnica.');
    assert.strictEqual(reviewed.status, 'APPROVED');
    assert.strictEqual(reviewed.reviewedBy, 'reviewer_producer_01');
    assert.strictEqual(proj.status, 'COMPLETED');
  });

  await t.test('11. Post-broadcast operations: automatic resource release and zero-surveillance summary', () => {
    const studioId = 'studio_lux_01';
    const creatorId = 'creator_post_test';
    const startIso = new Date(Date.now() - 7200000).toISOString();
    const endIso = new Date(Date.now() - 1000).toISOString();
    const roomId = 'room_lux_b';
    const eqIds = ['eq_light_01'];

    const { shift } = engine.proposeShift(studioId, creatorId, startIso, endIso, roomId, eqIds);
    assert.ok(shift);
    engine.respondToShift(shift.id, creatorId, true);

    const { summary } = engine.completeLiveSession(shift.id);
    assert.strictEqual(summary.zeroPrivateSurveillance, true);
    assert.strictEqual(summary.operationalStatus, 'SESIÓN_CONCLUIDA_RECURSOS_LIBERADOS');

    // Resources released
    const rooms = engine.getRooms(studioId);
    assert.strictEqual(rooms.find(r => r.id === roomId)?.status, 'AVAILABLE');

    const equipment = engine.getEquipment(studioId);
    assert.strictEqual(equipment.find(e => e.id === 'eq_light_01')?.status, 'AVAILABLE');
  });

  await t.test('12. AI Studio Operations Copilot enforces HITL guardrail (canExecuteAutonomously: false)', () => {
    const adviceList = engine.generateStudioOperationsAdvice('studio_lux_01');
    assert.ok(adviceList.length >= 2);
    assert.ok(adviceList.every(a => a.canExecuteAutonomously === false));
    assert.ok(adviceList.every(a => a.requiresHumanApproval === true));
  });

  await t.test('13. Custom workflow creation with conditional execution', () => {
    const customWf = engine.createWorkflow({
      studioId: 'studio_lux_01',
      name: 'Flujo de Notificación de Incidencia Técnica',
      description: 'Genera ticket automático cuando se reporta defecto en equipo',
      version: 1,
      trigger: 'EQUIPMENT_DEFECT_REPORTED',
      conditions: [{ field: 'severity', operator: 'EQUALS', expectedValue: 'CRITICAL' }],
      actions: [{ type: 'DISPATCH_MAINTENANCE_TICKET', params: { department: 'IT_SUPPORT' } }],
      isActive: true,
      requiresHumanReview: true
    });

    assert.ok(customWf.id.startsWith('wf_'));
    assert.strictEqual(customWf.trigger, 'EQUIPMENT_DEFECT_REPORTED');
  });

  await t.test('14. Full 10-step functional demonstration runs without error', () => {
    const demo = engine.runStudioAutomationDemonstration();
    assert.strictEqual(demo.success, true);
    assert.strictEqual(Object.keys(demo.stepResults).length, 10);
    assert.strictEqual(demo.stepResults.step01_studioCreated.isVerified, true);
    assert.strictEqual(demo.stepResults.step03_affiliationAndAvailability.affiliationStatus, 'ACCEPTED');
    assert.strictEqual(demo.stepResults.step05_shiftAcceptedAndAutomated.shiftStatus, 'ACCEPTED');
    assert.strictEqual(demo.stepResults.step06_conflictBlocked.blocked, true);
    assert.strictEqual(demo.stepResults.step07_taskLifecycle.status, 'IN_PROGRESS');
    assert.strictEqual(demo.stepResults.step09_mediaHumanApproval.deliverableStatus, 'APPROVED');
    assert.strictEqual(demo.stepResults.step10_postLiveCleanupAndSummary.zeroSurveillancePreserved, true);
  });
});
