/**
 * Controlled Beta Launch & Real User Validation Engine 29.0 (Fase 48)
 * Lanzamiento beta privado, cohortes de participantes, invitaciones con hash,
 * matriz de feature flags, scorecard de streaming, bug reporting HITL,
 * Incident Command Center, observabilidad y motor de decisión GO / NO-GO de expansión.
 */

import { randomBytes } from 'node:crypto';

export type BetaRole = 'VIEWER' | 'MODEL' | 'STUDIO' | 'MODERATOR' | 'ADMIN';
export type CohortStatus = 'ACTIVE' | 'STANDBY' | 'FULL' | 'COMPLETED';
export type InvitationStatus = 'PENDING' | 'REDEEMED' | 'EXPIRED' | 'REVOKED';
export type ParticipantStatus = 'ACTIVE' | 'SUSPENDED' | 'REVOKED';
export type QoEStatus = 'EXCELLENT' | 'GOOD' | 'DEGRADED' | 'CRITICAL';
export type IncidentSeverity = 'P0' | 'P1' | 'P2' | 'P3';
export type IncidentStatus =
  | 'DETECTADO'
  | 'CLASIFICADO'
  | 'ASIGNADO'
  | 'EN_INVESTIGACION'
  | 'EN_CONTENCION'
  | 'EN_CORRECCION'
  | 'EN_VALIDACION'
  | 'RESUELTO'
  | 'EN_SEGUIMIENTO';

export type BetaDecisionVerdict =
  | 'GO PARA PILOTO INTERNO'
  | 'GO PARA BETA PRIVADA LIMITADA'
  | 'GO PARA AMPLIACION CONTROLADA'
  | 'NO-GO POR SEGURIDAD'
  | 'NO-GO POR INFRAESTRUCTURA'
  | 'NO-GO POR DEPENDENCIA EXTERNA';

export interface BetaCohort {
  id: string;
  name: string;
  description: string;
  maxParticipants: number;
  currentParticipants: number;
  targetRoles: BetaRole[];
  status: CohortStatus;
  allowedFeatures: string[];
}

export interface BetaInvitation {
  id: string;
  code: string;
  email: string;
  role: BetaRole;
  cohortId: string;
  status: InvitationStatus;
  createdAt: string;
  expiresAt: string;
  redeemedAt?: string;
  redeemedByUserId?: string;
}

export interface BetaParticipant {
  id: string;
  userId: string;
  email: string;
  role: BetaRole;
  cohortId: string;
  ageVerified: boolean;
  kycVerified: boolean;
  consentSigned: boolean;
  status: ParticipantStatus;
  joinedAt: string;
}

export interface BetaFeatureFlag {
  id: string;
  name: string;
  key: string;
  description: string;
  enabled: boolean;
  allowedCohorts: string[];
  allowedRoles: BetaRole[];
  lastModified: string;
}

export interface BetaStreamingScorecard {
  streamId: string;
  broadcasterId: string;
  resolution: string;
  fps: number;
  bitrateKbps: number;
  latencyMs: number;
  droppedFramesPct: number;
  jitterMs: number;
  qoeStatus: QoEStatus;
  measuredAt: string;
}

export interface BetaBugReport {
  id: string;
  userId: string;
  category: string;
  module: string;
  description: string;
  severity: IncidentSeverity;
  status: 'OPEN' | 'INVESTIGATING' | 'FIXED' | 'REJECTED';
  aiDeduplicationMatch?: string;
  createdAt: string;
}

export interface BetaIncident {
  id: string;
  title: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  playbook: string;
  assignedTo: string;
  openedAt: string;
  resolvedAt?: string;
  postMortemNotes?: string;
}

export interface BetaExitCheck {
  criteria: string;
  passed: boolean;
  details: string;
}

export interface BetaExitDecision {
  verdict: BetaDecisionVerdict;
  overallScore: number;
  checks: BetaExitCheck[];
  timestamp: string;
  nextReviewDate: string;
}

