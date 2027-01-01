# 09. Cookies, Analítica y Tecnologías de Seguimiento

## Inventario Real en Código (`platform_showcase.html`, `index.html`, `apps/api/src/main.ts`)
- **Cookies de sesión:** Cookie `HttpOnly` `platform_session` usada por `/api/v1/auth/session` y revocada en `/api/v1/auth/logout` (verificado en `auth-http-security.test.ts`).
- **Almacenamiento local (`localStorage`):**
  - `liveluxury_age_verified` (estado UX de barrera de edad).
  - `liveluxury_auth_user` (resumen de sesión UI).
  - `liveluxury_hide_vip`, `liveluxury_form_draft_demo`, `LRE_PREFS_STORAGE_KEY` (preferencias visuales/formularios).
- **Cookies publicitarias / seguimiento de terceros:** No se detectaron píxeles publicitarios ni trackers de terceros inyectados en `platform_showcase.html`.

## Coherencia y Brechas
- El borrador de Política de Privacidad menciona cookies `HttpOnly` de sesión estricta, pero **no detalla aún el uso de `localStorage` ni incluye un banner/centro granular de consentimiento de cookies** en caso de añadir analítica futura.
- **Estado:** `PASS` en ausencia de trackers publicitarios; `NEEDS_LEGAL_REVIEW` / actualización documental menor para declarar `localStorage` funcional en el aviso de privacidad.
