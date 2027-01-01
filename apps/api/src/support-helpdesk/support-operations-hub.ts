/**
 * apps/api/src/support-helpdesk/support-operations-hub.ts
 * Centro de Ayuda (12 categorías), gestión operativa de tickets con notas internas ocultas,
 * reclamaciones financieras sandbox sin alterar saldos, notificaciones desacopladas y métricas reales.
 */

import { randomUUID } from 'node:crypto';
import type { AuthSessionPayload } from '../auth/types.ts';
import {
  TransactionalEmailService,
  type EmailRecipientRole,
} from '../notifications/email-transport.ts';

export type HelpCenterCategory =
  | 'REGISTRO_ACCESO'
  | 'VERIFICACION_IDENTIDAD'
  | 'RECUPERACION_CONTRASENA'
  | 'CONFIGURACION_PERFIL'
  | 'BILLETERA_TOKENS'
  | 'PAGOS_TRANSACCIONES'
  | 'SUSCRIPCIONES'
  | 'SALAS_PUBLICAS_PRIVADAS'
  | 'MODELOS_ESTUDIOS'
  | 'SEGURIDAD_PRIVACIDAD'
  | 'REPORTES_DENUNCIAS'
  | 'PROBLEMAS_TECNICOS';

export interface HelpCenterArticle {
  articleId: string;
  title: string;
  description: string;
  category: HelpCenterCategory;
  content: string;
  updatedAt: string;
  published: boolean;
}

export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'WAITING_USER' | 'ESCALATED' | 'RESOLVED' | 'CLOSED';
export type TicketPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL';

export interface TicketReply {
  replyId: string;
  authorId: string;
  authorRole: string;
  message: string;
  createdAt: string;
}

export interface InternalNote {
  noteId: string;
  authorId: string;
  authorRole: string;
  note: string;
  createdAt: string;
}

export interface TicketAttachment {
  attachmentId: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
}

export interface SupportTicketRecord {
  ticketId: string;
  requesterId: string;
  requesterRole: AuthSessionPayload['role'];
  studioId?: string;
  category: HelpCenterCategory;
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  assigneeId?: string;
  replies: TicketReply[];
  internalNotes: InternalNote[];
  attachments: TicketAttachment[];
  createdAtMs: number;
  firstResponseAtMs?: number;
  resolvedAtMs?: number;
  updatedAt: string;
}

export interface FinancialClaimRecord {
  claimId: string;
  requesterId: string;
  transactionId: string;
  reason: string;
  evidenceRef?: string;
  assigneeId?: string;
  reviewStatus: 'PENDING' | 'UNDER_REVIEW' | 'APPROVED_SANDBOX_ADJUSTMENT' | 'REJECTED';
  decisionNotes?: string;
  resolvedAt?: string;
  createdAt: string;
}

