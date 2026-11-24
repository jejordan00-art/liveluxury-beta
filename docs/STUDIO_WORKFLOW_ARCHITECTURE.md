# Arquitectura del Motor de Flujos de Trabajo de Estudio 37.0

## 1. Capas Arquitectónicas
1. **Tenant Isolation Layer:** Validación estricta de `studioId` contra el token de sesión autenticado, impidiendo accesos cruzados (IDOR).
2. **Event & Trigger Ingestion:** Captura eventos operativos canónicos (`MODEL_ACCEPTED_SHIFT`, `PRE_BROADCAST_CHECK_REQUESTED`, `MEDIA_ASSET_SUBMITTED`, etc.).
3. **Condition Evaluation Engine:** Evalúa reglas lógicas configuradas en el flujo antes de ejecutar cualquier acción.
4. **Action Dispatcher:** Ejecuta operaciones idempotentes autorizadas (reservas de recursos, creación de tareas, checklists técnicos).
5. **Human Approval Gateway (HITL):** Suspende el flujo en estado `WAITING_APPROVAL` cuando una acción requiere dictamen humano calificado.
6. **Audit & Observability Store:** Registro inmutable de auditoría con detalles de ejecución, tiempos y responsables.

```mermaid
flowchart TD
    Event[Evento de Negocio / Trigger] --> TenantCheck[Aislamiento Multi-Tenant]
    TenantCheck --> EvalCond[Evaluador de Condiciones]
    EvalCond -->|Condiciones Cumplidas| ActionRouter[Enrutador de Acciones]
    EvalCond -->|No Cumplidas| LogSkip[Log de Auditoría: Omitido]
    ActionRouter -->|Acción Automática| Execute[Ejecutar Reserva / Tarea / Checklist]
    ActionRouter -->|Acción Sensible| GateHITL[Puerta de Aprobación Humana]
    GateHITL -->|Aprobado por Humano| Execute
    GateHITL -->|Rechazado| Abort[Cancelar Flujo & Notificar]
    Execute --> AuditLog[Registro Inmutable de Ejecución]
```
