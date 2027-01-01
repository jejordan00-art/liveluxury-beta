# 07. Gestión de Sesiones y Tokens

- **Cookies (`auth-service.ts` / `auth-controller.ts`):** Cookie `platform_session` emitida con `HttpOnly=true`, `SameSite=lax` y `Secure=true` cuando `NODE_ENV` es `production` o `staging`.
- **Tokens y revocación:** Firmados con secreto criptográfico (`APP_SECRET` obligatorio en producción en `auth-engine.ts`), expiración validada (`auth-engine.test.ts`), revocación efectiva en `/api/v1/auth/logout` (`revokeToken`) e invalidación automática al cambiar rol o suspender cuenta (`auth-controller.test.ts` `9/9 PASS`).
- **Observación:** En frontend (`platform_showcase.html`), `localStorage` almacena únicamente un resumen de UI (`liveluxury_auth_user`) y preferencias (`liveluxury_age_verified`), nunca el token de sesión `HttpOnly`.
