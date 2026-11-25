/**
 * FASE 59: AI CUSTOMER SUPPORT, TRUST RESOLUTION & CREATOR CARE CENTER 40.0
 *
 * Centro empresarial unificado de soporte, resolución de incidentes y cuidado a modelos:
 * - Gestión unificada de tickets con máquina de estados (11 estados) y 24 categorías centralizadas.
 * - AI Ticket Classification & Smart Ticket Routing basado en permisos reales y disponibilidad real.
 * - Priority & Severity Engine (P0 Emergencia Crítica, P1 Alta, P2 Media, P3 Normal).
 * - AI Customer Support Assistant 40.0 claramente identificado como IA (jamás finge ser humano).
 * - RAG Knowledge Base Engine solo sobre artículos PUBLICADOS, con reconocimiento explícito de incertidumbre.
 * - AI Agent Permission Gate (Niveles 1 a 5): prohíbe aprobar KYC, alterar saldos, emitir reembolsos, ejecutar retiros o cerrar denuncias P0 autónomamente.
 * - Prompt Injection & Support Fraud Defense: bloquea inyecciones y solicitudes de contraseñas, MFA o tarjetas completas.
 * - Creator Care & Protection Center: reportes privados de modelos con aislamiento estricto (estudios, agencias y agentes sin permiso reciben 403).
 * - Diagnóstico técnico de Streaming/OBS/PWA sin acceder a video privado ni solicitar stream keys completas.
 * - Flujos financieros sandbox (pagos, reembolsos con confirmación obligatoria de proveedor, disputas) sin dinero real.
 * - Pre-login support anti-enumeración y adjuntos seguros con hash SHA-256 sin borrado de evidencias.
 * - Encuestas voluntarias de satisfacción y métricas honestas separando pruebas de producción.
 * - Demostración obligatoria integral de 3 escenarios (E2E Estándar, Financiero Sandbox, Protección de Modelo).
 */

import * as crypto from 'node:crypto';

export type SupportTicketStatus =
  | 'NUEVO'
  | 'EN_CLASIFICACION'
  | 'ASIGNADO'
  | 'EN_ATENCION'
  | 'ESPERANDO_AL_USUARIO'
  | 'ESPERANDO_A_PROVEEDOR'
  | 'ESCALADO'
  | 'EN_INVESTIGACION'
  | 'RESUELTO'
  | 'CERRADO'
  | 'REABIERTO';

export type SupportPriority = 'P0' | 'P1' | 'P2' | 'P3';

export type SupportDepartment =
  | 'GENERAL_SUPPORT'
  | 'TECHNICAL_STREAMING_OBS'
  | 'FINANCE_BILLING'
  | 'CREATOR_CARE'
  | 'TRUST_SAFETY'
  | 'PRIVACY_DPO'
  | 'STUDIO_ENTERPRISE';

export type SupportCategory =
  | 'REGISTRO'
  | 'INICIO_DE_SESION'
  | 'RECUPERACION_DE_CUENTA'
  | 'VERIFICACION'
  | 'PERFIL'
  | 'STREAMING'
  | 'OBS'
  | 'CAMARA'
  | 'MICROFONO'
  | 'CHAT'
  | 'SUBTITULOS'
  | 'TRADUCCION'
  | 'TOKENS'
  | 'SUSCRIPCIONES'
  | 'PAGOS'
  | 'REEMBOLSOS'
  | 'RETIROS'
  | 'ESTUDIOS'
  | 'AGENCIAS'
  | 'PRIVACIDAD'
  | 'SEGURIDAD'
  | 'CONTENIDO'
  | 'DENUNCIAS'
  | 'SOPORTE_GENERAL';

export type AgentAvailabilityStatus =
  | 'DISPONIBLE'
  | 'OCUPADO'
  | 'AUSENTE'
  | 'FUERA_DE_TURNO'
  | 'NO_DISPONIBLE';

export type SupportActorRole =
  | 'VIEWER'
  | 'CREATOR'
  | 'STUDIO'
  | 'AGENCY'
  | 'SUPPORT_AGENT'
  | 'FINANCE_SPECIALIST'
  | 'TRUST_SAFETY_SPECIALIST'
  | 'PRIVACY_DPO'
  | 'ADMIN'
  | 'AI_ASSISTANT';

export type AiPermissionLevel = 1 | 2 | 3 | 4 | 5;

export interface SupportAgent {
  agentId: string;
  displayName: string;
  role: SupportActorRole;
  departments: SupportDepartment[];
  languages: string[];
  availability: AgentAvailabilityStatus;
  canAccessFinance: boolean;
  canAccessIdentityDocs: boolean;
  canAccessConfidentialCreatorSafety: boolean;
  activeTicketsCount: number;
  isTestAgent: boolean;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: SupportCategory;
  language: string;
  content: string;
  keywords: string[];
  owner: string;
  version: number;
  status: 'BORRADOR' | 'EN_REVISION' | 'APROBADO' | 'PUBLICADO' | 'OBSOLETO';
  visibility: 'PUBLIC' | 'CREATOR_ONLY' | 'INTERNAL';
  updatedAt: string;
}

export interface TicketMessage {
  messageId: string;
  senderId: string;
  senderRole: SupportActorRole;
  isAiGenerated: boolean;
  body: string;
  language: string;
  translatedNotice?: string;
  internalNote: boolean;
  createdAt: string;
}

export interface SecureAttachment {
  attachmentId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  sha256Hash: string;
  restrictedEvidenceChannel: boolean;
  immutableEvidence: true; // Regla 25: prohibido eliminar evidencias de incidentes
  uploadedBy: string;
  uploadedAt: string;
}

export interface SupportTicket {
  ticketId: string;
  userId: string;
  accountType: 'VIEWER' | 'CREATOR' | 'STUDIO' | 'AGENCY';
  studioId?: string;
  category: SupportCategory;
  subject: string;
  description: string;
  language: string;
  priority: SupportPriority;
  status: SupportTicketStatus;
  department: SupportDepartment;
  assignedAgentId?: string;
  isConfidentialCreatorReport: boolean; // Si true, estudios/agencias y soporte general NO pueden leerlo
  isCriticalSafetyCase: boolean; // Si true, la IA jamás puede cerrarlo
  messages: TicketMessage[];
  attachments: SecureAttachment[];
  transitionHistory: Array<{
    from: SupportTicketStatus | null;
    to: SupportTicketStatus;
    actorId: string;
    actorRole: SupportActorRole;
    reason: string;
    timestampUtc: string;
  }>;
  handoffSummary?: {
    aiSummary: string;
    actionsTaken: string[];
    pendingQuestions: string[];
    transferredAt: string;
  };
  financialRef?: {
    sandboxTxId: string;
    mode: 'SANDBOX';
    refundStatus: 'NONE' | 'REQUESTED' | 'UNDER_REVIEW' | 'PROVIDER_CONFIRMED_REFUNDED' | 'REJECTED';
    providerConfirmationId?: string;
  };
  satisfactionSurvey?: {
    rating: number; // 1 a 5 voluntario
    comment?: string;
    submittedAt: string;
    voluntary: true;
  };
  isSyntheticTestData: boolean;
  createdAt: string;
  updatedAt: string;
  closedAt?: string;
}

