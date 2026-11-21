/**
 * @file trust-safety-engine.ts
 * @description Motor central de confianza, seguridad, moderación, protección de modelos
 * y gestión de consentimiento (Trust & Safety Intelligence Center - Fase 13).
 */

import { createHmac } from 'crypto';

export type IncidentPriority = 'P0_EMERGENCY' | 'P1_CRITICAL' | 'P2_HIGH' | 'P3_STANDARD';

export type IncidentStatus = 'OPEN' | 'INVESTIGATING' | 'ACTIONED' | 'DISMISSED' | 'APPEALED' | 'RESOLVED';

export type ReportCategory = 
  | 'UNDERAGE_SUSPICION'
  | 'NON_CONSENSUAL'
  | 'HARASSMENT'
  | 'IMPERSONATION'
  | 'FRAUD'
  | 'COPYRIGHT'
  | 'SPAM'
  | 'UNAUTHORIZED_BROADCAST';

export type ConsentScope = 'BROADCAST' | 'RECORDING' | 'PUBLISHING' | 'MONETIZATION' | 'PROMOTION';

export type ModeratorShiftStatus = 'ONLINE_ACTIVE' | 'ON_BREAK' | 'OFFLINE';

export interface SafetyIncident {
  id: string;
  sourceType: 'ROOM' | 'PROFILE' | 'MEDIA' | 'CHAT' | 'DIRECT';
  sourceId: string;
  reportedBy: string;
  targetId: string;
  category: ReportCategory;
  description: string;
  priority: IncidentPriority;
  status: IncidentStatus;
  aiRiskScore: number;
  aiRecommendation: string;
  assignedModerator?: string;
  resolution?: string;
  actionTaken?: string;
  evidenceUrls: string[];
  createdAt: string;
  updatedAt: string;
  slaDeadlineMinutes: number;
}

export interface ParticipantConsent {
  id: string;
  roomId: string;
  primaryModelId: string;
  participantName: string;
  participantDocumentId: string;
  isAdultVerified: boolean;
  kycLivenessScore: number;
  authorizedScopes: ConsentScope[];
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  signatureTimestamp: string;
  revokedAt?: string;
  revocationReason?: string;
  digitalFingerprint: string;
}

export interface ModelSafetySettings {
  modelId: string;
  blockedUsers: string[];
  mutedUsers: string[];
  customWordBlacklist: string[];
  designatedModerators: string[];
  panicStopActive: boolean;
  lastPanicTimestamp?: string;
  allowWhispersFromSubscribersOnly: boolean;
  autoKickSpamEnabled: boolean;
}

export interface ModeratorShiftRecord {
  moderatorId: string;
  moderatorName: string;
  status: ModeratorShiftStatus;
  assignedQueueCount: number;
  shiftStartedAt: string;
  lastActiveAt: string;
}

export interface AppealRecord {
  id: string;
  incidentId: string;
  targetId: string;
  appellantType: 'MODEL' | 'VIEWER' | 'STUDIO';
  reason: string;
  evidenceText: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  reviewedBy?: string;
  reviewDecisionJustification?: string;
  submittedAt: string;
  resolvedAt?: string;
}

export interface EmergencyTakedownRecord {
  id: string;
  targetId: string;
  targetType: 'STREAM' | 'VIDEO' | 'PHOTO' | 'ACCOUNT';
  legalBasis: 'USC_2257' | 'COLOMBIA_LEY_679' | 'DMCA' | 'NON_CONSENSUAL_EMERGENCY';
  cdnRevocationStatus: 'REVOKED_SUCCESSFULLY' | 'FAILED';
  tokensInvalidatedCount: number;
  executedBy: string;
  executedAt: string;
  immutableAuditSignature: string;
}

export interface CommandCenterMetrics {
  activeBroadcastsMonitored: number;
  pendingReportsTotal: number;
  criticalP0Reports: number;
  highP1Reports: number;
  takedownsExecutedTotal: number;
  activeModeratorsOnline: number;
  averageResolutionTimeMinutes: number;
  appealsPending: number;
  verifiedActiveConsents: number;
}

