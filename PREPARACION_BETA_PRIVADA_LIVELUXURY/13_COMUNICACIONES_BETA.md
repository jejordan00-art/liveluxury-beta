# 13. Comunicaciones Beta

- **Infraestructura existente:** `TransactionalEmailService` (`apps/api/src/notifications/email-transport.ts`) con 16 plantillas y RBAC por rol, operando actualmente sobre `NoopSandboxEmailAdapter` y cola con backoff exponencial (`email-queue-service.ts`).
- **Estado:** No se enviaron correos reales ni invitaciones externas; **sin proveedor SMTP contratado ni registros DNS `SPF`/`DKIM`/`DMARC` configurados (`PROD-03` -> `BLOCKED`)**.
- **No se inventan direcciones de remitente ni dominios verificados.**
