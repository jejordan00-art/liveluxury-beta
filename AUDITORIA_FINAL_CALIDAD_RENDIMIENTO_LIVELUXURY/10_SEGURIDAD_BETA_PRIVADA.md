# 10. Seguridad durante la Beta Privada

- `ENFORCE_STRICT_SESSION_AUTH=true` activo en `render.yaml` y validado en `auth-http-security.test.ts` (`8/8` PASS).
- Bloqueo de escalación de privilegios por query (`?role=ADMIN`, `?role=SUPER_ADMIN`, `?role=MODEL`) y auto-registro privilegiado (`403 FORBIDDEN_ROLE`).
- Aislamiento RBAC/IDOR en los 6 roles para dashboard, estudios, administración, soporte, historial legal y transacciones de pago.
- `#admin-only-wallet-tools` y `#admin-only-vip-simulator` ocultos para usuarios normales en UI (`adminVisOnWallet: false` verificado en navegador).
- `DataGovernanceEngine.redactLogPayload` y cabeceras HTTP OWASP (`CSP`, `HSTS`, `Permissions-Policy`) activas.
- **Estado:** `PASS` en aplicación y UI; seguridad de infraestructura GCP en vivo pendiente (`PROD-01` -> `BLOCKED`).