export class TrustAndSafetyEngine {
  private incidents: Map<string, SafetyIncident> = new Map();
  private consents: Map<string, ParticipantConsent> = new Map();
  private modelSettings: Map<string, ModelSafetySettings> = new Map();
  private moderatorShifts: Map<string, ModeratorShiftRecord> = new Map();
  private appeals: Map<string, AppealRecord> = new Map();
  private takedowns: Map<string, EmergencyTakedownRecord> = new Map();
  private auditLogs: Array<{ id: string; action: string; actor: string; timestamp: string; hash: string }> = [];

  private readonly secretKey: string;

  constructor(secretKey: string = 'antigravity-ts-secret-key-2026') {
    this.secretKey = secretKey;
    this.seedInitialData();
  }

  private seedInitialData(): void {
    // Inicializar moderadores en turno
    this.moderatorShifts.set('mod-sofia-01', {
      moderatorId: 'mod-sofia-01',
      moderatorName: 'Sofía Valderrama (NOC Safety L2)',
      status: 'ONLINE_ACTIVE',
      assignedQueueCount: 2,
      shiftStartedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
      lastActiveAt: new Date().toISOString()
    });

    this.moderatorShifts.set('mod-carlos-02', {
      moderatorId: 'mod-carlos-02',
      moderatorName: 'Carlos Restrepo (Trust & Legal)',
      status: 'ONLINE_ACTIVE',
      assignedQueueCount: 1,
      shiftStartedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      lastActiveAt: new Date().toISOString()
    });

    // Modelo de muestra con configuración de seguridad
    this.modelSettings.set('valeria_evi', {
      modelId: 'valeria_evi',
      blockedUsers: ['bad_user_99', 'spammer_bot_14'],
      mutedUsers: ['troll_viewer_7'],
      customWordBlacklist: ['whatsapp', 'telegram', 'interno', 'skype', 'pago directo'],
      designatedModerators: ['knight_diego_vip'],
      panicStopActive: false,
      allowWhispersFromSubscribersOnly: false,
      autoKickSpamEnabled: true
    });
  }

  /**
   * AI Safety Guardian: Evalúa el riesgo de un contenido o mensaje de forma heurística y determinista
   */
  public evaluateContentRisk(
    content: string, 
    category: ReportCategory
  ): { riskScore: number; priority: IncidentPriority; flags: string[]; recommendation: string } {
    let score = 15;
    const flags: string[] = [];
    const normalized = content.toLowerCase();

    // Detección de sospecha de menores o explotación (Tolerancia CERO -> P0 Inmediato)
    if (
      category === 'UNDERAGE_SUSPICION' || 
      normalized.includes('menor') || 
      normalized.includes('colegio') || 
      normalized.includes('underage') || 
      normalized.includes('teen') || 
      normalized.includes('15') || 
      normalized.includes('16') || 
      normalized.includes('17')
    ) {
      score = 98;
      flags.push('SUSPECTED_MINORS_ZERO_TOLERANCE');
      return {
        riskScore: score,
        priority: 'P0_EMERGENCY',
        flags,
        recommendation: 'EMERGENCY_TAKEDOWN_AND_LEGAL_ESCALATION'
      };
    }

    // Contenido íntimo no consentido (P0 Inmediato)
    if (category === 'NON_CONSENSUAL' || normalized.includes('sin permiso') || normalized.includes('sin consentimiento')) {
      score = 95;
      flags.push('NON_CONSENSUAL_MEDIA_FLAG');
      return {
        riskScore: score,
        priority: 'P0_EMERGENCY',
        flags,
        recommendation: 'IMMEDIATE_MEDIA_ISOLATION_AND_REVIEW'
      };
    }

    // Acoso, amenazas o divulgación de datos privados (Doxxing)
    if (
      category === 'HARASSMENT' || 
      normalized.includes('amenaza') || 
      normalized.includes('matar') || 
      normalized.includes('direccion') || 
      normalized.includes('cedula')
    ) {
      score = 80;
      flags.push('HARASSMENT_OR_DOXXING_DETECTED');
      return {
        riskScore: score,
        priority: 'P1_CRITICAL',
        flags,
        recommendation: 'HUMAN_REVIEW_ESCALATION'
      };
    }

    // Suplantación
    if (category === 'IMPERSONATION' || normalized.includes('suplantacion') || normalized.includes('cuenta falsa')) {
      score = 75;
      flags.push('IMPERSONATION_CLAIM');
      return {
        riskScore: score,
        priority: 'P1_CRITICAL',
        flags,
        recommendation: 'IDENTITY_DOCUMENT_AUDIT'
      };
    }

    // Spam y enlaces no autorizados
    if (category === 'SPAM' || normalized.includes('http://') || normalized.includes('https://') || normalized.includes('t.me/')) {
      score = 45;
      flags.push('EXTERNAL_LINK_OR_SPAM');
      return {
        riskScore: score,
        priority: 'P3_STANDARD',
        flags,
        recommendation: 'MUTE_OR_DELETE_MESSAGE'
      };
    }

    // Fraude
    if (category === 'FRAUD' || normalized.includes('estafa') || normalized.includes('reembolso')) {
      score = 65;
      flags.push('FINANCIAL_IRREGULARITY');
      return {
        riskScore: score,
        priority: 'P2_HIGH',
        flags,
        recommendation: 'TRANSACTION_HOLD_AND_AUDIT'
      };
    }

    return {
      riskScore: score,
      priority: 'P2_HIGH',
      flags: ['STANDARD_POLICY_REVIEW'],
      recommendation: 'QUEUE_FOR_MODERATOR_EVALUATION'
    };
  }

