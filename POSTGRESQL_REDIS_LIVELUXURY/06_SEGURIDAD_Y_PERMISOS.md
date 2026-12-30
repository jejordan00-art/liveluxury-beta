# 06 — Seguridad, Permisos RLS y Sesiones

## Controles de Base de Datos y Acceso
- **Mínimo Privilegio:** La aplicación utiliza `liveluxury_app` (`NOBYPASSRLS`, sin permisos DDL ni `DELETE` en `ledger_transactions` o `audit_logs`).
- **Aislamiento Multitenant y por Rol (6 Roles):**
  - `VIEWER` / `MODEL`: solo accede a su propia `wallet`, `verifications` y `ledger_transactions`.
  - `STUDIO`: accede únicamente a `studio_model_relationships` donde `studio_id = current_setting('app.current_studio_id', true)`.
  - `MODERATOR`: lectura acotada en `verifications` e infracciones.
  - `ADMIN` / `SUPER_ADMIN`: auditoría autorizada bajo `app.current_role`.

## Seguridad de Sesiones y Autenticación
- `ENFORCE_STRICT_SESSION_AUTH=true` se mantiene obligatorio en `render.yaml` y `Dockerfile`.
- Cookies `HttpOnly`, firma criptográfica verificada en `AuthEngine`/`AuthService` y revocación inmediata (`revokeToken` + Redis blacklist).
- Ninguna contraseña, hash privado o clave secreta se registra en logs ni en este directorio.
