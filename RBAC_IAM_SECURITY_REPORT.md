# RBAC_IAM_SECURITY_REPORT.md — Auditoría Avanzada IAM, RBAC, ABAC, API Security y Privacidad

**Fecha:** 2026-12-30  
**Proyecto:** LiveLuxury Beta (`https://github.com/jejordan00-art/liveluxury-beta`)  
**Alcance:** Seis roles principales (`VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`), aislamiento de datos/correos, BOLA/IDOR, sesiones ante cambio de rol/suspensión, base de datos (`packages/database/schema.sql`) y seguridad de APIs.

---

## 1. Matriz Completa de Permisos por Rol (Mínimo Privilegio)

| ID Permiso | Módulo / Recurso | Acciones | `VIEWER` | `MODEL` | `STUDIO` | `MODERATOR` | `ADMIN` | `SUPER_ADMIN` | Validación Backend |
|---|---|---|---|---|---|---|---|---|---|
| `IAM-01` | Salas Públicas & Directorio | `READ` | Sí (18+) | Sí | Sí | Sí | Sí | Sí | `RbacEnforcer` + `AgeGate` |
| `IAM-02` | Billetera / Ledger Propio | `READ`, `CREATE` (sandbox) | Solo propio | Solo propio | No | No | `AUDIT` | `AUDIT` | `ledgerController.handle*` |
| `IAM-03` | Creator Studio & Privacidad | `READ`, `UPDATE`, `MANAGE` | No | Solo propio (KYC) | No | No | Soporte/Aud. | Gobierno | `/api/v1/creators/privacy`, `/panic` |
| `IAM-04` | Estudios & Modelos Vinculados | `READ`, `CREATE`, `UPDATE` | No | Responder acuerdo | Solo su `studioId` | No | `APPROVE`/`REJECT` | `MANAGE` | `StudiosController` (`ownerUserId`) |
| `IAM-05` | Liquidaciones Quincenales | `CREATE`, `APPROVE` | No | No | Solo lectura propia | No | Sí | Sí | `/api/v1/studios/settlements/quincena` |
| `IAM-06` | Moderación & Denuncias | `READ`, `UPDATE`, `REJECT` | Reportar | Sala propia | No | Sí | Sí | Sí | `trustSafetyOpsEngine` + `moderationController` |
| `IAM-07` | Bandeja & Mensajes Privados | `READ`, `CREATE` | Solo propios | Solo propios | Solo propios | No | Solo soporte autorizado | Política auditada | `/api/v1/communication/inbox`, `/messages`, `/send` |
| `IAM-08` | Correos Electrónicos | `READ` | Solo propio | Solo propio | Solo vinculados | No (enmascarado) | Operativo mínimo | Auditado | `AuthService.maskEmail` + `/api/v1/users/dashboard` |
| `IAM-09` | Global Admin & Feature Flags | `READ`, `UPDATE`, `MANAGE`, `AUDIT` | No | No | No | No | Módulos permitidos | Sí (exclusivo gobernanza) | `/api/v1/global-admin/*` (`strictAuth`) |
| `IAM-10` | Bloqueos Críticos & Cambio de Rol | `MANAGE`, `AUDIT` | No | No | No | No | No | Sí | `AuthService.updateUserRole` / `suspendUser` |

---

## 2. Mapa de Endpoints Críticos Auditados y Endurecidos

