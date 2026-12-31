# 07 — Notificaciones y Mensajes al Usuario

- **Claridad y privacidad:** Los mensajes de autenticación (`submitAuthForm`), recuperación de contraseña (`triggerFriendlyPasswordRecovery`) y avisos de soporte muestran textos amigables en español sin exponer stack traces, `Internal Server Error`, tokens ni confirmación de existencia de correos (anti-enumeración).
- **Backend:** `EmailQueueAndSecurityService` (`apps/api/src/notifications/email-queue-service.ts`) devuelve `202` genérico en recuperación y sanitiza todos los campos HTML.
