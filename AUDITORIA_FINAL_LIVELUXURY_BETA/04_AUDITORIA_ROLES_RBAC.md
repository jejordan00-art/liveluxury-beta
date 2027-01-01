# 04 — Auditoría de Roles, RBAC e IAM

**Estado:** `PASS` (controles técnicos en código y backend verificados)

## 1. Los 6 Roles Auditados

`VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`.

## 2. Controles Verificados

- **Autenticación estricta:** `ENFORCE_STRICT_SESSION_AUTH=true` en `render.yaml` y `Dockerfile`; sesiones en cookies `HttpOnly` / `SameSite=lax` (+ `Secure` en `staging`/`production`).
- **Separación Admin/Usuario:** `/api/wallet/faucet` y `/api/v1/ledger/faucet` restringidos a `ADMIN` y `SUPER_ADMIN` (`403 FORBIDDEN_ROLE` para otros roles). `#admin-only-wallet-tools` y `#admin-only-vip-simulator` ocultos para usuarios no administrativos.
- **Invitaciones Beta Privada:** `/api/v1/controlled-beta/invitations*` restringido a `ADMIN`/`SUPER_ADMIN`; vinculación por correo y rol no administrativo en `ControlledBetaLaunchEngine.validateAndRedeemInvitation` (preservando `kycVerified: false`).
- **Aislamiento multi-estudio y privacidad:** Validado en `uat-six-roles.test.ts`, `support-operations-hub.test.ts` (notas internas ocultas a usuarios) y `operational-readiness-39.test.ts`.
- **Base de datos PostgreSQL (código SQL):** `001_roles_indexes_rls.sql` alinea `users_role_check` con los 6 roles y `002_least_privilege_rls.sql` define rol `liveluxury_app` con `NOBYPASSRLS` y `FORCE ROW LEVEL SECURITY` (pendiente de ejecución en instancia Cloud SQL viva: `BLOCKED`).