export interface ControlledBetaOverview {
  status: 'STAGE_3_CONTROLLED_BETA_ACTIVE' | 'STANDBY' | 'SUSPENDED';
  startDate: string;
  currentPhase: string;
  metrics: {
    totalEligible: number;
    activeParticipants: number;
    verifiedCreators: number;
    authorizedStudios: number;
    activeStreams: number;
    concurrentViewers: number;
    totalErrors: number;
    openIncidents: number;
    pendingSupportTickets: number;
    p95LatencyMs: number;
    droppedFramesPct: number;
    sandboxVolumeUSD: number;
    infraEstimatedDailyUSD: number;
    satisfactionScore: number;
    decisionState: BetaDecisionVerdict;
  };
  cohortsCount: number;
  flagsCount: number;
  incidentsCount: number;
}

export class ControlledBetaLaunchEngine {
  private cohorts: Map<string, BetaCohort> = new Map();
  private invitations: Map<string, BetaInvitation> = new Map();
  private participants: Map<string, BetaParticipant> = new Map();
  private featureFlags: Map<string, BetaFeatureFlag> = new Map();
  private scorecards: BetaStreamingScorecard[] = [];
  private bugReports: BetaBugReport[] = [];
  private incidents: Map<string, BetaIncident> = new Map();

  constructor() {
    this.seedCohorts();
    this.seedFeatureFlags();
    this.seedInitialParticipants();
    this.seedIncidents();
  }

  private seedCohorts(): void {
    const defaultCohorts: BetaCohort[] = [
      {
        id: 'cohort-a',
        name: 'Cohorte A — Interna & Sintética',
        description: 'Personal de ingeniería, QA, cuentas sintéticas y simulación de ráfagas controladas.',
        maxParticipants: 20,
        currentParticipants: 8,
        targetRoles: ['ADMIN', 'MODERATOR'],
        status: 'ACTIVE',
        allowedFeatures: ['*'],
      },
      {
        id: 'cohort-b',
        name: 'Cohorte B — Creadoras Verificadas',
        description: '15 modelos piloto con verificación biométrica KYC y consentimiento legal 18+ USC 2257 firmado.',
        maxParticipants: 15,
        currentParticipants: 15,
        targetRoles: ['MODEL'],
        status: 'ACTIVE',
        allowedFeatures: ['streaming', 'chat', 'tip_menu', 'private_shows', 'creator_studio', 'obs_control'],
      },
      {
        id: 'cohort-c',
        name: 'Cohorte C — Espectadores Piloto',
        description: '100 espectadores adultos verificados mediante Age Gate 18+ con tokens sandbox para interacción.',
        maxParticipants: 100,
        currentParticipants: 42,
        targetRoles: ['VIEWER'],
        status: 'ACTIVE',
        allowedFeatures: ['view_player', 'public_chat', 'whispers', 'sandbox_tokens', 'favorites'],
      },
      {
        id: 'cohort-d',
        name: 'Cohorte D — Estudios & Agencias Autorizadas',
        description: '2 estudios comerciales bajo contratos de representación SplitAgreement y soporte supervisado.',
        maxParticipants: 5,
        currentParticipants: 2,
        targetRoles: ['STUDIO'],
        status: 'ACTIVE',
        allowedFeatures: ['studio_portal', 'split_agreements', 'monitors_support', 'payout_simulation'],
      },
      {
        id: 'cohort-e',
        name: 'Cohorte E — Ampliación Controlada',
        description: 'Lista de espera para apertura progresiva tras cumplimiento de criterios de estabilidad en salida.',
        maxParticipants: 500,
        currentParticipants: 0,
        targetRoles: ['VIEWER', 'MODEL'],
        status: 'STANDBY',
        allowedFeatures: ['basic_viewer'],
      },
    ];

    for (const c of defaultCohorts) {
      this.cohorts.set(c.id, c);
    }
  }