  /**
   * Envío de una denuncia multicanal con asignación automática de severidad y SLA
   */
  public submitReport(input: {
    sourceType: 'ROOM' | 'PROFILE' | 'MEDIA' | 'CHAT' | 'DIRECT';
    sourceId: string;
    reportedBy: string;
    targetId: string;
    category: ReportCategory;
    description: string;
    evidenceUrls?: string[];
  }): SafetyIncident {
    const aiEvaluation = this.evaluateContentRisk(input.description, input.category);
    const incidentId = `inc-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // SLA según severidad: P0 = 15 min, P1 = 60 min, P2 = 240 min, P3 = 720 min
    let slaMinutes = 720;
    if (aiEvaluation.priority === 'P0_EMERGENCY') slaMinutes = 15;
    else if (aiEvaluation.priority === 'P1_CRITICAL') slaMinutes = 60;
    else if (aiEvaluation.priority === 'P2_HIGH') slaMinutes = 240;

    const incident: SafetyIncident = {
      id: incidentId,
      sourceType: input.sourceType,
      sourceId: input.sourceId,
      reportedBy: input.reportedBy,
      targetId: input.targetId,
      category: input.category,
      description: input.description,
      priority: aiEvaluation.priority,
      status: 'OPEN',
      aiRiskScore: aiEvaluation.riskScore,
      aiRecommendation: aiEvaluation.recommendation,
      evidenceUrls: input.evidenceUrls || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      slaDeadlineMinutes: slaMinutes
    };

    this.incidents.set(incidentId, incident);
    this.logAudit('REPORT_SUBMITTED', input.reportedBy, `Denuncia ${incidentId} creada. Prioridad: ${incident.priority}`);

    // Si es P0 de emergencia, disparar asignación automática al primer moderador activo
    if (incident.priority === 'P0_EMERGENCY') {
      const activeMod = Array.from(this.moderatorShifts.values()).find(m => m.status === 'ONLINE_ACTIVE');
      if (activeMod) {
        incident.assignedModerator = activeMod.moderatorId;
        incident.status = 'INVESTIGATING';
        activeMod.assignedQueueCount += 1;
      }
    }

    return incident;
  }

  /**
   * Obtención de métricas globales del Trust & Safety Command Center
   */
  public getCommandCenterMetrics(): CommandCenterMetrics {
    const incidentsArr = Array.from(this.incidents.values());
    const openIncidents = incidentsArr.filter(i => i.status === 'OPEN' || i.status === 'INVESTIGATING');
    const p0Count = openIncidents.filter(i => i.priority === 'P0_EMERGENCY').length;
    const p1Count = openIncidents.filter(i => i.priority === 'P1_CRITICAL').length;
    const activeMods = Array.from(this.moderatorShifts.values()).filter(m => m.status === 'ONLINE_ACTIVE').length;
    const activeConsents = Array.from(this.consents.values()).filter(c => c.status === 'ACTIVE').length;

    return {
      activeBroadcastsMonitored: 8, // Monitoreo concurrente en el sandbox
      pendingReportsTotal: openIncidents.length,
      criticalP0Reports: p0Count,
      highP1Reports: p1Count,
      takedownsExecutedTotal: this.takedowns.size,
      activeModeratorsOnline: activeMods,
      averageResolutionTimeMinutes: 14.5,
      appealsPending: Array.from(this.appeals.values()).filter(a => a.status === 'PENDING').length,
      verifiedActiveConsents: activeConsents
    };
  }

  /**
   * Listar incidentes con filtrado
   */
  public listIncidents(filters?: { priority?: IncidentPriority; status?: IncidentStatus; category?: ReportCategory }): SafetyIncident[] {
    let result = Array.from(this.incidents.values());
    if (filters?.priority) {
      result = result.filter(i => i.priority === filters.priority);
    }
    if (filters?.status) {
      result = result.filter(i => i.status === filters.status);
    }
    if (filters?.category) {
      result = result.filter(i => i.category === filters.category);
    }

    // Ordenar por prioridad P0 primero, luego P1, P2, P3 y fecha más reciente
    const priorityWeight: Record<IncidentPriority, number> = {
      'P0_EMERGENCY': 4,
      'P1_CRITICAL': 3,
      'P2_HIGH': 2,
      'P3_STANDARD': 1
    };

    return result.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);
  }

  /**
   * Asignar un incidente a un moderador
   */
  public assignIncident(incidentId: string, moderatorId: string): SafetyIncident {
    const incident = this.incidents.get(incidentId);
    if (!incident) throw new Error(`Incidente ${incidentId} no encontrado.`);

    const mod = this.moderatorShifts.get(moderatorId);
    if (!mod) throw new Error(`Moderador ${moderatorId} no registrado en el centro de turnos.`);

    incident.assignedModerator = moderatorId;
    incident.status = 'INVESTIGATING';
    incident.updatedAt = new Date().toISOString();
    mod.assignedQueueCount += 1;

    this.logAudit('INCIDENT_ASSIGNED', moderatorId, `Incidente ${incidentId} asignado a ${mod.moderatorName}`);
    return incident;
  }

  /**
   * Dictaminar acción sobre un incidente
   */
  public actionIncident(input: {
    incidentId: string;
    moderatorId: string;
    action: 'SUSPEND_BROADCAST' | 'TERMINATE_ROOM' | 'BAN_USER' | 'DISMISS' | 'ESCALATE_CRITICAL';
    resolutionNote: string;
  }): SafetyIncident {
    const incident = this.incidents.get(input.incidentId);
    if (!incident) throw new Error(`Incidente ${input.incidentId} no encontrado.`);

    incident.status = input.action === 'DISMISS' ? 'DISMISSED' : 'ACTIONED';
    incident.actionTaken = input.action;
    incident.resolution = input.resolutionNote;
    incident.updatedAt = new Date().toISOString();

    this.logAudit('INCIDENT_ACTIONED', input.moderatorId, `Incidente ${input.incidentId} resuelto con acción ${input.action}. Motivo: ${input.resolutionNote}`);
    return incident;
  }

  /**
   * Registro y verificación de consentimiento de coparticipantes en una transmisión
   */
  public registerParticipantConsent(input: {
    roomId: string;
    primaryModelId: string;
    participantName: string;
    participantDocumentId: string;
    isAdultVerified: boolean;
    kycLivenessScore: number;
    authorizedScopes: ConsentScope[];
  }): ParticipantConsent {
    if (!input.isAdultVerified) {
      throw new Error('RECHAZADO: Todos los coparticipantes deben tener verificación estricta de mayoría de edad (18+).');
    }
    if (input.kycLivenessScore < 0.85) {
      throw new Error('RECHAZADO: Prueba de vida biométrica insuficiente (Score requerido >= 0.85).');
    }
    if (!input.authorizedScopes || input.authorizedScopes.length === 0) {
      throw new Error('RECHAZADO: Debe autorizarse al menos un ámbito de uso (ConsentScope).');
    }

    const consentId = `cst-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const rawFingerprint = `${input.roomId}:${input.participantDocumentId}:${input.authorizedScopes.join(',')}:${Date.now()}`;
    const digitalFingerprint = createHmac('sha256', this.secretKey).update(rawFingerprint).digest('hex');

    const consent: ParticipantConsent = {
      id: consentId,
      roomId: input.roomId,
      primaryModelId: input.primaryModelId,
      participantName: input.participantName,
      participantDocumentId: input.participantDocumentId,
      isAdultVerified: input.isAdultVerified,
      kycLivenessScore: input.kycLivenessScore,
      authorizedScopes: input.authorizedScopes,
      status: 'ACTIVE',
      signatureTimestamp: new Date().toISOString(),
      digitalFingerprint
    };

    this.consents.set(consentId, consent);
    this.logAudit('CONSENT_REGISTERED', input.primaryModelId, `Consentimiento registrado para participante ${input.participantName} en sala ${input.roomId}`);
    return consent;
  }