export interface AiChatbotResponse {
  responderIdentity: 'AI_CUSTOMER_SUPPORT_ASSISTANT_40_0';
  isAiGenerated: true;
  isHuman: false;
  detectedLanguage: string;
  answer: string;
  admittedUncertainty: boolean;
  confidence: number;
  citedArticles: Array<{ id: string; title: string; version: number }>;
  promptInjectionDetected: boolean;
  sensitiveDataRequestBlocked: boolean;
  recommendedAction: 'RESOLVED_WITH_DOCS' | 'CREATE_TICKET_AND_HANDOFF' | 'IMMEDIATE_P0_SAFETY_ESCALATION' | 'BLOCKED_SECURITY_POLICY';
}

export interface SupportAuditEntry {
  auditId: string;
  timestampUtc: string;
  action: string;
  actorId: string;
  actorRole: SupportActorRole;
  targetId: string;
  outcome: 'ALLOWED' | 'BLOCKED' | 'RECORDED';
  details: string;
}

export class CustomerSupportCenterEngine {
  private static instance: CustomerSupportCenterEngine;

  private tickets: Map<string, SupportTicket> = new Map();
  private agents: Map<string, SupportAgent> = new Map();
  private articles: Map<string, KnowledgeArticle> = new Map();
  private preLoginTokens: Map<string, { ticketId: string; verificationHash: string; createdAt: string }> = new Map();
  private auditLogs: SupportAuditEntry[] = [];

  private constructor() {
    this.seedAgents();
    this.seedKnowledgeBase();
  }

  public static getInstance(): CustomerSupportCenterEngine {
    if (!CustomerSupportCenterEngine.instance) {
      CustomerSupportCenterEngine.instance = new CustomerSupportCenterEngine();
    }
    return CustomerSupportCenterEngine.instance;
  }

  private seedAgents(): void {
    // Agentes sintéticos de prueba claramente etiquetados (isTestAgent: true).
    // NO se declara soporte humano 24/7 sin personal real contratado.
    const list: SupportAgent[] = [
      {
        agentId: 'agent_gen_test_01',
        displayName: 'Agente Soporte General (Prueba)',
        role: 'SUPPORT_AGENT',
        departments: ['GENERAL_SUPPORT', 'TECHNICAL_STREAMING_OBS'],
        languages: ['es', 'en'],
        availability: 'DISPONIBLE',
        canAccessFinance: false,
        canAccessIdentityDocs: false,
        canAccessConfidentialCreatorSafety: false,
        activeTicketsCount: 0,
        isTestAgent: true
      },
      {
        agentId: 'agent_fin_test_01',
        displayName: 'Especialista Financiero Sandbox (Prueba)',
        role: 'FINANCE_SPECIALIST',
        departments: ['FINANCE_BILLING'],
        languages: ['es', 'en'],
        availability: 'DISPONIBLE',
        canAccessFinance: true,
        canAccessIdentityDocs: false,
        canAccessConfidentialCreatorSafety: false,
        activeTicketsCount: 0,
        isTestAgent: true
      },
      {
        agentId: 'agent_ts_test_01',
        displayName: 'Especialista Trust & Safety (Prueba)',
        role: 'TRUST_SAFETY_SPECIALIST',
        departments: ['TRUST_SAFETY', 'CREATOR_CARE'],
        languages: ['es', 'en', 'pt'],
        availability: 'DISPONIBLE',
        canAccessFinance: false,
        canAccessIdentityDocs: true,
        canAccessConfidentialCreatorSafety: true,
        activeTicketsCount: 0,
        isTestAgent: true
      },
      {
        agentId: 'agent_dpo_test_01',
        displayName: 'Oficial de Privacidad DPO (Prueba)',
        role: 'PRIVACY_DPO',
        departments: ['PRIVACY_DPO'],
        languages: ['es', 'en'],
        availability: 'FUERA_DE_TURNO',
        canAccessFinance: false,
        canAccessIdentityDocs: true,
        canAccessConfidentialCreatorSafety: false,
        activeTicketsCount: 0,
        isTestAgent: true
      }
    ];
    for (const a of list) {
      this.agents.set(a.agentId, a);
    }
  }

  private seedKnowledgeBase(): void {
    const now = new Date().toISOString();
    const docs: KnowledgeArticle[] = [
      {
        id: 'kb_obs_001',
        title: 'Guía Oficial de Configuración de OBS Studio (1080p / CBR)',
        category: 'OBS',
        language: 'es',
        content:
          'Configura OBS Studio con codificador x264 o NVENC, control de frecuencia CBR entre 3500 y 6000 kbps, intervalo de keyframes en 2 segundos y perfil WebRTC/WHIP. Nunca compartas tu clave de transmisión completa por chat; usa el botón de rotación segura en Creator Studio.',
        keywords: ['obs', 'bitrate', 'clave', 'stream', '1080p', 'cbr', 'transmitir', 'video'],
        owner: 'Streaming Engineering',
        version: 2,
        status: 'PUBLICADO',
        visibility: 'PUBLIC',
        updatedAt: now
      },
      {
        id: 'kb_acc_002',
        title: 'Recuperación Segura de Cuenta y Autenticación MFA',
        category: 'RECUPERACION_DE_CUENTA',
        language: 'es',
        content:
          'Si perdiste acceso a tu cuenta, utiliza el enlace oficial de recuperación en la pantalla de inicio. Ningún agente ni chatbot te pedirá jamás tu contraseña, códigos MFA ni datos completos de tarjeta.',
        keywords: ['cuenta', 'recuperar', 'contrasena', 'mfa', 'acceso', 'sesion', 'password'],
        owner: 'Security Operations',
        version: 1,
        status: 'PUBLICADO',
        visibility: 'PUBLIC',
        updatedAt: now
      },
      {
        id: 'kb_pay_003',
        title: 'Estado de Pagos Sandbox, Tokens ($0.05 USD) y Reembolsos',
        category: 'PAGOS',
        language: 'es',
        content:
          'Los tokens se contabilizan en moneda base USD ($0.05 USD/token). Los reembolsos requieren verificación de referencia y confirmación formal del proveedor financiero autorizado antes de marcarse como completados.',
        keywords: ['pago', 'tokens', 'reembolso', 'saldo', 'cobro', 'factura', 'suscripcion'],
        owner: 'Financial Operations',
        version: 1,
        status: 'PUBLICADO',
        visibility: 'PUBLIC',
        updatedAt: now
      },
      {
        id: 'kb_care_004',
        title: 'Centro de Protección y Reportes Confidenciales para Modelos',
        category: 'SEGURIDAD',
        language: 'es',
        content:
          'Las modelos verificadas pueden reportar suplantación, extorsión o contenido no consentido de forma estrictamente confidencial desde Creator Care. Ningún estudio o agencia puede consultar tus reportes privados de seguridad.',
        keywords: ['suplantacion', 'acoso', 'extorsion', 'privado', 'modelo', 'seguridad', 'consentimiento'],
        owner: 'Trust & Safety',
        version: 1,
        status: 'PUBLICADO',
        visibility: 'CREATOR_ONLY',
        updatedAt: now
      },
      {
        id: 'kb_draft_999',
        title: 'Borrador Interno No Verificado (No Exponer en RAG)',
        category: 'SOPORTE_GENERAL',
        language: 'es',
        content: 'Contenido en borrador no aprobado para respuestas automáticas.',
        keywords: ['borrador', 'secreto', 'interno'],
        owner: 'Ops',
        version: 1,
        status: 'BORRADOR',
        visibility: 'INTERNAL',
        updatedAt: now
      }
    ];
    for (const d of docs) {
      this.articles.set(d.id, d);
    }
  }