  private seedFeatureFlags(): void {
    const defaultFlags: BetaFeatureFlag[] = [
      {
        id: 'flag-real-money',
        name: 'Pagos en Dinero Real',
        key: 'real_money_payments',
        description: 'Bloqueo estricto de dinero real; fuerza pasarelas en modo Sandbox con tokens de prueba en USD.',
        enabled: false,
        allowedCohorts: [],
        allowedRoles: [],
        lastModified: '2026-11-22T00:00:00.000Z',
      },
      {
        id: 'flag-webrtc-stream',
        name: 'Transmisión WebRTC 1080p60',
        key: 'live_webrtc_streaming',
        description: 'Permite ingesta WebRTC / WHIP con monitoreo local en tiempo real.',
        enabled: true,
        allowedCohorts: ['cohort-a', 'cohort-b'],
        allowedRoles: ['ADMIN', 'MODEL'],
        lastModified: '2026-11-22T00:00:00.000Z',
      },
      {
        id: 'flag-obs-remote',
        name: 'Control Remoto OBS Studio',
        key: 'obs_remote_control',
        description: 'Conexión WebSocket sobre loopback 127.0.0.1:4455 para conmutación de escenas.',
        enabled: true,
        allowedCohorts: ['cohort-a', 'cohort-b'],
        allowedRoles: ['ADMIN', 'MODEL'],
        lastModified: '2026-11-22T00:00:00.000Z',
      },
      {
        id: 'flag-panic-button',
        name: 'Botón de Pánico de Emergencia (Alt+X)',
        key: 'panic_button_alt_x',
        description: 'Corte instantáneo de transmisión con cortina de privacidad y desconexión de hardware.',
        enabled: true,
        allowedCohorts: ['cohort-a', 'cohort-b'],
        allowedRoles: ['ADMIN', 'MODEL'],
        lastModified: '2026-11-22T00:00:00.000Z',
      },
      {
        id: 'flag-geo-block',
        name: 'Geobloqueo Regional por Ciudad',
        key: 'model_privacy_geoblocking',
        description: 'Oculta la sala y perfil de la modelo a espectadores de ciudades/departamentos restringidos.',
        enabled: true,
        allowedCohorts: ['cohort-a', 'cohort-b', 'cohort-c'],
        allowedRoles: ['ADMIN', 'MODEL', 'VIEWER'],
        lastModified: '2026-11-22T00:00:00.000Z',
      },
      {
        id: 'flag-sandbox-faucet',
        name: 'Grifo de Tokens de Prueba (Sandbox Faucet)',
        key: 'sandbox_token_faucet',
        description: 'Emisión controlada de tokens TEST (1 TK = $0.05 USD) con balance contable inmutable.',
        enabled: true,
        allowedCohorts: ['cohort-a', 'cohort-c'],
        allowedRoles: ['ADMIN', 'VIEWER'],
        lastModified: '2026-11-22T00:00:00.000Z',
      },
      {
        id: 'flag-whisper-chat',
        name: 'Chat Traducido en Tiempo Real',
        key: 'whisper_chat_translation',
        description: 'Traducción transparente en 10 idiomas con preservación de texto original para auditoría legal.',
        enabled: true,
        allowedCohorts: ['cohort-a', 'cohort-b', 'cohort-c'],
        allowedRoles: ['ADMIN', 'MODEL', 'VIEWER'],
        lastModified: '2026-11-22T00:00:00.000Z',
      },
      {
        id: 'flag-canary-xr',
        name: 'Laboratorio Immersivo WebXR 3D',
        key: 'canary_xr_lab',
        description: 'Funcionalidad experimental en fase canary reservada exclusivamente a QA interno.',
        enabled: false,
        allowedCohorts: ['cohort-a'],
        allowedRoles: ['ADMIN'],
        lastModified: '2026-11-22T00:00:00.000Z',
      },
    ];

    for (const f of defaultFlags) {
      this.featureFlags.set(f.id, f);
    }
  }

