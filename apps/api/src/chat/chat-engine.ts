import type {
  ChatMessage,
  ChatReport,
  CreateReportInput,
  ModerationStatus,
  MuteRecord,
  RateLimitConfig,
  SendMessageInput,
} from './types.ts';

export class ChatEngine {
  private mutes: Map<string, MuteRecord> = new Map(); // key: `${roomId}:${userId}`
  private messageTimestamps: Map<string, number[]> = new Map(); // key: `${roomId}:${userId}`
  private reports: Map<string, ChatReport> = new Map();
  private auditLog: Array<{ timestamp: string; action: string; details: Record<string, unknown> }> = [];

  private rateLimitConfig: RateLimitConfig;

  // Lista de términos críticos con tolerancia cero (bloqueo automático e inmediato)
  private static readonly CRITICAL_TERMS: RegExp[] = [
    /\b(menor|menores|niño|niña|niñxs|underage|pedofil|cp)\b/i,
    /\b(suicid|matar|violacion|violar|coaccion)\b/i,
    /\b(doxx|tarjeta\s+de\s+credito|cvv|cedula|identidad)\b/i,
  ];

  // Términos sospechosos que ameritan alerta y revisión (flag) sin descartar de inmediato
  private static readonly SUSPICIOUS_TERMS: RegExp[] = [
    /\b(whatsapp|telegram|tlgr|wpp|inbox\s+privado|contactame\s+fuera)\b/i,
    /\b(estafa|scam|hack|droga|extorsion)\b/i,
  ];

  constructor(rateLimitConfig?: Partial<RateLimitConfig>) {
    this.rateLimitConfig = {
      maxMessages: rateLimitConfig?.maxMessages ?? 5,
      windowMs: rateLimitConfig?.windowMs ?? 10_000,
    };
  }

  /**
   * Sanitiza contenido contra inyecciones XSS y limita tamaño.
   */
  public sanitizeContent(content: string): string {
    return content
      .trim()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Evalúa contenido con base en políticas de protección y seguridad.
   */
  public evaluateContent(content: string): { status: ModerationStatus; reason?: string } {
    const raw = content.toLowerCase();

    for (const pattern of ChatEngine.CRITICAL_TERMS) {
      if (pattern.test(raw)) {
        return {
          status: 'BLOCKED',
          reason: 'Violación crítica de políticas de seguridad y protección integral.',
        };
      }
    }

    for (const pattern of ChatEngine.SUSPICIOUS_TERMS) {
      if (pattern.test(raw)) {
        return {
          status: 'FLAGGED',
          reason: 'Contenido marcado preventivamente por sospecha de conducta inapropiada o contacto no autorizado.',
        };
      }
    }

    return { status: 'ALLOWED' };
  }

  /**
   * Verifica y actualiza límites de frecuencia (rate limit) para espectadores.
   */
  public checkRateLimit(roomId: string, userId: string, role: string): boolean {
    if (role === 'MODEL' || role === 'ADMIN') {
      return true; // Creadores y administradores no se bloquean por flood en su sala
    }

    const key = `${roomId}:${userId}`;
    const now = Date.now();
    const timestamps = this.messageTimestamps.get(key) || [];
    const validTimestamps = timestamps.filter(t => now - t < this.rateLimitConfig.windowMs);

    if (validTimestamps.length >= this.rateLimitConfig.maxMessages) {
      return false;
    }

    validTimestamps.push(now);
    this.messageTimestamps.set(key, validTimestamps);
    return true;
  }

  /**
   * Silencia a un usuario en una sala específica por un período en minutos.
   */
  public muteUser(roomId: string, userId: string, durationMinutes: number, reason: string, mutedBy: string): MuteRecord {
    const key = `${roomId}:${userId}`;
    const mutedUntil = Date.now() + Math.max(1, durationMinutes) * 60_000;
    const record: MuteRecord = {
      userId,
      roomId,
      mutedUntil,
      reason,
      mutedBy,
    };
    this.mutes.set(key, record);
    this.recordAudit('USER_MUTED', { roomId, userId, mutedUntil, reason, mutedBy });
    return record;
  }

  /**
   * Remueve el silencio de un usuario en una sala.
   */
  public unmuteUser(roomId: string, userId: string): boolean {
    const key = `${roomId}:${userId}`;
    const deleted = this.mutes.delete(key);
    if (deleted) {
      this.recordAudit('USER_UNMUTED', { roomId, userId });
    }
    return deleted;
  }

  /**
   * Verifica si un usuario está actualmente en silencio en una sala.
   */
  public isUserMuted(roomId: string, userId: string): boolean {
    const key = `${roomId}:${userId}`;
    const record = this.mutes.get(key);
    if (!record) return false;

    if (Date.now() > record.mutedUntil) {
      this.mutes.delete(key);
      return false;
    }
    return true;
  }

  /**
   * Procesa y valida el envío de un mensaje de chat.
   */
  public processMessage(input: SendMessageInput): { message?: ChatMessage; error?: string; status: number } {
    if (!input.content || input.content.trim().length === 0) {
      return { error: 'El contenido del mensaje no puede estar vacío.', status: 400 };
    }

    if (input.content.length > 300) {
      return { error: 'El mensaje excede el límite permitido de 300 caracteres.', status: 400 };
    }

    if (this.isUserMuted(input.roomId, input.senderId)) {
      return { error: 'El usuario se encuentra temporalmente en silencio en esta sala.', status: 403 };
    }

    if (!this.checkRateLimit(input.roomId, input.senderId, input.senderRole)) {
      return { error: 'Límite de frecuencia excedido. Por favor espere unos segundos antes de enviar más mensajes.', status: 429 };
    }

    const sanitized = this.sanitizeContent(input.content);
    const evalResult = this.evaluateContent(input.content);

    if (evalResult.status === 'BLOCKED') {
      this.recordAudit('MESSAGE_BLOCKED', {
        roomId: input.roomId,
        senderId: input.senderId,
        reason: evalResult.reason,
      });

      // Crear automáticamente reporte interno para revisión humana de incidentes graves
      this.createReport({
        roomId: input.roomId,
        reportedUserId: input.senderId,
        reporterUserId: 'SYSTEM_AUTOMOD',
        reason: 'ILLEGAL_CONTENT',
        notes: `Bloqueo automático: ${evalResult.reason}`,
      });

      return { error: evalResult.reason, status: 422 };
    }

    const msg: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      roomId: input.roomId,
      senderId: input.senderId,
      senderUsername: input.senderUsername,
      senderRole: input.senderRole,
      type: input.type ?? 'TEXT',
      content: sanitized,
      createdAt: new Date().toISOString(),
      moderationStatus: evalResult.status,
      moderationReason: evalResult.reason,
      tipAmount: input.tipAmount,
    };

    return { message: msg, status: 201 };
  }