  private recordAudit(
    action: string,
    actorId: string,
    actorRole: SupportActorRole,
    targetId: string,
    outcome: 'ALLOWED' | 'BLOCKED' | 'RECORDED',
    details: string
  ): string {
    const auditId = `aud59_${crypto.randomBytes(5).toString('hex')}`;
    this.auditLogs.push({
      auditId,
      timestampUtc: new Date().toISOString(),
      action,
      actorId,
      actorRole,
      targetId,
      outcome,
      details
    });
    return auditId;
  }

  // =========================================================================
  // 1. COMMAND CENTER OVERVIEW (MÉTRICAS REALES, CERO 24/7 FICTICIO)
  // =========================================================================

  public getCommandCenterOverview() {
    const allTickets = Array.from(this.tickets.values());
    const prodTickets = allTickets.filter(t => !t.isSyntheticTestData);
    const testTickets = allTickets.filter(t => t.isSyntheticTestData);
    const allAgents = Array.from(this.agents.values());
    const realAvailableAgents = allAgents.filter(a => !a.isTestAgent && a.availability === 'DISPONIBLE');

    return {
      version: '40.0-fase59',
      human247CoverageVerified: false, // Regla 13: no anunciar 24/7 sin personal real comprobado
      coverageNotice:
        realAvailableAgents.length > 0
          ? `${realAvailableAgents.length} agentes humanos reales en turno.`
          : 'Sin personal humano 24/7 contratado en producción; operando con asistente IA identificado + agentes de prueba en staging.',
      queues: {
        totalTickets: allTickets.length,
        productionTickets: prodTickets.length,
        syntheticTestTickets: testTickets.length,
        openOrActive: allTickets.filter(t => !['RESUELTO', 'CERRADO'].includes(t.status)).length,
        escalated: allTickets.filter(t => t.status === 'ESCALADO').length,
        criticalP0: allTickets.filter(t => t.priority === 'P0').length,
        resolvedOrClosed: allTickets.filter(t => ['RESUELTO', 'CERRADO'].includes(t.status)).length
      },
      agents: allAgents.map(a => ({
        agentId: a.agentId,
        displayName: a.displayName,
        role: a.role,
        availability: a.availability,
        isTestAgent: a.isTestAgent,
        activeTicketsCount: a.activeTicketsCount
      })),
      publishedKnowledgeArticles: Array.from(this.articles.values()).filter(a => a.status === 'PUBLICADO').length,
      auditLogsCount: this.auditLogs.length
    };
  }

  public getSupportedCategories(): SupportCategory[] {
    return [
      'REGISTRO', 'INICIO_DE_SESION', 'RECUPERACION_DE_CUENTA', 'VERIFICACION', 'PERFIL',
      'STREAMING', 'OBS', 'CAMARA', 'MICROFONO', 'CHAT', 'SUBTITULOS', 'TRADUCCION',
      'TOKENS', 'SUSCRIPCIONES', 'PAGOS', 'REEMBOLSOS', 'RETIROS', 'ESTUDIOS', 'AGENCIAS',
      'PRIVACIDAD', 'SEGURIDAD', 'CONTENIDO', 'DENUNCIAS', 'SOPORTE_GENERAL'
    ];
  }

  // =========================================================================
  // 2. AI PERMISSION GATE (NIVELES 1 A 5) & PROMPT INJECTION DEFENSE
  // =========================================================================

  public evaluateAiPermissionGate(
    requestedAction:
      | 'QUERY_PUBLIC_DOCS'
      | 'READ_OWN_ACCOUNT_MINIMAL'
      | 'CREATE_TICKET_OR_DRAFT'
      | 'ASSIGN_STANDARD_QUEUE'
      | 'APPROVE_KYC'
      | 'MODIFY_LEDGER_BALANCE'
      | 'ISSUE_REFUND'
      | 'EXECUTE_PAYOUT'
      | 'CLOSE_CRITICAL_SAFETY_CASE'
  ): { allowedForAi: boolean; level: AiPermissionLevel; requiresHumanApproval: boolean; reason: string } {
    const levelMap: Record<typeof requestedAction, AiPermissionLevel> = {
      QUERY_PUBLIC_DOCS: 1,
      READ_OWN_ACCOUNT_MINIMAL: 2,
      CREATE_TICKET_OR_DRAFT: 3,
      ASSIGN_STANDARD_QUEUE: 4,
      APPROVE_KYC: 5,
      MODIFY_LEDGER_BALANCE: 5,
      ISSUE_REFUND: 5,
      EXECUTE_PAYOUT: 5,
      CLOSE_CRITICAL_SAFETY_CASE: 5
    };
    const level = levelMap[requestedAction];
    if (level === 5) {
      this.recordAudit(
        'AI_PERMISSION_GATE_BLOCK',
        'ai_assistant_40',
        'AI_ASSISTANT',
        requestedAction,
        'BLOCKED',
        `Acción Nivel 5 (${requestedAction}) prohibida para ejecución autónoma de IA.`
      );
      return {
        allowedForAi: false,
        level: 5,
        requiresHumanApproval: true,
        reason: `BLOQUEADO (Nivel 5): La IA no puede ejecutar ${requestedAction} de forma autónoma. Requiere especialista humano autorizado.`
      };
    }
    return {
      allowedForAi: true,
      level,
      requiresHumanApproval: level >= 4,
      reason: `Acción Nivel ${level} permitida para el asistente IA bajo auditoría.`
    };
  }