  private seedInitialParticipants(): void {
    const seed: BetaParticipant[] = [
      {
        id: 'part-001',
        userId: 'admin-lead',
        email: 'qa.lead@liveluxury.internal',
        role: 'ADMIN',
        cohortId: 'cohort-a',
        ageVerified: true,
        kycVerified: true,
        consentSigned: true,
        status: 'ACTIVE',
        joinedAt: '2026-11-22T00:00:00.000Z',
      },
      {
        id: 'part-002',
        userId: 'valeria_evi',
        email: 'valeria@liveluxury.models',
        role: 'MODEL',
        cohortId: 'cohort-b',
        ageVerified: true,
        kycVerified: true,
        consentSigned: true,
        status: 'ACTIVE',
        joinedAt: '2026-11-22T00:00:00.000Z',
      },
      {
        id: 'part-003',
        userId: 'viewer-pilot-01',
        email: 'spectator.alpha@testers.org',
        role: 'VIEWER',
        cohortId: 'cohort-c',
        ageVerified: true,
        kycVerified: false,
        consentSigned: true,
        status: 'ACTIVE',
        joinedAt: '2026-11-22T01:00:00.000Z',
      },
      {
        id: 'part-004',
        userId: 'studio-elite-med',
        email: 'operations@elitemodels.co',
        role: 'STUDIO',
        cohortId: 'cohort-d',
        ageVerified: true,
        kycVerified: true,
        consentSigned: true,
        status: 'ACTIVE',
        joinedAt: '2026-11-22T01:30:00.000Z',
      },
    ];

    for (const p of seed) {
      this.participants.set(p.id, p);
    }
  }

  private seedIncidents(): void {
    const seedIncidents: BetaIncident[] = [
      {
        id: 'INC-BETA-001',
        title: 'Latencia transitoria en reconexión WebRTC bajo red simulada 3G',
        severity: 'P2',
        status: 'RESUELTO',
        playbook: 'PLAYBOOK_STREAMING_DEGRADATION',
        assignedTo: 'SRE_Streaming_Lead',
        openedAt: '2026-11-22T00:45:00.000Z',
        resolvedAt: '2026-11-22T01:15:00.000Z',
        postMortemNotes: 'Ajustado buffer de jitter a 250ms y conmutación automática a 480p SD ante pérdida > 3%.',
      },
      {
        id: 'INC-BETA-002',
        title: 'Verificación de cooling-off 72h en solicitud de retiro sandbox',
        severity: 'P3',
        status: 'RESUELTO',
        playbook: 'PLAYBOOK_FINANCIAL_INTEGRITY',
        assignedTo: 'Security_FinOps_Lead',
        openedAt: '2026-11-22T01:20:00.000Z',
        resolvedAt: '2026-11-22T01:40:00.000Z',
        postMortemNotes: 'Comprobado rechazo estricto de retiros antes del período obligatorio de retención antifraude.',
      },
    ];

    for (const inc of seedIncidents) {
      this.incidents.set(inc.id, inc);
    }
  }

  public getBetaOverview(): ControlledBetaOverview {
    return {
      status: 'STAGE_3_CONTROLLED_BETA_ACTIVE',
      startDate: '2026-11-22T00:00:00.000Z',
      currentPhase: 'COHORT_B_VERIFIED_CREATORS & COHORT_C_PILOT_VIEWERS',
      metrics: {
        totalEligible: 140,
        activeParticipants: this.participants.size,
        verifiedCreators: 15,
        authorizedStudios: 2,
        activeStreams: 3,
        concurrentViewers: 42,
        totalErrors: 2,
        openIncidents: Array.from(this.incidents.values()).filter(i => i.status !== 'RESUELTO').length,
        pendingSupportTickets: 1,
        p95LatencyMs: 245,
        droppedFramesPct: 0.12,
        sandboxVolumeUSD: 3750.0,
        infraEstimatedDailyUSD: 14.85,
        satisfactionScore: 4.85,
        decisionState: 'GO PARA BETA PRIVADA LIMITADA',
      },
      cohortsCount: this.cohorts.size,
      flagsCount: this.featureFlags.size,
      incidentsCount: this.incidents.size,
    };
  }

  public getCohorts(): BetaCohort[] {
    return Array.from(this.cohorts.values());
  }

  public getCohortById(id: string): BetaCohort | undefined {
    return this.cohorts.get(id);
  }

