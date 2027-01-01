# 01. Resumen de Preparación del Entorno de Beta Privada (PROMPT 32)

- **Proyecto:** LiveLuxury Beta (`RC-145-BETA-SANDBOX-1`)
- **Rama:** `feat/cleanup-privacy-legal-rbac` (sin merge ni push a `master`)
- **Variables obligatorias preservadas:**
  - `ENFORCE_STRICT_SESSION_AUTH=true`
  - `PAYMENT_MODE=sandbox`
  - `REAL_PAYMENTS_ENABLED=false`
  - `BROADCAST_ENABLED=false`
  - `PRIVATE_BETA_INVITE_ONLY=true` (para apertura privada cerrada)

## Resumen Técnico
- Se endureció `ControlledBetaLaunchEngine` y `apps/api/src/main.ts` con:
  - Protección RBAC (`ADMIN`/`SUPER_ADMIN` únicamente bajo `strictAuth`) en `POST/GET /api/v1/controlled-beta/invitations` y nuevo `POST /api/v1/controlled-beta/invitations/revoke`.
  - Bloqueo en backend de registro abierto en `POST /api/v1/auth/register` cuando `PRIVATE_BETA_INVITE_ONLY=true` (`403 INVITE_CODE_REQUIRED` / `403 INVALID_BETA_INVITATION`), vinculación a correo/rol no administrativo, uso único y `kycVerified: false` al canjear.
  - Simulación completa de apertura controlada verificada en `private-beta-opening-sim.test.ts` (`29/29 PASS` junto a `controlled-beta-engine.test.ts` y `auth-http-security.test.ts`).
- **Recomendación:** **`CONDITIONAL_READY`** (técnicamente preparado para revisión de apertura en sandbox/staging controlado; **no** autorizado aún para envío real de invitaciones ni operación comercial mientras persistan `PROD-01..03` y `COMP-01..04`).