  /**
   * Registra un reporte de usuario o generado por sistema.
   */
  public createReport(input: CreateReportInput): ChatReport {
    const report: ChatReport = {
      id: `rep_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      roomId: input.roomId,
      messageId: input.messageId,
      reportedUserId: input.reportedUserId,
      reporterUserId: input.reporterUserId,
      reason: input.reason,
      notes: input.notes,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    this.reports.set(report.id, report);
    this.recordAudit('REPORT_CREATED', {
      reportId: report.id,
      roomId: report.roomId,
      reason: report.reason,
      reportedUserId: report.reportedUserId,
    });
    return report;
  }

  /**
   * Lista los reportes en estado pendiente para moderadores humanos.
   */
  public getPendingReports(): ChatReport[] {
    return Array.from(this.reports.values()).filter(r => r.status === 'PENDING');
  }

  /**
   * Procesa la revisión humana de un reporte.
   */
  public reviewReport(
    reportId: string,
    reviewerId: string,
    action: 'ACTIONED' | 'DISMISSED',
    actionDetails?: string,
  ): ChatReport | null {
    const report = this.reports.get(reportId);
    if (!report) return null;

    report.status = action === 'ACTIONED' ? 'REVIEWED_ACTIONED' : 'REVIEWED_DISMISSED';
    report.reviewedAt = new Date().toISOString();
    report.reviewedBy = reviewerId;
    report.actionTaken = actionDetails;

    this.recordAudit('REPORT_REVIEWED', {
      reportId,
      reviewerId,
      action,
      actionDetails,
    });

    return report;
  }

  /**
   * Obtiene la bitácora de auditoría interna de moderación.
   */
  public getAuditLog() {
    return [...this.auditLog];
  }

  private recordAudit(action: string, details: Record<string, unknown>) {
    this.auditLog.push({
      timestamp: new Date().toISOString(),
      action,
      details,
    });
  }
}
