# 08 — Pruebas Automatizadas de Correo

Cubiertas en `apps/api/src/notifications/email-transport.test.ts` (`2/2`) y `apps/api/src/notifications/email-queue-service.test.ts` (`2/2`):
1. Renderizado HTML/texto y escape XSS.
2. Direcciones inválidas (`INVALID_EMAIL_INPUT`).
3. Deduplicación por `eventId` (`deduplicated: true`).
4. Fallo temporal del proveedor -> encolado con backoff exponencial -> recuperación al reintentar (`processRetries`).
5. Webhooks `HMAC-SHA256` (`delivered`, `bounced`, `complained`), rechazo `401` ante firma inválida y bloqueo posterior por lista de supresión (`SUPPRESSED_RECIPIENT`).
6. Distinción explícita entre `acceptedByProvider` y `confirmedDelivered`.
7. Tokens vencidos (`TOKEN_EXPIRED`), reutilizados (`TOKEN_ALREADY_USED`), anti-enumeración (`202`) y rate limit (`429`).
8. Restricción estricta de plantillas por rol (`FORBIDDEN_TEMPLATE_FOR_ROLE`) y opt-out promocional (`PROMOTIONAL_OPT_OUT`).