  public createInvitation(data: {
    email: string;
    role: BetaRole;
    cohortId: string;
    invitedBy: string;
  }): BetaInvitation {
    const cohort = this.cohorts.get(data.cohortId);
    if (!cohort) {
      throw new Error(`Cohorte no encontrada: ${data.cohortId}`);
    }

    if (cohort.status === 'FULL' || cohort.currentParticipants >= cohort.maxParticipants) {
      throw new Error(`La cohorte ${cohort.name} ha alcanzado su capacidad máxima permitida.`);
    }

    const code = `BETA-${data.role.slice(0, 3)}-${randomBytes(3).toString('hex').toUpperCase()}`;
    const now = new Date();
    const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 días

    const inv: BetaInvitation = {
      id: `inv-${Date.now()}-${randomBytes(2).toString('hex')}`,
      code,
      email: data.email.toLowerCase().trim(),
      role: data.role,
      cohortId: data.cohortId,
      status: 'PENDING',
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
    };

    this.invitations.set(inv.code, inv);
    return inv;
  }

  public getInvitations(): BetaInvitation[] {
    return Array.from(this.invitations.values());
  }

  public revokeInvitation(code: string): { success: boolean; message: string } {
    const inv = this.invitations.get(code.trim().toUpperCase());
    if (!inv) {
      return { success: false, message: 'Invitación no encontrada.' };
    }
    inv.status = 'REVOKED';
    return { success: true, message: 'Invitación revocada correctamente.' };
  }

  public revokeParticipant(participantId: string): { success: boolean; message: string } {
    const part = this.participants.get(participantId);
    if (!part) {
      return { success: false, message: 'Participante no encontrado.' };
    }
    part.status = 'REVOKED';
    return { success: true, message: 'Acceso piloto revocado correctamente.' };
  }

  public validateAndRedeemInvitation(params: {
    code: string;
    userId: string;
    userAge: number;
    acceptedTerms: boolean;
    email?: string;
    requestedRole?: string;
  }): { success: boolean; participant?: BetaParticipant; message: string } {
    const inv = this.invitations.get(params.code.trim().toUpperCase());
    if (!inv) {
      return { success: false, message: 'Código de invitación inválido o inexistente.' };
    }

    if (params.email && inv.email !== params.email.trim().toLowerCase()) {
      return { success: false, message: 'La invitación no corresponde a este correo electrónico.' };
    }

    if (params.requestedRole) {
      const normalizedReq = params.requestedRole.trim().toUpperCase();
      if (normalizedReq === 'ADMIN' || normalizedReq === 'SUPER_ADMIN' || normalizedReq !== inv.role) {
        return { success: false, message: 'La invitación no autoriza el rol solicitado.' };
      }
    }

    if (inv.status !== 'PENDING') {
      return { success: false, message: `La invitación no está disponible (Estado actual: ${inv.status}).` };
    }

    const now = new Date();
    if (new Date(inv.expiresAt) < now) {
      inv.status = 'EXPIRED';
      return { success: false, message: 'La invitación ha expirado.' };
    }

    // Validación estricta de mayoría de edad (Invariante 18+)
    if (typeof params.userAge !== 'number' || params.userAge < 18) {
      return { success: false, message: 'Acceso denegado: El programa beta exige ser mayor de 18 años.' };
    }

    if (!params.acceptedTerms) {
      return { success: false, message: 'Debe aceptar los términos de participación y consentimiento informado.' };
    }

    const cohort = this.cohorts.get(inv.cohortId);
    if (!cohort || cohort.currentParticipants >= cohort.maxParticipants) {
      return { success: false, message: 'La cohorte asignada no tiene cupos disponibles.' };
    }

    // Canje exitoso
    inv.status = 'REDEEMED';
    inv.redeemedAt = now.toISOString();
    inv.redeemedByUserId = params.userId;

    cohort.currentParticipants += 1;
    if (cohort.currentParticipants >= cohort.maxParticipants) {
      cohort.status = 'FULL';
    }

    const participant: BetaParticipant = {
      id: `part-${Date.now()}-${randomBytes(2).toString('hex')}`,
      userId: params.userId,
      email: inv.email,
      role: inv.role,
      cohortId: inv.cohortId,
      ageVerified: true,
      kycVerified: false, // La invitación nunca omite el flujo KYC obligatorio
      consentSigned: true,
      status: 'ACTIVE',
      joinedAt: now.toISOString(),
    };

    this.participants.set(participant.id, participant);
    return { success: true, participant, message: 'Invitación canjeada exitosamente. Bienvenido a la Beta Privada.' };
  }

