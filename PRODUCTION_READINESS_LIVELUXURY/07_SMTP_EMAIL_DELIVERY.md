# 07 — SMTP Transaccional y Entregabilidad de Correos

**Estado:** `DONE_INTERNAL` (Capa desacoplada y pruebas unitarias completadas; proveedor SMTP real y registros DNS pendientes de provisión externa).

## Implementación Realizada
- **Archivo:** `apps/api/src/notifications/email-transport.ts`
- **Pruebas:** `apps/api/src/notifications/email-transport.test.ts` (**2/2 aprobadas**)
- **Características:**
  - Interfaz `EmailProviderAdapter` desacoplada para conectar cualquier proveedor SMTP/API (Resend, Postmark, SendGrid o SES) sin modificar lógica de negocio.
  - Adaptador por defecto `NoopSandboxEmailAdapter` seguro para pruebas y staging sin envíos accidentales.
  - Deduplicación por `eventId` para evitar correos repetidos.
  - Matriz estricta `TEMPLATE_ALLOWED_ROLES` que bloquea plantillas financieras/administrativas para roles no autorizados (`VIEWER`, `MODERATOR`).
  - Escape HTML obligatorio para prevenir inyección XSS en plantillas y cero exposición de secretos en auditoría (`getDeliveryAudit`).

## Pendiente Externo
- Configurar dominio remitente verificado con registros DNS **SPF**, **DKIM** y **DMARC** (`p=quarantine`/`reject`), y almacenar `SMTP_HOST`, `SMTP_PORT` y `SMTP_API_KEY` en Secret Manager.