- `POST /api/v1/auth/login` & `POST /api/v1/auth/register`: Cookie `HttpOnly`, `SameSite=Lax`, `; Secure` en `staging`/`production`, bloqueo 15 min tras 5 fallos, bitácora enmascarada sin secretos.
- `POST /api/v1/auth/logout`: Revocación server-side del token (`revokedTokens`) y expiración de `platform_session`.
- `POST /api/v1/users/register`: Restringido a `VIEWER`, `MODEL`, `STUDIO` (`403 FORBIDDEN_ROLE` ante `ADMIN`/`SUPER_ADMIN`).
- `GET /api/v1/users/dashboard`: Exige sesión en `strictAuth` (`401`), bloquea `?userId=` ajeno (`403`) y enmascara `email`.
- `GET /api/v1/studios/overview`, `POST /api/v1/studios/monitors/assign`, `POST /api/v1/studios/settlements/quincena`, `GET /api/v1/admin/macro-overview`: Exigen sesión y rol autorizado (`401`/`403`).
- `POST /api/v1/studios/:studioId/invite-model` & `/unlink-model`: Validación de propiedad `studio.ownerUserId === req.user.id` (`403 FORBIDDEN_CROSS_STUDIO_ACCESS` ante BOLA entre estudios).
- `GET /api/v1/communication/inbox`, `GET /api/v1/communication/messages`, `POST /api/v1/communication/send`: Exigen sesión (`401`), bloquean lectura cruzada (`403`) y usan `session.userId`/`session.role`.
- `GET/POST /api/v1/global-admin/*` & `/api/v1/media-vault/*`: Exigen sesión bajo `strictAuth` y bloquean `?role=SUPER_ADMIN` / `?role=MODEL` sin sesión (`401`/`403`).
- `GET /api/v1/customer-support/tickets/*` & `/reply`: Exigen sesión bajo `strictAuth` (`401`).

---

## 3. Sesiones, Cambio de Rol, Suspensión y Base de Datos

- **Invalidación en Cambio de Rol / Suspensión:** `AuthService.verifySessionToken()` valida en tiempo real contra el registro activo del usuario; `updateUserRole()` invalida tokens previos y `suspendUser()` bloquea tanto sesiones activas como nuevos logins (`AuthService`).
- **Base de Datos (`packages/database/schema.sql`) y RLS:**
  - `users.role` tiene `CHECK (role IN ('VIEWER', 'MODEL', 'STUDIO', 'MONITOR', 'ADMIN', 'ANONYMOUS'))` e índices `idx_users_email`, `idx_users_role`, además de `uq_active_studio_model(studio_id, model_user_id)`.
  - **Gap documentado:** Si se persisten `MODERATOR` y `SUPER_ADMIN` directamente en `users.role` de PostgreSQL, debe añadirse una migración controlada que amplíe el `CHECK` de `users.role` y habilite políticas **Row Level Security (RLS)** por `user_id` y `studio_id` usando `SET LOCAL app.current_user_id`.

---

## 4. Evidencia de Pruebas Ejecutadas (Tras Última Edición)

- **Suite Completa Node.js (`npm test`):** `1841/1841` **PASS** (`147` suites, `0` fallos, `0` omitidas, `39.94s`).
- **Suite Focalizada Auth / RBAC / BOLA (`auth-controller.test.ts`, `auth-http-security.test.ts`, `studios-controller.test.ts`):** `23/23` **PASS** (`0` fallos), incluyendo:
  - Login de los 6 roles (`VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`).
  - Bloqueo por cambio de rol en sesión activa y suspensión de cuenta.
  - Bloqueo BOLA entre estudios (`FORBIDDEN_CROSS_STUDIO_ACCESS`).
  - Bloqueo `401`/`403` de inbox privado, `/global-admin/*`, `/media-vault/*`, `/users/register` (`ADMIN`), `/users/dashboard` (IDOR) y `/studios/*`.
- **Dictamen Final de Seguridad:** **APTO PARA STAGING / BETA CONTROLADA** con `ENFORCE_STRICT_SESSION_AUTH=true` y `PAYMENT_MODE=sandbox`. **NO-GO PARA PRODUCCIÓN COMERCIAL** hasta conectar PostgreSQL/Redis administrados con migración de roles + RLS, PSP adulto (`PROD-01`), clúster WebRTC (`PROD-02`) y KYC Sumsub/Veriff (`PROD-03`).
