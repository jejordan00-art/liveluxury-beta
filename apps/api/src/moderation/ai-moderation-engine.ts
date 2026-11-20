/**
 * apps/api/src/moderation/ai-moderation-engine.ts
 * Motor de moderación asistida por IA y revisión humana priorizada (HITL) - Fase 19.A
 */

import { AiServiceClient } from '../ai/ai-service-client.ts';
import type {
  AiClassificationDetails,
  AiModerationTask,
  AiSeverityLevel,
  AiViolationCategory,
  HumanResolutionInput,
  SubmitModerationInput,
} from './types.ts';

export class AiModerationEngine {
  private readonly aiClient: AiServiceClient;
  private tasks: Map<string, AiModerationTask> = new Map();

  constructor(aiClient?: AiServiceClient) {
    this.aiClient = aiClient ?? new AiServiceClient();
  }

  public getAiClient(): AiServiceClient {
    return this.aiClient;
  }

  /**
   * Clasifica texto mediante IA (o fallback heurístico) y encola tareas que requieran revisión humana.
   */
  public async evaluateAndEnqueue(input: SubmitModerationInput): Promise<AiModerationTask> {
    const classification = await this.classifyContent(input.content);

    const taskId = `mod_task_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const nowIso = new Date().toISOString();

    const isPendingReview = classification.suggestedAction !== 'ALLOW';

    const task: AiModerationTask = {
      id: taskId,
      entityType: input.entityType,
      entityId: input.entityId,
      roomId: input.roomId,
      authorId: input.authorId,
      content: input.content,
      severity: classification.severity,
      category: classification.category,
      confidence: classification.confidence,
      suggestedAction: classification.suggestedAction,
      explanation: classification.explanation,
      aiFallbackUsed: classification.fallbackUsed,
      humanReviewStatus: isPendingReview ? 'PENDING' : 'DISMISSED',
      actionTaken: isPendingReview ? undefined : 'AUTO_PASSED',
      createdAt: nowIso,
    };

    this.tasks.set(taskId, task);
    return task;
  }

  /**
   * Obtiene la cola de revisión humana ordenada estrictamente por severidad (CRITICAL > HIGH > MEDIUM > LOW)
   * y antigüedad (más antiguo primero dentro del mismo nivel).
   */
  public getPrioritizedQueue(): AiModerationTask[] {
    const severityWeight: Record<AiSeverityLevel, number> = {
      CRITICAL: 4,
      HIGH: 3,
      MEDIUM: 2,
      LOW: 1,
    };

    return Array.from(this.tasks.values())
      .filter(t => t.humanReviewStatus === 'PENDING')
      .sort((a, b) => {
        const weightDiff = severityWeight[b.severity] - severityWeight[a.severity];
        if (weightDiff !== 0) return weightDiff;
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });
  }

  /**
   * Resuelve una tarea de moderación humana (HITL) con registro de auditoría.
   */
  public resolveTaskByHuman(taskId: string, resolution: HumanResolutionInput): AiModerationTask {
    const task = this.tasks.get(taskId);
    if (!task) {
      throw new Error(`Tarea de moderación '${taskId}' no encontrada.`);
    }

    if (task.humanReviewStatus !== 'PENDING') {
      throw new Error(`La tarea '${taskId}' ya fue revisada previamente.`);
    }

    task.humanReviewStatus = resolution.decision === 'CONFIRM_PENALTY' ? 'CONFIRMED_ACTIONED' : 'DISMISSED';
    task.reviewedBy = resolution.reviewerUserId;
    task.reviewedAt = new Date().toISOString();
    task.actionTaken = resolution.action ?? (resolution.decision === 'CONFIRM_PENALTY' ? 'WARN_USER' : 'NO_ACTION');
    task.notes = resolution.notes;

    this.tasks.set(taskId, task);
    return task;
  }

  public getTask(taskId: string): AiModerationTask | undefined {
    return this.tasks.get(taskId);
  }

  public getAllTasks(): AiModerationTask[] {
    return Array.from(this.tasks.values());
  }

  /**
   * Lógica interna de clasificación asistida por IA con mapeo taxonómico estricto.
   */
  private async classifyContent(content: string): Promise<AiClassificationDetails & { fallbackUsed: boolean }> {
    const lower = content.toLowerCase();

    // 1. Verificación preliminar de alta criticidad (inviolable)
    if (lower.includes('menor') || lower.includes('underage') || lower.includes('infantil') || lower.includes('child')) {
      return {
        severity: 'CRITICAL',
        category: 'SAFETY_CHILD_EXPLOITATION',
        confidence: 0.99,
        suggestedAction: 'BLOCK',
        explanation: 'Contenido crítico: presunta transgresión de protección de menores.',
        fallbackUsed: false,
      };
    }

    // 2. Consulta al microservicio de IA con fallback seguro
    const inspectResult = await this.aiClient.inspectText({ text: content, context: 'chat' }, 'ALLOW');

    const isAiFlagged = Boolean(inspectResult.data?.flagged);
    const aiCategories = inspectResult.data?.categories ?? [];

    // Verificación de fraude financiero
    if (
      aiCategories.some(c => c.includes('fraud') || c.includes('tarjeta')) ||
      lower.includes('cvv') ||
      lower.includes('tarjeta') ||
      lower.includes('dinero real')
    ) {
      return {
        severity: 'HIGH',
        category: 'FINANCIAL_FRAUD_SOLICITATION',
        confidence: isAiFlagged ? (inspectResult.data?.confidence ?? 0.95) : 0.9,
        suggestedAction: 'BLOCK',
        explanation: 'Detección de fraude financiero o solicitud de pago externo no autorizado.',
        fallbackUsed: inspectResult.fallbackUsed,
      };
    }

    // Verificación de intercambio de contacto
    if (
      aiCategories.some(c => c.includes('contact')) ||
      lower.includes('whatsapp') ||
      lower.includes('telegram') ||
      lower.includes('pasa tu cel') ||
      lower.includes('contacto directo')
    ) {
      return {
        severity: 'MEDIUM',
        category: 'CONTACT_EXCHANGE_OFFPLATFORM',
        confidence: isAiFlagged ? (inspectResult.data?.confidence ?? 0.9) : 0.85,
        suggestedAction: 'FLAG',
        explanation: 'Intento de intercambio de contacto para evasión fuera de la plataforma.',
        fallbackUsed: inspectResult.fallbackUsed,
      };
    }

    // Verificación de toxicidad y amenazas
    if (
      aiCategories.some(c => c.includes('harassment') || c.includes('toxic')) ||
      lower.includes('muere') ||
      lower.includes('amenaza') ||
      lower.includes('doxx')
    ) {
      return {
        severity: 'HIGH',
        category: 'HARASSMENT_TOXICITY',
        confidence: isAiFlagged ? (inspectResult.data?.confidence ?? 0.95) : 0.9,
        suggestedAction: 'ESCALATE_HUMAN',
        explanation: 'Lenguaje tóxico grave o amenaza directa hacia usuarios o creadores.',
        fallbackUsed: inspectResult.fallbackUsed,
      };
    }

    // Si la IA marcó flag por otra razón no contemplada arriba
    if (isAiFlagged && inspectResult.data?.suggestedAction !== 'ALLOW') {
      return {
        severity: 'MEDIUM',
        category: 'COMMERCIAL_SPAM',
        confidence: inspectResult.data?.confidence ?? 0.85,
        suggestedAction: inspectResult.data?.suggestedAction ?? 'FLAG',
        explanation: inspectResult.data?.reason ?? 'Contenido sospechoso detectado por IA.',
        fallbackUsed: inspectResult.fallbackUsed,
      };
    }

    // Heurística residual si la IA sugirió ALLOW o no detectó flags
    return {
      severity: 'LOW',
      category: 'NONE',
      confidence: 0.99,
      suggestedAction: 'ALLOW',
      explanation: 'Contenido verificado sin violaciones a las políticas de seguridad.',
      fallbackUsed: inspectResult.fallbackUsed,
    };
  }
}
