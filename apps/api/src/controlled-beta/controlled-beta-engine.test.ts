import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ControlledBetaLaunchEngine } from './controlled-beta-engine.ts';

describe('Fase 48 — Controlled Beta Launch & Real User Validation 29.0', () => {
  it('1. Debe inicializar el motor con métricas y estado STAGE_3_CONTROLLED_BETA_ACTIVE', () => {
    const engine = new ControlledBetaLaunchEngine();
    const overview = engine.getBetaOverview();

    assert.strictEqual(overview.status, 'STAGE_3_CONTROLLED_BETA_ACTIVE');
    assert.ok(overview.cohortsCount >= 5, 'Debe contar con al menos 5 cohortes');
    assert.ok(overview.flagsCount >= 8, 'Debe contar con al menos 8 feature flags');
    assert.strictEqual(typeof overview.metrics.p95LatencyMs, 'number');
    assert.strictEqual(typeof overview.metrics.sandboxVolumeUSD, 'number');
  });

  it('2. Debe retornar la lista completa de cohortes (A hasta E) con sus límites', () => {
    const engine = new ControlledBetaLaunchEngine();
    const cohorts = engine.getCohorts();

    assert.strictEqual(cohorts.length, 5);
    const cohortB = cohorts.find(c => c.id === 'cohort-b');
    assert.ok(cohortB, 'Cohorte B de creadoras debe existir');
    assert.strictEqual(cohortB?.maxParticipants, 15);
    assert.strictEqual(cohortB?.status, 'ACTIVE');
  });

  it('3. Debe generar invitaciones criptográficas únicas con prefijo de rol y expiración a 7 días', () => {
    const engine = new ControlledBetaLaunchEngine();
    const inv = engine.createInvitation({
      email: 'creator.test@webcams.org',
      role: 'MODEL',
      cohortId: 'cohort-a',
      invitedBy: 'admin-lead',
    });

    assert.ok(inv.code.startsWith('BETA-MOD-'), 'Código debe iniciar con prefijo del rol');
    assert.strictEqual(inv.status, 'PENDING');
    assert.strictEqual(inv.email, 'creator.test@webcams.org');

    const createdTime = new Date(inv.createdAt).getTime();
    const expiresTime = new Date(inv.expiresAt).getTime();
    const diffDays = Math.round((expiresTime - createdTime) / (1000 * 60 * 60 * 24));
    assert.strictEqual(diffDays, 7);
  });

  it('4. Debe rechazar creación de invitación si la cohorte no existe', () => {
    const engine = new ControlledBetaLaunchEngine();
    assert.throws(
      () => {
        engine.createInvitation({
          email: 'invalid@test.com',
          role: 'VIEWER',
          cohortId: 'cohort-inexistente',
          invitedBy: 'admin',
        });
      },
      /Cohorte no encontrada/
    );
  });

  it('5. Debe rechazar el canje de invitación a menores de 18 años (Invariante 18+)', () => {
    const engine = new ControlledBetaLaunchEngine();
    const inv = engine.createInvitation({
      email: 'young@test.com',
      role: 'VIEWER',
      cohortId: 'cohort-c',
      invitedBy: 'admin',
    });

    const result = engine.validateAndRedeemInvitation({
      code: inv.code,
      userId: 'user-minor',
      userAge: 17,
      acceptedTerms: true,
    });

    assert.strictEqual(result.success, false);
    assert.match(result.message, /mayor de 18 años/);
  });

  it('6. Debe rechazar el canje si el usuario no acepta términos y consentimiento', () => {
    const engine = new ControlledBetaLaunchEngine();
    const inv = engine.createInvitation({
      email: 'adult@test.com',
      role: 'VIEWER',
      cohortId: 'cohort-c',
      invitedBy: 'admin',
    });

    const result = engine.validateAndRedeemInvitation({
      code: inv.code,
      userId: 'user-adult',
      userAge: 25,
      acceptedTerms: false,
    });

    assert.strictEqual(result.success, false);
    assert.match(result.message, /términos de participación/);
  });

  it('7. Debe canjear exitosamente la invitación para un adulto elegible', () => {
    const engine = new ControlledBetaLaunchEngine();
    const inv = engine.createInvitation({
      email: 'pilot.viewer@test.com',
      role: 'VIEWER',
      cohortId: 'cohort-c',
      invitedBy: 'admin',
    });

    const result = engine.validateAndRedeemInvitation({
      code: inv.code,
      userId: 'viewer-valid-101',
      userAge: 29,
      acceptedTerms: true,
    });

    assert.strictEqual(result.success, true);
    assert.ok(result.participant);
    assert.strictEqual(result.participant?.userId, 'viewer-valid-101');
    assert.strictEqual(result.participant?.status, 'ACTIVE');

    // Comprobar estado de la invitación canjeada
    const invitations = engine.getInvitations();
    const redeemed = invitations.find(i => i.code === inv.code);
    assert.strictEqual(redeemed?.status, 'REDEEMED');
  });

  it('8. Debe rechazar doble canje de una invitación ya utilizada', () => {
    const engine = new ControlledBetaLaunchEngine();
    const inv = engine.createInvitation({
      email: 'single.use@test.com',
      role: 'VIEWER',
      cohortId: 'cohort-c',
      invitedBy: 'admin',
    });

    engine.validateAndRedeemInvitation({
      code: inv.code,
      userId: 'first-user',
      userAge: 22,
      acceptedTerms: true,
    });

    const secondTry = engine.validateAndRedeemInvitation({
      code: inv.code,
      userId: 'second-user',
      userAge: 30,
      acceptedTerms: true,
    });

    assert.strictEqual(secondTry.success, false);
    assert.match(secondTry.message, /no está disponible/);
  });

  it('9. Bloqueo de Dinero Real: debe impedir activar el flag real_money_payments sin autorización', () => {
    const engine = new ControlledBetaLaunchEngine();
    assert.throws(
      () => {
        engine.updateFeatureFlag('flag-real-money', true);
      },
      /Violación de seguridad: Pagos en dinero real bloqueados/
    );
  });

  it('10. Debe permitir activar y desactivar flags operativos permitidos', () => {
    const engine = new ControlledBetaLaunchEngine();
    const updated = engine.updateFeatureFlag('flag-canary-xr', true);
    assert.strictEqual(updated.enabled, true);

    const checkEnabled = engine.isFeatureEnabledForUser('canary_xr_lab', 'ADMIN', 'cohort-a');
    assert.strictEqual(checkEnabled, true);

    const checkDisabledForViewer = engine.isFeatureEnabledForUser('canary_xr_lab', 'VIEWER', 'cohort-c');
    assert.strictEqual(checkDisabledForViewer, false);
  });

  it('11. Debe evaluar métricas de streaming y calcular QoE EXCELLENT para condiciones óptimas', () => {
    const engine = new ControlledBetaLaunchEngine();
    const card = engine.recordStreamingScorecard({
      streamId: 'stream-valeria-01',
      broadcasterId: 'valeria_evi',
      resolution: '1080p60',
      fps: 60,
      bitrateKbps: 4500,
      latencyMs: 180,
      droppedFramesPct: 0.05,
      jitterMs: 12,
    });

    assert.strictEqual(card.qoeStatus, 'EXCELLENT');
    assert.strictEqual(engine.getStreamingScorecards().length, 1);
  });

  it('12. Debe abrir automáticamente un incidente P1 ante streaming con calidad CRITICAL', () => {
    const engine = new ControlledBetaLaunchEngine();
    const card = engine.recordStreamingScorecard({
      streamId: 'stream-degraded-99',
      broadcasterId: 'broadcaster_temp',
      resolution: '720p30',
      fps: 18,
      bitrateKbps: 800,
      latencyMs: 950, // > 800ms
      droppedFramesPct: 7.5, // > 5%
      jitterMs: 180,
    });

    assert.strictEqual(card.qoeStatus, 'CRITICAL');

    const incidents = engine.getIncidents();
    const autoInc = incidents.find(i => i.title.includes('stream-degraded-99'));
    assert.ok(autoInc, 'Debe haberse abierto un incidente automáticamente');
    assert.strictEqual(autoInc?.severity, 'P1');
  });

  it('13. Debe registrar reporte de bug y detectar duplicados en el mismo módulo', () => {
    const engine = new ControlledBetaLaunchEngine();
    const bug1 = engine.reportBugOrFeedback({
      userId: 'user-01',
      category: 'UI',
      module: 'Creator Studio',
      description: 'Selector de micrófono se deselecciona tras suspensión de pantalla',
      severity: 'P2',
    });

    assert.strictEqual(bug1.status, 'OPEN');
    assert.strictEqual(bug1.aiDeduplicationMatch, undefined);

    const bug2 = engine.reportBugOrFeedback({
      userId: 'user-02',
      category: 'UI',
      module: 'Creator Studio',
      description: 'Problema con micrófono al suspender en Android',
      severity: 'P2',
    });

    assert.strictEqual(bug2.aiDeduplicationMatch, bug1.id, 'Debe detectar el reporte previo como potencial duplicado');
  });

  it('14. Si un bug reportado es P0, debe crear inmediatamente un incidente crítico P0', () => {
    const engine = new ControlledBetaLaunchEngine();
    const bugP0 = engine.reportBugOrFeedback({
      userId: 'security-tester',
      category: 'Seguridad',
      module: 'Age Gate',
      description: 'Intento de acceso directo omitiendo validación 18+',
      severity: 'P0',
    });

    assert.strictEqual(bugP0.severity, 'P0');
    const incidents = engine.getIncidents();
    const p0Inc = incidents.find(i => i.severity === 'P0' && i.title.includes('Age Gate'));
    assert.ok(p0Inc, 'Debe registrarse incidente P0');
    assert.strictEqual(p0Inc?.status, 'DETECTADO');
  });

  it('15. Debe actualizar el ciclo de vida de un incidente hasta RESUELTO con notas post-mortem', () => {
    const engine = new ControlledBetaLaunchEngine();
    const inc = engine.recordIncident({
      title: 'Fallo transitorio en webhook de confirmación sandbox',
      severity: 'P2',
      playbook: 'PLAYBOOK_PAYMENTS_SANDBOX',
      assignedTo: 'FinOps_Engineer',
    });

    const updated = engine.updateIncidentStatus(
      inc.id,
      'RESUELTO',
      'Corregido tiempo de espera de reintento con backoff exponencial a 3s.'
    );

    assert.strictEqual(updated.status, 'RESUELTO');
    assert.ok(updated.resolvedAt);
    assert.match(updated.postMortemNotes || '', /backoff exponencial/);
  });

  it('16. Debe evaluar criterios de salida y emitir dictamen GO PARA BETA PRIVADA LIMITADA', () => {
    const engine = new ControlledBetaLaunchEngine();
    const decision = engine.evaluateExitCriteriaAndGoDecision();

    assert.ok(decision.overallScore >= 80, 'Score de salida debe ser alto');
    assert.strictEqual(decision.verdict, 'GO PARA BETA PRIVADA LIMITADA');
    assert.strictEqual(decision.checks.length, 6);
    assert.ok(decision.checks.every(c => typeof c.passed === 'boolean'));
  });
});
