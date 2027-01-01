# 04. Sesiones y Autenticación (6 Roles)

- **Cobertura en sonda local:** Login efectivo (`sixRolesLoggedIn: true`) para `viewer@demo.com`, `model@demo.com`, `studio@demo.com`, `moderator@demo.com`, `admin@demo.com` y `superadmin@demo.com` con validación repetida de `GET /api/v1/auth/session` durante las ventanas de carga (`0` errores).
- **Expiración/Revocación:** Verificadas en `auth-http-security.test.ts` y `uat-six-roles.test.ts`, pero la **permanencia continua durante 72 horas** figura como **`NOT_EXECUTED`**.
- **Privacidad:** Ningún token ni contraseña se escribe en los logs del runner.
