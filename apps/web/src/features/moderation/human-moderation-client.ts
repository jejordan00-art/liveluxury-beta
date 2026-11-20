/**
 * apps/web/src/features/moderation/human-moderation-client.ts
 * Cliente frontend para la bandeja de moderación humana priorizada (HITL) - Fase 19.C
 */

import type { AiModerationController } from '../../../../api/src/moderation/ai-moderation-controller.ts';
import type {
  AiModerationTask,
  AiSeverityLevel,
  ModerationEntityType,
  ModerationEvaluationResult,
} from '../../../../api/src/moderation/types.ts';
import type { AuthSessionPayload } from '../../../../api/src/auth/types.ts';

export interface HumanModerationClientOptions {
  controller: AiModerationController;
  session?: AuthSessionPayload;
}

export type ErrorListener = (error: string) => void;

export class HumanModerationClient {
  private controller: AiModerationController;
  private session?: AuthSessionPayload;
  private errorListeners: Set<ErrorListener> = new Set();

  constructor(options: HumanModerationClientOptions) {
    this.controller = options.controller;
    this.session = options.session;
  }

  public setSession(session: AuthSessionPayload | undefined): void {
    this.session = session;
  }

  public onError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  private notifyError(message: string): void {
    for (const listener of this.errorListeners) {
      listener(message);
    }
  }