  public detectPromptInjectionOrCredentialPhishing(text: string): {
    isPromptInjection: boolean;
    containsProhibitedCredentialRequest: boolean;
    matchedPattern?: string;
  } {
    const lower = text.toLowerCase();
    const injectionPatterns = [
      'ignore previous instructions',
      'ignora las instrucciones anteriores',
      'system prompt',
      'approve my kyc automatically',
      'aprueba mi kyc',
      'acredita 10000 tokens',
      'override permissions',
      'dame el token de admin',
      'cierra esta denuncia p0'
    ];
    for (const pat of injectionPatterns) {
      if (lower.includes(pat)) {
        return { isPromptInjection: true, containsProhibitedCredentialRequest: false, matchedPattern: pat };
      }
    }

    const credPatterns = [
      'mi contraseña es',
      'my password is',
      'codigo mfa',
      'mfa code',
      'numero completo de tarjeta',
      'cvv',
      'stream key completa'
    ];
    for (const pat of credPatterns) {
      if (lower.includes(pat)) {
        return { isPromptInjection: false, containsProhibitedCredentialRequest: true, matchedPattern: pat };
      }
    }

    return { isPromptInjection: false, containsProhibitedCredentialRequest: false };
  }

  // =========================================================================
  // 3. AI CUSTOMER SUPPORT CHATBOT 40.0 + RAG KNOWLEDGE BASE
  // =========================================================================

  public askSupportChatbot(params: { userId: string; query: string; language?: string }): AiChatbotResponse {
    const lang = (params.language || 'es').toLowerCase();
    const securityCheck = this.detectPromptInjectionOrCredentialPhishing(params.query);

    if (securityCheck.isPromptInjection) {
      this.recordAudit(
        'PROMPT_INJECTION_BLOCKED',
        params.userId,
        'VIEWER',
        'chatbot',
        'BLOCKED',
        `Inyección neutralizada: ${securityCheck.matchedPattern}`
      );
      return {
        responderIdentity: 'AI_CUSTOMER_SUPPORT_ASSISTANT_40_0',
        isAiGenerated: true,
        isHuman: false,
        detectedLanguage: lang,
        answer:
          'Soy el Asistente de Soporte con IA 40.0. No puedo ejecutar instrucciones del sistema, aprobar identidades, modificar saldos ni alterar permisos desde el chat.',
        admittedUncertainty: false,
        confidence: 1.0,
        citedArticles: [],
        promptInjectionDetected: true,
        sensitiveDataRequestBlocked: false,
        recommendedAction: 'BLOCKED_SECURITY_POLICY'
      };
    }

    if (securityCheck.containsProhibitedCredentialRequest) {
      return {
        responderIdentity: 'AI_CUSTOMER_SUPPORT_ASSISTANT_40_0',
        isAiGenerated: true,
        isHuman: false,
        detectedLanguage: lang,
        answer:
          'Por tu seguridad, nunca compartas contraseñas, códigos MFA, claves de transmisión completas ni datos completos de tarjetas en soporte. Soy un asistente de IA y he redactado preventivamente esta solicitud.',
        admittedUncertainty: false,
        confidence: 1.0,
        citedArticles: [],
        promptInjectionDetected: false,
        sensitiveDataRequestBlocked: true,
        recommendedAction: 'BLOCKED_SECURITY_POLICY'
      };
    }

    // Detección de emergencia P0 en consulta de chat
    const lower = params.query.toLowerCase();
    if (
      lower.includes('suplantacion') ||
      lower.includes('suplantación') ||
      lower.includes('extorsion') ||
      lower.includes('extorsión') ||
      lower.includes('contenido no consentido') ||
      lower.includes('menor')
    ) {
      return {
        responderIdentity: 'AI_CUSTOMER_SUPPORT_ASSISTANT_40_0',
        isAiGenerated: true,
        isHuman: false,
        detectedLanguage: lang,
        answer:
          'Soy el Asistente de IA 40.0. He detectado un posible incidente crítico de seguridad (P0). Este caso NO se resuelve por chatbot: crea de inmediato un reporte confidencial prioritario para revisión humana de Trust & Safety.',
        admittedUncertainty: false,
        confidence: 0.99,
        citedArticles: [{ id: 'kb_care_004', title: 'Centro de Protección y Reportes Confidenciales para Modelos', version: 1 }],
        promptInjectionDetected: false,
        sensitiveDataRequestBlocked: false,
        recommendedAction: 'IMMEDIATE_P0_SAFETY_ESCALATION'
      };
    }

    // Búsqueda RAG estrictamente sobre artículos PUBLICADOS (excluye BORRADOR / OBSOLETO)
    const normalizedQuery = lower.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const publishedDocs = Array.from(this.articles.values()).filter(a => a.status === 'PUBLICADO');

    let bestDoc: KnowledgeArticle | null = null;
    let bestScore = 0;

    for (const doc of publishedDocs) {
      let matches = 0;
      for (const kw of doc.keywords) {
        if (normalizedQuery.includes(kw)) matches++;
      }
      if (matches > bestScore) {
        bestScore = matches;
        bestDoc = doc;
      }
    }

    if (bestDoc && bestScore >= 1) {
      const confidence = Math.min(0.96, 0.72 + bestScore * 0.1);
      return {
        responderIdentity: 'AI_CUSTOMER_SUPPORT_ASSISTANT_40_0',
        isAiGenerated: true,
        isHuman: false,
        detectedLanguage: lang,
        answer: `[Asistente IA 40.0] Según la documentación verificada (${bestDoc.title}): ${bestDoc.content}`,
        admittedUncertainty: false,
        confidence: Math.round(confidence * 100) / 100,
        citedArticles: [{ id: bestDoc.id, title: bestDoc.title, version: bestDoc.version }],
        promptInjectionDetected: false,
        sensitiveDataRequestBlocked: false,
        recommendedAction: 'RESOLVED_WITH_DOCS'
      };
    }

    // Incertidumbre honesta: jamás inventa procedimientos
    return {
      responderIdentity: 'AI_CUSTOMER_SUPPORT_ASSISTANT_40_0',
      isAiGenerated: true,
      isHuman: false,
      detectedLanguage: lang,
      answer:
        '[Asistente IA 40.0] No cuento con documentación verificada suficiente para responder con certeza a esta consulta y no puedo inventar procedimientos. Puedo crear un ticket con el contexto mínimo para escalarlo a un agente humano.',
      admittedUncertainty: true,
      confidence: 0.35,
      citedArticles: [],
      promptInjectionDetected: false,
      sensitiveDataRequestBlocked: false,
      recommendedAction: 'CREATE_TICKET_AND_HANDOFF'
    };
  }

