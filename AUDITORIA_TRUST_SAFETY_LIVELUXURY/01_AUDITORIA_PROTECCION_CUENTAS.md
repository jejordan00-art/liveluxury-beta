# 01 — Auditoría de Protección de Cuentas

- **Mecanismos verificados en `AuthService`, `AuthController` y `OperationalSafetyService`:**
  - Registro restringido (bloquea auto-registro `ADMIN`/`SUPER_ADMIN` con `403 FORBIDDEN_ROLE`).
  - Bloqueo temporal tras 5 intentos fallidos (`recordAuthFailureAndDetectAnomaly` + `AuthService` lockout), cookies `HttpOnly`, revocación inmediata (`revokeToken`) e invalidación al cambiar rol o suspender cuenta.
  - Recuperación de contraseña anti-enumeración (`202` genérico, `429` rate limit) y tokens de un solo uso con expiración (`SHA-256`).
  - Cero contraseñas, tokens completos o PII en logs.