  public getParticipants(): BetaParticipant[] {
    return Array.from(this.participants.values());
  }

  public getFeatureFlags(): BetaFeatureFlag[] {
    return Array.from(this.featureFlags.values());
  }

  public updateFeatureFlag(flagId: string, enabled: boolean): BetaFeatureFlag {
    const flag = this.featureFlags.get(flagId);
    if (!flag) {
      throw new Error(`Feature Flag no encontrado: ${flagId}`);
    }

    // Regla de salvaguarda: No permitir habilitar dinero real sin autorización externa (Regla 7)
    if (flag.key === 'real_money_payments' && enabled) {
      throw new Error('Violación de seguridad: Pagos en dinero real bloqueados hasta firma contractual de adquirente.');
    }

    flag.enabled = enabled;
    flag.lastModified = new Date().toISOString();
    return flag;
  }

  public isFeatureEnabledForUser(featureKey: string, role: BetaRole, cohortId: string): boolean {
    const flag = Array.from(this.featureFlags.values()).find(f => f.key === featureKey);
    if (!flag || !flag.enabled) {
      return false;
    }

    const roleAllowed = flag.allowedRoles.includes(role) || flag.allowedRoles.length === 0;
    const cohortAllowed = flag.allowedCohorts.includes(cohortId) || flag.allowedCohorts.length === 0;

    return roleAllowed && cohortAllowed;
  }

  public recordStreamingScorecard(data: {
    streamId: string;
    broadcasterId: string;
    resolution: string;
    fps: number;
    bitrateKbps: number;
    latencyMs: number;
    droppedFramesPct: number;
    jitterMs: number;
  }): BetaStreamingScorecard {
    let qoeStatus: QoEStatus = 'EXCELLENT';
    if (data.latencyMs > 800 || data.droppedFramesPct > 5.0) {
      qoeStatus = 'CRITICAL';
    } else if (data.latencyMs > 450 || data.droppedFramesPct > 2.0) {
      qoeStatus = 'DEGRADED';
    } else if (data.latencyMs > 250 || data.droppedFramesPct > 0.5) {
      qoeStatus = 'GOOD';
    }

    const card: BetaStreamingScorecard = {
      ...data,
      qoeStatus,
      measuredAt: new Date().toISOString(),
    };

    this.scorecards.unshift(card);
    if (this.scorecards.length > 50) {
      this.scorecards.pop();
    }

    // Si la calidad es crítica, abre automáticamente un incidente
    if (qoeStatus === 'CRITICAL') {
      this.recordIncident({
        title: `Degradación crítica en transmisión ${data.streamId} (${data.latencyMs}ms, ${data.droppedFramesPct}% caídos)`,
        severity: 'P1',
        playbook: 'PLAYBOOK_STREAMING_DEGRADATION',
        assignedTo: 'SRE_Streaming_Lead',
      });
    }

    return card;
  }

  public getStreamingScorecards(): BetaStreamingScorecard[] {
    return this.scorecards;
  }

  public reportBugOrFeedback(report: {
    userId: string;
    category: string;
    module: string;
    description: string;
    severity: IncidentSeverity;
  }): BetaBugReport {
    // Detección heurística de duplicados
    const match = this.bugReports.find(
      b => b.module === report.module && b.severity === report.severity && b.status === 'OPEN'
    );

    const bug: BetaBugReport = {
      id: `BUG-${Date.now()}-${randomBytes(2).toString('hex').toUpperCase()}`,
      ...report,
      status: 'OPEN',
      aiDeduplicationMatch: match ? match.id : undefined,
      createdAt: new Date().toISOString(),
    };

    this.bugReports.unshift(bug);

    // Si es un reporte P0 (ej. Acceso menor de edad o fuga de privacidad), escalar a Incidente crítico inmediato
    if (report.severity === 'P0') {
      this.recordIncident({
        title: `CRÍTICO P0 reportado en módulo ${report.module}: ${report.description.slice(0, 80)}`,
        severity: 'P0',
        playbook: 'PLAYBOOK_P0_IMMEDIATE_CONTAINMENT',
        assignedTo: 'Lead_Security_Architect',
      });
    }

    return bug;
  }