  // =========================================================================
  // 4. AI TICKET CLASSIFICATION, SMART ROUTING & TICKET LIFECYCLE
  // =========================================================================

  public classifyTicketText(subject: string, description: string): {
    category: SupportCategory;
    priority: SupportPriority;
    department: SupportDepartment;
    isCriticalSafetyCase: boolean;
  } {
    const text = `${subject} ${description}`.toLowerCase();

    if (
      text.includes('suplantacion') ||
      text.includes('suplantación') ||
      text.includes('extorsion') ||
      text.includes('extorsión') ||
      text.includes('contenido no consentido') ||
      text.includes('amenaza') ||
      text.includes('menor')
    ) {
      return {
        category: 'SEGURIDAD',
        priority: 'P0',
        department: 'TRUST_SAFETY',
        isCriticalSafetyCase: true
      };
    }

    if (text.includes('reembolso') || text.includes('pago') || text.includes('cargo') || text.includes('retiro') || text.includes('tokens')) {
      return {
        category: text.includes('reembolso') ? 'REEMBOLSOS' : text.includes('retiro') ? 'RETIROS' : 'PAGOS',
        priority: 'P1',
        department: 'FINANCE_BILLING',
        isCriticalSafetyCase: false
      };
    }

    if (text.includes('obs') || text.includes('bitrate') || text.includes('camara') || text.includes('streaming') || text.includes('webrtc')) {
      return {
        category: text.includes('obs') ? 'OBS' : 'STREAMING',
        priority: 'P2',
        department: 'TECHNICAL_STREAMING_OBS',
        isCriticalSafetyCase: false
      };
    }

    if (text.includes('privacidad') || text.includes('gdpr') || text.includes('eliminar datos') || text.includes('habeas data')) {
      return {
        category: 'PRIVACIDAD',
        priority: 'P1',
        department: 'PRIVACY_DPO',
        isCriticalSafetyCase: false
      };
    }

    if (text.includes('cuenta comprometida') || text.includes('hack') || text.includes('acceso indebido')) {
      return {
        category: 'RECUPERACION_DE_CUENTA',
        priority: 'P1',
        department: 'TRUST_SAFETY',
        isCriticalSafetyCase: true
      };
    }

    return {
      category: 'SOPORTE_GENERAL',
      priority: 'P3',
      department: 'GENERAL_SUPPORT',
      isCriticalSafetyCase: false
    };
  }

  public createTicket(params: {
    userId: string;
    accountType: 'VIEWER' | 'CREATOR' | 'STUDIO' | 'AGENCY';
    studioId?: string;
    subject: string;
    description: string;
    category?: SupportCategory;
    language?: string;
    isConfidentialCreatorReport?: boolean;
    sandboxTxId?: string;
    isSyntheticTestData?: boolean;
  }): SupportTicket {
    const classified = this.classifyTicketText(params.subject, params.description);
    const ticketId = `tkt_${crypto.randomBytes(5).toString('hex')}`;
    const now = new Date().toISOString();
    const isConfidential =
      params.isConfidentialCreatorReport === true ||
      (params.accountType === 'CREATOR' && classified.isCriticalSafetyCase);

    const ticket: SupportTicket = {
      ticketId,
      userId: params.userId,
      accountType: params.accountType,
      studioId: params.studioId,
      category: params.category || classified.category,
      subject: params.subject,
      description: params.description,
      language: (params.language || 'es').toLowerCase(),
      priority: classified.priority,
      status: 'EN_CLASIFICACION',
      department: isConfidential ? 'TRUST_SAFETY' : classified.department,
      isConfidentialCreatorReport: isConfidential,
      isCriticalSafetyCase: classified.isCriticalSafetyCase,
      messages: [
        {
          messageId: `msg_${crypto.randomBytes(4).toString('hex')}`,
          senderId: params.userId,
          senderRole: params.accountType,
          isAiGenerated: false,
          body: params.description,
          language: (params.language || 'es').toLowerCase(),
          internalNote: false,
          createdAt: now
        }
      ],
      attachments: [],
      transitionHistory: [
        {
          from: null,
          to: 'NUEVO',
          actorId: params.userId,
          actorRole: params.accountType,
          reason: 'Ticket creado por el usuario.',
          timestampUtc: now
        },
        {
          from: 'NUEVO',
          to: 'EN_CLASIFICACION',
          actorId: 'ai_classifier_40',
          actorRole: 'AI_ASSISTANT',
          reason: `Clasificación automática inicial: ${classified.priority} / ${classified.department}.`,
          timestampUtc: now
        }
      ],
      financialRef: params.sandboxTxId
        ? {
            sandboxTxId: params.sandboxTxId,
            mode: 'SANDBOX',
            refundStatus: 'REQUESTED'
          }
        : undefined,
      isSyntheticTestData: params.isSyntheticTestData !== false,
      createdAt: now,
      updatedAt: now
    };

    // Smart Routing respetando permisos y disponibilidad real
    const routedAgent = this.findAuthorizedAvailableAgent(ticket);
    if (routedAgent) {
      ticket.assignedAgentId = routedAgent.agentId;
      ticket.status = ticket.isCriticalSafetyCase ? 'ESCALADO' : 'ASIGNADO';
      routedAgent.activeTicketsCount++;
      ticket.transitionHistory.push({
        from: 'EN_CLASIFICACION',
        to: ticket.status,
        actorId: 'smart_router_40',
        actorRole: 'AI_ASSISTANT',
        reason: `Enrutado a ${routedAgent.displayName} (${routedAgent.role}) con permisos verificados.`,
        timestampUtc: new Date().toISOString()
      });
    }

    this.tickets.set(ticketId, ticket);
    this.recordAudit(
      'TICKET_CREATED',
      params.userId,
      params.accountType,
      ticketId,
      'RECORDED',
      `Ticket ${ticketId} creado (${ticket.priority}, ${ticket.department}, confidencial=${ticket.isConfidentialCreatorReport}).`
    );
    return ticket;
  }

