# FASE 117 — ARQUITECTURA DE SOPORTE EMPRESARIAL Y HELPDESK 98.0

## 1. Reutilización SSOT
- Motor base reutilizado: `CustomerSupportCenterEngine` (`apps/api/src/customer-support/customer-support-engine.ts`, Fase 59).
- Extensión de gobernanza 6 roles y 40 módulos: `EnterpriseSupportHelpdeskEngine` (`apps/api/src/support-helpdesk/enterprise-support-engine.ts`).
- Integración de transmisión y bloqueo superior: `CreatorStreamingWorkspaceEngine` + `GlobalAdminCommandCenterEngine`.
- UI 2026: `#view-support-center` (`f117-*`) en `platform_showcase.html` e `index.html` (paridad binaria 100%).

## 2. Matriz de Ingeniería Inversa Funcional Legítima
| REFERENCIA | FUNCIONALIDAD PÚBLICA | VENTAJA | LIMITACIÓN | ADAPTACIÓN ORIGINAL |
|---|---|---|---|---|
| Zendesk | Estados estructurados + prioridades + asignaciones + historial | Trazabilidad auditada | Sin control nativo de estudios ni OBS 1080p | 8 estados canónicos + aislamiento multi-tenant de estudios y finanzas |
| Intercom | Chat en vivo + base de conocimientos integrada + asistente IA | Respuesta rápida contextual | Riesgo de alucinar acciones completadas | `AI SUPPORT COPILOT 98.0` con RAG oficial + `actionExecutedOnLedger: false` |
| Freshdesk / Help Scout | Categorías + plantillas + notificaciones por evento | Orden operativo por equipos | Sin bloqueo de adjuntos ejecutables ni RBAC granular | Validación MIME/extensión + bloqueo `422` (`MZ`/`.exe`) + notificación por evento |
