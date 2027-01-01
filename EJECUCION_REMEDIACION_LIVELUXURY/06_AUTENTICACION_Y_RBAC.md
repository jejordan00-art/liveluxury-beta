# 06. Autenticación y RBAC (6 Roles)

- **Suite verificada:** `apps/api/src/auth/auth-http-security.test.ts` (**8/8 PASS** en `1101.7661ms`).
- **Controles confirmados:**
  - `ENFORCE_STRICT_SESSION_AUTH=true` activo en `render.yaml` y en runtime.
  - Cookie `HttpOnly` `platform_session` y revocación efectiva en `/api/v1/auth/logout`.
  - Bloqueo de escalación (`?role=ADMIN`, `?role=SUPER_ADMIN`, `?role=MODEL`) y auto-registro privilegiado (`403 FORBIDDEN_ROLE`).
  - Aislamiento horizontal/vertical (IDOR/BOLA) en `VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`, `ADMIN` y `SUPER_ADMIN` sobre dashboard, estudios, administración, soporte, historial legal y transacciones.
- **Estado:** `VERIFIED` en sandbox.