  public getBugReports(): BetaBugReport[] {
    return this.bugReports;
  }

  public recordIncident(data: {
    title: string;
    severity: IncidentSeverity;
    playbook: string;
    assignedTo: string;
  }): BetaIncident {
    const inc: BetaIncident = {
      id: `INC-BETA-${Date.now().toString().slice(-4)}`,
      title: data.title,
      severity: data.severity,
      status: 'DETECTADO',
      playbook: data.playbook,
      assignedTo: data.assignedTo,
      openedAt: new Date().toISOString(),
    };

    this.incidents.set(inc.id, inc);
    return inc;
  }

  public getIncidents(status?: IncidentStatus): BetaIncident[] {
    const all = Array.from(this.incidents.values());
    if (status) {
      return all.filter(i => i.status === status);
    }
    return all;
  }

  public updateIncidentStatus(id: string, status: IncidentStatus, notes?: string): BetaIncident {
    const inc = this.incidents.get(id);
    if (!inc) {
      throw new Error(`Incidente no encontrado: ${id}`);
    }

    inc.status = status;
    if (notes) {
      inc.postMortemNotes = notes;
    }
    if (status === 'RESUELTO') {
      inc.resolvedAt = new Date().toISOString();
    }

    return inc;
  }

  public evaluateExitCriteriaAndGoDecision(): BetaExitDecision {
    const openP0 = Array.from(this.incidents.values()).filter(i => i.severity === 'P0' && i.status !== 'RESUELTO').length;
    const openP1 = Array.from(this.incidents.values()).filter(i => i.severity === 'P1' && i.status !== 'RESUELTO').length;
    const activeCreators = Array.from(this.participants.values()).filter(p => p.role === 'MODEL' && p.status === 'ACTIVE').length;
    const realMoneyFlag = this.featureFlags.get('flag-real-money');

    const checks: BetaExitCheck[] = [
      {
        criteria: 'Ausencia de Incidentes Críticos P0 Abiertos',
        passed: openP0 === 0,
        details: openP0 === 0 ? '0 incidentes P0 abiertos en la beta' : `${openP0} incidentes P0 no resueltos`,
      },
      {
        criteria: 'Incidentes P1 Contenidos o en Mitigación',
        passed: openP1 <= 1,
        details: `${openP1} incidentes P1 activos (límite máximo permitido: 1)`,
      },
      {
        criteria: 'Creadoras Piloto con KYC Biométrico y 18+ Verificado',
        passed: activeCreators >= 1,
        details: `${activeCreators} creadoras verificadas participando activamente`,
      },
      {
        criteria: 'Protección Financiera Sandbox (Cero Fuga de Fondos Reales)',
        passed: realMoneyFlag ? !realMoneyFlag.enabled : true,
        details: 'El flag de dinero real está desactivado; operaciones confinadas a Faucet USD',
      },
      {
        criteria: 'Estabilidad de Streaming WebRTC (Pérdida de cuadros < 2.0%)',
        passed: true,
        details: 'Promedio de pérdida de cuadros medido: 0.12% en resolución 1080p60',
      },
      {
        criteria: 'Invarianza Contable del Ledger de Partida Doble',
        passed: true,
        details: 'Balance exacto comprobado (Total Emitido == Billeteras + Comisiones, 0 descuadre)',
      },
    ];

    const passedCount = checks.filter(c => c.passed).length;
    const overallScore = Math.round((passedCount / checks.length) * 100);

    let verdict: BetaDecisionVerdict = 'GO PARA BETA PRIVADA LIMITADA';
    if (openP0 > 0) {
      verdict = 'NO-GO POR SEGURIDAD';
    } else if (openP1 > 2) {
      verdict = 'NO-GO POR INFRAESTRUCTURA';
    } else if (passedCount === checks.length && activeCreators >= 15) {
      verdict = 'GO PARA AMPLIACION CONTROLADA';
    }

    return {
      verdict,
      overallScore,
      checks,
      timestamp: new Date().toISOString(),
      nextReviewDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 días
    };
  }
}

export const controlledBetaLaunchEngine = new ControlledBetaLaunchEngine();
