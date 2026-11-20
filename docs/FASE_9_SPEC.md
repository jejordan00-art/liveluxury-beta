# Especificación FASE 9.A — Autenticación y RBAC Backend (NestJS + Sesiones Seguras)

## 1. Alcance y Arquitectura de Autenticación
- **Módulo de Autenticación NestJS (`apps/api/src/auth`)**:
  - Emisión de tokens de sesión con firma criptográfica (HMAC-SHA256).
  - Manejo de cookies `HttpOnly`, `SameSite=Lax/Strict`, `Secure`.
  - Duración de sesión: 24 horas para espectadores y modelos, 4 horas para administradores.
- **Roles del Sistema (RBAC Inmutable)**:
  - `ANONYMOUS`: Solo acceso a portada neutra (`/`) y verificación de mayoría de edad (`/age-check`).
  - `VIEWER`: Mayor de edad (18+), acceso a catálogo (`/discover`), salas públicas (`/rooms/[id]`), privados y billetera TEST.
  - `MODEL`: Creador verificado con KYC aprobado, acceso a panel creador (`/creator/dashboard`) y estudio de emisión (`/creator/studio`).
  - `ADMIN`: Supervisión, auditoría de transacciones, revisión de soporte y casos.
- **Jerarquía de Permisos**:
  - `READ_CATALOG`: Exige `VIEWER`, `MODEL` o `ADMIN`.
  - `SEND_TIP`: Exige `VIEWER`.
  - `REQUEST_PRIVATE`: Exige `VIEWER` con saldo suficiente.
  - `START_STREAM`: Exige `MODEL` con `kycStatus === 'APPROVED'`.
  - `MANAGE_USERS`: Exige `ADMIN`.

## 2. Contratos y Tipos de Datos Backend
- `AuthSessionPayload`: Payload verificado (userId, email, role, kycStatus, ageVerified, expiresAt).
- `LoginCredentials`: Email, password (o modo demo preset).
- `AuthResult`: Token de sesión, datos de usuario sanitizados y fecha de expiración.
- `PermissionGuardContext`: Contexto para evaluación de guardias de NestJS.

## 3. Criterios de Aceptación
- Emisión, firma y validación de tokens de sesión sin dependencias externas pesadas.
- Guardias RBAC que rechazan accesos no autorizados con códigos HTTP 401 (Unauthorized) y 403 (Forbidden).
- Salvaguarda que impide a roles de modelo emitir si `kycStatus !== 'APPROVED'`.