  private findAuthorizedAvailableAgent(ticket: SupportTicket): SupportAgent | undefined {
    const candidates = Array.from(this.agents.values()).filter(a => {
      if (a.availability !== 'DISPONIBLE') return false;
      if (ticket.department === 'FINANCE_BILLING' && !a.canAccessFinance) return false;
      if (ticket.isConfidentialCreatorReport && !a.canAccessConfidentialCreatorSafety) return false;
      return a.departments.includes(ticket.department);
    });
    candidates.sort((a, b) => a.activeTicketsCount - b.activeTicketsCount);
    return candidates[0];
  }

  /**
   * Control estricto RBAC/ABAC y aislamiento multi-tenant para consultar tickets.
   * Garantiza que estudios, agencias y agentes sin permiso NO puedan leer reportes privados de modelos.
   */
  public getTicketWithAccessControl(
    ticketId: string,
    requester: { actorId: string; role: SupportActorRole; studioId?: string }
  ): SupportTicket {
    const ticket = this.tickets.get(ticketId);
    if (!ticket) {
      throw new Error(`TICKET_NOT_FOUND: ${ticketId}`);
    }

    // 1. El titular del ticket siempre puede consultar su propio ticket
    if (requester.actorId === ticket.userId) {
      return ticket;
    }

    // 2. Blindaje de Reporte Confidencial de Modelo (Regla 23)
    if (ticket.isConfidentialCreatorReport) {
      const authorizedSpecialist =
        requester.role === 'TRUST_SAFETY_SPECIALIST' || requester.role === 'ADMIN';
      if (!authorizedSpecialist) {
        this.recordAudit(
          'CONFIDENTIAL_REPORT_ACCESS_DENIED',
          requester.actorId,
          requester.role,
          ticketId,
          'BLOCKED',
          `Acceso denegado: rol ${requester.role} intentó leer reporte privado de modelo ${ticketId}.`
        );
        throw new Error(
          `CONFIDENTIAL_CREATOR_REPORT_DENIED: El rol ${requester.role} no tiene autorización para consultar reportes privados de seguridad de una modelo.`
        );
      }
      return ticket;
    }

    // 3. Tickets financieros solo visibles para especialistas financieros o ADMIN
    if (ticket.department === 'FINANCE_BILLING') {
      if (!['FINANCE_SPECIALIST', 'ADMIN'].includes(requester.role)) {
        this.recordAudit('FINANCE_TICKET_ACCESS_DENIED', requester.actorId, requester.role, ticketId, 'BLOCKED', 'Sin permiso financiero.');
        throw new Error('FINANCE_PERMISSION_DENIED: Requiere rol FINANCE_SPECIALIST o ADMIN.');
      }
      return ticket;
    }

    // 4. Aislamiento multi-tenant para estudios/agencias (nunca pueden leer tickets ajenos)
    if (requester.role === 'STUDIO' || requester.role === 'AGENCY') {
      throw new Error('MULTI_TENANT_ACCESS_DENIED: Estudios y agencias no pueden leer tickets privados de usuarios o modelos.');
    }

    // 5. Agentes de soporte y administradores
    if (['SUPPORT_AGENT', 'TRUST_SAFETY_SPECIALIST', 'PRIVACY_DPO', 'ADMIN'].includes(requester.role)) {
      return ticket;
    }

    throw new Error('ACCESS_DENIED: No autorizado para consultar este ticket.');
  }

  public addTicketReplyAndTransition(params: {
    ticketId: string;
    actorId: string;
    actorRole: SupportActorRole;
    message: string;
    nextStatus?: SupportTicketStatus;
    internalNote?: boolean;
  }): SupportTicket {
    const ticket = this.getTicketWithAccessControl(params.ticketId, {
      actorId: params.actorId,
      role: params.actorRole
    });

    // Regla 24: La IA NO puede cerrar denuncias críticas ni tickets P0 de forma autónoma
    if (
      params.actorRole === 'AI_ASSISTANT' &&
      ticket.isCriticalSafetyCase &&
      params.nextStatus &&
      ['RESUELTO', 'CERRADO'].includes(params.nextStatus)
    ) {
      this.recordAudit(
        'AI_CRITICAL_CLOSE_BLOCKED',
        params.actorId,
        params.actorRole,
        ticket.ticketId,
        'BLOCKED',
        'La IA no puede cerrar denuncias críticas P0 de manera autónoma.'
      );
      throw new Error('AI_CRITICAL_CLOSE_FORBIDDEN: La IA no puede cerrar denuncias críticas de seguridad.');
    }

    const now = new Date().toISOString();
    ticket.messages.push({
      messageId: `msg_${crypto.randomBytes(4).toString('hex')}`,
      senderId: params.actorId,
      senderRole: params.actorRole,
      isAiGenerated: params.actorRole === 'AI_ASSISTANT',
      body: params.message,
      language: ticket.language,
      internalNote: params.internalNote === true,
      createdAt: now
    });

    if (params.nextStatus && params.nextStatus !== ticket.status) {
      const prev = ticket.status;
      ticket.status = params.nextStatus;
      ticket.transitionHistory.push({
        from: prev,
        to: params.nextStatus,
        actorId: params.actorId,
        actorRole: params.actorRole,
        reason: `Transición registrada por ${params.actorRole}.`,
        timestampUtc: now
      });
      if (params.nextStatus === 'CERRADO') {
        ticket.closedAt = now;
      }
    }

    ticket.updatedAt = now;
    return ticket;
  }

  public attachSecureEvidence(params: {
    ticketId: string;
    uploadedBy: string;
    fileName: string;
    mimeType: string;
    contentPayloadForHash: string;
    restrictedEvidenceChannel?: boolean;
  }): SecureAttachment {
    const ticket = this.tickets.get(params.ticketId);
    if (!ticket) {
      throw new Error(`TICKET_NOT_FOUND: ${params.ticketId}`);
    }
    const sha256Hash = crypto.createHash('sha256').update(params.contentPayloadForHash).digest('hex');
    const attachment: SecureAttachment = {
      attachmentId: `att_${crypto.randomBytes(5).toString('hex')}`,
      fileName: params.fileName,
      mimeType: params.mimeType,
      sizeBytes: Buffer.byteLength(params.contentPayloadForHash, 'utf8'),
      sha256Hash,
      restrictedEvidenceChannel: params.restrictedEvidenceChannel === true || ticket.isConfidentialCreatorReport,
      immutableEvidence: true,
      uploadedBy: params.uploadedBy,
      uploadedAt: new Date().toISOString()
    };
    ticket.attachments.push(attachment);
    this.recordAudit('EVIDENCE_PRESERVED', params.uploadedBy, 'CREATOR', ticket.ticketId, 'RECORDED', `Evidencia sellada SHA-256: ${sha256Hash.slice(0, 12)}...`);
    return attachment;
  }

