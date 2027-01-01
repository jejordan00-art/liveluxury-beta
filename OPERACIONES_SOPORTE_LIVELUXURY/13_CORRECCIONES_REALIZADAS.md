# 13 — Cambios y Mejoras Realizadas

1. **Nuevo módulo `apps/api/src/support-helpdesk/support-operations-hub.ts`:**
   - Centro de Ayuda de 12 categorías publicadas.
   - Gestión de tickets con notas internas protegidas, adjuntos protegidos, aislamiento multi-estudio y escalación.
   - Flujo de reclamaciones financieras sandbox sin alterar saldos ni ejecutar reembolsos reales.
   - Notificaciones integradas a `TransactionalEmailService` (`NoopSandboxEmailAdapter`) y métricas operativas reales.
2. **Suite `apps/api/src/support-helpdesk/support-operations-hub.test.ts`:** validando los 15 escenarios obligatorios.