const HELP_ARTICLES: HelpCenterArticle[] = [
  { articleId: 'hc-1', title: 'Registro y acceso seguro', description: 'Cómo crear cuenta y validar mayoría de edad (+18).', category: 'REGISTRO_ACCESO', content: 'Usa un correo válido, contraseña de al menos 10 caracteres y acepta explícitamente Privacidad y Términos.', updatedAt: '2026-12-30T00:00:00Z', published: true },
  { articleId: 'hc-2', title: 'Verificación de identidad (KYC)', description: 'Requisitos de verificación 18+ para modelos y estudios.', category: 'VERIFICACION_IDENTIDAD', content: 'Completa la verificación biométrica y documental en el proveedor autorizado sin enviar fotos por chat.', updatedAt: '2026-12-30T00:00:00Z', published: true },
  { articleId: 'hc-3', title: 'Recuperación de contraseña', description: 'Cómo restablecer tu acceso de forma segura.', category: 'RECUPERACION_CONTRASENA', content: 'Solicita el enlace temporal de un solo uso desde la ventana de inicio de sesión.', updatedAt: '2026-12-30T00:00:00Z', published: true },
  { articleId: 'hc-4', title: 'Configuración de perfil', description: 'Privacidad, idioma y datos visibles.', category: 'CONFIGURACION_PERFIL', content: 'Configura tu nombre artístico, privacidad VIP y preferencias desde tu panel.', updatedAt: '2026-12-30T00:00:00Z', published: true },
  { articleId: 'hc-5', title: 'Billetera y tokens', description: 'Consulta de saldo, movimientos y uso de tokens.', category: 'BILLETERA_TOKENS', content: 'Revisa tus movimientos autorizados desde Mi Billetera.', updatedAt: '2026-12-30T00:00:00Z', published: true },
  { articleId: 'hc-6', title: 'Pagos y transacciones', description: 'Estado de operaciones y comprobantes.', category: 'PAGOS_TRANSACCIONES', content: 'Todas las operaciones pasan por pasarelas alojadas y verificación en backend.', updatedAt: '2026-12-30T00:00:00Z', published: true },
  { articleId: 'hc-7', title: 'Suscripciones', description: 'Activación, renovación y cancelación.', category: 'SUSCRIPCIONES', content: 'Gestiona tus suscripciones vigentes y cancela en cualquier momento.', updatedAt: '2026-12-30T00:00:00Z', published: true },
  { articleId: 'hc-8', title: 'Salas públicas y privadas', description: 'Reglas de ingreso y privacidad.', category: 'SALAS_PUBLICAS_PRIVADAS', content: 'Las salas privadas requieren autorización expresa y saldo suficiente.', updatedAt: '2026-12-30T00:00:00Z', published: true },
  { articleId: 'hc-9', title: 'Modelos y estudios', description: 'Asociación autorizada y permisos de estudio.', category: 'MODELOS_ESTUDIOS', content: 'Las modelos conservan control de sus permisos y privacidad frente a estudios.', updatedAt: '2026-12-30T00:00:00Z', published: true },
  { articleId: 'hc-10', title: 'Seguridad y privacidad', description: 'Protección de cuenta y bloqueo de usuarios.', category: 'SEGURIDAD_PRIVACIDAD', content: 'Bloquea cuentas abusivas y oculta tu insignia VIP en salas públicas cuando desees.', updatedAt: '2026-12-30T00:00:00Z', published: true },
  { articleId: 'hc-11', title: 'Reportes y denuncias', description: 'Cómo reportar acoso, suplantación o fraude.', category: 'REPORTES_DENUNCIAS', content: 'Envía una denuncia con categoría y descripción; nuestro equipo de Trust & Safety la revisará.', updatedAt: '2026-12-30T00:00:00Z', published: true },
  { articleId: 'hc-12', title: 'Problemas técnicos', description: 'Diagnóstico básico de audio, video y conexión.', category: 'PROBLEMAS_TECNICOS', content: 'Verifica permisos de cámara/micrófono y estabilidad de red antes de iniciar.', updatedAt: '2026-12-30T00:00:00Z', published: true },
];

export class SupportOperationsHub {
  private readonly tickets = new Map<string, SupportTicketRecord>();
  private readonly claims = new Map<string, FinancialClaimRecord>();
  private readonly emailService: TransactionalEmailService;

  constructor(emailService?: TransactionalEmailService) {
    this.emailService = emailService ?? new TransactionalEmailService();
  }

  public listHelpCenterArticles(category?: HelpCenterCategory): HelpCenterArticle[] {
    return HELP_ARTICLES.filter((a) => a.published && (!category || a.category === category));
  }