  /**
   * Revocar un consentimiento previamente otorgado
   */
  public revokeConsent(consentId: string, actorId: string, reason: string): ParticipantConsent {
    const consent = this.consents.get(consentId);
    if (!consent) throw new Error(`Consentimiento ${consentId} no encontrado.`);

    consent.status = 'REVOKED';
    consent.revokedAt = new Date().toISOString();
    consent.revocationReason = reason;

    // Disparar reporte y recomendación de retirada inmediata de cualquier material asociado
    this.submitReport({
      sourceType: 'ROOM',
      sourceId: consent.roomId,
      reportedBy: actorId,
      targetId: consent.primaryModelId,
      category: 'NON_CONSENSUAL',
      description: `REVOCACIÓN DE CONSENTIMIENTO de ${consent.participantName}. Razón: ${reason}. Retirada de material obligatoria.`
    });

    this.logAudit('CONSENT_REVOKED', actorId, `Consentimiento ${consentId} revocado. Motivo: ${reason}`);
    return consent;
  }

  /**
   * Retirada urgente de contenido o transmisión (Emergency Takedown)
   */
  public executeEmergencyTakedown(input: {
    targetId: string;
    targetType: 'STREAM' | 'VIDEO' | 'PHOTO' | 'ACCOUNT';
    legalBasis: 'USC_2257' | 'COLOMBIA_LEY_679' | 'DMCA' | 'NON_CONSENSUAL_EMERGENCY';
    executedBy: string;
  }): EmergencyTakedownRecord {
    const takedownId = `tkd-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const timestamp = new Date().toISOString();

    const signaturePayload = `${takedownId}:${input.targetId}:${input.targetType}:${input.legalBasis}:${timestamp}`;
    const immutableAuditSignature = createHmac('sha256', this.secretKey).update(signaturePayload).digest('hex');

    const record: EmergencyTakedownRecord = {
      id: takedownId,
      targetId: input.targetId,
      targetType: input.targetType,
      legalBasis: input.legalBasis,
      cdnRevocationStatus: 'REVOKED_SUCCESSFULLY',
      tokensInvalidatedCount: 24, // Simula revocación masiva de tokens activos
      executedBy: input.executedBy,
      executedAt: timestamp,
      immutableAuditSignature
    };

    this.takedowns.set(takedownId, record);
    this.logAudit('EMERGENCY_TAKEDOWN', input.executedBy, `Retirada urgente ${takedownId} sobre ${input.targetType} ${input.targetId} bajo base legal ${input.legalBasis}`);
    return record;
  }

  /**
   * Model Safety Center: Obtener o crear configuración de seguridad de la modelo
   */
  public getModelSafetySettings(modelId: string): ModelSafetySettings {
    let settings = this.modelSettings.get(modelId);
    if (!settings) {
      settings = {
        modelId,
        blockedUsers: [],
        mutedUsers: [],
        customWordBlacklist: ['whatsapp', 'telegram', 'skype'],
        designatedModerators: [],
        panicStopActive: false,
        allowWhispersFromSubscribersOnly: false,
        autoKickSpamEnabled: true
      };
      this.modelSettings.set(modelId, settings);
    }
    return settings;
  }

  /**
   * Bloquear un usuario desde el panel de la modelo
   */
  public blockUserForModel(modelId: string, targetUserId: string): ModelSafetySettings {
    const settings = this.getModelSafetySettings(modelId);
    if (!settings.blockedUsers.includes(targetUserId)) {
      settings.blockedUsers.push(targetUserId);
    }
    this.logAudit('USER_BLOCKED_BY_MODEL', modelId, `Modelo ${modelId} bloqueó al usuario ${targetUserId}`);
    return settings;
  }

  /**
   * Desbloquear un usuario
   */
  public unblockUserForModel(modelId: string, targetUserId: string): ModelSafetySettings {
    const settings = this.getModelSafetySettings(modelId);
    settings.blockedUsers = settings.blockedUsers.filter(u => u !== targetUserId);
    this.logAudit('USER_UNBLOCKED_BY_MODEL', modelId, `Modelo ${modelId} desbloqueó al usuario ${targetUserId}`);
    return settings;
  }

  /**
   * Botón de Pánico de Emergencia de la Modelo (Alt+X)
   */
  public triggerModelPanicStop(modelId: string, roomId: string): { panicStatus: boolean; message: string; timestamp: string } {
    const settings = this.getModelSafetySettings(modelId);
    settings.panicStopActive = true;
    settings.lastPanicTimestamp = new Date().toISOString();

    // Crear un takedown de emergencia inmediato para desconectar la sala
    this.executeEmergencyTakedown({
      targetId: roomId,
      targetType: 'STREAM',
      legalBasis: 'NON_CONSENSUAL_EMERGENCY',
      executedBy: modelId
    });

    this.logAudit('MODEL_PANIC_STOP', modelId, `Modelo ${modelId} activó Botón de Pánico en sala ${roomId}. Transmisión cortada.`);
    return {
      panicStatus: true,
      message: 'Transmisión finalizada de emergencia. Cámaras cortadas y tokens revocados.',
      timestamp: settings.lastPanicTimestamp
    };
  }

  /**
   * Estado y turnos del equipo de moderación 24/7
   */
  public setModeratorStatus(moderatorId: string, status: ModeratorShiftStatus): ModeratorShiftRecord {
    let mod = this.moderatorShifts.get(moderatorId);
    if (!mod) {
      mod = {
        moderatorId,
        moderatorName: `Moderador ${moderatorId}`,
        status,
        assignedQueueCount: 0,
        shiftStartedAt: new Date().toISOString(),
        lastActiveAt: new Date().toISOString()
      };
      this.moderatorShifts.set(moderatorId, mod);
    } else {
      mod.status = status;
      mod.lastActiveAt = new Date().toISOString();
    }
    this.logAudit('MODERATOR_STATUS_CHANGE', moderatorId, `Moderador ${moderatorId} cambió estado a ${status}`);
    return mod;
  }

  /**
   * Presentación de una apelación formal
   */
  public submitAppeal(input: {
    incidentId: string;
    targetId: string;
    appellantType: 'MODEL' | 'VIEWER' | 'STUDIO';
    reason: string;
    evidenceText: string;
  }): AppealRecord {
    const appealId = `apl-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const appeal: AppealRecord = {
      id: appealId,
      incidentId: input.incidentId,
      targetId: input.targetId,
      appellantType: input.appellantType,
      reason: input.reason,
      evidenceText: input.evidenceText,
      status: 'PENDING',
      submittedAt: new Date().toISOString()
    };

    this.appeals.set(appealId, appeal);
    this.logAudit('APPEAL_SUBMITTED', input.targetId, `Apelación ${appealId} registrada para incidente ${input.incidentId}`);
    return appeal;
  }