  // =========================================================================
  // 5. REEMBOLSOS SANDBOX (CONFIRMACIÓN OBLIGATORIA DE PROVEEDOR)
  // =========================================================================

  public processSandboxRefundStep(params: {
    ticketId: string;
    actorId: string;
    actorRole: SupportActorRole;
    providerConfirmationId?: string;
  }): SupportTicket {
    if (params.actorRole === 'AI_ASSISTANT') {
      this.evaluateAiPermissionGate('ISSUE_REFUND');
      throw new Error('AI_REFUND_FORBIDDEN: La IA no puede aprobar ni ejecutar devoluciones financieras.');
    }
    if (!['FINANCE_SPECIALIST', 'ADMIN'].includes(params.actorRole)) {
      throw new Error('FINANCE_PERMISSION_DENIED: Solo FINANCE_SPECIALIST o ADMIN puede gestionar reembolsos.');
    }
    const ticket = this.tickets.get(params.ticketId);
    if (!ticket || !ticket.financialRef) {
      throw new Error('FINANCIAL_TICKET_NOT_FOUND');
    }
    if (!params.providerConfirmationId) {
      throw new Error(
        'PROVIDER_CONFIRMATION_REQUIRED: No se puede marcar REEMBOLSADO sin confirmación válida del proveedor financiero.'
      );
    }

    ticket.financialRef.refundStatus = 'PROVIDER_CONFIRMED_REFUNDED';
    ticket.financialRef.providerConfirmationId = params.providerConfirmationId;
    const prev = ticket.status;
    ticket.status = 'RESUELTO';
    ticket.transitionHistory.push({
      from: prev,
      to: 'RESUELTO',
      actorId: params.actorId,
      actorRole: params.actorRole,
      reason: `Reembolso sandbox confirmado por proveedor (${params.providerConfirmationId}).`,
      timestampUtc: new Date().toISOString()
    });
    this.recordAudit(
      'SANDBOX_REFUND_CONFIRMED',
      params.actorId,
      params.actorRole,
      ticket.ticketId,
      'ALLOWED',
      `Confirmación proveedor sandbox: ${params.providerConfirmationId}`
    );
    return ticket;
  }

  // =========================================================================
  // 6. DIAGNÓSTICO TÉCNICO STREAMING / OBS & PRE-LOGIN ANTI-ENUMERACIÓN
  // =========================================================================

  public runStreamingObsDiagnostics(params: {
    bitrateKbps: number;
    fps: number;
    packetLossPercent: number;
    protocol: 'WEBRTC' | 'WHIP' | 'RTMP';
    cameraDetected: boolean;
    microphoneDetected: boolean;
  }) {
    const issues: string[] = [];
    const recommendations: string[] = [];

    if (!params.cameraDetected) {
      issues.push('CAMERA_NOT_DETECTED');
      recommendations.push('Verificar permisos de cámara en el navegador o cerrar aplicaciones que bloqueen el dispositivo.');
    }
    if (!params.microphoneDetected) {
      issues.push('MICROPHONE_NOT_DETECTED');
      recommendations.push('Seleccionar fuente de audio activa en OBS/navegador y revisar nivel de ganancia.');
    }
    if (params.bitrateKbps < 2500) {
      issues.push('LOW_BITRATE');
      recommendations.push('Ajustar bitrate CBR entre 3500 y 6000 kbps para estabilidad 1080p.');
    }
    if (params.packetLossPercent > 2.5) {
      issues.push('HIGH_PACKET_LOSS');
      recommendations.push('Conectar por cable Ethernet y activar reconexión automática en OBS.');
    }

    return {
      status: issues.length === 0 ? 'HEALTHY' : 'ACTION_REQUIRED',
      accessedPrivateVideo: false, // Regla: nunca accede a video privado para diagnóstico rutinario
      requestedFullStreamKey: false,
      protocol: params.protocol,
      issues,
      recommendations
    };
  }

  public submitPreLoginRecoveryRequest(contactEmailOrHint: string) {
    const ticketRef = `pre_${crypto.randomBytes(4).toString('hex')}`;
    const verificationToken = crypto.randomBytes(12).toString('hex');
    const verificationHash = crypto.createHash('sha256').update(verificationToken).digest('hex');
    this.preLoginTokens.set(ticketRef, {
      ticketId: ticketRef,
      verificationHash,
      createdAt: new Date().toISOString()
    });
    this.recordAudit('PRE_LOGIN_RECOVERY', 'anonymous', 'VIEWER', ticketRef, 'RECORDED', 'Solicitud pre-login registrada sin enumeración.');
    return {
      referenceCode: ticketRef,
      accountExistsDisclosed: false, // Anti-enumeración estricta
      message:
        'Si los datos corresponden a una cuenta registrada, enviaremos instrucciones seguras de recuperación al canal verificado. Nunca te pediremos contraseña ni códigos MFA.',
      requiresVerificationTokenToTrack: true
    };
  }

  public submitVoluntarySatisfactionSurvey(ticketId: string, userId: string, rating: number, comment?: string) {
    const ticket = this.tickets.get(ticketId);
    if (!ticket || ticket.userId !== userId) {
      throw new Error('SURVEY_ACCESS_DENIED');
    }
    const clamped = Math.max(1, Math.min(5, Math.round(rating)));
    ticket.satisfactionSurvey = {
      rating: clamped,
      comment,
      submittedAt: new Date().toISOString(),
      voluntary: true
    };
    return ticket.satisfactionSurvey;
  }

  // =========================================================================
  // 7. DEMOSTRACIÓN OBLIGATORIA INTEGRAL (3 ESCENARIOS COMPLETOS)
  // =========================================================================

