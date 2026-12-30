# 01 — Auditoría del Sistema de Correo Actual

- **Estado previo (D295 / D300):**
  - `/api/v1/communication-ops/*` protegido con sesión obligatoria bajo `strictAuth` (`401`).
  - `apps/api/src/notifications/email-transport.ts` implementado como capa desacoplada inicial (`NoopSandboxEmailAdapter`, 6 plantillas base, escape HTML y deduplicación por `eventId`).
- **Ampliación en esta iteración (PROMPT 19):**
  - Ampliado a **16 plantillas** transaccionales/seguridad en `email-transport.ts`.
  - Implementado `apps/api/src/notifications/email-queue-service.ts` con cola de reintentos (backoff exponencial), lista de supresión automática por rebotes/quejas, webhooks firmados, tokens de un solo uso con expiración, anti-enumeración y métricas observables.
- **Estado de envío externo:** `BLOCKED` (sin proveedor SMTP contratado, sin dominio DNS verificado con SPF/DKIM/DMARC).