  public async createTicket(
    session: AuthSessionPayload | undefined,
    input: {
      category: HelpCenterCategory;
      subject: string;
      description: string;
      priority?: TicketPriority;
      studioId?: string;
      attachments?: TicketAttachment[];
    },
  ): Promise<{ status: number; ticket?: SupportTicketRecord; error?: string }> {
    if (!session?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (!input.subject || input.subject.trim().length < 3 || !input.description || input.description.trim().length < 5) {
      return { status: 400, error: 'INVALID_TICKET_INPUT' };
    }

    const nowMs = Date.now();
    const ticketId = `tkt_${randomUUID().slice(0, 10)}`;
    const record: SupportTicketRecord = {
      ticketId,
      requesterId: session.userId,
      requesterRole: session.role,
      studioId: input.studioId,
      category: input.category,
      subject: input.subject.trim(),
      description: input.description.trim(),
      priority: input.priority ?? 'NORMAL',
      status: 'OPEN',
      replies: [],
      internalNotes: [],
      attachments: input.attachments ?? [],
      createdAtMs: nowMs,
      updatedAt: new Date(nowMs).toISOString(),
    };
    this.tickets.set(ticketId, record);

    await this.notify(session.email, session.role, session.username, `sup_create_${ticketId}`, `Ticket ${ticketId} creado`, 'Tu solicitud de soporte fue registrada.');
    return { status: 201, ticket: this.sanitizeForActor(record, session) };
  }

  public getTicket(
    session: AuthSessionPayload | undefined,
    ticketId: string,
  ): { status: number; ticket?: SupportTicketRecord; error?: string } {
    if (!session?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    const t = this.tickets.get(ticketId);
    if (!t) return { status: 404, error: 'TICKET_NOT_FOUND' };

    const isAdmin = session.role === 'ADMIN' || session.role === 'SUPER_ADMIN';
    const isMod = session.role === 'MODERATOR';
    const isOwner = t.requesterId === session.userId;
    const isSameStudio = session.role === 'STUDIO' && Boolean(t.studioId && t.studioId === session.userId);

    if (!isAdmin && !isMod && !isOwner && !isSameStudio) {
      return { status: 403, error: 'FORBIDDEN_FOREIGN_TICKET' };
    }
    if (isMod && (t.category === 'PAGOS_TRANSACCIONES' || t.category === 'BILLETERA_TOKENS')) {
      return { status: 403, error: 'FORBIDDEN_FINANCIAL_TICKET_FOR_MODERATOR' };
    }

    return { status: 200, ticket: this.sanitizeForActor(t, session) };
  }

  public getAttachment(
    session: AuthSessionPayload | undefined,
    ticketId: string,
    attachmentId: string,
  ): { status: number; attachment?: TicketAttachment; error?: string } {
    const check = this.getTicket(session, ticketId);
    if (check.status !== 200 || !check.ticket) return { status: check.status, error: check.error };
    const att = check.ticket.attachments.find((a) => a.attachmentId === attachmentId);
    if (!att) return { status: 404, error: 'ATTACHMENT_NOT_FOUND' };
    return { status: 200, attachment: { ...att } };
  }

  public async replyToTicket(
    session: AuthSessionPayload | undefined,
    ticketId: string,
    message: string,
  ): Promise<{ status: number; ticket?: SupportTicketRecord; error?: string }> {
    const check = this.getTicket(session, ticketId);
    if (check.status !== 200) return check;
    if (!message || !message.trim()) return { status: 400, error: 'EMPTY_REPLY' };

    const t = this.tickets.get(ticketId)!;
    const nowMs = Date.now();
    if (!t.firstResponseAtMs && session!.userId !== t.requesterId) {
      t.firstResponseAtMs = nowMs;
    }
    t.replies.push({
      replyId: `rep_${randomUUID().slice(0, 8)}`,
      authorId: session!.userId,
      authorRole: session!.role,
      message: message.trim(),
      createdAt: new Date(nowMs).toISOString(),
    });
    t.updatedAt = new Date(nowMs).toISOString();
    await this.notify('support@sandbox.internal', 'ADMIN', 'Soporte', `sup_reply_${t.replies.length}_${ticketId}`, `Nueva respuesta en ${ticketId}`, 'Se registró una actualización en el ticket.');
    return { status: 200, ticket: this.sanitizeForActor(t, session!) };
  }

  public addInternalNote(
    actorSession: AuthSessionPayload | undefined,
    ticketId: string,
    note: string,
  ): { status: number; ticket?: SupportTicketRecord; error?: string } {
    if (!actorSession?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (actorSession.role !== 'ADMIN' && actorSession.role !== 'SUPER_ADMIN' && actorSession.role !== 'MODERATOR') {
      return { status: 403, error: 'FORBIDDEN_INTERNAL_NOTES' };
    }
    const t = this.tickets.get(ticketId);
    if (!t) return { status: 404, error: 'TICKET_NOT_FOUND' };
    t.internalNotes.push({
      noteId: `note_${randomUUID().slice(0, 8)}`,
      authorId: actorSession.userId,
      authorRole: actorSession.role,
      note,
      createdAt: new Date().toISOString(),
    });
    t.updatedAt = new Date().toISOString();
    return { status: 200, ticket: this.sanitizeForActor(t, actorSession) };
  }

  public async updateTicketAdmin(
    actorSession: AuthSessionPayload | undefined,
    ticketId: string,
    patch: { status?: TicketStatus; priority?: TicketPriority; assigneeId?: string },
  ): Promise<{ status: number; ticket?: SupportTicketRecord; error?: string }> {
    if (!actorSession?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (actorSession.role !== 'ADMIN' && actorSession.role !== 'SUPER_ADMIN') {
      return { status: 403, error: 'FORBIDDEN_ADMIN_ACTION' };
    }
    const t = this.tickets.get(ticketId);
    if (!t) return { status: 404, error: 'TICKET_NOT_FOUND' };
    if (patch.status === 'ESCALATED' && t.priority !== 'CRITICAL' && actorSession.role !== 'SUPER_ADMIN') {
      // Permitir escalación a SUPER_ADMIN
    }
    if (patch.status) t.status = patch.status;
    if (patch.priority) t.priority = patch.priority;
    if (patch.assigneeId) t.assigneeId = patch.assigneeId;
    if (patch.status === 'RESOLVED' || patch.status === 'CLOSED') {
      t.resolvedAtMs = t.resolvedAtMs ?? Date.now();
    }
    t.updatedAt = new Date().toISOString();
    await this.notify('user@sandbox.internal', t.requesterRole, 'Usuario', `sup_upd_${ticketId}_${t.status}`, `Actualización de ticket ${ticketId}`, `Estado actualizado a ${t.status}.`);
    return { status: 200, ticket: this.sanitizeForActor(t, actorSession) };
  }

  public submitFinancialClaim(
    session: AuthSessionPayload | undefined,
    input: { transactionId: string; reason: string; evidenceRef?: string },
  ): { status: number; claim?: FinancialClaimRecord; error?: string } {
    if (!session?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (!input.transactionId || !input.reason) return { status: 400, error: 'INVALID_CLAIM_INPUT' };
    const claim: FinancialClaimRecord = {
      claimId: `clm_${randomUUID().slice(0, 10)}`,
      requesterId: session.userId,
      transactionId: input.transactionId,
      reason: input.reason,
      evidenceRef: input.evidenceRef,
      reviewStatus: 'PENDING',
      createdAt: new Date().toISOString(),
    };
    this.claims.set(claim.claimId, claim);
    return { status: 201, claim: { ...claim } };
  }

  public decideFinancialClaim(
    actorSession: AuthSessionPayload | undefined,
    claimId: string,
    reviewStatus: 'APPROVED_SANDBOX_ADJUSTMENT' | 'REJECTED',
    decisionNotes: string,
  ): { status: number; claim?: FinancialClaimRecord; error?: string } {
    if (!actorSession?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (actorSession.role !== 'ADMIN' && actorSession.role !== 'SUPER_ADMIN') {
      return { status: 403, error: 'FORBIDDEN_FINANCIAL_CLAIM_DECISION' };
    }
    const c = this.claims.get(claimId);
    if (!c) return { status: 404, error: 'CLAIM_NOT_FOUND' };
    c.reviewStatus = reviewStatus;
    c.decisionNotes = decisionNotes;
    c.assigneeId = actorSession.userId;
    c.resolvedAt = new Date().toISOString();
    return { status: 200, claim: { ...c } };
  }

  public getOperationalMetrics(actorSession: AuthSessionPayload | undefined): {
    status: number;
    metrics?: {
      openTickets: number;
      pendingTickets: number;
      criticalTickets: number;
      resolvedTickets: number;
      escalatedCount: number;
      avgFirstResponseMs: number;
      avgResolutionMs: number;
      byCategory: Record<string, number>;
      byRole: Record<string, number>;
    };
    error?: string;
  } {
    if (!actorSession?.userId) return { status: 401, error: 'UNAUTHORIZED' };
    if (actorSession.role !== 'ADMIN' && actorSession.role !== 'SUPER_ADMIN') {
      return { status: 403, error: 'FORBIDDEN_ROLE' };
    }
    const all = Array.from(this.tickets.values());
    const byCategory: Record<string, number> = {};
    const byRole: Record<string, number> = {};
    let respSum = 0;
    let respCount = 0;
    let resSum = 0;
    let resCount = 0;

    for (const t of all) {
      byCategory[t.category] = (byCategory[t.category] ?? 0) + 1;
      byRole[t.requesterRole] = (byRole[t.requesterRole] ?? 0) + 1;
      if (t.firstResponseAtMs) {
        respSum += t.firstResponseAtMs - t.createdAtMs;
        respCount += 1;
      }
      if (t.resolvedAtMs) {
        resSum += t.resolvedAtMs - t.createdAtMs;
        resCount += 1;
      }
    }

    return {
      status: 200,
      metrics: {
        openTickets: all.filter((t) => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length,
        pendingTickets: all.filter((t) => t.status === 'WAITING_USER').length,
        criticalTickets: all.filter((t) => t.priority === 'CRITICAL').length,
        resolvedTickets: all.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED').length,
        escalatedCount: all.filter((t) => t.status === 'ESCALATED').length,
        avgFirstResponseMs: respCount ? Math.round(respSum / respCount) : 0,
        avgResolutionMs: resCount ? Math.round(resSum / resCount) : 0,
        byCategory,
        byRole,
      },
    };
  }

  private sanitizeForActor(t: SupportTicketRecord, actor: AuthSessionPayload): SupportTicketRecord {
    const canSeeInternal = actor.role === 'ADMIN' || actor.role === 'SUPER_ADMIN' || actor.role === 'MODERATOR';
    return {
      ...t,
      replies: [...t.replies],
      internalNotes: canSeeInternal ? [...t.internalNotes] : [],
      attachments: [...t.attachments],
    };
  }

  private async notify(
    to: string,
    role: EmailRecipientRole,
    name: string,
    eventId: string,
    subject: string,
    summary: string,
  ): Promise<void> {
    await this.emailService.sendTransactionalEmail({
      eventId,
      to,
      recipientRole: role,
      recipientName: name,
      template: 'SECURITY_ALERT',
      subject,
      bodySummary: summary,
    });
  }
}
