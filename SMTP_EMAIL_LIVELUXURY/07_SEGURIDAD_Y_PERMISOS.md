# 07 — Seguridad, Tokens y Permisos por Rol

- **Tokens de verificación y recuperación (`issueActionToken`, `consumeActionToken`):**
  - 24 bytes aleatorios (`base64url`) almacenados exclusivamente como hash `SHA-256`.
  - Uso único (`TOKEN_ALREADY_USED`), expiración estricta (`TOKEN_EXPIRED`) y URL basada en `PLATFORM_BASE_URL`.
  - Recuperación anti-enumeración (`202` genérico) + rate limit (`429` tras 3 intentos/minuto).
- **Control de Acceso por Rol (`TEMPLATE_ALLOWED_ROLES`):**
  - `VIEWER`: cuenta, seguridad, suscripción y recibos propios; `403` (`FORBIDDEN_TEMPLATE_FOR_ROLE`) en plantillas administrativas/internas.
  - `MODEL` / `STUDIO`: invitaciones de estudio y liquidaciones autorizadas.
  - `MODERATOR`: alertas de moderación e internas autorizadas; bloqueado en plantillas financieras.
  - `ADMIN` / `SUPER_ADMIN`: gobernanza y alertas administrativas auditadas.
- **Opt-Out Promocional:** `setPromotionalOptOut` bloquea mensajes con `isPromotional: true` (`PROMOTIONAL_OPT_OUT`) sin desactivar correos transaccionales/seguridad obligatorios.
