# 03. Estrategia de Automatización de Pruebas

- **Backend y 6 Roles (`VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`):**
  - Autenticación, cookies `HttpOnly`, logout y anti-escalación (`auth-http-security.test.ts` `8/8`).
  - Pruebas cruzadas RBAC/IDOR y escenarios A–H (`uat-six-roles.test.ts` `4/4`).
  - Invitaciones privadas y bloqueo de registro abierto (`private-beta-opening-sim.test.ts` `29/29` con `controlled-beta` y `auth`).
- **Finanzas Sandbox, Moderación, Privacidad y Streaming:**
  - `commercial-financial-audit.test.ts` (`3/3`), `operational-safety-service.test.ts` (`2/2`), `support-operations-hub.test.ts` (`15/15`), `data-governance-engine.test.ts` (`15/15`), `livekit-sfu-service.test.ts` (`4/4`), `database-infra.test.ts` (`4/4`).
- **Frontend:** Paridad binaria `platform_showcase.html === index.html` verificada en CI; validación E2E navegador en `1920x1080` y `360x800` ejecutada manualmente vía subagente en Prompts 28 y 31.