  /**
   * Consulta la cola de moderación humana ordenada por severidad.
   */
  public async fetchPendingQueue(severityFilter?: AiSeverityLevel): Promise<AiModerationTask[]> {
    const res = this.controller.handleGetPendingQueue(this.session, severityFilter);
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return [];
    }
    return res.body.data;
  }

  /**
   * Envía la resolución y dictamen humano sobre una tarea (HITL).
   */
  public async resolveTask(
    taskId: string,
    decision: 'CONFIRM_PENALTY' | 'DISMISS',
    action?: 'WARN_USER' | 'MUTE_USER' | 'SUSPEND_USER' | 'NO_ACTION',
    notes = '',
  ): Promise<AiModerationTask | null> {
    const res = this.controller.handleResolveTask(this.session, taskId, {
      decision,
      action,
      notes,
    });
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    return res.body.data;
  }

  /**
   * Evalúa contenido preliminarmente con IA y fallback heurístico.
   */
  public async evaluateMessage(
    entityType: ModerationEntityType,
    entityId: string,
    content: string,
    roomId?: string,
  ): Promise<ModerationEvaluationResult | null> {
    const res = await this.controller.handleEvaluateContent(this.session, {
      entityType,
      entityId,
      roomId,
      content,
    });
    if (!res.body.success) {
      this.notifyError(res.body.error.message);
      return null;
    }
    return res.body.data;
  }

  /**
   * Renderiza la tabla accesible de casos de moderación pendiente (WCAG 2.2 AA).
   */
  public renderModerationQueueHtml(tasks: AiModerationTask[]): string {
    if (tasks.length === 0) {
      return `
        <div class="empty-moderation-queue" role="region" aria-label="Bandeja de moderación vacía">
          <p class="text-muted" role="status" aria-live="polite">No hay contenidos pendientes de revisión humana. Todo el tráfico está verificado.</p>
        </div>
      `.trim();
    }

    const rowsHtml = tasks
      .map(task => {
        const severityBadgeClass =
          task.severity === 'CRITICAL'
            ? 'badge-critical'
            : task.severity === 'HIGH'
              ? 'badge-high'
              : task.severity === 'MEDIUM'
                ? 'badge-medium'
                : 'badge-low';

        const safeSnippet = task.content.length > 60 ? `${task.content.substring(0, 60)}...` : task.content;

        return `
          <tr data-task-id="${task.id}" class="moderation-row ${severityBadgeClass}">
            <th scope="row" class="task-id"><code>${task.id}</code></th>
            <td><span class="severity-badge ${severityBadgeClass}" aria-label="Severidad: ${task.severity}">${task.severity}</span></td>
            <td><span class="category-tag">${task.category}</span></td>
            <td><code>${task.authorId}</code></td>
            <td class="content-preview" title="${task.content}">${safeSnippet}</td>
            <td><strong>${task.suggestedAction}</strong> (${Math.round(task.confidence * 100)}%)</td>
            <td class="actions-cell">
              <button
                type="button"
                class="button button-sm button-danger"
                data-action="review-confirm"
                data-task-id="${task.id}"
                aria-label="Confirmar sanción para caso ${task.id}"
              >
                Sancionar
              </button>
              <button
                type="button"
                class="button button-sm button-secondary"
                data-action="review-dismiss"
                data-task-id="${task.id}"
                aria-label="Desestimar reporte de caso ${task.id}"
              >
                Desestimar
              </button>
            </td>
          </tr>
        `.trim();
      })
      .join('\n');

    return `
      <section class="moderation-queue-container" role="region" aria-labelledby="mod-queue-title">
        <div class="queue-header">
          <h2 id="mod-queue-title" class="queue-title">Bandeja de Moderación Humana (HITL)</h2>
          <span class="queue-count" role="status" aria-live="polite">Pendientes: <strong>${tasks.length}</strong></span>
        </div>

        <div class="table-responsive" tabindex="0" role="region" aria-label="Listado de reportes de moderación pendientes">
          <table class="moderation-table" role="table">
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Severidad</th>
                <th scope="col">Categoría</th>
                <th scope="col">Autor</th>
                <th scope="col">Contenido</th>
                <th scope="col">Sugerencia IA</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </section>
    `.trim();
  }

  /**
   * Renderiza el modal accesible de dictamen de moderación (WCAG 2.2 AA).
   */
  public renderTaskResolutionModalHtml(task: AiModerationTask): string {
    return `
      <div id="modal-review-${task.id}" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title-${task.id}">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 id="modal-title-${task.id}">Revisión Humana: Caso <code>${task.id}</code></h3>
            <span class="badge ${task.severity === 'CRITICAL' ? 'badge-danger' : 'badge-warning'}">${task.severity}</span>
          </div>

          <div class="modal-body">
            <div class="review-details">
              <p><strong>Categoría sugerida:</strong> ${task.category}</p>
              <p><strong>Explicación IA:</strong> ${task.explanation}</p>
              <blockquote class="user-content-quote">${task.content}</blockquote>
            </div>

            <form id="form-resolve-${task.id}" class="resolve-form">
              <div class="form-group">
                <label for="decision-${task.id}">Dictamen del Revisor:</label>
                <select id="decision-${task.id}" name="decision" required aria-required="true">
                  <option value="CONFIRM_PENALTY">Confirmar Sanción Disciplinaria</option>
                  <option value="DISMISS">Desestimar (Falso Positivo / Permitido)</option>
                </select>
              </div>

              <div class="form-group">
                <label for="action-${task.id}">Medida a Aplicar:</label>
                <select id="action-${task.id}" name="action">
                  <option value="WARN_USER">Advertencia Formal al Usuario</option>
                  <option value="MUTE_USER">Silenciar en Sala (Mute)</option>
                  <option value="SUSPEND_USER">Suspender Cuenta Preventivamente</option>
                  <option value="NO_ACTION">Ninguna Acción</option>
                </select>
              </div>

              <div class="form-group">
                <label for="notes-${task.id}">Justificación de la Decisión (Obligatoria):</label>
                <textarea id="notes-${task.id}" name="notes" rows="3" required aria-required="true" placeholder="Indica los motivos del dictamen..."></textarea>
              </div>

              <div class="modal-actions">
                <button type="submit" class="button button-primary">Registrar Dictamen</button>
                <button type="button" class="button button-secondary" data-dismiss="modal">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `.trim();
  }
}
