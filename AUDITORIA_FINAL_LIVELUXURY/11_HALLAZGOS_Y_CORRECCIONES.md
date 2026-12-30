# 11_HALLAZGOS_Y_CORRECCIONES.md — Trazabilidad Completa de Hallazgos y Commits

**Fecha:** 2026-12-30  

| Commit (`master`) | Hallazgos Corregidos | Archivos Modificados | Prueba Validadora |
|---|---|---|---|
| `a129107` | Cookie `platform_session`, revocación `/logout`, lockout 5 fallos, `?role=ADMIN` en `parseActor128`, badges honestos UI | `main.ts`, `auth-service.ts`, `auth-controller.ts`, `platform_showcase.html`, `index.html` | `auth-controller.test.ts`, `auth-http-security.test.ts` |
| `b6a10b7` | Auto-registro `ADMIN` bloqueado, IDOR/email `/users/dashboard`, RBAC `/studios/*`, `/admin/macro-overview`, `/customer-support/tickets/*`, `robots.txt` | `main.ts`, `auth/types.ts`, `growth-engine.ts` | `auth-http-security.test.ts`, `growth-engine.test.ts` |
| `398a75b` | 6 roles en `AuthService`, privacidad `/communication/inbox`/`/messages`/`/send`, menús dinámicos header + mobile drawer | `auth-service.ts`, `main.ts`, `platform_showcase.html`, `index.html` | `auth-http-security.test.ts`, Browser E2E |
| `88ec159` | BOLA entre estudios (`StudiosController`), invalidación de sesión en cambio de rol/suspensión, `strictAuth` en `/global-admin/*` y `/media-vault/*` | `studios-controller.ts`, `auth-service.ts`, `main.ts` | `studios-controller.test.ts`, `auth-controller.test.ts` |
| `7facbb3` | `/streaming/rooms` `500→200`, JSON malformado `500→400`, caché estática HTML (`p95 -17.2%`), backlog TCP `2048` | `streaming-engine.ts`, `main.ts`, `scripts/perf_load_stress_runner.mjs` | `PERF_LOAD_STRESS_RESULTS.json` |
| `e0ba8b1` | `/payments/webhook` `handleProcessWebhook`, `/sandbox-credit` y `/purchased-library` protegidos con `strictAuth` | `main.ts`, `financial-audit.test.ts` | `financial-audit.test.ts` (`29/29`) |
| `499d5c1` | WebSocket `/ws/chat-ops` con sesión obligatoria, `/chat/moderation` y `listActiveRooms()` solo públicas | `main.ts`, `streaming-engine.ts`, `streaming-chat-privacy.test.ts` | `streaming-chat-privacy.test.ts` (`14/14`) |
| `25b50eb` | `4/19` `<img>` sin `alt`→`0`, `Cache-Control: no-store, private` en JSON API, truncado móvil `#header-auth-user` | `http-transport-helpers.ts`, `platform_showcase.html`, `index.html` | `http-transport-helpers.test.ts`, `audit_fase_119_ui.py` |
| `4610189` | `.dockerignore`, `Dockerfile` (`USER node`, `HEALTHCHECK`, `ENFORCE_STRICT_SESSION_AUTH=true`), `render.yaml` | `.dockerignore`, `Dockerfile`, `render.yaml` | Reinicio/recuperación `/health` (`200`) |
| `916cd37` | `HSTS`, `CSP`, `Permissions-Policy`, CORS estricto en `staging`/`production`, suite pentest controlada | `http-transport-helpers.ts`, `auth-http-security.test.ts` | `auth-http-security.test.ts` (`16/16`) |
| `e829951` | `/communication-ops/*` protegido con `strictAuth` y `session` | `main.ts`, `streaming-chat-privacy.test.ts` | `streaming-chat-privacy.test.ts` (`7/7`) |
| `2286596` | Migración SQL `001_roles_indexes_rls.sql` (+ `.down.sql`), cobertura real medida (`78.11%`) | `packages/database/migrations/*`, `postgres-repository.test.ts` | `postgres-repository.test.ts` |
| `bd011c6` | Secretos obligatorios en `production` para `AiServiceClient` y `SumsubVeriffAdapter` | `ai-service-client.ts`, `sumsub-adapter.ts`, `ai-service-client.test.ts` | `ai-service-client.test.ts` (`38/38`) |