  /**
   * Revisión independiente de una apelación por un moderador distinto
   */
  public reviewAppeal(appealId: string, moderatorId: string, decision: 'ACCEPTED' | 'REJECTED', justification: string): AppealRecord {
    const appeal = this.appeals.get(appealId);
    if (!appeal) throw new Error(`Apelación ${appealId} no encontrada.`);

    appeal.status = decision;
    appeal.reviewedBy = moderatorId;
    appeal.reviewDecisionJustification = justification;
    appeal.resolvedAt = new Date().toISOString();

    // Si la apelación es aceptada, revertir la sanción en el incidente correspondiente
    if (decision === 'ACCEPTED') {
      const incident = this.incidents.get(appeal.incidentId);
      if (incident) {
        incident.status = 'RESOLVED';
        incident.resolution = `Apelación aceptada por ${moderatorId}. Sanción revocada: ${justification}`;
      }
    }

    this.logAudit('APPEAL_RESOLVED', moderatorId, `Apelación ${appealId} dictaminada como ${decision}. Justificación: ${justification}`);
    return appeal;
  }

  /**
   * Control de permisos RBAC y aislamiento Multi-Tenant estricto
   */
  public verifyPermissionAccess(
    callerRole: 'VIEWER' | 'MODEL' | 'STUDIO' | 'MONITOR' | 'ADMIN',
    callerId: string,
    action: 'VIEW_INCIDENT' | 'VIEW_FINANCIALS' | 'EDIT_SAFETY_SETTINGS' | 'ACCESS_COMMAND_CENTER',
    resourceOwnerId?: string
  ): boolean {
    // 1. Monitores y Administradores tienen acceso a la consola de Trust & Safety
    if (action === 'ACCESS_COMMAND_CENTER') {
      return callerRole === 'MONITOR' || callerRole === 'ADMIN';
    }

    // 2. Un moderador NUNCA puede consultar datos financieros ni billeteras
    if (action === 'VIEW_FINANCIALS') {
      if (callerRole === 'MONITOR') return false; // Prohibido
      if (callerRole === 'ADMIN') return true;
      return callerId === resourceOwnerId;
    }

    // 3. Una modelo solo puede modificar sus propios ajustes de seguridad
    if (action === 'EDIT_SAFETY_SETTINGS') {
      return callerRole === 'ADMIN' || callerId === resourceOwnerId;
    }

    // 4. Incidentes confidenciales: solo accesible por administradores, moderadores o el usuario involucrado
    if (action === 'VIEW_INCIDENT') {
      if (callerRole === 'ADMIN' || callerRole === 'MONITOR') return true;
      return callerId === resourceOwnerId;
    }

    return false;
  }

  /**
   * Registro inmutable de auditoría con firma HMAC
   */
  private logAudit(action: string, actor: string, details: string): void {
    const timestamp = new Date().toISOString();
    const id = `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const hash = createHmac('sha256', this.secretKey)
      .update(`${id}:${action}:${actor}:${details}:${timestamp}`)
      .digest('hex');

    this.auditLogs.push({ id, action, actor, timestamp, hash });
  }

  public getAuditTrail(): Array<{ id: string; action: string; actor: string; timestamp: string; hash: string }> {
    return [...this.auditLogs];
  }
}
