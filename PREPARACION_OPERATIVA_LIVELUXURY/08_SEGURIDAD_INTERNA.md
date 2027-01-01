# 08. Seguridad Interna y Control de Personal

- **Cuentas individuales y mínimo privilegio:** Prohibido compartir cuentas `ADMIN`/`SUPER_ADMIN`; separación entre `MODERATOR`, `ADMIN` y `SUPER_ADMIN`.
- **Alta / Cambio / Baja de personal:**
  - **Alta:** Asignación de cuenta individual y rol mínimo requerido tras aprobación.
  - **Cambio o Baja inmediata:** Ejecutar `AuthService.updateUserRole` / `suspendUser` y `revokeToken` (invalida sesiones activas al instante, probado en `operational-readiness-39.test.ts`), más `revokeParticipant` si aplica.
- **Revisión periódica:** Auditar `getAuditLog` (`OperationalSafetyService`) y lista de cuentas privilegiadas antes y durante la beta.
