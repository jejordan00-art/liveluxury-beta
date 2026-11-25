# Arquitectura Unificada de Soporte y Creator Care 40.0

```mermaid
flowchart TD
    User[Espectador / Modelo / Estudio / Pre-Login] --> Gate[Prompt Injection & Security Filter]
    Gate --> Bot[AI Support Assistant 40.0 + RAG Publicado]
    Bot -- Resuelto con Fuente --> EndDocs[Respuesta con Cita Verificada]
    Bot -- Incertidumbre / Escalado / P0 --> Tkt[Unified Ticket & Lifecycle Engine]
    Tkt --> Router[Smart Ticket Routing + RBAC/ABAC]
    Router -- Finanzas --> Fin[Especialista Financiero Sandbox]
    Router -- P0 / Confidencial Modelo --> TS[Especialista Trust & Safety]
    Router -- Técnico / General --> Gen[Agente Soporte Autorizado]
    Tkt --> Audit[Immutable Support Audit & SHA-256 Evidence]
```