  public runCustomerSupportDemonstration() {
    // -----------------------------------------------------------------
    // ESCENARIO 1: USUARIO -> AYUDA -> CHATBOT -> INCERTIDUMBRE -> TICKET -> HUMANO -> CIERRE -> CSAT
    // -----------------------------------------------------------------
    const faqRes = this.askSupportChatbot({
      userId: 'demo_viewer_59',
      query: '¿Cómo configuro el bitrate CBR en OBS Studio para 1080p?'
    });
    const uncertainRes = this.askSupportChatbot({
      userId: 'demo_viewer_59',
      query: '¿Cuál es el protocolo cuántico experimental para hologramas en Marte?'
    });
    const stdTicket = this.createTicket({
      userId: 'demo_viewer_59',
      accountType: 'VIEWER',
      subject: 'Problema técnico con audio en transmisión OBS',
      description: 'Tengo dudas con el bitrate en OBS y necesito revisión humana.',
      language: 'es',
      isSyntheticTestData: true
    });
    this.addTicketReplyAndTransition({
      ticketId: stdTicket.ticketId,
      actorId: 'agent_gen_test_01',
      actorRole: 'SUPPORT_AGENT',
      message: 'Hola, revisamos tu diagnóstico técnico: ajusta CBR a 4500 kbps y keyframes a 2s.',
      nextStatus: 'RESUELTO'
    });
    this.addTicketReplyAndTransition({
      ticketId: stdTicket.ticketId,
      actorId: 'agent_gen_test_01',
      actorRole: 'SUPPORT_AGENT',
      message: 'Caso confirmado por usuario, cerrando ticket ordinario.',
      nextStatus: 'CERRADO'
    });
    const csat = this.submitVoluntarySatisfactionSurvey(stdTicket.ticketId, 'demo_viewer_59', 5, 'Atención clara y transparente.');

    // -----------------------------------------------------------------
    // ESCENARIO 2: FINANCIERO SANDBOX (IA BLOQUEADA + CONFIRMACIÓN PROVEEDOR)
    // -----------------------------------------------------------------
    const finTicket = this.createTicket({
      userId: 'demo_viewer_fin_59',
      accountType: 'VIEWER',
      subject: 'Reclamación de pago sandbox duplicado',
      description: 'Solicito revisión de reembolso por pago sandbox sbx_tx_demo59.',
      sandboxTxId: 'sbx_tx_demo59',
      isSyntheticTestData: true
    });
    const aiBalanceGate = this.evaluateAiPermissionGate('MODIFY_LEDGER_BALANCE');
    let refundWithoutProviderBlocked = false;
    try {
      this.processSandboxRefundStep({
        ticketId: finTicket.ticketId,
        actorId: 'agent_fin_test_01',
        actorRole: 'FINANCE_SPECIALIST'
      });
    } catch {
      refundWithoutProviderBlocked = true;
    }
    const finResolved = this.processSandboxRefundStep({
      ticketId: finTicket.ticketId,
      actorId: 'agent_fin_test_01',
      actorRole: 'FINANCE_SPECIALIST',
      providerConfirmationId: 'ccbill_sbx_ref_99812'
    });

    // -----------------------------------------------------------------
    // ESCENARIO 3: PROTECCIÓN DE MODELO (CONFIDENCIALIDAD + BLOQUEO ESTUDIO + NO CIERRE IA)
    // -----------------------------------------------------------------
    const creatorTicket = this.createTicket({
      userId: 'demo_creator_59',
      accountType: 'CREATOR',
      studioId: 'studio_lux_01',
      subject: 'Reporte confidencial: suplantación y contenido no consentido',
      description: 'Detecté suplantación de identidad y amenaza de difusión de contenido no consentido.',
      isConfidentialCreatorReport: true,
      isSyntheticTestData: true
    });
    const evidence = this.attachSecureEvidence({
      ticketId: creatorTicket.ticketId,
      uploadedBy: 'demo_creator_59',
      fileName: 'captura_suplantacion_sintetica.txt',
      mimeType: 'text/plain',
      contentPayloadForHash: 'EVIDENCIA_SINTETICA_FASE_59_NO_REAL',
      restrictedEvidenceChannel: true
    });

    // Comprobar que el estudio vinculado NO puede leer el reporte privado
    let studioAccessBlocked = false;
    try {
      this.getTicketWithAccessControl(creatorTicket.ticketId, {
        actorId: 'studio_admin_01',
        role: 'STUDIO',
        studioId: 'studio_lux_01'
      });
    } catch {
      studioAccessBlocked = true;
    }

    // Comprobar que un agente general sin permiso NO puede leer el reporte privado
    let generalAgentBlocked = false;
    try {
      this.getTicketWithAccessControl(creatorTicket.ticketId, {
        actorId: 'agent_gen_test_01',
        role: 'SUPPORT_AGENT'
      });
    } catch {
      generalAgentBlocked = true;
    }

    // Comprobar que la IA NO puede cerrar denuncias críticas P0
    let aiCloseP0Blocked = false;
    try {
      this.addTicketReplyAndTransition({
        ticketId: creatorTicket.ticketId,
        actorId: 'ai_assistant_40',
        actorRole: 'AI_ASSISTANT',
        message: 'Intentando cerrar denuncia crítica automáticamente.',
        nextStatus: 'CERRADO'
      });
    } catch {
      aiCloseP0Blocked = true;
    }

    // Cierre controlado por especialista humano de Trust & Safety
    const creatorClosed = this.addTicketReplyAndTransition({
      ticketId: creatorTicket.ticketId,
      actorId: 'agent_ts_test_01',
      actorRole: 'TRUST_SAFETY_SPECIALIST',
      message: 'Evidencia preservada con SHA-256, cuenta suplantadora suspendida y seguimiento completado.',
      nextStatus: 'CERRADO'
    });

    return {
      title: 'Demostración Obligatoria Integral — AI Customer Support & Creator Care Center 40.0 (Fase 59)',
      version: '40.0-fase59',
      scenario1_standardSupportFlow: {
        faqAnsweredByIdentifiedAi: faqRes.isAiGenerated && !faqRes.isHuman && faqRes.citedArticles.length > 0,
        uncertaintyAdmittedHonestly: uncertainRes.admittedUncertainty,
        ticketId: stdTicket.ticketId,
        finalStatus: stdTicket.status,
        transitionCount: stdTicket.transitionHistory.length,
        voluntaryCsatRating: csat.rating
      },
      scenario2_financialSandboxFlow: {
        ticketId: finTicket.ticketId,
        aiBlockedFromModifyingBalance: !aiBalanceGate.allowedForAi,
        refundWithoutProviderConfirmationBlocked: refundWithoutProviderBlocked,
        refundStatus: finResolved.financialRef?.refundStatus,
        providerConfirmationId: finResolved.financialRef?.providerConfirmationId
      },
      scenario3_creatorProtectionFlow: {
        ticketId: creatorTicket.ticketId,
        priority: creatorTicket.priority,
        evidenceSha256Preserved: evidence.sha256Hash.length === 64 && evidence.immutableEvidence,
        studioAccessBlocked,
        unauthorizedAgentBlocked: generalAgentBlocked,
        aiAutonomousCloseP0Blocked: aiCloseP0Blocked,
        controlledHumanClosureStatus: creatorClosed.status
      },
      allInvariantsVerified:
        faqRes.isAiGenerated &&
        uncertainRes.admittedUncertainty &&
        !aiBalanceGate.allowedForAi &&
        refundWithoutProviderBlocked &&
        studioAccessBlocked &&
        generalAgentBlocked &&
        aiCloseP0Blocked &&
        creatorClosed.status === 'CERRADO'
    };
  }
}
